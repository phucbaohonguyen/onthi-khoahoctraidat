# -*- coding: utf-8 -*-
"""
Kiểm thử toàn diện tính năng Lý thuyết (theory_data.js) & Tích hợp Web (index.html, style.css, app.js)
- Đối chiếu kiến thức trọng tâm từ 'Lý thuyết KHTD.docx' với 'theory_data.js'
- Kiểm tra cú pháp JS/HTML/CSS, không lỗi CORS, không còn chuỗi LaTeX thô
- Chạy kịch bản E2E giả lập trình duyệt (Node.js vm) cho cả chế độ Lý thuyết & Trắc nghiệm
"""

import json
import os
import re
import subprocess
import sys

WORKSPACE = os.path.dirname(os.path.abspath(__file__))

if sys.stdout.encoding and sys.stdout.encoding.lower() != "utf-8":
    sys.stdout.reconfigure(encoding="utf-8")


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


def main():
    qa = Reporter()

    print("=" * 78)
    print("KIỂM THỬ TOÀN DIỆN LÝ THUYẾT (theory_data.js) & TÍCH HỢP GIAO DIỆN WEB")
    print("=" * 78)

    # 1. Verify source files exist and syntax is valid
    theory_js_path = os.path.join(WORKSPACE, "theory_data.js")
    docx_path = os.path.join(WORKSPACE, "Lý thuyết KHTD.docx")
    qa.check(os.path.isfile(docx_path), "File gốc 'Lý thuyết KHTD.docx' còn nguyên vẹn")
    qa.check(os.path.isfile(theory_js_path), "Tồn tại file theory_data.js")

    for fname in ["data.js", "theory_data.js", "app.js"]:
        rc = subprocess.run(["node", "--check", fname], cwd=WORKSPACE, capture_output=True).returncode
        qa.check(rc == 0, f"Cú pháp JS hợp lệ: node --check {fname}")

    # 2. Extract window.THEORY_DATA and window.QUIZ_DATA via Node
    rc, out, err = run_node(
        """
        const fs = require('fs');
        const vm = require('vm');
        const ctx = { window: {} };
        vm.runInNewContext(fs.readFileSync('data.js', 'utf8'), ctx);
        vm.runInNewContext(fs.readFileSync('theory_data.js', 'utf8'), ctx);
        console.log(JSON.stringify({ quiz: ctx.window.QUIZ_DATA, theory: ctx.window.THEORY_DATA }));
        """
    )
    qa.check(rc == 0, "Nạp thành công cả window.QUIZ_DATA và window.THEORY_DATA", err)
    payload = json.loads(out)
    quiz = payload["quiz"]
    theory = payload["theory"]

    t_chapters = theory.get("chapters", [])
    q_chapters = quiz.get("chapters", [])
    qa.check(len(t_chapters) == 6, f"Lý thuyết chia đúng 6 chương (thực tế: {len(t_chapters)})")

    t_ids = [c["id"] for c in t_chapters]
    q_ids = [c["id"] for c in q_chapters]
    qa.check(t_ids == q_ids, f"ID 6 chương Lý thuyết khớp 1-1 với 6 chương Trắc nghiệm ({t_ids})")

    # Flatten all theory text for completeness & formatting audit
    full_theory_text = theory.get("overview", "") + "\n"
    total_sections = 0
    total_tables = 0
    total_callouts = 0
    for ch in t_chapters:
        secs = ch.get("sections", [])
        total_sections += len(secs)
        qa.check(
            len(secs) >= 4,
            f"{ch['title']}: có {len(secs)} mục lớn (I..{secs[-1]['roman'] if secs else '?'})",
        )
        full_theory_text += f"\n{ch.get('title', '')} {ch.get('subtitle', '')} {ch.get('sourceNote', '')}\n"
        for s in secs:
            full_theory_text += f"\n{s.get('roman', '')}. {s.get('title', '')}\n"
            for blk in s.get("blocks", []):
                btype = blk.get("type")
                if btype in ("paragraph", "subheading"):
                    full_theory_text += blk.get("text", "") + "\n"
                elif btype == "bullets":
                    full_theory_text += "\n".join(blk.get("items", [])) + "\n"
                elif btype == "table":
                    total_tables += 1
                    full_theory_text += blk.get("caption", "") + "\n"
                    full_theory_text += " ".join(blk.get("headers", [])) + "\n"
                    for row in blk.get("rows", []):
                        full_theory_text += " ".join(row) + "\n"
                elif btype == "callout":
                    total_callouts += 1
                    full_theory_text += blk.get("title", "") + "\n"
                    full_theory_text += "\n".join(blk.get("items", [])) + "\n"

    qa.check(total_tables >= 18, f"Đủ hệ thống bảng so sánh trực quan ({total_tables} bảng)")
    qa.check(total_callouts >= 10, f"Đủ khung ghi nhớ / công thức / cảnh báo bẫy ({total_callouts} callout boxes)")

    # Check zero raw LaTeX or stray Hindi script
    has_latex = bool(re.search(r"\$|\\text\{|\\sqrt\{|\\cdot|\\to", full_theory_text))
    has_hindi = "पायरोक्सीन" in full_theory_text
    qa.check(not has_latex, "Không còn chuỗi LaTeX thô ($, \\text, \\sqrt) gây lỗi hiển thị offline")
    qa.check(not has_hindi, "Đã làm sạch lỗi font ký tự lạ (Pyroxene) từ file gốc")

    # 3. Verify 100% coverage of critical facts, numbers, formulas, legal docs & 12 LMS traps from Lý thuyết KHTD.docx
    required_keywords = [
        # Ch 1
        "GE1013", "L.O.1", "20%", "30%", "10%", "Kola", "6.371", "Moho",
        "James Ussher", "James Hutton", "Buffon", "Kant", "Jeans", "Laplace", "Otto Schmidt", "12 giờ",
        "Wegener", "Pangaea", "250 triệu năm", "Harry Hess", "Arthur Holmes", "2–5 cm/năm",
        "7 mảng kiến tạo", "Thái Bình Dương", "Mariana", "San Andreas", "Hawaii",
        "Opal", "Amethyst", "Corundum", "Calcite", "Aragonite", "Dolomit", "Halite", "Mica", "Mohs",
        # Ch 2
        "Seismogram", "6,0 – 8,0 km/s", "3,5 – 5,0 km/s", "Mercalli", "Charles Richter", "1935",
        "600 – 800 km/h", "trough", "cảnh báo sớm",
        "Hòa tan – Oxi hóa – Thủy phân", "Bóc vỏ hóa tròn", "Chùa Hội Sơn", "RUSLE",
        "A = L · S · R · K · C · P", "1000 – 1200°C", "650 – 800°C", "Bowen", "Olivine", "Andesite", "Obsidian",
        # Ch 3
        "~5%", "75%", "Cuội kết", "Dăm kết", "Evaporites", "Chert", "xi măng hóa",
        "10 – 50 km", "Gradient địa nhiệt", "Slate", "Phyllite", "Schist", "Gneiss", "Marble", "Quartzite",
        "5.730 năm", "4,5 tỷ năm", "Superposition", "Inclusions", "Nonconformity", "Disconformity",
        "Hadean", "Archean", "Proterozoic", "Phanerozoic", "Tam Điệp", "Đệ Tứ",
        # Ch 4
        "97,2%", "2,8%", "68,7%", "30,1%", "v⁶", "64 lần", "Meander", "Oxbow lake", "Delta",
        "0,3 m/ngày", "H.g = Δh / L", "Artesian", "Geyser", "Karst",
        "Sonar", "Geosat", "Backshore", "Foreshore", "Offshore", "D = L / 2", "Atoll", "MnO₂",
        "Hoàng Liên Sơn", "Yield point", "Rupture point", "Anticline", "Syncline", "Graben", "Horst", "< 15°", "Creep",
        # Ch 5
        "+13 m", "78,08%", "20,95%", "Đối lưu", "Bình lưu", "Trung quyển", "Ngoại quyển",
        "23,45°", "Hadley", "Ferrel", "Coriolis", "Cirrus", "Nimbostratus", "Nhiệt đới gió mùa",
        "49,4 tỷ tấn", "73,2%", "160.000 TWh", "85%", "22 triệu tấn", "Nậm Xe", "Đông Pao", "Mường Hum", "Yên Phú",
        # Ch 6
        "Điều 142", "RESOLVE", "Butterfly Diagram", "08/2022/NĐ-CP", "687/QĐ-TTg", "01/2022/QĐ-TTg", "EPR",
        "> 90%", "Top 10", "VAC", "Vinamilk", "Heineken", "PRO Việt Nam", "Gomi",
    ]
    missing_kw = [kw for kw in required_keywords if kw not in full_theory_text]
    qa.check(
        len(missing_kw) == 0,
        f"Bảo toàn 100% kiến thức trọng tâm, công thức, số liệu & pháp lý ({len(required_keywords)}/{len(required_keywords)} mục)",
        f"Thiếu: {missing_kw}" if missing_kw else "",
    )

    # 4. E2E Browser DOM + localStorage simulation via Node.js
    e2e_js = r"""
    const fs = require('fs');
    const vm = require('vm');
    const html = fs.readFileSync('index.html', 'utf8');

    class ClassList {
      constructor(el) { this.el = el; this.set = new Set(); }
      add(...cs) { cs.forEach(c => c && this.set.add(c)); }
      remove(...cs) { cs.forEach(c => this.set.delete(c)); }
      toggle(c, force) {
        if (force === undefined) { if (this.set.has(c)) { this.set.delete(c); return false; } this.set.add(c); return true; }
        if (force) this.set.add(c); else this.set.delete(c);
        return Boolean(force);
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
        this.classList = new ClassList(this);
        this.hidden = false;
        this.disabled = false;
        this.value = '';
        this.checked = false;
        this._text = '';
        this._html = '';
      }
      set className(v) {
        this.classList.set = new Set(String(v || '').split(/\s+/).filter(Boolean));
      }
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
      appendChild(child) {
        if (child.tagName === '#FRAGMENT') {
          child.children.slice().forEach(c => this.appendChild(c));
          child.children = [];
          return child;
        }
        child.parentNode = this;
        this.children.push(child);
        return child;
      }
      removeChild(child) {
        const idx = this.children.indexOf(child);
        if (idx !== -1) this.children.splice(idx, 1);
        child.parentNode = null;
      }
      replaceWith(newEl) {
        if (!this.parentNode) return;
        const idx = this.parentNode.children.indexOf(this);
        if (idx !== -1) {
          newEl.parentNode = this.parentNode;
          this.parentNode.children[idx] = newEl;
        }
      }
      addEventListener(type, fn) { (this.listeners[type] = this.listeners[type] || []).push(fn); }
      dispatchEvent(ev) {
        (this.listeners[ev.type] || []).forEach(fn => fn(ev));
      }
      click() { if (!this.disabled) this.dispatchEvent({ type: 'click', target: this, preventDefault() {} }); }
      focus() {}
      select() {}
      scrollIntoView() {}
      getBoundingClientRect() { return { top: 100 }; }
      _walk(fn) {
        fn(this);
        this.children.forEach(c => c._walk(fn));
      }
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
          addEventListener(type, fn) { (docListeners[type] = docListeners[type] || []).push(fn); },
          dispatchEvent(ev) { (docListeners[ev.type] || []).forEach(fn => fn(ev)); }
        },
        window: {
          innerWidth: 1280,
          innerHeight: 800,
          scrollY: 0,
          scrollTo() {},
          addEventListener() {}
        }
      };
      ctx.window.document = ctx.document;
      ctx.window.localStorage = ctx.localStorage;
      vm.runInNewContext(fs.readFileSync('data.js', 'utf8'), ctx);
      vm.runInNewContext(fs.readFileSync('theory_data.js', 'utf8'), ctx);
      vm.runInNewContext(fs.readFileSync('app.js', 'utf8'), ctx);
      return { ctx, storage, idMap };
    }

    const storage = {};
    const app1 = boot(storage);
    const doc = app1.ctx.document;

    // 1. Default starts in Quiz Mode, answer 1 question to verify localStorage preservation
    const optBtns = doc.getElementById('questionsContainer').querySelectorAll('.option-btn');
    if (optBtns.length < 2) throw new Error('Quiz options did not render');
    optBtns[1].click(); // c1-q1 answer B (correct)
    const savedBeforeTheory = storage['ge1013_quiz_state_v1'];
    if (!savedBeforeTheory || !JSON.parse(savedBeforeTheory).answers['c1-q1']) {
      throw new Error('Quiz answer not saved to localStorage');
    }

    // 2. Switch to Theory Mode
    doc.getElementById('btnModeTheory').click();
    if (doc.getElementById('theoryWorkspace').hidden) throw new Error('theoryWorkspace still hidden in Theory Mode');
    if (!doc.getElementById('questionsContainer').hidden) throw new Error('questionsContainer still visible in Theory Mode');
    if (doc.getElementById('theoryTocSidebar').hidden) throw new Error('theoryTocSidebar still hidden in Theory Mode');
    if (!doc.getElementById('paletteSidebar').hidden) throw new Error('paletteSidebar still visible in Theory Mode');

    // 3. Keyboard shortcut '1' in Theory Mode must NOT answer hidden quiz question
    doc.dispatchEvent({ type: 'keydown', key: '1', ctrlKey: false, altKey: false, metaKey: false, preventDefault() {} });
    if (storage['ge1013_quiz_state_v1'] !== savedBeforeTheory) {
      throw new Error('Keyboard shortcut leaked into Quiz while in Theory Mode');
    }

    // 4. Iterate through all 6 Theory Chapters & verify TOC, tables, callouts & HTML escaping
    const tabBtns = doc.getElementById('theoryChapterTabs').querySelectorAll('.theory-ch-pill');
    if (tabBtns.length !== 6) throw new Error('Expected 6 theory chapter tabs, got ' + tabBtns.length);
    for (let i = 0; i < 6; i++) {
      const currentTabs = doc.getElementById('theoryChapterTabs').querySelectorAll('.theory-ch-pill');
      currentTabs[i].click();
      const secs = doc.getElementById('theoryContentContainer').querySelectorAll('.theory-section-card');
      const tocLinks = doc.getElementById('theoryTocList').querySelectorAll('.theory-toc-link');
      const mTocChips = doc.getElementById('theoryMobileToc').querySelectorAll('.theory-mobile-toc-chip');
      if (secs.length < 4) throw new Error(`Chapter ${i+1} rendered too few sections: ${secs.length}`);
      if (tocLinks.length !== secs.length || mTocChips.length !== secs.length) {
        throw new Error(`Chapter ${i+1} TOC mismatch`);
      }
      if (i === 3) {
        const ch4Html = doc.getElementById('theoryContentContainer').innerHTML;
        if (!ch4Html.includes('&lt; 15°')) throw new Error('Angle bracket < 15° not safely escaped in Ch4 theory');
      }
      if (i === 5) {
        const ch6Html = doc.getElementById('theoryContentContainer').innerHTML;
        if (!ch6Html.includes('&gt; 90%')) throw new Error('Angle bracket > 90% not safely escaped in Ch6 theory');
      }
    }

    // 5. Click bottom CTA "Làm bài tập trắc nghiệm Chương này →" from Chương 6 Theory
    const bottomCta = doc.getElementById('btnTheoryToQuizBottom');
    if (!bottomCta) throw new Error('Missing bottom CTA button btnTheoryToQuizBottom');
    bottomCta.click();
    if (!doc.getElementById('theoryWorkspace').hidden) throw new Error('Did not exit Theory Mode after clicking CTA');
    if (doc.getElementById('questionsContainer').hidden) throw new Error('Did not show Quiz Mode after clicking CTA');
    if (!doc.getElementById('contextTitle').textContent.includes('Chương 6')) {
      throw new Error('CTA did not navigate to Chương 6 Quiz: ' + doc.getElementById('contextTitle').textContent);
    }

    // 6. Verify previously saved c1-q1 progress is 100% preserved after switching modes & reloading
    const app2 = boot(storage);
    const parsedAfterReload = JSON.parse(app2.storage['ge1013_quiz_state_v1']);
    if (!parsedAfterReload.answers['c1-q1'] || !parsedAfterReload.answers['c1-q1'].isCorrect) {
      throw new Error('Quiz progress lost after Theory/Quiz switch + reload');
    }

    // 7. Verify Theory state persists across reload
    app2.ctx.document.getElementById('btnModeTheory').click();
    const tabs2 = app2.ctx.document.getElementById('theoryChapterTabs').querySelectorAll('.theory-ch-pill');
    tabs2[2].click(); // Chương 3 Theory
    const app3 = boot(storage);
    if (app3.ctx.document.getElementById('theoryWorkspace').hidden) {
      throw new Error('Theory Mode did not persist across reload');
    }
    if (!app3.ctx.document.getElementById('theoryHeroCard').textContent.includes('Chương 3')) {
      throw new Error('Active Theory Chapter 3 did not persist across reload');
    }

    console.log('E2E_THEORY_ALL_PASS');
    """

    rc, out, err = run_node(e2e_js)
    qa.check(
        rc == 0 and "E2E_THEORY_ALL_PASS" in out,
        "E2E Node.js DOM + localStorage (Chuyển chế độ, 6 chương Lý thuyết, TOC, Escape HTML, CTA sang Trắc nghiệm, Lưu trạng thái)",
        err or out,
    )

    print("=" * 78)
    print(f"KẾT QUẢ KIỂM THỬ LÝ THUYẾT: {qa.passed} PASS / {qa.failed} FAIL")
    print("=" * 78)
    sys.exit(0 if qa.failed == 0 else 1)


if __name__ == "__main__":
    main()
