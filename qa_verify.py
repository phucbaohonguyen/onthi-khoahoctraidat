import hashlib
import json
import math
import os
import re
import subprocess
import sys
import zipfile
import xml.etree.ElementTree as ET
from html.parser import HTMLParser

sys.stdout.reconfigure(encoding="utf-8")

WORKSPACE = r"d:\HK261\Khoa học trái đất\OnThi_KhoaHocTraiDat"

EXPECTED_DOCX_FILES = [
    (1, "quiz 1 (Gemini).docx", 130, [20, 20, 20, 20, 20, 20, 10]),
    (2, "quiz 2 ( Gemnini).docx", 100, [20, 20, 20, 20, 20]),
    (3, "quiz 3 (gemini).docx", 120, [20, 20, 20, 20, 20, 20]),
    (4, "Quiz 4 (Gemini).docx", 110, [20, 20, 20, 20, 20, 10]),
    (5, "quiz 5 (Gemini).docx", 28, [20, 8]),
    (6, "quiz 6 (Gemini).docx", 40, [20, 20]),
]

W_NS = "{http://schemas.openxmlformats.org/wordprocessingml/2006/main}"
M_NS = "{http://schemas.openxmlformats.org/officeDocument/2006/math}"

SUB_MAP = str.maketrans("0123456789+-=()", "₀₁₂₃₄₅₆₇₈₉₊₋₌₍₎")
SUP_MAP = str.maketrans("0123456789+-=()", "⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁼⁽⁾")


class QAResultTracker:
    def __init__(self):
        self.passed = []
        self.warnings = []
        self.errors = []

    def ok(self, msg):
        self.passed.append(msg)
        print(f"  [PASS] {msg}")

    def warn(self, msg):
        self.warnings.append(msg)
        print(f"  [WARN] {msg}")

    def fail(self, msg):
        self.errors.append(msg)
        print(f"  [FAIL] {msg}")

    def check(self, cond, pass_msg, fail_msg=None):
        if cond:
            self.ok(pass_msg)
        else:
            self.fail(fail_msg or f"Assertion failed: {pass_msg}")


# ==============================================================================
# 1. INDEPENDENT RAW-XML DOCX READER (Zero shared code with parse_docx.py)
# ==============================================================================
def xml_extract_omath(om_el):
    if om_el is None:
        return ""
    chunks = []
    for child in om_el:
        local = child.tag.split("}")[-1]
        if local == "r":
            chunks.append("".join(t.text or "" for t in child.findall(f".//{M_NS}t")))
        elif local == "sSub":
            base = xml_extract_omath(child.find(f"{M_NS}e"))
            sub = xml_extract_omath(child.find(f"{M_NS}sub")).translate(SUB_MAP)
            chunks.append(base + sub)
        elif local == "sSup":
            base = xml_extract_omath(child.find(f"{M_NS}e"))
            sup = xml_extract_omath(child.find(f"{M_NS}sup")).translate(SUP_MAP)
            chunks.append(base + sup)
        elif local == "sSubSup":
            base = xml_extract_omath(child.find(f"{M_NS}e"))
            sub = xml_extract_omath(child.find(f"{M_NS}sub")).translate(SUB_MAP)
            sup = xml_extract_omath(child.find(f"{M_NS}sup")).translate(SUP_MAP)
            chunks.append(base + sub + sup)
        else:
            chunks.append("".join(t.text or "" for t in child.findall(f".//{M_NS}t")))
    return "".join(chunks).replace("\xa0", " ")


def xml_extract_paragraphs(docx_path):
    """Read word/document.xml directly from .docx ZIP without python-docx."""
    with zipfile.ZipFile(docx_path, "r") as zf:
        xml_bytes = zf.read("word/document.xml")
    root = ET.fromstring(xml_bytes)
    body = root.find(f"{W_NS}body")

    paragraphs = []
    for p_el in body.findall(f"{W_NS}p"):
        runs = []
        for child in p_el:
            ctag = child.tag.split("}")[-1]
            if ctag == "r":
                rpr = child.find(f"{W_NS}rPr")
                vert_align = None
                is_bold = False
                if rpr is not None:
                    va_el = rpr.find(f"{W_NS}vertAlign")
                    if va_el is not None:
                        vert_align = va_el.get(f"{W_NS}val")
                    b_el = rpr.find(f"{W_NS}b")
                    if b_el is not None:
                        b_val = b_el.get(f"{W_NS}val")
                        is_bold = b_val not in ("0", "false", "off")
                text_parts = []
                for sub in child:
                    stag = sub.tag.split("}")[-1]
                    if stag == "t":
                        text_parts.append(sub.text or "")
                    elif stag == "br":
                        text_parts.append("\n")
                    elif stag == "tab":
                        text_parts.append("\t")
                r_text = "".join(text_parts)
                if vert_align == "subscript":
                    r_text = r_text.translate(SUB_MAP)
                elif vert_align == "superscript":
                    r_text = r_text.translate(SUP_MAP)
                if r_text:
                    runs.append((r_text, is_bold))
            elif ctag == "oMath":
                m_text = xml_extract_omath(child)
                if m_text:
                    runs.append((m_text, False))
            elif ctag == "oMathPara":
                for om in child.findall(f".//{M_NS}oMath"):
                    m_text = xml_extract_omath(om)
                    if m_text:
                        runs.append((m_text, False))
        raw_text = "".join(txt for txt, _ in runs)
        if raw_text.strip():
            paragraphs.append((raw_text, runs))
    return paragraphs


def compute_bold_majority(runs, start_offset=0):
    bold_cnt = 0
    non_ws_cnt = 0
    pos = 0
    for txt, is_b in runs:
        end = pos + len(txt)
        if end > start_offset:
            sub = txt[max(0, start_offset - pos) :]
            for ch in sub:
                if not ch.isspace():
                    non_ws_cnt += 1
                    if is_b:
                        bold_cnt += 1
        pos = end
    return non_ws_cnt > 0 and (bold_cnt / non_ws_cnt) > 0.5


def independent_parse_docx(ch_num, filename):
    path = os.path.join(WORKSPACE, filename)
    paras = xml_extract_paragraphs(path)

    re_sec = re.compile(r"^(?:PHẦN\s+[IVX]+\s*[—\-–]\s*)?CÂU\s+\d+\s*[–\-]\s*\d+", re.UNICODE)
    re_q = re.compile(r"^(Câu\s+(\d+)\s*(.*?)):\s*(.*)$", re.DOTALL)
    re_opt = re.compile(r"^([a-dA-D]\.)\s*(.*)$", re.DOTALL)
    re_exp = re.compile(r"^Giải\s*thích\s*:\s*(.*)$", re.DOTALL)

    headers = []
    questions = []
    cur_q = None
    cur_sec = ""
    in_exp = False

    for raw_text, runs in paras:
        txt = raw_text.strip()
        if re_sec.match(txt):
            cur_sec = txt
            in_exp = False
            continue

        mq = re_q.match(txt)
        if mq and not txt.startswith("CÂU "):
            if cur_q is not None:
                questions.append(cur_q)
            in_exp = False
            label = mq.group(1).strip()
            qnum = int(mq.group(2))
            note = re.sub(r"^[—\-–:\s]+", "", mq.group(3).strip()).strip()
            qbody = mq.group(4).strip()

            cur_q = {
                "number": qnum,
                "label": label,
                "note": note,
                "section": cur_sec,
                "question": qbody,
                "options": [],
                "explanation": "",
            }

            m_inline = re.search(r"^(.*?)(?:\s+|\n)([aA]\.)\s+(.*)$", qbody, re.DOTALL)
            if m_inline:
                cur_q["question"] = m_inline.group(1).strip()
                pref = m_inline.group(2)
                otxt = m_inline.group(3).strip()
                pos = raw_text.rfind(pref)
                is_corr = compute_bold_majority(runs, start_offset=max(0, pos))
                cur_q["options"].append({
                    "key": pref[0].upper(),
                    "originalPrefix": pref,
                    "text": otxt,
                    "isCorrect": is_corr,
                })
            continue

        if cur_q is None:
            headers.append(txt)
            continue

        mopt = re_opt.match(txt)
        if mopt and not in_exp:
            pref = mopt.group(1)
            otxt = mopt.group(2).strip()
            is_corr = compute_bold_majority(runs, start_offset=0)
            cur_q["options"].append({
                "key": pref[0].upper(),
                "originalPrefix": pref,
                "text": otxt,
                "isCorrect": is_corr,
            })
            continue

        mexp = re_exp.match(txt)
        if mexp:
            ebody = mexp.group(1).strip()
            cur_q["explanation"] = (cur_q["explanation"] + "\n" + ebody).strip() if cur_q["explanation"] else ebody
            in_exp = True
            continue

        if in_exp:
            cur_q["explanation"] = (cur_q["explanation"] + "\n" + txt).strip()
        elif not cur_q["options"]:
            cur_q["question"] = (cur_q["question"] + "\n" + txt).strip()
        else:
            raise AssertionError(f"Unclassified paragraph in {filename}: {txt}")

    if cur_q is not None:
        questions.append(cur_q)

    return paras, headers, questions


def norm_ws(s):
    return re.sub(r"\s+", " ", s.replace("\xa0", " ")).strip()


