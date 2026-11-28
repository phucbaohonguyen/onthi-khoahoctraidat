import json
import math
import os
import re
import sys
import docx

sys.stdout.reconfigure(encoding="utf-8")

WORKSPACE = r"d:\HK261\Khoa học trái đất\OnThi_KhoaHocTraiDat"
SET_SIZE = 20

W_NS = "{http://schemas.openxmlformats.org/wordprocessingml/2006/main}"
M_NS = "{http://schemas.openxmlformats.org/officeDocument/2006/math}"

SUB_MAP = str.maketrans("0123456789+-=()", "₀₁₂₃₄₅₆₇₈₉₊₋₌₍₎")
SUP_MAP = str.maketrans("0123456789+-=()", "⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁼⁽⁾")

FALLBACK_SUBTITLES = {
    1: "Quy chế GE1013, Khoáng vật, Cấu tạo Trái Đất & Kiến tạo mảng",
    2: "Động đất, Sóng thần, Phong hóa & Đá magma",
    3: "Đá trầm tích, Đá biến chất & Niên đại địa chất",
    4: "Nước trên bề mặt, Nước dưới đất, Biến dạng vỏ Trái Đất & Trượt lở đất",
    5: "Bản đồ địa hình, Khí quyển & Khí hậu",
    6: "Kinh tế tuần hoàn & Bảo vệ môi trường",
}


def render_omath(om_el):
    """Convert Word Office Math (<m:oMath>) XML element into verbatim Unicode string."""
    parts = []
    for child in om_el:
        tag = child.tag.split("}")[-1]
        if tag == "r":
            t_els = child.findall(f".//{M_NS}t")
            parts.append("".join(t.text or "" for t in t_els))
        elif tag == "sSub":
            e_el = child.find(f"{M_NS}e")
            sub_el = child.find(f"{M_NS}sub")
            base = render_omath(e_el) if e_el is not None else ""
            sub = render_omath(sub_el) if sub_el is not None else ""
            parts.append(base + sub.translate(SUB_MAP))
        elif tag == "sSup":
            e_el = child.find(f"{M_NS}e")
            sup_el = child.find(f"{M_NS}sup")
            base = render_omath(e_el) if e_el is not None else ""
            sup = render_omath(sup_el) if sup_el is not None else ""
            parts.append(base + sup.translate(SUP_MAP))
        elif tag == "sSubSup":
            e_el = child.find(f"{M_NS}e")
            sub_el = child.find(f"{M_NS}sub")
            sup_el = child.find(f"{M_NS}sup")
            base = render_omath(e_el) if e_el is not None else ""
            sub = render_omath(sub_el) if sub_el is not None else ""
            sup = render_omath(sup_el) if sup_el is not None else ""
            parts.append(base + sub.translate(SUB_MAP) + sup.translate(SUP_MAP))
        else:
            t_els = child.findall(f".//{M_NS}t")
            parts.append("".join(t.text or "" for t in t_els))
    return "".join(parts).replace("\xa0", " ")


def get_para_segments(p):
    """
    Extract ordered list of (text, is_bold) segments from a paragraph,
    preserving <w:r> formatting (bold, subscript, superscript, line breaks)
    and inline <m:oMath> / <m:oMathPara> equations.
    """
    segs = []
    style_bold = bool(p.style and p.style.font and p.style.font.bold)

    for child in p._element:
        tag = child.tag.split("}")[-1]
        if tag == "r":
            rPr = child.find(f"{W_NS}rPr")
            va = None
            is_b = style_bold
            if rPr is not None:
                va_el = rPr.find(f"{W_NS}vertAlign")
                if va_el is not None:
                    va = va_el.get(f"{W_NS}val")
                b_el = rPr.find(f"{W_NS}b")
                if b_el is not None:
                    val = b_el.get(f"{W_NS}val")
                    is_b = val not in ("0", "false", "off")
            parts = []
            for sub_el in child:
                stag = sub_el.tag.split("}")[-1]
                if stag == "t":
                    parts.append(sub_el.text or "")
                elif stag == "br":
                    parts.append("\n")
                elif stag == "tab":
                    parts.append("\t")
            txt = "".join(parts)
            if va == "subscript":
                txt = txt.translate(SUB_MAP)
            elif va == "superscript":
                txt = txt.translate(SUP_MAP)
            if txt:
                segs.append((txt, is_b))
        elif tag == "oMath":
            mtxt = render_omath(child)
            if mtxt:
                segs.append((mtxt, False))
        elif tag == "oMathPara":
            for om in child.findall(f".//{M_NS}oMath"):
                mtxt = render_omath(om)
                if mtxt:
                    segs.append((mtxt, False))
    return segs


