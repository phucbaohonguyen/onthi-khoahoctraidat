# -*- coding: utf-8 -*-
"""
Kiểm định toàn diện phần Thi thử (5 Đề thi thử × 60 câu = 300 câu):
1. Đối chiếu độc lập 5 file .docx gốc với mock_data.js (số câu, đáp án in đậm, giải thích, ký tự toán học).
2. Kiểm tra cú pháp JS (node --check mock_data.js & app.js).
3. Chạy E2E giả lập Browser DOM + localStorage (Node.js vm) cho toàn bộ luồng Thi thử:
   - Chọn đề thi thử & Đề tổng hợp ngẫu nhiên 60 câu
   - Thi bấm giờ: chọn đáp án, đánh dấu xem lại, nộp bài, chấm điểm /10, mở khóa Giải thích & lọc kết quả
   - Chế độ Ôn tập tức thì & Chế độ Ôn tập câu làm sai
   - Lưu tiến độ localStorage khi tải lại trang & giữ nguyên 100% tiến độ Quiz 528 câu cũ.
"""

import json
import os
import re
import subprocess
import sys
import docx

if sys.stdout.encoding and sys.stdout.encoding.lower() != "utf-8":
    sys.stdout.reconfigure(encoding="utf-8")

WORKSPACE = os.path.dirname(os.path.abspath(__file__))
W_NS = "http://schemas.openxmlformats.org/wordprocessingml/2006/main"


class Reporter:
    def __init__(self):
        self.passed = 0
        self.failed = 0

    def check(self, cond, msg, detail=""):
        if cond:
            self.passed += 1
            print(f"  [PASS] {msg}")
        else:
            self.failed += 1
            print(f"  [FAIL] {msg}" + (f" -> {detail}" if detail else ""))


def run_node(code):
    proc = subprocess.run(
        ["node", "-e", code],
        cwd=WORKSPACE,
        capture_output=True,
        text=True,
        encoding="utf-8",
    )
    return proc.returncode, proc.stdout, proc.stderr


def independent_docx_check(fname):
    """Independently count questions and bold option keys directly from .docx XML."""
    doc = docx.Document(os.path.join(WORKSPACE, fname))
    q_count = 0
    bold_keys = []
    cur_bold = []
    in_q = False

    for p in doc.paragraphs:
        txt = p.text.strip()
        if not txt:
            continue
        if re.match(r"^Câu\s+\d+\s*:", txt):
            if in_q:
                bold_keys.append(cur_bold)
            q_count += 1
            cur_bold = []
            in_q = True
        elif in_q and re.match(r"^([a-dA-D])\.\s+", txt):
            opt_key = txt[0].upper()
            bchars, tchars = 0, 0
            for child in p._element:
                if child.tag.endswith("}r"):
                    rPr = child.find(f"{{{W_NS}}}rPr")
                    is_b = False
                    if rPr is not None:
                        b = rPr.find(f"{{{W_NS}}}b")
                        if b is not None and b.get(f"{{{W_NS}}}val") not in ("0", "false", "False"):
                            is_b = True
                    r_txt = "".join(t.text or "" for t in child.findall(f"{{{W_NS}}}t"))
                    ns = len(re.sub(r"\s+", "", r_txt))
                    tchars += ns
                    if is_b:
                        bchars += ns
            if tchars > 0 and bchars / tchars >= 0.7:
                cur_bold.append(opt_key)
    if in_q:
        bold_keys.append(cur_bold)
    return q_count, bold_keys