# ==============================================================================
# 2. STEP-BY-STEP VERIFICATION FUNCTIONS
# ==============================================================================
def verify_docx_safety_and_data(qa: QAResultTracker):
    print("\n" + "=" * 78)
    print("PHẦN 1: KIỂM TRA AN TOÀN 6 FILE .DOCX GỐC & ĐỐI CHIẾU 100% DATA.JSON / DATA.JS")
    print("=" * 78)

    # 1A. Check 6 original .docx files integrity
    docx_meta_report = []
    for ch_num, fname, _, _ in EXPECTED_DOCX_FILES:
        fpath = os.path.join(WORKSPACE, fname)
        if not os.path.isfile(fpath):
            qa.fail(f"Missing original file: {fname}")
            continue
        size = os.path.getsize(fpath)
        with open(fpath, "rb") as f:
            sha256 = hashlib.sha256(f.read()).hexdigest()
        is_valid_zip = zipfile.is_zipfile(fpath)
        bad_member = None
        has_doc_xml = False
        if is_valid_zip:
            with zipfile.ZipFile(fpath, "r") as zf:
                bad_member = zf.testzip()
                has_doc_xml = "word/document.xml" in zf.namelist()
        docx_meta_report.append((ch_num, fname, size, sha256))
        qa.check(
            size > 0 and is_valid_zip and bad_member is None and has_doc_xml,
            f"File gốc Chương {ch_num} '{fname}' nguyên vẹn tuyệt đối ({size:,} bytes, SHA256={sha256[:12]}...)",
        )

    # 1B. Load data.json & data.js
    json_path = os.path.join(WORKSPACE, "data.json")
    js_path = os.path.join(WORKSPACE, "data.js")
    qa.check(os.path.isfile(json_path), "Tồn tại file data.json")
    qa.check(os.path.isfile(js_path), "Tồn tại file data.js")

    with open(json_path, "r", encoding="utf-8") as f:
        data_json = json.load(f)
    with open(js_path, "r", encoding="utf-8") as f:
        raw_data_js = f.read()

    has_prefix = raw_data_js.startswith("window.QUIZ_DATA = ")
    has_suffix = raw_data_js.rstrip().endswith(";")
    qa.check(has_prefix and has_suffix, "data.js khai báo đúng chuẩn 'window.QUIZ_DATA = ...;'")

    js_payload_str = raw_data_js[len("window.QUIZ_DATA = ") :].rstrip()[:-1]
    data_js_obj = json.loads(js_payload_str)
    qa.check(
        data_json == data_js_obj,
        "Dữ liệu bên trong data.js khớp 100% từng byte ngữ nghĩa với data.json",
    )

    # 1C. Verify top-level metadata & chapter sequence 1 -> 6
    qa.check(
        data_json.get("totalChapters") == 6 and len(data_json.get("chapters", [])) == 6,
        "Tổng số chương đúng bằng 6",
    )
    qa.check(
        data_json.get("totalQuestions") == 528,
        f"Tổng số câu hỏi toàn khóa đúng bằng 528 (thực tế: {data_json.get('totalQuestions')})",
    )

    seen_ids = set()
    total_sets = 0
    total_chars_verified = 0
    mismatches = []

    for idx, (exp_ch, exp_fname, exp_qcount, exp_set_sizes) in enumerate(EXPECTED_DOCX_FILES):
        ch_obj = data_json["chapters"][idx]
        if ch_obj["chapterNumber"] != exp_ch or ch_obj["sourceFile"] != exp_fname:
            mismatches.append(f"Chapter index {idx} mismatch: {ch_obj['chapterNumber']} / {ch_obj['sourceFile']}")

        raw_paras, xml_headers, xml_qs = independent_parse_docx(exp_ch, exp_fname)
        json_qs = ch_obj["questions"]

        qa.check(
            len(xml_qs) == exp_qcount and len(json_qs) == exp_qcount and ch_obj["questionCount"] == exp_qcount,
            f"Chương {exp_ch} ({exp_fname}): Khớp đúng {exp_qcount} câu hỏi thực tế trong .docx",
        )

        # Verify set partitioning (max 20 per set + remainder at end)
        actual_set_sizes = [len(s["questionIds"]) for s in ch_obj["sets"]]
        total_sets += len(ch_obj["sets"])
        flat_set_ids = [qid for s in ch_obj["sets"] for qid in s["questionIds"]]
        expected_ids = [q["id"] for q in json_qs]
        qa.check(
            actual_set_sizes == exp_set_sizes and flat_set_ids == expected_ids,
            f"Chương {exp_ch}: Chia bài tập chuẩn xác {actual_set_sizes} ({len(ch_obj['sets'])} bài)",
        )

        # Full raw XML paragraph character stream bijection check
        xml_stream = " ".join(norm_ws(p_txt) for p_txt, _ in raw_paras)
        json_parts = []
        if ch_obj["headerTitle"]:
            json_parts.append(norm_ws(ch_obj["headerTitle"]))
        if ch_obj["headerSummary"]:
            for ln in ch_obj["headerSummary"].split("\n"):
                if ln.strip():
                    json_parts.append(norm_ws(ln))
        prev_sec = ""
        for q in json_qs:
            if q["section"] and q["section"] != prev_sec:
                json_parts.append(norm_ws(q["section"]))
                prev_sec = q["section"]
            json_parts.append(norm_ws(f"{q['label']}: {q['question']}"))
            for opt in q["options"]:
                json_parts.append(norm_ws(f"{opt['originalPrefix']} {opt['text']}"))
            json_parts.append(norm_ws(f"Giải thích: {q['explanation']}"))
        json_stream = " ".join(json_parts)
        total_chars_verified += len(xml_stream)

        qa.check(
            xml_stream == json_stream,
            f"Chương {exp_ch}: Đối chiếu luồng văn bản gốc XML vs JSON khớp 100% ({len(xml_stream):,} ký tự, 0 lược bỏ)",
        )

        # Per-question field-by-field exact check
        for qi in range(exp_qcount):
            xq = xml_qs[qi]
            jq = json_qs[qi]
            q_num_expected = qi + 1

            if jq["number"] != q_num_expected or xq["number"] != q_num_expected:
                mismatches.append(f"Ch{exp_ch} Q{q_num_expected}: numbering mismatch {jq['number']}")
            if jq["id"] in seen_ids:
                mismatches.append(f"Duplicate ID: {jq['id']}")
            seen_ids.add(jq["id"])

            for fld in ("label", "note", "section", "question", "explanation"):
                if jq[fld] != xq[fld]:
                    mismatches.append(f"{jq['id']} field '{fld}' mismatch:\n  JSON={jq[fld]!r}\n  DOCX={xq[fld]!r}")

            if not jq["question"].strip():
                mismatches.append(f"{jq['id']} empty question")
            if not jq["explanation"].strip():
                mismatches.append(f"{jq['id']} empty explanation")

            # Ensure no section header leaked into question, option, or explanation
            for fld_name, fld_val in [("question", jq["question"]), ("explanation", jq["explanation"])] + [
                (f"opt_{o['key']}", o["text"]) for o in jq["options"]
            ]:
                if re.search(r"CÂU\s+\d+\s*[–\-]\s*\d+|PHẦN\s+[IVX]+\s*[—\-–]", fld_val):
                    mismatches.append(f"{jq['id']} leaked section header in {fld_name}: {fld_val}")

            # Ensure options >= 2 and exact match with XML options & bold status
            if len(jq["options"]) < 2 or len(jq["options"]) != len(xq["options"]):
                mismatches.append(f"{jq['id']} option count mismatch: {len(jq['options'])} vs {len(xq['options'])}")
            else:
                expected_opt_keys = [chr(ord("A") + k) for k in range(len(jq["options"]))]
                if [o["key"] for o in jq["options"]] != expected_opt_keys:
                    mismatches.append(f"{jq['id']} non-sequential option keys")
                for oi, (jo, xo) in enumerate(zip(jq["options"], xq["options"])):
                    if (
                        jo["key"] != xo["key"]
                        or jo["originalPrefix"] != xo["originalPrefix"]
                        or jo["text"] != xo["text"]
                        or jo["isCorrect"] != xo["isCorrect"]
                        or not jo["text"].strip()
                    ):
                        mismatches.append(f"{jq['id']} option {oi} mismatch: {jo} vs {xo}")

            corr_opts = [o["key"] for o in jq["options"] if o["isCorrect"]]
            if len(corr_opts) != 1 or jq["correctKey"] != corr_opts[0]:
                mismatches.append(f"{jq['id']} invalid correctKey={jq['correctKey']} / corr_opts={corr_opts}")

    qa.check(
        len(mismatches) == 0,
        f"Đối chiếu chi tiết từng trường của toàn bộ 528 câu hỏi ({total_chars_verified:,} ký tự) đạt 100% chính xác tuyệt đối",
        f"Phát hiện {len(mismatches)} lỗi lệch dữ liệu: {mismatches[:5]}",
    )
    qa.check(total_sets == 28, f"Tổng số bài tập toàn khóa đúng bằng 28 bài (thực tế: {total_sets})")

    # Specific special edge-case assertions required by spec
    ch5_qs = data_json["chapters"][4]["questions"]
    for qn in (1, 3, 4):
        q_item = ch5_qs[qn - 1]
        has_4_opts = len(q_item["options"]) == 4 and q_item["options"][0]["key"] == "A"
        not_swallowed = not re.search(r"\s[aA]\.\s", q_item["question"])
        qa.check(
            has_4_opts and not_swallowed,
            f"Edge-case Chương 5 Câu {qn}: Tách chuẩn xác lựa chọn 'a.' nằm chung dòng (đủ 4 lựa chọn A–D)",
        )

    ch6_q31 = data_json["chapters"][5]["questions"][30]
    qa.check(
        len(ch6_q31["options"]) == 3 and [o["key"] for o in ch6_q31["options"]] == ["A", "B", "C"] and ch6_q31["correctKey"] == "C",
        "Edge-case Chương 6 Câu 31: Giữ nguyên vẹn đúng 3 lựa chọn (A, B, C) và đáp án đúng C",
    )

    # Verify oMath equations preserved in Ch5 (Q2, Q3, Q5, Q11) and Ch6 (Q22)
    ch5_q2_exp = ch5_qs[1]["explanation"]
    ch5_q3_stem = ch5_qs[2]["question"]
    ch5_q5_exp = ch5_qs[4]["explanation"]
    ch5_q11_exp = ch5_qs[10]["explanation"]
    ch6_q22_exp = data_json["chapters"][5]["questions"][21]["explanation"]
    qa.check(
        "+5+8=+13 m" in ch5_q2_exp
        and "CO₂" in ch5_q3_stem
        and all(tok in ch5_q5_exp for tok in ("CO₂", "H₂O", "O₂"))
        and all(tok in ch5_q11_exp for tok in ("N₂", "O₂"))
        and "CO₂" in ch6_q22_exp,
        "Edge-case công thức <m:oMath>: Bảo toàn 100% công thức toán & hóa học (+5+8=+13 m, CO₂, H₂O, O₂, N₂ ở Ch5 Q2,3,5,11 & Ch6 Q22)",
    )