def is_segment_range_bold(segs, start_idx=0):
    """Determine if non-whitespace characters from start_idx onward are predominantly bold."""
    bold_chars = 0
    total_chars = 0
    cur_pos = 0
    for stxt, sbold in segs:
        s_start = cur_pos
        s_end = cur_pos + len(stxt)
        cur_pos = s_end
        if s_end <= start_idx:
            continue
        slice_txt = stxt[max(0, start_idx - s_start):]
        for ch in slice_txt:
            if not ch.isspace():
                total_chars += 1
                if sbold:
                    bold_chars += 1
    return total_chars > 0 and (bold_chars / total_chars) > 0.5


def discover_quiz_files(workspace):
    """Discover and sort quiz .docx files from Chapter 1 to Chapter 6."""
    discovered = []
    for entry in os.listdir(workspace):
        if entry.startswith("~$") or not entry.lower().endswith(".docx"):
            continue
        m = re.search(r"quiz\s*(\d+)", entry, re.IGNORECASE)
        if m:
            ch_num = int(m.group(1))
            discovered.append((ch_num, entry))
    discovered.sort(key=lambda x: x[0])
    return discovered


def extract_subtitle(ch_num, header_summary):
    """Extract chapter topic subtitle from headerSummary parentheses or fallback map."""
    if header_summary:
        m = re.search(r"Đúng/Sai\s*\(([^)]+)\)", header_summary)
        if m:
            return m.group(1).strip()
        m2 = re.search(r"\(([^)]+)\)", header_summary)
        if m2 and "GE1013" not in m2.group(1):
            return m2.group(1).strip()
    return FALLBACK_SUBTITLES.get(ch_num, f"Chuyên đề Chương {ch_num}")