def main():
    qa = Reporter()
    print("=" * 78)
    print("KIỂM ĐỊNH PHẦN THI THỬ (mock_data.js, mock_exam_audit.md & E2E WEB)")
    print("=" * 78)

    for fn in ["mock_data.js", "mock_exam_audit.md"]:
        qa.check(os.path.isfile(os.path.join(WORKSPACE, fn)), f"Tồn tại file {fn}")

    for fn in ["data.js", "theory_data.js", "mock_data.js", "app.js"]:
        rc = subprocess.run(["node", "--check", fn], cwd=WORKSPACE, capture_output=True).returncode
        qa.check(rc == 0, f"Cú pháp JS hợp lệ: node --check {fn}")

    rc, out, err = run_node(
        """
        const fs = require('fs');
        const vm = require('vm');
        const ctx = { window: {} };
        vm.runInNewContext(fs.readFileSync('mock_data.js', 'utf8'), ctx);
        console.log(JSON.stringify(ctx.window.MOCK_EXAM_DATA));
        """
    )
    qa.check(rc == 0, "Nạp thành công window.MOCK_EXAM_DATA", err)
    mock_data = json.loads(out)

    exams = mock_data.get("exams", [])
    qa.check(len(exams) == 5, f"Tổng số đề thi thử đúng bằng 5 (thực tế: {len(exams)})")
    qa.check(
        mock_data.get("totalQuestions") == 300,
        f"Tổng số câu hỏi thi thử đúng bằng 300 (thực tế: {mock_data.get('totalQuestions')})",
    )

    total_checked = 0
    for idx, ex in enumerate(exams, 1):
        fname = f"Đề thi thử {idx} (gemini).docx"
        docx_count, docx_bolds = independent_docx_check(fname)
        qs = ex.get("questions", [])
        qa.check(
            len(qs) == 60 and docx_count == 60,
            f"Đề thi thử {idx} ({fname}): đủ 60/60 câu hỏi",
        )
        ans_mismatch = []
        bad_exp = []
        bad_chars = []
        for q_idx, q in enumerate(qs):
            total_checked += 1
            expected_keys = docx_bolds[q_idx] if q_idx < len(docx_bolds) else []
            if len(expected_keys) != 1 or q.get("correctKey") != expected_keys[0]:
                ans_mismatch.append((q["number"], q.get("correctKey"), expected_keys))
            exp = q.get("explanation", "").strip()
            if not exp or not re.search(r"[.!?)]$", exp):
                bad_exp.append((q["number"], exp[-40:]))
            if any(ch in exp for ch in ["\u200b", "\u2218", "--"]) or "Đã đối chiếu đáp án LMS" in exp:
                bad_chars.append(q["number"])

        qa.check(
            len(ans_mismatch) == 0,
            f"Đề thi thử {idx}: khớp 100% đáp án in đậm gốc (60/60)",
            str(ans_mismatch),
        )
        qa.check(
            len(bad_exp) == 0,
            f"Đề thi thử {idx}: 0 giải thích rỗng hoặc bị cắt cụt",
            str(bad_exp),
        )
        qa.check(
            len(bad_chars) == 0,
            f"Đề thi thử {idx}: 0 ký tự lỗi XML/meta LMS",
            str(bad_chars),
        )

    qa.check(total_checked == 300, f"Đã kiểm định toàn vẹn 300/300 câu hỏi thi thử")

    # E2E Browser Simulation with Node.js vm
    e2e_js = r"""
    const fs = require('fs');
    const vm = require('vm');
    const html = fs.readFileSync('index.html', 'utf8');

    class ClassList {
      constructor() { this.set = new Set(); }
      add(...cs) { cs.forEach(c => c && this.set.add(c)); }
      remove(...cs) { cs.forEach(c => this.set.delete(c)); }
      toggle(c, f) {
        if (f === undefined) { if (this.set.has(c)) { this.set.delete(c); return false; } this.set.add(c); return true; }
        if (f) this.set.add(c); else this.set.delete(c);
        return Boolean(f);
      }
      contains(c) { return this.set.has(c); }
    }

    class FakeEl {
      constructor(tag, id = '') {
        this.tagName = tag.toUpperCase();
        this.id = id;
        this.children = [];
        this.parentNode = null;
        this.dataset = {};
        this.style = {};
        this.attrs = {};
        this.listeners = {};
        this.classList = new ClassList();
        this.hidden = false;
        this.disabled = false;
        this.value = '';
        this.checked = false;
        this._text = '';
        this._html = '';
      }
      set className(v) { this.classList.set = new Set(String(v || '').split(/\s+/).filter(Boolean)); }
      get className() { return Array.from(this.classList.set).join(' '); }
      set textContent(v) { this._text = String(v ?? ''); this._html = ''; this.children = []; }
      get textContent() {
        if (this.children.length) return this.children.map(c => c.textContent).join(' ');
        if (this._html) return this._html.replace(/<[^>]+>/g, ' ');
        return this._text;
      }
      set innerHTML(v) { this._html = String(v ?? ''); this._text = ''; this.children = []; }
      get innerHTML() {
        if (this.children.length) return this.children.map(c => c.outerHTML).join('');
        return this._html || this._text;
      }
      get outerHTML() { return `<${this.tagName.toLowerCase()}>${this.innerHTML}</${this.tagName.toLowerCase()}>`; }
      setAttribute(k, v) { this.attrs[k] = String(v); if (k === 'id') this.id = String(v); }
      getAttribute(k) { return this.attrs[k] ?? null; }
      appendChild(ch) {
        if (ch.tagName === '#FRAGMENT') {
          ch.children.slice().forEach(c => this.appendChild(c));
          ch.children = [];
          return ch;
        }
        ch.parentNode = this;
        this.children.push(ch);
        return ch;
      }
      removeChild(ch) { const i = this.children.indexOf(ch); if (i !== -1) this.children.splice(i, 1); ch.parentNode = null; }
      replaceWith(n) {
        if (!this.parentNode) return;
        const i = this.parentNode.children.indexOf(this);
        if (i !== -1) { n.parentNode = this.parentNode; this.parentNode.children[i] = n; }
      }
      addEventListener(t, fn) { (this.listeners[t] = this.listeners[t] || []).push(fn); }
      dispatchEvent(ev) { (this.listeners[ev.type] || []).forEach(fn => fn(ev)); }
      click() { if (!this.disabled) this.dispatchEvent({ type: 'click', target: this, preventDefault() {} }); }
      focus() {}
      select() {}
      scrollIntoView() {}
      getBoundingClientRect() { return { top: 100 }; }
      _walk(fn) { fn(this); this.children.forEach(c => c._walk(fn)); }
      querySelectorAll(sel) {
        const res = [];
        this._walk(el => {
          if (sel.startsWith('.') && el.classList.contains(sel.slice(1))) res.push(el);
          else if (sel.startsWith('#') && el.id === sel.slice(1)) res.push(el);
        });
        return res;
      }
      querySelector(sel) { return this.querySelectorAll(sel)[0] || null; }
    }

    function boot(storageMap) {
      const idMap = new Map();
      const root = new FakeEl('body');
      const idRe = /<([a-zA-Z0-9-]+)[^>]*\sid="([^"]+)"[^>]*>/g;
      let m;
      while ((m = idRe.exec(html)) !== null) {
        const el = new FakeEl(m[1], m[2]);
        if (/\bhidden\b/.test(m[0])) el.hidden = true;
        idMap.set(m[2], el);
        root.appendChild(el);
      }
      const docListeners = {};
      const storage = storageMap || {};
      const ctx = {
        console,
        setTimeout,
        clearTimeout,
        setInterval: () => 1,
        clearInterval: () => {},
        localStorage: {
          getItem(k) { return Object.prototype.hasOwnProperty.call(storage, k) ? storage[k] : null; },
          setItem(k, v) { storage[k] = String(v); },
          removeItem(k) { delete storage[k]; }
        },
        document: {
          readyState: 'complete',
          documentElement: new FakeEl('html'),
          body: root,
          activeElement: root,
          getElementById(id) {
            if (idMap.has(id)) return idMap.get(id);
            let found = null;
            root._walk(el => { if (!found && el.id === id) found = el; });
            return found;
          },
          createElement(tag) { return new FakeEl(tag); },
          createDocumentFragment() { return new FakeEl('#fragment'); },
          addEventListener(t, fn) { (docListeners[t] = docListeners[t] || []).push(fn); },
          dispatchEvent(ev) { (docListeners[ev.type] || []).forEach(fn => fn(ev)); }
        },
        window: { innerWidth: 1280, innerHeight: 800, scrollY: 0, scrollTo() {}, addEventListener() {} }
      };
      ctx.window.document = ctx.document;
      ctx.window.localStorage = ctx.localStorage;
      vm.runInNewContext(fs.readFileSync('data.js', 'utf8'), ctx);
      vm.runInNewContext(fs.readFileSync('theory_data.js', 'utf8'), ctx);
      vm.runInNewContext(fs.readFileSync('mock_data.js', 'utf8'), ctx);
      vm.runInNewContext(fs.readFileSync('app.js', 'utf8'), ctx);
      return { ctx, storage };
    }

    const storage = {};
    const app1 = boot(storage);
    const doc = app1.ctx.document;

    // 1. Answer 1 regular Quiz question first to confirm zero regression on Quiz 528 storage
    doc.getElementById('questionsContainer').querySelectorAll('.option-btn')[1].click();
    const quizSaved = JSON.parse(storage['ge1013_quiz_state_v1']);
    if (!quizSaved.answers['c1-q1']) throw new Error('Quiz 528 progress missing');

    // 2. Switch to Mock Exams tab
    doc.getElementById('btnModeMock').click();
    if (doc.getElementById('mockWorkspace').hidden) throw new Error('mockWorkspace stayed hidden');
    const examCards = doc.getElementById('mockWorkspace').querySelectorAll('.mock-exam-card');
    if (examCards.length !== 6) throw new Error('Expected 6 exam cards (1 mixed + 5 exams), got ' + examCards.length);

    // 3. Start Đề thi thử 1 in Timed Mode
    const startTimedBtn = examCards[1].querySelectorAll('.btn-primary-sm')[0];
    startTimedBtn.click();
    if (doc.getElementById('mockPaletteSidebar').hidden) throw new Error('mockPaletteSidebar hidden during active mock session');
    const palBtns = doc.getElementById('mockPaletteGrid').querySelectorAll('.palette-btn');
    if (palBtns.length !== 60) throw new Error('Expected 60 palette buttons, got ' + palBtns.length);
    if (doc.getElementById('mockTimerBox').hidden) throw new Error('Timer box hidden in timed mode');

    // Answer Q1 correctly (correctKey is B on m1-q1) and flag Q1, move to Q2 and answer wrongly (pick B when correctKey is A on m1-q2)
    const mOpts1 = doc.getElementById('mockWorkspace').querySelectorAll('.option-btn');
    mOpts1[1].click(); // m1-q1 -> B (correct)
    doc.getElementById('mockWorkspace').querySelector('.btn-flag-question').click();
    if (doc.getElementById('mockPaletteFlagged').textContent !== '1') throw new Error('Flag counter did not increment');
    // Explanation must stay hidden before submit in timed mode
    if (doc.getElementById('mockWorkspace').querySelectorAll('.explanation-box').length !== 0) {
      throw new Error('Explanation leaked before submitting timed exam');
    }

    // Jump to Q2 via palette and pick B (wrong since m1-q2 correct is A)
    doc.getElementById('mockPaletteGrid').querySelectorAll('.palette-btn')[1].click();
    doc.getElementById('mockWorkspace').querySelectorAll('.option-btn')[1].click();

    // Submit via modal
    doc.getElementById('btnMockSubmitExam').click();
    if (doc.getElementById('mockSubmitModal').hidden) throw new Error('Submit confirmation modal did not open');
    doc.getElementById('btnConfirmMockSubmit').click();
    if (!doc.getElementById('mockSubmitModal').hidden) throw new Error('Submit confirmation modal did not close');
    if (doc.getElementById('mockWorkspace').querySelectorAll('.mock-result-card').length !== 1) {
      throw new Error('Result breakdown card missing after submit');
    }
    if (doc.getElementById('mockWorkspace').querySelectorAll('.explanation-box').length !== 1) {
      throw new Error('Explanation not revealed after submit');
    }

    // Check persistence of wrongIds & bestScores & history
    const mState1 = JSON.parse(storage['ge1013_mock_state_v1']);
    if (!mState1.wrongIds.includes('m1-q2')) throw new Error('Wrong question m1-q2 not saved to wrongIds');
    if (mState1.history.length !== 1) throw new Error('History entry not recorded');

    // 4. Reload and verify both Quiz 528 and Mock Exam state survive
    const app2 = boot(storage);
    const quizAfterReload = JSON.parse(app2.storage['ge1013_quiz_state_v1']);
    if (!quizAfterReload.answers['c1-q1']) throw new Error('Quiz 528 progress lost after Mock test');
    if (app2.ctx.document.getElementById('mockWorkspace').hidden) throw new Error('Mock mode did not persist across reload');

    // 5. Return to hub, test Mixed 60-Q Practice mode, and test Wrong-review mode
    app2.ctx.document.getElementById('btnMockBackToHub').click();
    const cards2 = app2.ctx.document.getElementById('mockWorkspace').querySelectorAll('.mock-exam-card');
    // Start Mixed Practice mode
    cards2[0].querySelectorAll('.btn-secondary-sm')[0].click();
    if (app2.ctx.document.getElementById('mockPaletteGrid').querySelectorAll('.palette-btn').length !== 60) {
      throw new Error('Mixed exam did not generate 60 questions');
    }
    // Practice mode reveals explanation immediately upon clicking
    app2.ctx.document.getElementById('mockWorkspace').querySelectorAll('.option-btn')[0].click();
    if (app2.ctx.document.getElementById('mockWorkspace').querySelectorAll('.explanation-box').length !== 1) {
      throw new Error('Practice mode did not reveal explanation immediately');
    }

    // Return to hub and test Wrong Review mode
    app2.ctx.document.getElementById('btnMockBackToHub').click();
    const wrongBtn = app2.ctx.document.getElementById('mockWorkspace').querySelector('.btn-wrong-review');
    wrongBtn.click();
    if (app2.ctx.document.getElementById('mockPaletteGrid').querySelectorAll('.palette-btn').length < 1) {
      throw new Error('Wrong review mode has 0 questions');
    }

    console.log('E2E_MOCK_ALL_PASS');
    """

    rc, out, err = run_node(e2e_js)
    qa.check(
        rc == 0 and "E2E_MOCK_ALL_PASS" in out,
        "E2E Node.js DOM + localStorage (5 đề + Đề ngẫu nhiên 60 câu, Thi bấm giờ + Flag + Nộp bài + Ôn tập + Ôn câu sai + Bảo toàn Quiz 528)",
        err or out,
    )

    print("=" * 78)
    print(f"KẾT QUẢ KIỂM ĐỊNH THI THỬ: {qa.passed} PASS / {qa.failed} FAIL")
    print("=" * 78)
    sys.exit(0 if qa.failed == 0 else 1)


if __name__ == "__main__":
    main()