# ==============================================================================
# 3. STATIC SYNTAX, HTML, CSS & OFFLINE VERIFICATION
# ==============================================================================
VOID_HTML_TAGS = {
    "area", "base", "br", "col", "embed", "hr", "img", "input",
    "link", "meta", "param", "source", "track", "wbr",
}


class HTMLValidator(HTMLParser):
    def __init__(self):
        super().__init__()
        self.stack = []
        self.ids = []
        self.scripts = []
        self.links = []
        self.errors = []

    def handle_starttag(self, tag, attrs):
        ad = dict(attrs)
        if "id" in ad:
            self.ids.append(ad["id"])
        if tag == "script" and "src" in ad:
            self.scripts.append((ad["src"], self.getpos()[0]))
        if tag == "link" and "href" in ad:
            self.links.append(ad["href"])
        if tag not in VOID_HTML_TAGS:
            self.stack.append((tag, self.getpos()[0]))

    def handle_startendtag(self, tag, attrs):
        ad = dict(attrs)
        if "id" in ad:
            self.ids.append(ad["id"])
        if tag == "link" and "href" in ad:
            self.links.append(ad["href"])

    def handle_endtag(self, tag):
        if tag in VOID_HTML_TAGS:
            return
        if not self.stack or self.stack[-1][0] != tag:
            self.errors.append(f"Mismatched closing </{tag}> at line {self.getpos()[0]}")
        else:
            self.stack.pop()


def verify_static_frontend(qa: QAResultTracker):
    print("\n" + "=" * 78)
    print("PHẦN 2: KIỂM TRA CÚ PHÁP HTML / CSS / JS, OFFLINE 100% & ĐỒNG BỘ BIẾN MÀU")
    print("=" * 78)

    # 2A. Node --check syntax verification
    for js_file in ("data.js", "app.js"):
        res = subprocess.run(
            ["node", "--check", os.path.join(WORKSPACE, js_file)],
            capture_output=True,
            text=True,
            encoding="utf-8",
        )
        qa.check(res.returncode == 0, f"Cú pháp JavaScript hợp lệ (node --check {js_file} -> exit 0)", res.stderr)

    html_txt = open(os.path.join(WORKSPACE, "index.html"), encoding="utf-8").read()
    css_txt = open(os.path.join(WORKSPACE, "style.css"), encoding="utf-8").read()
    js_txt = open(os.path.join(WORKSPACE, "app.js"), encoding="utf-8").read()

    # 2B. HTML structure, script order & IDs
    hv = HTMLValidator()
    hv.feed(html_txt)
    dup_ids = [i for i in set(hv.ids) if hv.ids.count(i) > 1]
    qa.check(
        len(hv.errors) == 0 and len(hv.stack) == 0 and len(dup_ids) == 0,
        f"Cú pháp HTML5 hợp lệ: 0 thẻ lệch/thiếu đóng, {len(hv.ids)} ID duy nhất không trùng lặp",
        f"HTML errors={hv.errors}, unclosed={hv.stack}, dup_ids={dup_ids}",
    )

    script_names = [s[0].split("?")[0] for s in hv.scripts]
    qa.check(
        script_names == ["data.js", "theory_data.js", "mock_data.js", "app.js"],
        f"Thứ tự nhúng script chuẩn xác: {script_names} (<script src='data.js'>, 'theory_data.js', 'mock_data.js' đứng trước 'app.js')",
    )

    # Verify offline 100% (no http://, https://, // CDN or fetch/XMLHttpRequest)
    ext_refs = []
    for fn, txt in [("index.html", html_txt), ("style.css", css_txt), ("app.js", js_txt)]:
        found_urls = re.findall(r"(?:https?:)?//[a-zA-Z0-9.\-_]+", txt)
        # Exclude JS comments '// ...' by requiring a domain dot in protocol-relative match
        real_urls = [u for u in found_urls if u.startswith("http") or "." in u]
        if real_urls:
            ext_refs.append((fn, real_urls))
    has_network_api = bool(re.search(r"\bfetch\s*\(|\bXMLHttpRequest\b", js_txt))
    qa.check(
        len(ext_refs) == 0 and not has_network_api,
        "Hoạt động Offline 100% qua file://: Không gọi mạng ngoài, không CDN, không lỗi CORS",
        f"External refs={ext_refs}, network_api={has_network_api}",
    )

    # Verify all getElementById in app.js match index.html
    js_dom_ids = set(re.findall(r"getElementById\('([^']+)'\)", js_txt))
    missing_dom_ids = js_dom_ids - set(hv.ids)
    qa.check(
        len(missing_dom_ids) == 0,
        f"Đồng bộ 100% DOM ID giữa app.js và index.html ({len(js_dom_ids)}/{len(js_dom_ids)} ID khớp)",
        f"Missing IDs: {missing_dom_ids}",
    )

    # 2C. CSS syntax & Light/Dark variable parity
    css_no_comments = re.sub(r"/\*.*?\*/", "", css_txt, flags=re.S)
    brace_depth = 0
    brace_error = False
    for ch in css_no_comments:
        if ch == "{":
            brace_depth += 1
        elif ch == "}":
            brace_depth -= 1
            if brace_depth < 0:
                brace_error = True
                break
    qa.check(
        not brace_error and brace_depth == 0,
        f"Cú pháp CSS hợp lệ: Cân bằng ngoặc nhọn tuyệt đối ({css_no_comments.count('{')} cặp đóng/mở)",
    )

    root_m = re.search(r":root\s*\{([^}]+)\}", css_no_comments, re.S)
    dark_m = re.search(r'html\[data-theme="dark"\]\s*\{([^}]+)\}', css_no_comments, re.S)
    root_vars = set(re.findall(r"(--[a-zA-Z0-9_-]+)\s*:", root_m.group(1))) if root_m else set()
    dark_vars = set(re.findall(r"(--[a-zA-Z0-9_-]+)\s*:", dark_m.group(1))) if dark_m else set()
    used_vars = set(re.findall(r"var\((--[a-zA-Z0-9_-]+)", css_no_comments))
    undef_vars = used_vars - root_vars
    layout_only_vars = {"--font-sans", "--header-height", "--radius-sm", "--radius-md", "--radius-lg", "--radius-pill"}
    missing_dark_color_vars = (root_vars - layout_only_vars) - dark_vars

    qa.check(
        len(undef_vars) == 0 and len(missing_dark_color_vars) == 0,
        f"Biến màu CSS đầy đủ 100% ở cả Light Mode ({len(root_vars)} biến) và Dark Mode ({len(dark_vars)} biến màu/đổ bóng)",
        f"undef={undef_vars}, missing_dark={missing_dark_color_vars}",
    )