def parse_chapter_docx(ch_num, filename, workspace):
    filepath = os.path.join(workspace, filename)
    with open(filepath, "rb") as f:
        doc = docx.Document(f)

    re_sec = re.compile(r"^(?:PHẦN\s+[IVX]+\s*[—\-–]\s*)?CÂU\s+\d+\s*[–\-]\s*\d+", re.UNICODE)
    re_q = re.compile(r"^(Câu\s+(\d+)\s*(.*?)):\s*(.*)$", re.DOTALL)
    re_opt = re.compile(r"^([a-dA-D]\.)\s*(.*)$", re.DOTALL)
    re_exp = re.compile(r"^Giải\s*thích\s*:\s*(.*)$", re.DOTALL)

    header_lines = []
    questions = []
    cur_q = None
    cur_section = ""
    in_explanation = False

    def finalize_question(q_dict):
        if q_dict is None:
            return
        correct_opts = [opt["key"] for opt in q_dict["options"] if opt["isCorrect"]]
        if len(correct_opts) != 1:
            raise ValueError(
                f"Chapter {ch_num} ({filename}) Q{q_dict['number']} has {len(correct_opts)} correct options: {correct_opts}"
            )
        q_dict["correctKey"] = correct_opts[0]
        questions.append(q_dict)

    for pi, p in enumerate(doc.paragraphs):
        segs = get_para_segments(p)
        raw_full = "".join(t for t, _ in segs)
        txt = raw_full.strip()
        if not txt:
            continue

        # 1. Section header (e.g., CÂU 1–20, PHẦN I — CÂU 1–20, CÂU 1–20 (ĐỘNG ĐẤT & SÓNG THẦN))
        if re_sec.match(txt):
            cur_section = txt
            in_explanation = False
            continue

        # 2. Question start (case-sensitive 'Câu' so 'CÂU 1–20' is never confused)
        mq = re_q.match(txt)
        if mq and not txt.startswith("CÂU "):
            finalize_question(cur_q)
            in_explanation = False

            full_label = mq.group(1).strip()
            q_num = int(mq.group(2))
            raw_note = mq.group(3).strip()
            clean_note = re.sub(r"^[—\-–:\s]+", "", raw_note).strip()
            q_body = mq.group(4).strip()

            cur_q = {
                "id": f"c{ch_num}-q{q_num}",
                "chapterNumber": ch_num,
                "number": q_num,
                "label": full_label,
                "note": clean_note,
                "section": cur_section,
                "question": q_body,
                "options": [],
                "correctKey": "",
                "explanation": "",
            }

            # Check if option 'a.' is inline on the same paragraph as the question
            m_inl = re.search(r"^(.*?)(?:\s+|\n)([aA]\.)\s+(.*)$", q_body, re.DOTALL)
            if m_inl:
                cur_q["question"] = m_inl.group(1).strip()
                opt_prefix = m_inl.group(2)
                opt_text = m_inl.group(3).strip()
                opt_pos = raw_full.rfind(opt_prefix)
                opt_bold = is_segment_range_bold(segs, start_idx=max(0, opt_pos))
                cur_q["options"].append({
                    "key": opt_prefix[0].upper(),
                    "originalPrefix": opt_prefix,
                    "text": opt_text,
                    "isCorrect": opt_bold,
                })
            continue

        # 3. Document header lines before the first question
        if cur_q is None:
            header_lines.append(txt)
            continue

        # 4. Option paragraph (a., b., c., d. or A., B., C., D.)
        mopt = re_opt.match(txt)
        if mopt and not in_explanation:
            opt_prefix = mopt.group(1)
            opt_text = mopt.group(2).strip()
            opt_bold = is_segment_range_bold(segs, start_idx=0)
            cur_q["options"].append({
                "key": opt_prefix[0].upper(),
                "originalPrefix": opt_prefix,
                "text": opt_text,
                "isCorrect": opt_bold,
            })
            continue

        # 5. Explanation paragraph
        mexp = re_exp.match(txt)
        if mexp:
            exp_body = mexp.group(1).strip()
            if cur_q["explanation"]:
                cur_q["explanation"] += "\n" + exp_body
            else:
                cur_q["explanation"] = exp_body
            in_explanation = True
            continue

        # 6. Continuation paragraph (either multi-line explanation or multi-line question)
        if in_explanation:
            cur_q["explanation"] = (cur_q["explanation"] + "\n" + txt).strip()
        elif not cur_q["options"]:
            cur_q["question"] = (cur_q["question"] + "\n" + txt).strip()
        else:
            raise ValueError(f"Unexpected paragraph at P{pi} in {filename}: {txt}")

    finalize_question(cur_q)

    header_title = header_lines[0] if len(header_lines) >= 1 else ""
    header_summary = "\n".join(header_lines[1:]) if len(header_lines) >= 2 else ""
    subtitle = extract_subtitle(ch_num, header_summary)

    # Build sets of up to SET_SIZE (20) questions
    sets = []
    total_q = len(questions)
    num_sets = math.ceil(total_q / SET_SIZE) if total_q > 0 else 0
    for s_idx in range(num_sets):
        chunk = questions[s_idx * SET_SIZE : (s_idx + 1) * SET_SIZE]
        start_q = chunk[0]["number"]
        end_q = chunk[-1]["number"]
        range_label = f"Câu {start_q}" if start_q == end_q else f"Câu {start_q}–{end_q}"
        sets.append({
            "setIndex": s_idx + 1,
            "title": f"Bài {s_idx + 1}",
            "rangeLabel": range_label,
            "startQuestion": start_q,
            "endQuestion": end_q,
            "questionIds": [q["id"] for q in chunk],
        })

    return {
        "id": f"chapter-{ch_num}",
        "chapterNumber": ch_num,
        "title": f"Chương {ch_num}",
        "subtitle": subtitle,
        "headerTitle": header_title,
        "headerSummary": header_summary,
        "sourceFile": filename,
        "questionCount": total_q,
        "sets": sets,
        "questions": questions,
    }


