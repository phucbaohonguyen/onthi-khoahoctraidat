import os
import re
import sys
import docx

sys.stdout.reconfigure(encoding='utf-8')

WORKSPACE = r"d:\HK261\Khoa học trái đất\OnThi_KhoaHocTraiDat"
FILES = [
    "quiz 1 (Gemini).docx",
    "quiz 2 ( Gemnini).docx",
    "quiz 3 (gemini).docx",
    "Quiz 4 (Gemini).docx",
    "quiz 5 (Gemini).docx",
    "quiz 6 (Gemini).docx",
]

W_NS = "{http://schemas.openxmlformats.org/wordprocessingml/2006/main}"
M_NS = "{http://schemas.openxmlformats.org/officeDocument/2006/math}"

SUB_MAP = str.maketrans("0123456789+-=()", "₀₁₂₃₄₅₆₇₈₉₊₋₌₍₎")
SUP_MAP = str.maketrans("0123456789+-=()", "⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁼⁽⁾")


def render_omath(om_el):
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
    """Return list of (text, is_bold) in exact document order, including oMath and sub/sup."""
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


def main():
    re_sec = re.compile(r"^(?:PHẦN\s+[IVX]+\s*[—\-–]\s*)?CÂU\s+\d+\s*[–\-]\s*\d+", re.UNICODE)
    re_q = re.compile(r"^(Câu\s+(\d+)\s*(.*?)):\s*(.*)$", re.DOTALL)
    re_opt = re.compile(r"^([a-dA-D]\.)\s*(.*)$", re.DOTALL)
    re_exp = re.compile(r"^(Giải\s*thích\s*:)\s*(.*)$", re.DOTALL)

    for idx, fname in enumerate(FILES, 1):
        fpath = os.path.join(WORKSPACE, fname)
        print("=" * 80)
        print(f"FILE {idx}: {fname}")
        print("=" * 80)
        with open(fpath, "rb") as f:
            doc = docx.Document(f)

        non_empty_count = 0
        omath_paras = []
        sub_sup_runs = 0
        headers = []
        sections = []
        questions = []
        cur_q = None
        cur_sec = ""
        exp_prefixes = set()
        inline_opt_questions = []

        for pi, p in enumerate(doc.paragraphs):
            for r in p.runs:
                if r.font.subscript or r.font.superscript:
                    sub_sup_runs += 1

            segs = get_para_segments(p)
            full_txt = "".join(t for t, _ in segs).strip()
            if not full_txt:
                continue
            non_empty_count += 1

            if p._element.find(f".//{M_NS}oMath") is not None:
                omath_paras.append((pi, full_txt))

            if re_sec.match(full_txt):
                cur_sec = full_txt
                sections.append(full_txt)
                continue

            mq = re_q.match(full_txt)
            if mq and not full_txt.startswith("CÂU "):
                if cur_q:
                    questions.append(cur_q)
                full_label = mq.group(1).strip()
                qnum = int(mq.group(2))
                raw_note = mq.group(3).strip()
                clean_note = re.sub(r"^[—\-–:\s]+", "", raw_note).strip()
                qbody = mq.group(4).strip()

                cur_q = {
                    "num": qnum,
                    "label": full_label,
                    "note": clean_note,
                    "section": cur_sec,
                    "question": qbody,
                    "opts": [],
                    "exp": None,
                }
                m_inl = re.search(r"^(.*?)\s+([aA]\.)\s+(.*)$", qbody, re.DOTALL)
                if m_inl:
                    inline_opt_questions.append((qnum, full_txt))
                    cur_q["question"] = m_inl.group(1).strip()
                    opt_pref = m_inl.group(2)
                    opt_txt = m_inl.group(3).strip()
                    # Calculate bold ratio on inline option segment
                    raw_joined = "".join(t for t, _ in segs)
                    pos = raw_joined.rfind(opt_pref)
                    b_chars = 0
                    t_chars = 0
                    cpos = 0
                    for stxt, sb in segs:
                        s_start, s_end = cpos, cpos + len(stxt)
                        cpos = s_end
                        if s_end > pos:
                            sub_s = stxt[max(0, pos - s_start):]
                            for ch in sub_s:
                                if not ch.isspace():
                                    t_chars += 1
                                    if sb:
                                        b_chars += 1
                    is_corr = b_chars > 0 and (b_chars / max(1, t_chars) > 0.5)
                    cur_q["opts"].append((opt_pref, opt_txt, is_corr, b_chars, t_chars))
                continue

            if cur_q is None:
                headers.append(full_txt)
                continue

            mopt = re_opt.match(full_txt)
            if mopt:
                opt_pref = mopt.group(1)
                opt_txt = mopt.group(2).strip()
                b_chars = sum(1 for stxt, sb in segs for ch in stxt if not ch.isspace() and sb)
                t_chars = sum(1 for stxt, _ in segs for ch in stxt if not ch.isspace())
                is_corr = b_chars > 0 and (b_chars / max(1, t_chars) > 0.5)
                cur_q["opts"].append((opt_pref, opt_txt, is_corr, b_chars, t_chars))
                continue

            mexp = re_exp.match(full_txt)
            if mexp:
                exp_prefixes.add(mexp.group(1))
                cur_q["exp"] = mexp.group(2).strip()
                continue

            print(f"  [UNEXPECTED PARAGRAPH P{pi}]: {full_txt}")

        if cur_q:
            questions.append(cur_q)

        print(f"Total paragraphs: {len(doc.paragraphs)} | Non-empty: {non_empty_count} | Tables: {len(doc.tables)}")
        print(f"Headers ({len(headers)}): {headers}")
        print(f"Sections ({len(sections)}): {sections}")
        print(f"Questions: {len(questions)} | sub/sup runs: {sub_sup_runs} | oMath paras: {len(omath_paras)}")
        print(f"Explanation prefixes seen: {sorted(exp_prefixes)}")
        if inline_opt_questions:
            print(f"Inline option 'a.' in question paragraph ({len(inline_opt_questions)}):")
            for qn, qt in inline_opt_questions:
                print(f"  Q{qn}: {qt}")
        notes_found = [(q["num"], q["label"], q["note"]) for q in questions if q["note"]]
        if notes_found:
            print(f"Questions with notes ({len(notes_found)}): {notes_found}")
        opt_dist = {}
        prefixes = set()
        partial_bolds = []
        bad_correct = []
        for q in questions:
            opt_dist[len(q["opts"])] = opt_dist.get(len(q["opts"]), 0) + 1
            corr_cnt = 0
            for op, ot, ic, bc, tc in q["opts"]:
                prefixes.add(op)
                if ic:
                    corr_cnt += 1
                if 0 < bc < tc:
                    partial_bolds.append((q["num"], op, bc, tc))
            if corr_cnt != 1:
                bad_correct.append((q["num"], corr_cnt))
        print(f"Option count dist: {opt_dist} | Option prefixes: {sorted(prefixes)}")
        print(f"Partial bold options: {len(partial_bolds)} | Invalid correct count: {len(bad_correct)}")
        if omath_paras:
            print("Reconstructed oMath paragraphs:")
            for pi, otxt in omath_paras:
                print(f"  [P{pi}] {otxt}")
        print()


if __name__ == "__main__":
    main()