# ==============================================================================
# 4. AUTOMATED E2E NODE.JS DOM + LOCALSTORAGE TEST SUITE ON ALL 528 QUESTIONS
# ==============================================================================
NODE_E2E_SCRIPT = r"""
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');

const WORKSPACE = process.argv[2];
const htmlSource = fs.readFileSync(path.join(WORKSPACE, 'index.html'), 'utf8');
const dataJsSource = fs.readFileSync(path.join(WORKSPACE, 'data.js'), 'utf8');
const appJsSource = fs.readFileSync(path.join(WORKSPACE, 'app.js'), 'utf8');

// --- Minimal Full-Fidelity Browser DOM + Event + Selector Engine for E2E ---
const VOID_TAGS = new Set(['meta','link','input','br','hr','img','source','area','base','col','embed','param','track','wbr']);

function decodeEntities(str) {
  return String(str)
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&');
}

function encodeEntities(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

class ClassList {
  constructor(el) { this.el = el; }
  _set() {
    return new Set((this.el.className || '').split(/\s+/).filter(Boolean));
  }
  _sync(s) {
    this.el.className = Array.from(s).join(' ');
  }
  add(...tokens) { const s = this._set(); tokens.forEach(t => { if (t) s.add(t); }); this._sync(s); }
  remove(...tokens) { const s = this._set(); tokens.forEach(t => s.delete(t)); this._sync(s); }
  contains(t) { return this._set().has(t); }
  toggle(t, force) {
    const s = this._set();
    const shouldHave = force !== undefined ? Boolean(force) : !s.has(t);
    if (shouldHave) s.add(t); else s.delete(t);
    this._sync(s);
    return shouldHave;
  }
}

class VNode {
  constructor(nodeType, tagName, ownerDocument) {
    this.nodeType = nodeType; // 1=Element, 3=Text, 11=Fragment
    this.tagName = tagName ? tagName.toUpperCase() : '';
    this.ownerDocument = ownerDocument;
    this.parentNode = null;
    this.childNodes = [];
    this.attributes = new Map();
    this.listeners = new Map();
    this.style = {};
    this._dataset = {};
    this._hidden = false;
    this.disabled = false;
    this.checked = false;
    this.value = '';
    this.type = '';
    this.name = '';
    this.title = '';
    this.scrollCalled = 0;
    this.classList = new ClassList(this);

    this.dataset = new Proxy(this._dataset, {
      set: (target, prop, val) => {
        target[prop] = String(val);
        const attrName = 'data-' + String(prop).replace(/[A-Z]/g, m => '-' + m.toLowerCase());
        this.attributes.set(attrName, String(val));
        return true;
      },
      get: (target, prop) => target[prop]
    });
  }

  get id() { return this.attributes.get('id') || ''; }
  set id(v) {
    const old = this.attributes.get('id');
    if (old && this.ownerDocument && this.ownerDocument._idIndex.get(old) === this) {
      this.ownerDocument._idIndex.delete(old);
    }
    this.attributes.set('id', String(v));
    if (v && this._isConnected() && this.ownerDocument) {
      this.ownerDocument._idIndex.set(String(v), this);
    }
  }

  get className() { return this.attributes.get('class') || ''; }
  set className(v) { this.attributes.set('class', String(v)); }

  get hidden() { return this._hidden; }
  set hidden(v) {
    this._hidden = Boolean(v);
    if (this._hidden) this.attributes.set('hidden', '');
    else this.attributes.delete('hidden');
  }

  _isConnected() {
    let cur = this;
    while (cur) {
      if (cur === this.ownerDocument?.documentElement) return true;
      cur = cur.parentNode;
    }
    return false;
  }

  _registerSubtree(node) {
    if (!this.ownerDocument || !this._isConnected()) return;
    const walk = n => {
      if (n.nodeType === 1 && n.id) this.ownerDocument._idIndex.set(n.id, n);
      n.childNodes.forEach(walk);
    };
    walk(node);
  }

  _unregisterSubtree(node) {
    if (!this.ownerDocument) return;
    const walk = n => {
      if (n.nodeType === 1 && n.id && this.ownerDocument._idIndex.get(n.id) === n) {
        this.ownerDocument._idIndex.delete(n.id);
      }
      n.childNodes.forEach(walk);
    };
    walk(node);
  }

  setAttribute(k, v) {
    const key = k.toLowerCase();
    const val = String(v);
    if (key === 'id') { this.id = val; return; }
    if (key === 'class') { this.className = val; return; }
    if (key === 'hidden') { this._hidden = true; this.attributes.set('hidden', val); return; }
    if (key === 'disabled') { this.disabled = true; this.attributes.set('disabled', val); return; }
    if (key === 'checked') { this.checked = true; this.attributes.set('checked', val); return; }
    if (key === 'value') { this.value = val; }
    if (key === 'type') { this.type = val; }
    if (key === 'name') { this.name = val; }
    if (key.startsWith('data-')) {
      const camel = key.slice(5).replace(/-([a-z])/g, (_, c) => c.toUpperCase());
      this._dataset[camel] = val;
    }
    this.attributes.set(key, val);
  }

  getAttribute(k) {
    const key = k.toLowerCase();
    return this.attributes.has(key) ? this.attributes.get(key) : null;
  }

  appendChild(child) {
    if (child.nodeType === 11) { // DocumentFragment
      const copy = child.childNodes.slice();
      child.childNodes.length = 0;
      copy.forEach(c => this.appendChild(c));
      return child;
    }
    if (child.parentNode) child.parentNode.removeChild(child);
    child.parentNode = this;
    this.childNodes.push(child);
    this._registerSubtree(child);
    return child;
  }

  removeChild(child) {
    const idx = this.childNodes.indexOf(child);
    if (idx !== -1) {
      this._unregisterSubtree(child);
      this.childNodes.splice(idx, 1);
      child.parentNode = null;
    }
    return child;
  }

  replaceWith(newNode) {
    if (!this.parentNode) return;
    const parent = this.parentNode;
    const idx = parent.childNodes.indexOf(this);
    if (idx === -1) return;
    parent._unregisterSubtree(this);
    this.parentNode = null;
    if (newNode.parentNode) newNode.parentNode.removeChild(newNode);
    newNode.parentNode = parent;
    parent.childNodes[idx] = newNode;
    parent._registerSubtree(newNode);
  }

  get textContent() {
    if (this.nodeType === 3) return this.nodeValue || '';
    return this.childNodes.map(c => c.textContent).join('');
  }

  set textContent(val) {
    if (this.nodeType === 3) { this.nodeValue = String(val); return; }
    this.childNodes.slice().forEach(c => this.removeChild(c));
    if (val !== '' && val !== null && val !== undefined) {
      const tn = this.ownerDocument.createTextNode(String(val));
      this.appendChild(tn);
    }
  }

  get innerHTML() {
    return this.childNodes.map(c => c._serialize()).join('');
  }

  set innerHTML(html) {
    this.childNodes.slice().forEach(c => this.removeChild(c));
    if (!html) return;
    const frag = parseHTMLFragment(String(html), this.ownerDocument);
    this.appendChild(frag);
  }

  _serialize() {
    if (this.nodeType === 3) return encodeEntities(this.nodeValue || '');
    const tag = this.tagName.toLowerCase();
    let attrs = '';
    for (const [k, v] of this.attributes.entries()) {
      attrs += ` ${k}="${String(v).replace(/"/g, '&quot;')}"`;
    }
    if (VOID_TAGS.has(tag)) return `<${tag}${attrs}>`;
    return `<${tag}${attrs}>${this.innerHTML}</${tag}>`;
  }

  addEventListener(type, fn) {
    if (!this.listeners.has(type)) this.listeners.set(type, []);
    this.listeners.get(type).push(fn);
  }

  dispatchEvent(evt) {
    evt.target = evt.target || this;
    let cur = this;
    while (cur) {
      evt.currentTarget = cur;
      const list = cur.listeners.get(evt.type) || [];
      for (const fn of list.slice()) {
        fn.call(cur, evt);
      }
      if (evt.cancelBubble) break;
      cur = cur.parentNode;
    }
    return !evt.defaultPrevented;
  }

  click() {
    if (this.disabled) return;
    if (this.tagName === 'LABEL') {
      const inp = this.querySelector('input');
      if (inp && inp !== this) {
        inp.click();
        return;
      }
    }
    if (this.tagName === 'INPUT' && this.type === 'radio') {
      if (this.name && this.ownerDocument) {
        const radios = this.ownerDocument.querySelectorAll(`input[name="${this.name}"]`);
        radios.forEach(r => { r.checked = false; });
      }
      this.checked = true;
    }
    const evt = createEvent('click');
    this.dispatchEvent(evt);
  }

  focus() {
    if (this.ownerDocument) this.ownerDocument.activeElement = this;
  }

  select() {}

  scrollIntoView() {
    this.scrollCalled++;
    if (this.ownerDocument) this.ownerDocument._lastScrolledElement = this;
  }

  getBoundingClientRect() {
    return { top: 120, bottom: 400, left: 0, right: 800, width: 800, height: 280 };
  }

  _matchesSingleSelector(sel) {
    if (this.nodeType !== 1) return false;
    let s = sel.trim();
    if (!s) return false;

    // Pseudo :checked
    if (s.includes(':checked')) {
      if (!this.checked) return false;
      s = s.replace(':checked', '');
    }

    // Attribute selectors [attr="val"] or [attr]
    const attrRegex = /\[([a-zA-Z0-9_-]+)(?:="([^"]*)")?\]/g;
    let m;
    while ((m = attrRegex.exec(s)) !== null) {
      const aName = m[1].toLowerCase();
      const aVal = m[2];
      if (aVal !== undefined) {
        const curVal = aName === 'value' ? (this.value || this.getAttribute('value')) : this.getAttribute(aName);
        if (curVal !== aVal) return false;
      } else if (!this.attributes.has(aName)) {
        return false;
      }
    }
    s = s.replace(attrRegex, '');

    // ID #id
    const idMatch = s.match(/#([a-zA-Z0-9_-]+)/);
    if (idMatch) {
      if (this.id !== idMatch[1]) return false;
      s = s.replace(idMatch[0], '');
    }

    // Classes .cls1.cls2
    const clsMatches = s.match(/\.[a-zA-Z0-9_-]+/g);
    if (clsMatches) {
      for (const cm of clsMatches) {
        if (!this.classList.contains(cm.slice(1))) return false;
      }
      s = s.replace(/\.[a-zA-Z0-9_-]+/g, '');
    }

    // Remaining tag name
    if (s && s !== '*') {
      if (this.tagName !== s.toUpperCase()) return false;
    }
    return true;
  }

  _matchesSelectorChain(chainParts) {
    if (!this._matchesSingleSelector(chainParts[chainParts.length - 1])) return false;
    let cur = this.parentNode;
    for (let i = chainParts.length - 2; i >= 0; i--) {
      while (cur && !cur._matchesSingleSelector(chainParts[i])) {
        cur = cur.parentNode;
      }
      if (!cur) return false;
      cur = cur.parentNode;
    }
    return true;
  }

  querySelectorAll(selector) {
    const groups = selector.split(',').map(g => g.trim().split(/\s+/));
    const results = [];
    const walk = node => {
      for (const child of node.childNodes) {
        if (child.nodeType === 1) {
          if (groups.some(chain => child._matchesSelectorChain(chain))) {
            results.push(child);
          }
          walk(child);
        }
      }
    };
    walk(this);
    return results;
  }

  querySelector(selector) {
    return this.querySelectorAll(selector)[0] || null;
  }
}

function createEvent(type, props = {}) {
  return Object.assign(
    {
      type,
      defaultPrevented: false,
      cancelBubble: false,
      preventDefault() { this.defaultPrevented = true; },
      stopPropagation() { this.cancelBubble = true; }
    },
    props
  );
}

function parseHTMLFragment(html, doc) {
  const frag = doc.createDocumentFragment();
  let stack = [frag];
  // Remove HTML comments
  const cleaned = html.replace(/<!--[\s\S]*?-->/g, '');
  const tokenRe = /<\/([a-zA-Z0-9:-]+)\s*>|<([a-zA-Z0-9:-]+)((?:\s+[a-zA-Z0-9:_-]+(?:="[^"]*"|='[^']*'|[^\s/>]*))*)?\s*(\/?)>|([^<]+)/g;
  let match;
  while ((match = tokenRe.exec(cleaned)) !== null) {
    if (match[1]) {
      // Closing tag
      const closeTag = match[1].toUpperCase();
      for (let i = stack.length - 1; i >= 1; i--) {
        if (stack[i].tagName === closeTag) {
          stack.length = i;
          break;
        }
      }
    } else if (match[2]) {
      // Opening tag
      const tag = match[2].toLowerCase();
      const attrStr = match[3] || '';
      const selfClose = Boolean(match[4]) || VOID_TAGS.has(tag);
      const el = doc.createElement(tag);
      const attrRe = /([a-zA-Z0-9:_-]+)(?:="([^"]*)"|='([^']*)'|=([^\s/>]+))?/g;
      let am;
      while ((am = attrRe.exec(attrStr)) !== null) {
        const val = am[2] !== undefined ? am[2] : am[3] !== undefined ? am[3] : am[4] !== undefined ? am[4] : '';
        el.setAttribute(am[1], decodeEntities(val));
      }
      stack[stack.length - 1].appendChild(el);
      if (!selfClose) {
        stack.push(el);
      }
    } else if (match[5]) {
      const txt = decodeEntities(match[5]);
      stack[stack.length - 1].appendChild(doc.createTextNode(txt));
    }
  }
  return frag;
}

class MemoryStorage {
  constructor() { this.store = new Map(); }
  getItem(k) { return this.store.has(String(k)) ? this.store.get(String(k)) : null; }
  setItem(k, v) { this.store.set(String(k), String(v)); }
  removeItem(k) { this.store.delete(String(k)); }
  clear() { this.store.clear(); }
}

function bootAppEnvironment(sharedStorage) {
  const localStorage = sharedStorage || new MemoryStorage();

  const doc = {
    readyState: 'complete',
    _idIndex: new Map(),
    _lastScrolledElement: null,
    listeners: new Map(),
    documentElement: null,
    body: null,
    activeElement: null,
    createElement(tag) { return new VNode(1, tag, doc); },
    createTextNode(txt) {
      const n = new VNode(3, '#text', doc);
      n.nodeValue = String(txt);
      return n;
    },
    createDocumentFragment() { return new VNode(11, '#fragment', doc); },
    getElementById(id) { return doc._idIndex.get(String(id)) || null; },
    querySelector(sel) { return doc.documentElement.querySelector(sel); },
    querySelectorAll(sel) { return doc.documentElement.querySelectorAll(sel); },
    addEventListener(type, fn) {
      if (!doc.listeners.has(type)) doc.listeners.set(type, []);
      doc.listeners.get(type).push(fn);
    },
    dispatchEvent(evt) {
      evt.target = evt.target || doc.activeElement || doc.body;
      const list = doc.listeners.get(evt.type) || [];
      for (const fn of list.slice()) fn.call(doc, evt);
      return !evt.defaultPrevented;
    }
  };

  // Parse index.html without <script> tags first
  const htmlWithoutScripts = htmlSource.replace(/<script[\s\S]*?<\/script>/gi, '');
  const parsedRoot = parseHTMLFragment(htmlWithoutScripts, doc);
  const htmlEl = parsedRoot.childNodes.find(n => n.tagName === 'HTML');
  doc.documentElement = htmlEl;
  doc.body = htmlEl.querySelector('body');
  doc.activeElement = doc.body;

  // Populate initial ID index
  const indexAll = n => {
    if (n.nodeType === 1 && n.id) doc._idIndex.set(n.id, n);
    n.childNodes.forEach(indexAll);
  };
  indexAll(htmlEl);

  const winListeners = new Map();
  const win = {
    document: doc,
    localStorage,
    innerWidth: 1440,
    innerHeight: 900,
    scrollY: 0,
    scrollToCalls: 0,
    scrollTo() { win.scrollToCalls++; },
    matchMedia() { return { matches: false }; },
    addEventListener(type, fn) {
      if (!winListeners.has(type)) winListeners.set(type, []);
      winListeners.get(type).push(fn);
    },
    setTimeout(fn) { return 0; }, // Don't keep event loop alive for toast auto-dismiss
    clearTimeout() {}
  };
  win.window = win;

  const ctx = vm.createContext(Object.assign(win, {
    console,
    Date,
    Math,
    Number,
    String,
    Boolean,
    Array,
    Object,
    Map,
    Set,
    JSON,
    RegExp,
    Error
  }));

  // Execute inline theme bootstrap from index.html <head>
  const headInlineMatch = htmlSource.match(/<script>([\s\S]*?)<\/script>/i);
  if (headInlineMatch) {
    vm.runInContext(headInlineMatch[1], ctx);
  }

  // Execute data.js then app.js in exact index.html order
  vm.runInContext(dataJsSource, ctx);
  vm.runInContext(appJsSource, ctx);

  return { win, doc, localStorage, quizData: ctx.QUIZ_DATA };
}

function pressKey(doc, key, extra = {}) {
  const evt = createEvent('keydown', Object.assign({
    key,
    ctrlKey: false,
    altKey: false,
    metaKey: false
  }, extra));
  doc.dispatchEvent(evt);
  return evt;
}

// ============================================================================
// RUN ALL 7 E2E SCENARIOS
// ============================================================================
const report = [];

// --- SCENARIO 1: App Init, 6 Chapters & All 28 Sets (including remainder sets) ---
{
  const { doc, quizData } = bootAppEnvironment();
  assert.strictEqual(doc.getElementById('dataErrorBox').hidden, true, 'dataErrorBox must stay hidden');
  assert.strictEqual(doc.getElementById('globalProgressText').textContent, '0 / 528 câu (0%)');

  let chGroups = doc.getElementById('chapterListContainer').querySelectorAll('.chapter-group');
  assert.strictEqual(chGroups.length, 6, 'Must display 6 chapter groups');

  // Verify order 1 -> 6 and expand Chapters 2..6 (Ch 1 is already expanded by default)
  for (let i = 0; i < 6; i++) {
    const badge = chGroups[i].querySelector('.ch-num-badge').textContent;
    assert.strictEqual(badge, `Chương ${i + 1}`, `Chapter order mismatch at ${i}`);
    if (!chGroups[i].classList.contains('is-expanded')) {
      chGroups[i].querySelector('.chapter-toggle-btn').click();
      chGroups = doc.getElementById('chapterListContainer').querySelectorAll('.chapter-group');
    }
  }

  const allSetBtns = doc.getElementById('chapterListContainer').querySelectorAll('.set-item-btn');
  assert.strictEqual(allSetBtns.length, 28, `Expected 28 set buttons across 6 chapters, got ${allSetBtns.length}`);

  // Click through every single one of the 28 sets (including 10-question and 8-question remainder sets)
  const expectedCounts = [
    20,20,20,20,20,20,10, // Ch1
    20,20,20,20,20,       // Ch2
    20,20,20,20,20,20,    // Ch3
    20,20,20,20,20,10,    // Ch4
    20,8,                 // Ch5
    20,20                 // Ch6
  ];
  for (let s = 0; s < 28; s++) {
    const curSetBtns = doc.getElementById('chapterListContainer').querySelectorAll('.set-item-btn');
    curSetBtns[s].click();
    const pBtns = doc.getElementById('paletteGrid').querySelectorAll('.palette-btn');
    assert.strictEqual(pBtns.length, expectedCounts[s], `Set #${s + 1} palette count != ${expectedCounts[s]}`);
    assert.strictEqual(doc.getElementById('paletteTotalCount').textContent, String(expectedCounts[s]));
  }

  report.push('E2E #1 PASS: Khởi tạo 6 Chương theo đúng thứ tự 1->6 và duyệt thành công toàn bộ 28 Bài tập (kể cả bài lẻ 10 câu và 8 câu).');
}

// --- SCENARIO 2: Practice Mode (Correct & Wrong Selection, Instant Explanation, Single Retry) ---
{
  const { doc, quizData } = bootAppEnvironment();
  const q1 = quizData.chapters[0].questions[0];
  const q2 = quizData.chapters[0].questions[1];

  // Question 1: Pick CORRECT option
  const optBtns1 = doc.getElementById('questionsContainer').querySelectorAll('.option-btn');
  const rightIdx1 = q1.options.findIndex(o => o.key === q1.correctKey);
  optBtns1[rightIdx1].click();

  const card1After = doc.getElementById(`qcard-${q1.id}`);
  const gradedOpts1 = card1After.querySelectorAll('.option-btn');
  assert.ok(gradedOpts1[rightIdx1].classList.contains('state-correct-selected'), 'Correct pick must have state-correct-selected');
  assert.ok(gradedOpts1.every(b => b.classList.contains('is-locked')), 'All options must lock after answering');
  assert.ok(card1After.querySelector('.q-status-correct'), 'Card header must show q-status-correct');
  const exp1 = card1After.querySelector('.explanation-box .explanation-body');
  assert.ok(exp1, 'Explanation box must appear immediately on correct answer');
  assert.strictEqual(exp1.textContent, q1.explanation, 'Explanation text must match verbatim');

  // Test single question Retry button -> unlocks and hides explanation
  card1After.querySelector('.btn-retry-question').click();
  const card1Reset = doc.getElementById(`qcard-${q1.id}`);
  assert.strictEqual(card1Reset.querySelector('.explanation-box'), null, 'Explanation hidden after retry');
  assert.ok(card1Reset.querySelectorAll('.option-btn').every(b => !b.classList.contains('is-locked')));
  // Re-answer Q1 correctly
  card1Reset.querySelectorAll('.option-btn')[rightIdx1].click();

  // Move to Question 2: Pick WRONG option
  pressKey(doc, 'ArrowRight');
  const card2Before = doc.getElementById(`qcard-${q2.id}`);
  assert.ok(card2Before, 'Should navigate to Q2');
  const wrongIdx2 = q2.options.findIndex(o => o.key !== q2.correctKey);
  const rightIdx2 = q2.options.findIndex(o => o.key === q2.correctKey);
  card2Before.querySelectorAll('.option-btn')[wrongIdx2].click();

  const card2After = doc.getElementById(`qcard-${q2.id}`);
  const gradedOpts2 = card2After.querySelectorAll('.option-btn');
  assert.ok(gradedOpts2[wrongIdx2].classList.contains('state-wrong-selected'), 'Wrong pick must have state-wrong-selected (red)');
  assert.ok(gradedOpts2[rightIdx2].classList.contains('state-correct-reveal'), 'True answer must have state-correct-reveal (green)');
  assert.ok(card2After.querySelector('.q-status-wrong'), 'Card header must show q-status-wrong');
  const exp2 = card2After.querySelector('.explanation-box .explanation-body');
  assert.ok(exp2, 'Explanation box must appear immediately on wrong answer');
  assert.strictEqual(exp2.textContent, q2.explanation, 'Explanation text on wrong answer must match verbatim');

  report.push('E2E #2 PASS: Chế độ Luyện tập chấm đúng (xanh) / sai (đỏ + lộ đáp án xanh), khóa lựa chọn, hiện Giải thích chi tiết ngay lập tức & hỗ trợ Làm lại từng câu.');
}

// --- SCENARIO 3: Keyboard Shortcuts (1-4, A-D, Arrows, R) on 2-option, 3-option & Input Focus Protection ---
{
  const { doc, quizData } = bootAppEnvironment();

  // Find a 2-option True/False question in Ch 1 (e.g. Q91 -> Bài 5)
  const twoOptQ = quizData.chapters[0].questions.find(q => q.options.length === 2);
  assert.ok(twoOptQ, 'Dataset must contain 2-option True/False questions');
  const setIdxFor2Opt = Math.floor((twoOptQ.number - 1) / 20); // 0-based set button index in Ch1
  const ch1SetBtns = doc.getElementById('chapterListContainer').querySelectorAll('.set-item-btn');
  ch1SetBtns[setIdxFor2Opt].click();

  // Jump via palette to exact 2-option question
  const palBtn2Opt = doc.getElementById('paletteGrid').querySelector(`.palette-btn[data-qid="${twoOptQ.id}"]`);
  palBtn2Opt.click();
  assert.ok(doc.getElementById(`qcard-${twoOptQ.id}`), 'Must render the 2-option question');

  // Press 3, 4, C, D on 2-option question -> MUST NOT crash or select anything!
  for (const invalidKey of ['3', '4', 'c', 'C', 'd', 'D']) {
    pressKey(doc, invalidKey);
    const cardNow = doc.getElementById(`qcard-${twoOptQ.id}`);
    assert.ok(cardNow.querySelector('.q-status-unanswered'), `Key '${invalidKey}' must NOT answer a 2-option question`);
  }

  // Now press '2' -> selects option B, then press 'R' -> resets back to unanswered, then 'A' -> selects A!
  pressKey(doc, '2');
  assert.strictEqual(doc.getElementById(`qcard-${twoOptQ.id}`).querySelector('.q-status-unanswered'), null, 'Key 2 must answer 2-option question');
  pressKey(doc, 'r');
  assert.ok(doc.getElementById(`qcard-${twoOptQ.id}`).querySelector('.q-status-unanswered'), 'Key R must retry current question');
  pressKey(doc, 'a');
  assert.strictEqual(doc.getElementById(`qcard-${twoOptQ.id}`).querySelector('.q-status-unanswered'), null, 'Key A must select option A');

  // Test 3-option question: Chapter 6 Q31 (Bài 2, Câu 31)
  const chGroups = doc.getElementById('chapterListContainer').querySelectorAll('.chapter-group');
  chGroups[5].querySelector('.chapter-toggle-btn').click(); // Expand Ch 6
  const ch6Sets = doc.getElementById('chapterListContainer').querySelectorAll('.chapter-group')[5].querySelectorAll('.set-item-btn');
  ch6Sets[1].click(); // Ch 6 Bài 2 (Câu 21-40)
  doc.getElementById('paletteGrid').querySelector('.palette-btn[data-qid="c6-q31"]').click();

  pressKey(doc, '4');
  pressKey(doc, 'D');
  assert.ok(doc.getElementById('qcard-c6-q31').querySelector('.q-status-unanswered'), 'Key 4/D must NOT answer 3-option c6-q31');
  pressKey(doc, '3');
  assert.ok(doc.getElementById('qcard-c6-q31').querySelector('.q-status-correct'), 'Key 3 must select correct option C on c6-q31');

  // Move to unanswered c6-q32 and test typing inside Search <input> -> shortcuts MUST NOT hijack!
  pressKey(doc, 'ArrowRight');
  assert.ok(doc.getElementById('qcard-c6-q32').querySelector('.q-status-unanswered'));

  // Open search modal via Ctrl+K, focus searchInput, type '1', 'a', 'r', 'ArrowLeft'
  pressKey(doc, 'k', { ctrlKey: true });
  assert.strictEqual(doc.getElementById('searchModal').hidden, false, 'Ctrl+K must open search modal');
  const searchInput = doc.getElementById('searchInput');
  assert.strictEqual(doc.activeElement, searchInput, 'searchInput must receive focus');
  for (const k of ['1', '2', 'a', 'b', 'r', 'ArrowLeft', 'ArrowRight']) {
    pressKey(doc, k);
  }
  // Test ASCII formula search ("CO2" matching "CO₂" and "SiO2" matching "SiO₂")
  searchInput.value = 'CO2';
  searchInput.dispatchEvent(createEvent('input'));
  const co2Hits = doc.getElementById('searchResultsList').querySelectorAll('.search-hit-btn');
  assert.ok(co2Hits.length >= 3, `Searching 'CO2' should match CO₂ questions, got ${co2Hits.length}`);

  // Close search via Escape and confirm c6-q32 is STILL unanswered and active!
  pressKey(doc, 'Escape');
  assert.strictEqual(doc.getElementById('searchModal').hidden, true, 'Escape closes search modal');
  assert.ok(doc.getElementById('qcard-c6-q32').querySelector('.q-status-unanswered'), 'Typing inside <input> never triggered quiz shortcuts');

  // Also test when searchModal is closed but activeElement is an INPUT
  searchInput.focus();
  pressKey(doc, '1');
  assert.ok(doc.getElementById('qcard-c6-q32').querySelector('.q-status-unanswered'), 'Focused INPUT blocks shortcuts even outside modal');
  doc.body.focus();

  report.push('E2E #3 PASS: Phím tắt (1–4, A–D, ←, →, R, Ctrl+K, Esc) an toàn tuyệt đối trên câu 2 lựa chọn & 3 lựa chọn, không cướp phím khi gõ trong <input>, tìm kiếm hỗ trợ cả công thức hóa học.');
}

// --- SCENARIO 4: Question Palette (Numbering, Status Colors, Jump in Single & List Mode) ---
{
  const { doc, quizData } = bootAppEnvironment();
  const set1Qs = quizData.chapters[0].questions.slice(0, 20);

  // Answer Q1 right, Q2 wrong, leave Q3..Q20 unanswered
  const q1RightIdx = set1Qs[0].options.findIndex(o => o.key === set1Qs[0].correctKey);
  doc.getElementById(`qcard-${set1Qs[0].id}`).querySelectorAll('.option-btn')[q1RightIdx].click();

  pressKey(doc, 'ArrowRight');
  const q2WrongIdx = set1Qs[1].options.findIndex(o => o.key !== set1Qs[1].correctKey);
  doc.getElementById(`qcard-${set1Qs[1].id}`).querySelectorAll('.option-btn')[q2WrongIdx].click();

  const pBtns = doc.getElementById('paletteGrid').querySelectorAll('.palette-btn');
  assert.strictEqual(pBtns.length, 20);
  assert.strictEqual(pBtns[0].textContent, '1');
  assert.strictEqual(pBtns[19].textContent, '20');
  assert.ok(pBtns[0].classList.contains('is-correct'), 'Palette #1 must have is-correct');
  assert.ok(pBtns[1].classList.contains('is-wrong'), 'Palette #2 must have is-wrong');
  assert.ok(pBtns[2].classList.contains('is-unanswered'), 'Palette #3 must have is-unanswered');

  assert.strictEqual(doc.getElementById('paletteCorrectCount').textContent, '1');
  assert.strictEqual(doc.getElementById('paletteWrongCount').textContent, '1');
  assert.strictEqual(doc.getElementById('paletteUnansweredCount').textContent, '18');

  // Jump in Single Mode to #15
  pBtns[14].click();
  assert.ok(doc.getElementById(`qcard-${set1Qs[14].id}`), 'Single mode palette click #15 must render Q15');
  assert.ok(doc.getElementById('paletteGrid').querySelectorAll('.palette-btn')[14].classList.contains('is-current'));

  // Switch to List Mode ('Tất cả câu') and jump via Palette to #8
  doc.getElementById('btnViewList').click();
  const listCards = doc.getElementById('questionsContainer').querySelectorAll('.question-card');
  assert.strictEqual(listCards.length, 20, 'List mode must render all 20 question cards');

  doc.getElementById('paletteGrid').querySelectorAll('.palette-btn')[7].click();
  const card8 = doc.getElementById(`qcard-${set1Qs[7].id}`);
  assert.ok(card8.scrollCalled >= 1, 'List mode palette click #8 must scrollIntoView Q8 card');
  assert.ok(doc.getElementById('paletteGrid').querySelectorAll('.palette-btn')[7].classList.contains('is-current'));

  report.push('E2E #4 PASS: Question Palette hiển thị đúng ô 1–N, phân biệt chuẩn class chưa làm / đúng / sai, nhảy chính xác ở cả chế độ Từng câu (single) và Tất cả câu (list).');
}

// --- SCENARIO 5: localStorage Persistence across Reload + All 3 Reset Scopes ---
{
  const sharedStorage = new MemoryStorage();
  const env1 = bootAppEnvironment(sharedStorage);

  // Toggle Dark Mode
  env1.doc.getElementById('btnThemeToggle').click();
  assert.strictEqual(env1.doc.documentElement.getAttribute('data-theme'), 'dark');

  // Answer Q1 & Q2 in Ch1 Set 1, Q21 in Ch1 Set 2, and Q1 in Ch2 Set 1
  const ch1q1 = env1.quizData.chapters[0].questions[0];
  env1.doc.getElementById(`qcard-${ch1q1.id}`).querySelectorAll('.option-btn')[0].click();

  // Go to Ch1 Set 2
  env1.doc.getElementById('btnNextSet').click();
  const ch1q21 = env1.quizData.chapters[0].questions[20];
  env1.doc.getElementById(`qcard-${ch1q21.id}`).querySelectorAll('.option-btn')[0].click();

  // Go to Ch2 Set 1 & navigate to index 4 (Câu 5)
  const ch2Group = env1.doc.getElementById('chapterListContainer').querySelectorAll('.chapter-group')[1];
  ch2Group.querySelector('.chapter-toggle-btn').click();
  env1.doc.getElementById('chapterListContainer').querySelectorAll('.chapter-group')[1].querySelectorAll('.set-item-btn')[0].click();
  const ch2q1 = env1.quizData.chapters[1].questions[0];
  const ch2q1WrongIdx = ch2q1.options.findIndex(o => o.key !== ch2q1.correctKey);
  env1.doc.getElementById(`qcard-${ch2q1.id}`).querySelectorAll('.option-btn')[ch2q1WrongIdx].click();
  env1.doc.getElementById('paletteGrid').querySelectorAll('.palette-btn')[4].click();

  // SIMULATE FULL BROWSER RELOAD (F5) with same localStorage!
  const env2 = bootAppEnvironment(sharedStorage);
  assert.strictEqual(env2.doc.documentElement.getAttribute('data-theme'), 'dark', 'Dark mode restored after reload');
  assert.ok(env2.doc.getElementById('contextTitle').textContent.includes('Chương 2 — Bài 1'), 'Active chapter/set restored');
  assert.ok(env2.doc.getElementById('qcard-c2-q5'), 'Current question index (c2-q5) restored');
  assert.ok(env2.doc.getElementById('globalProgressText').textContent.startsWith('3 / 528 câu'), 'All 3 answers restored');

  // Test Reset Mode 1: Reset Current Set (even when filter 'wrong' was active!)
  env2.doc.getElementById('filterWrong').click();
  assert.ok(env2.doc.getElementById('qcard-c2-q1'), 'Filter wrong shows c2-q1');
  env2.doc.getElementById('btnQuickResetSet').click();
  assert.strictEqual(env2.doc.getElementById('resetModal').hidden, false);
  env2.doc.getElementById('btnConfirmReset').click();
  // Ch2 Set 1 cleared, filter automatically reset to 'all' so c2-q1 appears fresh, Ch1 answers intact (2 left)!
  assert.ok(env2.doc.getElementById('globalProgressText').textContent.startsWith('2 / 528 câu'), 'Reset set only cleared Ch2 Set 1');
  assert.ok(env2.doc.getElementById('qcard-c2-q1').querySelector('.q-status-unanswered'), 'Reset set restored fresh Q1 view without stuck empty filter');

  // Switch back to Ch1 Set 1 and test Reset Mode 2: Reset Current Chapter (Ch1 has 2 answers across Set 1 & Set 2)
  // Also answer 1 question in Ch2 first so we verify Ch2 survives Ch1 reset!
  env2.doc.getElementById('qcard-c2-q1').querySelectorAll('.option-btn')[0].click(); // Now total = 3 (2 in Ch1, 1 in Ch2)
  env2.doc.getElementById('chapterListContainer').querySelectorAll('.chapter-group')[0].querySelectorAll('.set-item-btn')[0].click();
  env2.doc.getElementById('btnOpenResetModal').click();
  env2.doc.getElementById('resetModal').querySelector('input[name="resetScope"][value="chapter"]').click();
  env2.doc.getElementById('btnConfirmReset').click();
  assert.ok(env2.doc.getElementById('globalProgressText').textContent.startsWith('1 / 528 câu'), 'Reset chapter cleared both sets of Ch1 while preserving Ch2');

  // Test Reset Mode 3: Reset All (Entire Course)
  env2.doc.getElementById('btnOpenResetModal').click();
  env2.doc.getElementById('resetModal').querySelector('input[name="resetScope"][value="all"]').click();
  env2.doc.getElementById('btnConfirmReset').click();
  assert.strictEqual(env2.doc.getElementById('globalProgressText').textContent, '0 / 528 câu (0%)', 'Reset all cleared entire course');

  report.push('E2E #5 PASS: localStorage tự động lưu & khôi phục 100% trạng thái sau khi tải lại trang (chương, bài, câu, đáp án, Sáng/Tối) & cả 3 chế độ Reset (Bài / Chương / Toàn bộ) hoạt động chính xác.');
}

// --- SCENARIO 6: Chapter Wrong Questions Review Mode (including > 20 Wrong Questions!) ---
{
  const sharedStorage = new MemoryStorage();
  const { doc, quizData } = bootAppEnvironment(sharedStorage);
  const ch1 = quizData.chapters[0];

  // Deliberately answer 35 questions WRONG across Bài 1 & Bài 2 of Chapter 1 (> 20 wrong questions!)
  // and 5 questions CORRECT in Bài 1 (so 15 wrong in Bài 1 + 20 wrong in Bài 2 = 35 wrong total!)
  doc.getElementById('btnViewList').click();

  // Bài 1: Q1..Q15 wrong, Q16..Q20 right
  for (let i = 0; i < 20; i++) {
    const q = ch1.questions[i];
    const card = doc.getElementById(`qcard-${q.id}`);
    const idx = i < 15
      ? q.options.findIndex(o => o.key !== q.correctKey)
      : q.options.findIndex(o => o.key === q.correctKey);
    card.querySelectorAll('.option-btn')[idx].click();
  }

  // Bài 2: Q21..Q40 all 20 wrong!
  doc.getElementById('btnNextSet').click();
  for (let i = 20; i < 40; i++) {
    const q = ch1.questions[i];
    const card = doc.getElementById(`qcard-${q.id}`);
    const wrongIdx = q.options.findIndex(o => o.key !== q.correctKey);
    card.querySelectorAll('.option-btn')[wrongIdx].click();
  }

  assert.strictEqual(doc.getElementById('btnChapterWrongReviewText').textContent, 'Ôn tập câu sai (35)');

  // Enter Chapter Wrong Review Mode!
  doc.getElementById('btnChapterWrongReview').click();
  assert.strictEqual(doc.getElementById('reviewModeBanner').hidden, false, 'Review banner must be visible');

  // Verify ALL 35 wrong questions are in Palette (NOT truncated at 20!) and rendered unlocked!
  const revPaletteBtns = doc.getElementById('paletteGrid').querySelectorAll('.palette-btn');
  assert.strictEqual(revPaletteBtns.length, 35, `Palette must show all 35 wrong questions (>20), got ${revPaletteBtns.length}`);
  assert.strictEqual(revPaletteBtns[34].textContent, '35', 'Last palette button must be numbered 35');

  const revCards = doc.getElementById('questionsContainer').querySelectorAll('.question-card');
  assert.strictEqual(revCards.length, 35, 'List view in Review Mode must display all 35 wrong questions');
  assert.ok(revCards.every(c => c.querySelectorAll('.option-btn').every(b => !b.classList.contains('is-locked'))), 'All 35 wrong questions must be unlocked for retry');

  // Re-answer 25 of the 35 wrong questions CORRECTLY, and 10 of them WRONG again
  const wrongQs = [...ch1.questions.slice(0, 15), ...ch1.questions.slice(20, 40)];
  for (let i = 0; i < 35; i++) {
    const q = wrongQs[i];
    const card = doc.getElementById(`qcard-${q.id}`);
    const pickIdx = i < 25
      ? q.options.findIndex(o => o.key === q.correctKey)
      : q.options.findIndex(o => o.key !== q.correctKey);
    card.querySelectorAll('.option-btn')[pickIdx].click();

    // Confirm question stays on screen with instant explanation!
    const updatedCard = doc.getElementById(`qcard-${q.id}`);
    assert.ok(updatedCard.querySelector('.explanation-box'), 'Explanation shown immediately in review mode');
  }

  // Global wrong count in Ch1 must immediately update from 35 -> 10 in localStorage & header!
  assert.strictEqual(doc.getElementById('btnRefilterWrong').textContent, 'Lọc lại các câu vẫn còn sai (10)');
  const savedAfterPass1 = JSON.parse(sharedStorage.getItem('ge1013_quiz_state_v1'));
  const globalWrongLeft = ch1.questions.filter(q => savedAfterPass1.answers[q.id] && !savedAfterPass1.answers[q.id].isCorrect).length;
  assert.strictEqual(globalWrongLeft, 10, 'localStorage must immediately persist updated correct/wrong answers');

  // Click 'Lọc lại các câu vẫn còn sai (10)' -> narrows review session to 10 questions!
  doc.getElementById('btnRefilterWrong').click();
  assert.strictEqual(doc.getElementById('paletteGrid').querySelectorAll('.palette-btn').length, 10);

  // Fix remaining 10 wrong questions!
  const remaining10 = wrongQs.slice(25);
  for (const q of remaining10) {
    const card = doc.getElementById(`qcard-${q.id}`);
    const rightIdx = q.options.findIndex(o => o.key === q.correctKey);
    card.querySelectorAll('.option-btn')[rightIdx].click();
  }
  assert.strictEqual(doc.getElementById('btnRefilterWrong').textContent, 'Lọc lại các câu vẫn còn sai (0)');

  // Click refilter again -> celebration empty state -> exit review mode smoothly!
  doc.getElementById('btnRefilterWrong').click();
  assert.ok(doc.getElementById('questionsContainer').querySelector('.empty-state-card'), 'Celebration state shown when 0 wrong left');
  doc.getElementById('btnExitReviewMode').click();
  assert.strictEqual(doc.getElementById('reviewModeBanner').hidden, true, 'Exited review mode cleanly');
  assert.strictEqual(doc.getElementById('btnChapterWrongReview').disabled, true, 'Wrong review button disabled when 0 wrong left');

  report.push('E2E #6 PASS: Chế độ Ôn tập câu sai xử lý hoàn hảo cả trường hợp > 20 câu sai (test thực tế 35 câu sai trên Palette & danh sách), mở khóa làm lại, chấm & cập nhật localStorage tức thì, lọc lại câu còn sai và thoát mượt mà.');
}

// --- SCENARIO 7: Verbatim Rendering & Safe HTML Escaping across ALL 528 Questions ---
{
  const { doc, quizData } = bootAppEnvironment();
  doc.getElementById('btnViewList').click();

  let verifiedQuestions = 0;
  let verifiedOptions = 0;
  let angleBracketCount = 0;
  let chemFormulaCount = 0;

  let chGroups = doc.getElementById('chapterListContainer').querySelectorAll('.chapter-group');
  for (let c = 0; c < 6; c++) {
    if (!chGroups[c].classList.contains('is-expanded')) {
      chGroups[c].querySelector('.chapter-toggle-btn').click();
      chGroups = doc.getElementById('chapterListContainer').querySelectorAll('.chapter-group');
    }
    const chObj = quizData.chapters[c];
    const setBtns = chGroups[c].querySelectorAll('.set-item-btn');

    for (let s = 0; s < setBtns.length; s++) {
      // Re-query because renderSidebar recreates set buttons
      const curSetBtn = doc.getElementById('chapterListContainer').querySelectorAll('.chapter-group')[c].querySelectorAll('.set-item-btn')[s];
      curSetBtn.click();

      const setObj = chObj.sets[s];
      for (const qid of setObj.questionIds) {
        const q = chObj.questions.find(item => item.id === qid);
        let card = doc.getElementById(`qcard-${qid}`);
        assert.ok(card, `Missing rendered card for ${qid}`);

        // Answer the question so its explanation box is ALSO rendered & verified!
        card.querySelectorAll('.option-btn')[0].click();
        card = doc.getElementById(`qcard-${qid}`);

        const stemEl = card.querySelector('.q-stem');
        assert.strictEqual(stemEl.textContent, q.question, `Stem text mismatch in ${qid}`);
        if (q.question.includes('<') || q.question.includes('>')) {
          angleBracketCount++;
          assert.strictEqual(stemEl.childNodes.every(n => n.nodeType === 3), true, `Unescaped HTML element injected in stem of ${qid}`);
          if (q.question.includes('<')) assert.ok(stemEl.innerHTML.includes('&lt;'), `< not escaped in ${qid}`);
          if (q.question.includes('>')) assert.ok(stemEl.innerHTML.includes('&gt;'), `> not escaped in ${qid}`);
        }

        const optBodyEls = card.querySelectorAll('.option-body');
        assert.strictEqual(optBodyEls.length, q.options.length, `Option count mismatch in ${qid}`);
        q.options.forEach((opt, idx) => {
          assert.strictEqual(optBodyEls[idx].textContent, opt.text, `Option ${opt.key} text mismatch in ${qid}`);
          if (opt.text.includes('<') || opt.text.includes('>')) {
            angleBracketCount++;
            assert.strictEqual(optBodyEls[idx].childNodes.every(n => n.nodeType === 3), true, `Unescaped HTML in option of ${qid}`);
            if (opt.text.includes('<')) assert.ok(optBodyEls[idx].innerHTML.includes('&lt;'), `< not escaped in option of ${qid}`);
            if (opt.text.includes('>')) assert.ok(optBodyEls[idx].innerHTML.includes('&gt;'), `> not escaped in option of ${qid}`);
          }
          verifiedOptions++;
        });

        const expEl = card.querySelector('.explanation-body');
        assert.ok(expEl, `Missing explanation element in ${qid}`);
        assert.strictEqual(expEl.textContent, q.explanation, `Explanation text mismatch in ${qid}`);
        if (q.explanation.includes('<') || q.explanation.includes('>')) {
          angleBracketCount++;
          assert.strictEqual(expEl.childNodes.every(n => n.nodeType === 3), true, `Unescaped HTML in explanation of ${qid}`);
          if (q.explanation.includes('<')) assert.ok(expEl.innerHTML.includes('&lt;'), `< not escaped in explanation of ${qid}`);
          if (q.explanation.includes('>')) assert.ok(expEl.innerHTML.includes('&gt;'), `> not escaped in explanation of ${qid}`);
        }

        const combined = q.question + ' ' + q.options.map(o => o.text).join(' ') + ' ' + q.explanation;
        if (/(SiO₂|CaCO₃|Fe³⁺|¹⁴C|CO₂|H₂O)/.test(combined)) chemFormulaCount++;

        verifiedQuestions++;
      }
    }
  }

  assert.strictEqual(verifiedQuestions, 528, `Must render and verify all 528 questions, got ${verifiedQuestions}`);
  assert.strictEqual(angleBracketCount, 9, `Expected all 9 angle-bracket fields (< 15°, <55°, <70%, >90%, etc.), got ${angleBracketCount}`);
  assert.ok(chemFormulaCount >= 30, `Expected >=30 chemical formula questions, got ${chemFormulaCount}`);

  report.push(`E2E #7 PASS: Render thực tế toàn bộ ${verifiedQuestions}/528 câu hỏi (${verifiedOptions} lựa chọn & 528 lời giải thích) — khớp 100% từng ký tự, an toàn escape HTML tuyệt đối trên ${angleBracketCount} trường chứa '<'/'>' và ${chemFormulaCount} câu chứa ký hiệu hóa học/đồng vị.`);
}

console.log(JSON.stringify({ ok: true, report }));
"""