def validate_dataset(data):
    assert data["totalChapters"] == 6, f"Expected 6 chapters, got {data['totalChapters']}"
    assert len(data["chapters"]) == 6, "Chapters list length != 6"

    seen_global_ids = set()
    computed_total = 0

    for expected_ch, ch in enumerate(data["chapters"], 1):
        assert ch["chapterNumber"] == expected_ch, f"Chapter order mismatch: {ch['chapterNumber']} != {expected_ch}"
        qs = ch["questions"]
        assert ch["questionCount"] == len(qs) and len(qs) > 0, f"Invalid questionCount in Chapter {expected_ch}"
        computed_total += len(qs)

        # Validate sets cover 100% of questions in exact order with max 20 per set
        flat_set_qids = []
        for s_i, s_obj in enumerate(ch["sets"], 1):
            assert s_obj["setIndex"] == s_i
            qids = s_obj["questionIds"]
            assert 1 <= len(qids) <= SET_SIZE, f"Invalid set size {len(qids)} in Chapter {expected_ch} Set {s_i}"
            if s_i < len(ch["sets"]):
                assert len(qids) == SET_SIZE, f"Non-final set {s_i} in Chapter {expected_ch} has {len(qids)} != {SET_SIZE}"
            flat_set_qids.extend(qids)

        actual_qids = [q["id"] for q in qs]
        assert flat_set_qids == actual_qids, f"Set questionIds mismatch in Chapter {expected_ch}"

        for idx_q, q in enumerate(qs, 1):
            assert q["number"] == idx_q, f"Non-sequential question number in Ch{expected_ch}: {q['number']} != {idx_q}"
            assert q["id"] not in seen_global_ids, f"Duplicate question ID: {q['id']}"
            seen_global_ids.add(q["id"])
            assert q["question"].strip() != "", f"Empty question text in {q['id']}"
            assert q["explanation"].strip() != "", f"Empty explanation in {q['id']}"
            # Ensure no dropped oMath placeholders like '()' or '  ' before punctuation
            assert "()" not in q["explanation"], f"Possible empty parens from lost oMath in {q['id']}: {q['explanation']}"
            assert ": ." not in q["explanation"], f"Possible lost equation in {q['id']}: {q['explanation']}"

            opts = q["options"]
            assert len(opts) >= 2, f"Fewer than 2 options in {q['id']}"
            expected_keys = [chr(ord("A") + i) for i in range(len(opts))]
            actual_keys = [o["key"] for o in opts]
            assert actual_keys == expected_keys, f"Option keys mismatch in {q['id']}: {actual_keys} != {expected_keys}"
            for o in opts:
                assert o["text"].strip() != "", f"Empty option text in {q['id']} option {o['key']}"
            correct_keys = [o["key"] for o in opts if o["isCorrect"]]
            assert len(correct_keys) == 1, f"Expected 1 correct option in {q['id']}, got {correct_keys}"
            assert q["correctKey"] == correct_keys[0], f"correctKey mismatch in {q['id']}"

    assert data["totalQuestions"] == computed_total, "totalQuestions mismatch"


def main():
    quiz_files = discover_quiz_files(WORKSPACE)
    print(f"Discovered {len(quiz_files)} quiz files:")
    for ch_num, fname in quiz_files:
        print(f"  Chapter {ch_num}: {fname}")

    chapters = []
    for ch_num, fname in quiz_files:
        ch_data = parse_chapter_docx(ch_num, fname, WORKSPACE)
        chapters.append(ch_data)

    total_questions = sum(ch["questionCount"] for ch in chapters)
    dataset = {
        "courseTitle": "Khoa học Trái Đất (GE1013)",
        "setSize": SET_SIZE,
        "totalChapters": len(chapters),
        "totalQuestions": total_questions,
        "chapters": chapters,
    }

    validate_dataset(dataset)
    print("\nValidation PASSED 100%!")

    json_path = os.path.join(WORKSPACE, "data.json")
    js_path = os.path.join(WORKSPACE, "data.js")

    json_str = json.dumps(dataset, ensure_ascii=False, indent=2)
    with open(json_path, "w", encoding="utf-8") as f_json:
        f_json.write(json_str + "\n")

    with open(js_path, "w", encoding="utf-8") as f_js:
        f_js.write(f"window.QUIZ_DATA = {json_str};\n")

    print(f"\nExported successfully:")
    print(f"  - {json_path} ({os.path.getsize(json_path):,} bytes)")
    print(f"  - {js_path} ({os.path.getsize(js_path):,} bytes)")
    print(f"\nSummary by Chapter (Total = {total_questions} questions):")
    for ch in chapters:
        set_desc = ", ".join(f"{s['title']} ({s['rangeLabel']}: {len(s['questionIds'])} câu)" for s in ch["sets"])
        print(f"  - {ch['title']} [{ch['sourceFile']}]: {ch['questionCount']} câu | {len(ch['sets'])} bài -> {set_desc}")


if __name__ == "__main__":
    main()