def verify_e2e_dom_runtime(qa: QAResultTracker):
    print("\n" + "=" * 78)
    print("PHẦN 3: KIỂM THỬ TỰ ĐỘNG E2E LOGIC & DOM TRÊN TOÀN BỘ 528 CÂU HỎI THẬT (NODE.JS)")
    print("=" * 78)

    res = subprocess.run(
        ["node", "-", WORKSPACE],
        input=NODE_E2E_SCRIPT,
        capture_output=True,
        text=True,
        encoding="utf-8",
    )
    if res.returncode != 0:
        qa.fail(f"Node.js E2E test suite failed (exit {res.returncode}):\n{res.stderr}\n{res.stdout}")
        return

    payload = json.loads(res.stdout.strip().splitlines()[-1])
    for line in payload.get("report", []):
        qa.ok(line)


# ==============================================================================
# MAIN RUNNER
# ==============================================================================
def main():
    qa = QAResultTracker()
    verify_docx_safety_and_data(qa)
    verify_static_frontend(qa)
    verify_e2e_dom_runtime(qa)

    print("\n" + "=" * 78)
    print("TỔNG KẾT KIỂM ĐỊNH CHẤT LƯỢNG (QA SUMMARY)")
    print("=" * 78)
    print(f"  - Tổng hạng mục PASS : {len(qa.passed)}")
    print(f"  - Tổng cảnh báo WARN : {len(qa.warnings)}")
    print(f"  - Tổng lỗi FAIL      : {len(qa.errors)}")

    if qa.errors or qa.warnings:
        print("\n[RESULT] QA FAILED — Vui lòng xem chi tiết bên trên.")
        sys.exit(1)

    print("\n[RESULT] 100% PASS (0 LỖI, 0 CẢNH BÁO) — ĐẠT CHUẨN CHÍNH XÁC TUYỆT ĐỐI!")


if __name__ == "__main__":
    main()
