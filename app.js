/* ==========================================================================
   Ôn Thi Khoa Học Trái Đất (GE1013) — Main Application Logic (app.js)
   Pure Vanilla JS • Offline 100% (file://) • Safe DOM Escaping • Auto-Save
   ========================================================================== */

(function () {
  'use strict';

  var STORAGE_KEY = 'ge1013_quiz_state_v1';
  var THEME_KEY = 'ge1013_theme_v1';
  var THEORY_UI_KEY = 'ge1013_theory_ui_v1';
  var MOCK_STORAGE_KEY = 'ge1013_mock_state_v1';
  var DEFAULT_SET_SIZE = 20;

  /* ------------------------------------------------------------------------
     Safe HTML Escaping & Vietnamese Text Normalization
     ------------------------------------------------------------------------ */
  function escapeHtml(value) {
    if (value === null || value === undefined) return '';
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function renderRichInlineText(value) {
    var escaped = escapeHtml(value);
    return escaped
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/\*([^*\n]+)\*/g, '<em>$1</em>')
      .replace(/\n/g, '<br />');
  }

  var SUB_SUP_NORM_MAP = {
    '₀': '0', '₁': '1', '₂': '2', '₃': '3', '₄': '4',
    '₅': '5', '₆': '6', '₇': '7', '₈': '8', '₉': '9',
    '₊': '+', '₋': '-', '₌': '=', '₍': '(', '₎': ')',
    '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4',
    '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9',
    '⁺': '+', '⁻': '-', '⁼': '=', '⁽': '(', '⁾': ')'
  };

  function stripVietnameseTones(str) {
    if (!str) return '';
    return String(str)
      .replace(/[₀₁₂₃₄₅₆₇₈₉₊₋₌₍₎⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁼⁽⁾]/g, function (ch) {
        return SUB_SUP_NORM_MAP[ch] || ch;
      })
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/Đ/g, 'D')
      .toLowerCase();
  }

  /* ------------------------------------------------------------------------
     Inline SVG Helpers (Static Trusted Icons Only)
     ------------------------------------------------------------------------ */
  var ICONS = {
    chevronDown:
      '<svg class="ch-chevron" viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"></polyline></svg>',
    check:
      '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg>',
    cross:
      '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>',
    bulb:
      '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18h6"></path><path d="M10 22h4"></path><path d="M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.3 1 2.1V18h6v-1.2c0-.8.4-1.6 1-2.1A7 7 0 0 0 12 2z"></path></svg>',
    noteWarn:
      '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>',
    retry:
      '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="1 4 1 10 7 10"></polyline><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"></path></svg>',
    arrowLeft:
      '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>',
    arrowRight:
      '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>'
  };

  /* ------------------------------------------------------------------------
     Data Loading & Defensive Set Partitioning (20 questions/set + remainder)
     ------------------------------------------------------------------------ */
  var rawData = window.QUIZ_DATA;
  var chapters = [];
  var chapterById = new Map();
  var questionMetaById = new Map(); // qid -> { question, chapterId, chapterNumber, setIndex, indexInSet }
  var totalCourseQuestions = 0;

  function buildSetsFromQuestions(questions, setSize) {
    var size = setSize > 0 ? setSize : DEFAULT_SET_SIZE;
    var result = [];
    for (var i = 0; i < questions.length; i += size) {
      var chunk = questions.slice(i, i + size);
      var setIdx = Math.floor(i / size) + 1;
      var startQ = chunk[0] ? chunk[0].number : i + 1;
      var endQ = chunk[chunk.length - 1] ? chunk[chunk.length - 1].number : i + chunk.length;
      result.push({
        setIndex: setIdx,
        title: 'Bài ' + setIdx,
        rangeLabel: startQ === endQ ? 'Câu ' + startQ : 'Câu ' + startQ + '–' + endQ,
        startQuestion: startQ,
        endQuestion: endQ,
        questionIds: chunk.map(function (q) {
          return q.id;
        })
      });
    }
    return result;
  }

  function normalizeQuizData(data) {
    if (!data || !Array.isArray(data.chapters) || data.chapters.length === 0) {
      return false;
    }

    var setSize = Number(data.setSize) > 0 ? Number(data.setSize) : DEFAULT_SET_SIZE;
    var sortedChapters = data.chapters.slice().sort(function (a, b) {
      return (Number(a.chapterNumber) || 0) - (Number(b.chapterNumber) || 0);
    });

    chapters = sortedChapters.map(function (ch) {
      var qs = Array.isArray(ch.questions) ? ch.questions.slice() : [];
      var qMap = new Map();
      qs.forEach(function (q) {
        qMap.set(q.id, q);
      });

      var validSets = null;
      if (Array.isArray(ch.sets) && ch.sets.length > 0) {
        var totalMapped = 0;
        var allExist = ch.sets.every(function (s) {
          if (!s || !Array.isArray(s.questionIds) || s.questionIds.length === 0) return false;
          totalMapped += s.questionIds.length;
          return s.questionIds.every(function (id) {
            return qMap.has(id);
          });
        });
        if (allExist && totalMapped === qs.length) {
          validSets = ch.sets.map(function (s, idx) {
            return {
              setIndex: Number(s.setIndex) || idx + 1,
              title: s.title || 'Bài ' + (idx + 1),
              rangeLabel: s.rangeLabel || '',
              startQuestion: s.startQuestion,
              endQuestion: s.endQuestion,
              questionIds: s.questionIds.slice()
            };
          });
        }
      }

      if (!validSets) {
        validSets = buildSetsFromQuestions(qs, setSize);
      }

      var normalizedChapter = {
        id: ch.id || 'chapter-' + ch.chapterNumber,
        chapterNumber: Number(ch.chapterNumber) || 1,
        title: ch.title || 'Chương ' + ch.chapterNumber,
        subtitle: ch.subtitle || '',
        headerTitle: ch.headerTitle || ch.title || '',
        headerSummary: ch.headerSummary || '',
        sourceFile: ch.sourceFile || '',
        questionCount: qs.length,
        sets: validSets,
        questions: qs,
        questionMap: qMap
      };

      chapterById.set(normalizedChapter.id, normalizedChapter);

      validSets.forEach(function (setObj) {
        setObj.questionIds.forEach(function (qid, idxInSet) {
          var qObj = qMap.get(qid);
          if (qObj) {
            questionMetaById.set(qid, {
              question: qObj,
              chapterId: normalizedChapter.id,
              chapterNumber: normalizedChapter.chapterNumber,
              chapterTitle: normalizedChapter.title,
              setIndex: setObj.setIndex,
              setTitle: setObj.title,
              indexInSet: idxInSet
            });
          }
        });
      });

      totalCourseQuestions += qs.length;
      return normalizedChapter;
    });

    return chapters.length > 0;
  }

  /* ------------------------------------------------------------------------
     Application State & localStorage Persistence
     ------------------------------------------------------------------------ */
  var state = {
    version: 1,
    activeChapterId: '',
    expandedChapterIds: [],
    activeSetIndex: 1,
    currentQuestionIndex: 0,
    viewMode: 'single', // 'single' | 'list'
    setFilter: 'all', // 'all' | 'unanswered' | 'wrong'
    filterSnapshotIds: null, // array of questionIds when setFilter !== 'all'
    answers: {}, // { [qid]: { selectedKey: 'A', isCorrect: true, updatedAt: 123456 } }
    reviewSession: null // null | { active: true, chapterId: 'chapter-1', questionIds: [...], currentIndex: 0, answers: {} }
  };

  function createDefaultState() {
    var firstChapterId = chapters[0] ? chapters[0].id : '';
    return {
      version: 1,
      activeChapterId: firstChapterId,
      expandedChapterIds: firstChapterId ? [firstChapterId] : [],
      activeSetIndex: 1,
      currentQuestionIndex: 0,
      viewMode: 'single',
      setFilter: 'all',
      filterSnapshotIds: null,
      answers: {},
      reviewSession: null
    };
  }

  function loadState() {
    var defaults = createDefaultState();
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        state = defaults;
        return;
      }
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') {
        state = defaults;
        return;
      }

      var chId = chapterById.has(parsed.activeChapterId)
        ? parsed.activeChapterId
        : defaults.activeChapterId;
      var ch = chapterById.get(chId);

      var setIdx = Number(parsed.activeSetIndex) || 1;
      if (!ch || setIdx < 1 || setIdx > ch.sets.length) {
        setIdx = 1;
      }

      var viewMode = parsed.viewMode === 'list' ? 'list' : 'single';
      var setFilter = ['all', 'unanswered', 'wrong'].indexOf(parsed.setFilter) !== -1
        ? parsed.setFilter
        : 'all';

      var cleanAnswers = {};
      if (parsed.answers && typeof parsed.answers === 'object') {
        Object.keys(parsed.answers).forEach(function (qid) {
          var rec = parsed.answers[qid];
          if (questionMetaById.has(qid) && rec && typeof rec.selectedKey === 'string') {
            var qObj = questionMetaById.get(qid).question;
            cleanAnswers[qid] = {
              selectedKey: rec.selectedKey,
              isCorrect: rec.selectedKey === qObj.correctKey,
              updatedAt: Number(rec.updatedAt) || 0
            };
          }
        });
      }

      var expanded = Array.isArray(parsed.expandedChapterIds)
        ? parsed.expandedChapterIds.filter(function (id) {
            return chapterById.has(id);
          })
        : [];
      if (expanded.indexOf(chId) === -1) {
        expanded.push(chId);
      }

      var cleanReview = null;
      if (
        parsed.reviewSession &&
        parsed.reviewSession.active &&
        chapterById.has(parsed.reviewSession.chapterId) &&
        Array.isArray(parsed.reviewSession.questionIds)
      ) {
        var rChId = parsed.reviewSession.chapterId;
        var validIds = parsed.reviewSession.questionIds.filter(function (qid) {
          var meta = questionMetaById.get(qid);
          return meta && meta.chapterId === rChId;
        });
        if (validIds.length > 0) {
          var rAnswers = {};
          if (parsed.reviewSession.answers && typeof parsed.reviewSession.answers === 'object') {
            Object.keys(parsed.reviewSession.answers).forEach(function (qid) {
              var rRec = parsed.reviewSession.answers[qid];
              if (validIds.indexOf(qid) !== -1 && rRec && typeof rRec.selectedKey === 'string') {
                var qObj = questionMetaById.get(qid).question;
                rAnswers[qid] = {
                  selectedKey: rRec.selectedKey,
                  isCorrect: rRec.selectedKey === qObj.correctKey
                };
              }
            });
          }
          var rIdx = Number(parsed.reviewSession.currentIndex) || 0;
          if (rIdx < 0 || rIdx >= validIds.length) rIdx = 0;

          cleanReview = {
            active: true,
            chapterId: rChId,
            questionIds: validIds,
            currentIndex: rIdx,
            answers: rAnswers
          };
          chId = rChId;
          if (expanded.indexOf(rChId) === -1) expanded.push(rChId);
        }
      }

      var filterSnap = null;
      if (setFilter !== 'all' && Array.isArray(parsed.filterSnapshotIds)) {
        filterSnap = parsed.filterSnapshotIds.filter(function (qid) {
          return questionMetaById.has(qid);
        });
      }

      state = {
        version: 1,
        activeChapterId: chId,
        expandedChapterIds: expanded,
        activeSetIndex: setIdx,
        currentQuestionIndex: Math.max(0, Number(parsed.currentQuestionIndex) || 0),
        viewMode: viewMode,
        setFilter: setFilter,
        filterSnapshotIds: filterSnap,
        answers: cleanAnswers,
        reviewSession: cleanReview
      };

      if (state.setFilter !== 'all' && !state.filterSnapshotIds) {
        rebuildFilterSnapshot();
      }
      clampCurrentQuestionIndex();
    } catch (e) {
      state = defaults;
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      // Ignore storage quota / private mode restrictions gracefully
    }
  }

  /* ------------------------------------------------------------------------
     Getters & Statistics Calculations
     ------------------------------------------------------------------------ */
  function isReviewMode() {
    return Boolean(state.reviewSession && state.reviewSession.active);
  }

  function getActiveChapter() {
    if (isReviewMode()) {
      return chapterById.get(state.reviewSession.chapterId) || chapters[0];
    }
    return chapterById.get(state.activeChapterId) || chapters[0];
  }

  function getActiveSet() {
    var ch = getActiveChapter();
    if (!ch || !ch.sets.length) return null;
    var found = ch.sets.find(function (s) {
      return s.setIndex === state.activeSetIndex;
    });
    return found || ch.sets[0];
  }

  function getChapterWrongQuestionIds(chapterId) {
    var ch = chapterById.get(chapterId);
    if (!ch) return [];
    var wrongIds = [];
    ch.questions.forEach(function (q) {
      var rec = state.answers[q.id];
      if (rec && !rec.isCorrect) {
        wrongIds.push(q.id);
      }
    });
    return wrongIds;
  }

  function computeStatsForIds(questionIds, answerMap) {
    var mapToUse = answerMap || state.answers;
    var total = questionIds.length;
    var answered = 0;
    var correct = 0;
    var wrong = 0;

    for (var i = 0; i < total; i++) {
      var rec = mapToUse[questionIds[i]];
      if (rec) {
        answered++;
        if (rec.isCorrect) correct++;
        else wrong++;
      }
    }

    return {
      total: total,
      answered: answered,
      correct: correct,
      wrong: wrong,
      unanswered: total - answered
    };
  }

  function computeGlobalStats() {
    var answered = 0;
    var correct = 0;
    var wrong = 0;

    chapters.forEach(function (ch) {
      ch.questions.forEach(function (q) {
        var rec = state.answers[q.id];
        if (rec) {
          answered++;
          if (rec.isCorrect) correct++;
          else wrong++;
        }
      });
    });

    return {
      total: totalCourseQuestions,
      answered: answered,
      correct: correct,
      wrong: wrong,
      unanswered: totalCourseQuestions - answered
    };
  }

  function rebuildFilterSnapshot() {
    var setObj = getActiveSet();
    if (!setObj) {
      state.filterSnapshotIds = [];
      return;
    }
    if (state.setFilter === 'all') {
      state.filterSnapshotIds = null;
      return;
    }
    state.filterSnapshotIds = setObj.questionIds.filter(function (qid) {
      var rec = state.answers[qid];
      if (state.setFilter === 'unanswered') return !rec;
      if (state.setFilter === 'wrong') return Boolean(rec && !rec.isCorrect);
      return true;
    });
  }

  function getDisplayedQuestionIds() {
    if (isReviewMode()) {
      return state.reviewSession.questionIds;
    }
    var setObj = getActiveSet();
    if (!setObj) return [];
    if (state.setFilter === 'all') {
      return setObj.questionIds;
    }
    if (!Array.isArray(state.filterSnapshotIds)) {
      rebuildFilterSnapshot();
    }
    return state.filterSnapshotIds || [];
  }

  function getPaletteQuestionIds() {
    if (isReviewMode()) {
      return state.reviewSession.questionIds;
    }
    var setObj = getActiveSet();
    return setObj ? setObj.questionIds : [];
  }

  function getActiveQuestionIndex() {
    if (isReviewMode()) {
      return state.reviewSession.currentIndex;
    }
    return state.currentQuestionIndex;
  }

  function setActiveQuestionIndex(idx) {
    var displayed = getDisplayedQuestionIds();
    var maxIdx = Math.max(0, displayed.length - 1);
    var clamped = Math.min(Math.max(0, idx), maxIdx);
    if (isReviewMode()) {
      state.reviewSession.currentIndex = clamped;
    } else {
      state.currentQuestionIndex = clamped;
    }
  }

  function clampCurrentQuestionIndex() {
    setActiveQuestionIndex(getActiveQuestionIndex());
  }

  function getAnswerRecordForCurrentMode(qid) {
    if (isReviewMode()) {
      return state.reviewSession.answers[qid] || null;
    }
    return state.answers[qid] || null;
  }

  /* ------------------------------------------------------------------------
     DOM Element References
     ------------------------------------------------------------------------ */
  var dom = {};

  function cacheDom() {
    dom.courseTitle = document.getElementById('courseTitle');
    dom.dataErrorBox = document.getElementById('dataErrorBox');
    dom.workspaceHeaderCard = document.getElementById('workspaceHeaderCard');

    // Global stats
    dom.globalProgressText = document.getElementById('globalProgressText');
    dom.globalBarCorrect = document.getElementById('globalBarCorrect');
    dom.globalBarWrong = document.getElementById('globalBarWrong');
    dom.globalCorrectCount = document.getElementById('globalCorrectCount');
    dom.globalWrongCount = document.getElementById('globalWrongCount');
    dom.globalAccuracyText = document.getElementById('globalAccuracyText');
    dom.sidebarMobileStats = document.getElementById('sidebarMobileStats');
    dom.sidebarMetaText = document.getElementById('sidebarMetaText');

    // Header buttons
    dom.btnMobileSidebar = document.getElementById('btnMobileSidebar');
    dom.btnCloseSidebar = document.getElementById('btnCloseSidebar');
    dom.btnThemeToggle = document.getElementById('btnThemeToggle');
    dom.btnOpenResetModal = document.getElementById('btnOpenResetModal');
    dom.btnOpenSearch = document.getElementById('btnOpenSearch');

    // Drawers
    dom.drawerBackdrop = document.getElementById('drawerBackdrop');
    dom.chapterSidebar = document.getElementById('chapterSidebar');
    dom.chapterListContainer = document.getElementById('chapterListContainer');
    dom.paletteSidebar = document.getElementById('paletteSidebar');
    dom.btnClosePalette = document.getElementById('btnClosePalette');

    // Context card & toolbar
    dom.contextBreadcrumbs = document.getElementById('contextBreadcrumbs');
    dom.btnChapterWrongReview = document.getElementById('btnChapterWrongReview');
    dom.btnChapterWrongReviewText = document.getElementById('btnChapterWrongReviewText');
    dom.contextTitle = document.getElementById('contextTitle');
    dom.contextSubtitle = document.getElementById('contextSubtitle');
    dom.btnViewSingle = document.getElementById('btnViewSingle');
    dom.btnViewList = document.getElementById('btnViewList');
    dom.setFilterGroup = document.getElementById('setFilterGroup');
    dom.filterAll = document.getElementById('filterAll');
    dom.filterUnanswered = document.getElementById('filterUnanswered');
    dom.filterWrong = document.getElementById('filterWrong');
    dom.btnQuickResetSet = document.getElementById('btnQuickResetSet');

    // Review Mode Banner
    dom.reviewModeBanner = document.getElementById('reviewModeBanner');
    dom.reviewBannerStats = document.getElementById('reviewBannerStats');
    dom.btnRefilterWrong = document.getElementById('btnRefilterWrong');
    dom.btnRestartReviewPass = document.getElementById('btnRestartReviewPass');
    dom.btnExitReviewMode = document.getElementById('btnExitReviewMode');

    // Questions & Completion
    dom.questionsContainer = document.getElementById('questionsContainer');
    dom.setCompletionCard = document.getElementById('setCompletionCard');
    dom.keyboardHintBar = document.getElementById('keyboardHintBar');

    // Palette
    dom.paletteSubtitle = document.getElementById('paletteSubtitle');
    dom.paletteTotalCount = document.getElementById('paletteTotalCount');
    dom.paletteCorrectCount = document.getElementById('paletteCorrectCount');
    dom.paletteWrongCount = document.getElementById('paletteWrongCount');
    dom.paletteUnansweredCount = document.getElementById('paletteUnansweredCount');
    dom.paletteGrid = document.getElementById('paletteGrid');
    dom.paletteSetNav = document.getElementById('paletteSetNav');
    dom.btnPrevSet = document.getElementById('btnPrevSet');
    dom.btnNextSet = document.getElementById('btnNextSet');

    // Mobile Bottom Bar
    dom.mobileBottomBar = document.getElementById('mobileBottomBar');
    dom.btnMobilePrevQ = document.getElementById('btnMobilePrevQ');
    dom.btnMobileNextQ = document.getElementById('btnMobileNextQ');
    dom.btnMobileOpenPalette = document.getElementById('btnMobileOpenPalette');
    dom.mobilePaletteSummaryText = document.getElementById('mobilePaletteSummaryText');

    // Scroll top & Toast
    dom.btnScrollTop = document.getElementById('btnScrollTop');
    dom.toastContainer = document.getElementById('toastContainer');

    // Reset Modal
    dom.resetModal = document.getElementById('resetModal');
    dom.btnCloseResetModal = document.getElementById('btnCloseResetModal');
    dom.btnCancelReset = document.getElementById('btnCancelReset');
    dom.btnConfirmReset = document.getElementById('btnConfirmReset');
    dom.resetOptSetLabel = document.getElementById('resetOptSetLabel');
    dom.resetOptSetTitle = document.getElementById('resetOptSetTitle');
    dom.resetOptSetDesc = document.getElementById('resetOptSetDesc');
    dom.resetOptChapterTitle = document.getElementById('resetOptChapterTitle');
    dom.resetOptChapterDesc = document.getElementById('resetOptChapterDesc');
    dom.resetOptAllDesc = document.getElementById('resetOptAllDesc');

    // Search Modal
    dom.searchModal = document.getElementById('searchModal');
    dom.btnCloseSearchModal = document.getElementById('btnCloseSearchModal');
    dom.searchInput = document.getElementById('searchInput');
    dom.searchMetaText = document.getElementById('searchMetaText');
    dom.searchResultsList = document.getElementById('searchResultsList');

    // Mode Switcher & Theory Workspace
    dom.btnModeTheory = document.getElementById('btnModeTheory');
    dom.btnModeQuiz = document.getElementById('btnModeQuiz');
    dom.btnModeMock = document.getElementById('btnModeMock');
    dom.modeNavStatus = document.getElementById('modeNavStatus');
    dom.sidebarTitle = document.getElementById('sidebarTitle');
    dom.theorySidebarList = document.getElementById('theorySidebarList');
    dom.mockSidebarList = document.getElementById('mockSidebarList');
    dom.theoryWorkspace = document.getElementById('theoryWorkspace');
    dom.theoryChapterTabs = document.getElementById('theoryChapterTabs');
    dom.theoryHeroCard = document.getElementById('theoryHeroCard');
    dom.theoryMobileToc = document.getElementById('theoryMobileToc');
    dom.theoryContentContainer = document.getElementById('theoryContentContainer');
    dom.theoryBottomFooter = document.getElementById('theoryBottomFooter');
    dom.theoryTocSidebar = document.getElementById('theoryTocSidebar');
    dom.theoryTocSubtitle = document.getElementById('theoryTocSubtitle');
    dom.theoryTocList = document.getElementById('theoryTocList');
    dom.btnTheoryTocToQuiz = document.getElementById('btnTheoryTocToQuiz');

    // Mock Exams Workspace & Palette & Submit Modal
    dom.mockWorkspace = document.getElementById('mockWorkspace');
    dom.mockPaletteSidebar = document.getElementById('mockPaletteSidebar');
    dom.btnCloseMockPalette = document.getElementById('btnCloseMockPalette');
    dom.mockPaletteTitle = document.getElementById('mockPaletteTitle');
    dom.mockPaletteSubtitle = document.getElementById('mockPaletteSubtitle');
    dom.mockTimerBox = document.getElementById('mockTimerBox');
    dom.mockTimerValue = document.getElementById('mockTimerValue');
    dom.mockPaletteTotal = document.getElementById('mockPaletteTotal');
    dom.mockPaletteAnswered = document.getElementById('mockPaletteAnswered');
    dom.mockPaletteAnsweredLabel = document.getElementById('mockPaletteAnsweredLabel');
    dom.mockPaletteFlagged = document.getElementById('mockPaletteFlagged');
    dom.mockPaletteFlaggedLabel = document.getElementById('mockPaletteFlaggedLabel');
    dom.mockPaletteRemaining = document.getElementById('mockPaletteRemaining');
    dom.mockPaletteLegend = document.getElementById('mockPaletteLegend');
    dom.mockPaletteGrid = document.getElementById('mockPaletteGrid');
    dom.btnMockSubmitExam = document.getElementById('btnMockSubmitExam');
    dom.btnMockBackToHub = document.getElementById('btnMockBackToHub');
    dom.mockSubmitModal = document.getElementById('mockSubmitModal');
    dom.btnCloseMockSubmitModal = document.getElementById('btnCloseMockSubmitModal');
    dom.mockSubmitModalDesc = document.getElementById('mockSubmitModalDesc');
    dom.btnCancelMockSubmit = document.getElementById('btnCancelMockSubmit');
    dom.btnConfirmMockSubmit = document.getElementById('btnConfirmMockSubmit');
  }

  /* ------------------------------------------------------------------------
     Toast Notification Helper
     ------------------------------------------------------------------------ */
  function showToast(message) {
    if (!dom.toastContainer) return;
    var item = document.createElement('div');
    item.className = 'toast-msg';
    item.textContent = message;
    dom.toastContainer.appendChild(item);

    setTimeout(function () {
      if (item.parentNode) {
        item.parentNode.removeChild(item);
      }
    }, 2600);
  }

  /* ------------------------------------------------------------------------
     Theme Management (Light / Dark Mode)
     ------------------------------------------------------------------------ */
  function toggleTheme() {
    var current = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
    var next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch (e) {}
    showToast(next === 'dark' ? 'Đã bật giao diện Tối (Dark Mode)' : 'Đã bật giao diện Sáng (Light Mode)');
  }

  /* ------------------------------------------------------------------------
     Mobile Drawers Management
     ------------------------------------------------------------------------ */
  function closeAllDrawers() {
    dom.chapterSidebar.classList.remove('is-open');
    dom.paletteSidebar.classList.remove('is-open');
    if (dom.mockPaletteSidebar) dom.mockPaletteSidebar.classList.remove('is-open');
    dom.drawerBackdrop.hidden = true;
    document.body.style.overflow = '';
  }

  function openChapterDrawer() {
    dom.paletteSidebar.classList.remove('is-open');
    if (dom.mockPaletteSidebar) dom.mockPaletteSidebar.classList.remove('is-open');
    dom.chapterSidebar.classList.add('is-open');
    dom.drawerBackdrop.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function openPaletteDrawer() {
    dom.chapterSidebar.classList.remove('is-open');
    if (isMockMode() && dom.mockPaletteSidebar) {
      dom.paletteSidebar.classList.remove('is-open');
      dom.mockPaletteSidebar.classList.add('is-open');
    } else {
      if (dom.mockPaletteSidebar) dom.mockPaletteSidebar.classList.remove('is-open');
      dom.paletteSidebar.classList.add('is-open');
    }
    dom.drawerBackdrop.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  /* ------------------------------------------------------------------------
     Rendering: Global Progress & Left Sidebar (Chapters 1->6 & Sets)
     ------------------------------------------------------------------------ */
  function renderGlobalStats() {
    var g = computeGlobalStats();
    var pctDone = g.total > 0 ? Math.round((g.answered / g.total) * 100) : 0;
    var pctCorrectBar = g.total > 0 ? (g.correct / g.total) * 100 : 0;
    var pctWrongBar = g.total > 0 ? (g.wrong / g.total) * 100 : 0;
    var accuracy = g.answered > 0 ? Math.round((g.correct / g.answered) * 100) + '%' : '—';

    dom.globalProgressText.textContent = g.answered + ' / ' + g.total + ' câu (' + pctDone + '%)';
    dom.globalBarCorrect.style.width = pctCorrectBar.toFixed(2) + '%';
    dom.globalBarWrong.style.width = pctWrongBar.toFixed(2) + '%';
    dom.globalCorrectCount.textContent = String(g.correct);
    dom.globalWrongCount.textContent = String(g.wrong);
    dom.globalAccuracyText.textContent = accuracy;

    // Mobile drawer compact summary
    dom.sidebarMobileStats.innerHTML =
      '<div class="global-progress-pill">' +
      '<div class="global-progress-top">' +
      '<span class="gp-label">Tiến độ toàn khóa</span>' +
      '<span class="gp-numbers">' +
      escapeHtml(g.answered + '/' + g.total + ' (' + pctDone + '%)') +
      '</span>' +
      '</div>' +
      '<div class="progress-track progress-track-sm">' +
      '<div class="progress-fill-correct" style="width:' +
      pctCorrectBar.toFixed(2) +
      '%"></div>' +
      '<div class="progress-fill-wrong" style="width:' +
      pctWrongBar.toFixed(2) +
      '%"></div>' +
      '</div>' +
      '<div class="global-progress-meta">' +
      '<span class="stat-dot stat-dot-correct"><b>' +
      g.correct +
      '</b> đúng</span>' +
      '<span class="stat-dot stat-dot-wrong"><b>' +
      g.wrong +
      '</b> sai</span>' +
      '</div>' +
      '</div>';
  }

  function renderSidebar() {
    var activeCh = getActiveChapter();
    var reviewActive = isReviewMode();
    var frag = document.createDocumentFragment();

    chapters.forEach(function (ch) {
      var chIds = ch.questions.map(function (q) {
        return q.id;
      });
      var chStats = computeStatsForIds(chIds, state.answers);
      var isCurrentChapter = activeCh && activeCh.id === ch.id;
      var isExpanded = state.expandedChapterIds.indexOf(ch.id) !== -1;

      var groupEl = document.createElement('div');
      groupEl.className =
        'chapter-group' +
        (isCurrentChapter ? ' is-active' : '') +
        (isExpanded ? ' is-expanded' : '');

      var toggleBtn = document.createElement('button');
      toggleBtn.type = 'button';
      toggleBtn.className = 'chapter-toggle-btn';
      toggleBtn.setAttribute('aria-expanded', isExpanded ? 'true' : 'false');

      var pctCorrect = chStats.total > 0 ? (chStats.correct / chStats.total) * 100 : 0;
      var pctWrong = chStats.total > 0 ? (chStats.wrong / chStats.total) * 100 : 0;

      toggleBtn.innerHTML =
        '<div class="ch-top-line">' +
        '<div class="ch-badge-wrap">' +
        '<span class="ch-num-badge">' +
        escapeHtml(ch.title) +
        '</span>' +
        '<span class="ch-q-total">' +
        escapeHtml(ch.questionCount + ' câu • ' + ch.sets.length + ' bài') +
        '</span>' +
        '</div>' +
        ICONS.chevronDown +
        '</div>' +
        '<div class="ch-subtitle-text">' +
        escapeHtml(ch.subtitle) +
        '</div>' +
        '<div class="progress-track progress-track-sm">' +
        '<div class="progress-fill-correct" style="width:' +
        pctCorrect.toFixed(2) +
        '%"></div>' +
        '<div class="progress-fill-wrong" style="width:' +
        pctWrong.toFixed(2) +
        '%"></div>' +
        '</div>' +
        '<div class="ch-stats-line">' +
        '<span>Đã làm ' +
        chStats.answered +
        '/' +
        chStats.total +
        '</span>' +
        '<span class="ch-stats-pills">' +
        '<span class="ch-stat-ok">Đúng ' +
        chStats.correct +
        '</span>' +
        '<span class="ch-stat-err">Sai ' +
        chStats.wrong +
        '</span>' +
        '</span>' +
        '</div>';

      toggleBtn.addEventListener('click', function () {
        toggleChapterExpand(ch.id);
      });
      groupEl.appendChild(toggleBtn);

      if (isExpanded) {
        var setsPanel = document.createElement('div');
        setsPanel.className = 'chapter-sets-panel';

        // Prominent Wrong Questions Review Button per Chapter
        var wrongBtn = document.createElement('button');
        wrongBtn.type = 'button';
        var isThisReview = reviewActive && state.reviewSession.chapterId === ch.id;
        wrongBtn.className =
          'sidebar-wrong-btn' +
          (chStats.wrong > 0 ? ' has-wrong' : '') +
          (isThisReview ? ' is-review-active' : '');

        if (chStats.wrong === 0 && !isThisReview) {
          wrongBtn.disabled = true;
          wrongBtn.innerHTML =
            '<span>Ôn tập câu sai</span><span class="wrong-count-pill">0 câu</span>';
        } else {
          wrongBtn.innerHTML =
            '<span>' +
            (isThisReview ? 'Đang ôn tập câu sai' : 'Ôn tập câu sai ' + escapeHtml(ch.title)) +
            '</span>' +
            '<span class="wrong-count-pill">' +
            chStats.wrong +
            ' câu</span>';
          wrongBtn.addEventListener('click', function () {
            startChapterWrongReview(ch.id);
            closeAllDrawers();
          });
        }
        setsPanel.appendChild(wrongBtn);

        // Sets list (20 questions each + remainder at end of chapter)
        ch.sets.forEach(function (setObj) {
          var sStats = computeStatsForIds(setObj.questionIds, state.answers);
          var isSetActive =
            !reviewActive && isCurrentChapter && state.activeSetIndex === setObj.setIndex;

          var setBtn = document.createElement('button');
          setBtn.type = 'button';
          setBtn.className = 'set-item-btn' + (isSetActive ? ' is-active' : '');

          var countNote =
            setObj.questionIds.length !== DEFAULT_SET_SIZE
              ? setObj.rangeLabel + ' • ' + setObj.questionIds.length + ' câu'
              : setObj.rangeLabel + ' • 20 câu';

          var rightBadgeHtml = '';
          if (sStats.answered === 0) {
            rightBadgeHtml = '<span class="set-badge-progress">0/' + sStats.total + '</span>';
          } else if (sStats.answered === sStats.total && sStats.wrong === 0) {
            rightBadgeHtml =
              '<span class="set-badge-done">✓ ' + sStats.correct + '/' + sStats.total + '</span>';
          } else {
            rightBadgeHtml =
              '<span class="set-badge-progress">' +
              sStats.answered +
              '/' +
              sStats.total +
              ' • Đúng ' +
              sStats.correct +
              '</span>';
          }

          setBtn.innerHTML =
            '<div class="set-item-left">' +
            '<span class="set-item-title">' +
            escapeHtml(setObj.title) +
            '</span>' +
            '<span class="set-item-range">' +
            escapeHtml(countNote) +
            '</span>' +
            '</div>' +
            '<div class="set-item-right">' +
            rightBadgeHtml +
            '</div>';

          setBtn.addEventListener('click', function () {
            selectChapterSet(ch.id, setObj.setIndex);
            closeAllDrawers();
          });

          setsPanel.appendChild(setBtn);
        });

        groupEl.appendChild(setsPanel);
      }

      frag.appendChild(groupEl);
    });

    dom.chapterListContainer.innerHTML = '';
    dom.chapterListContainer.appendChild(frag);
  }

  /* ------------------------------------------------------------------------
     Rendering: Context Card, Toolbar & Review Banner
     ------------------------------------------------------------------------ */
  function renderContextHeader() {
    var ch = getActiveChapter();
    var setObj = getActiveSet();
    var reviewActive = isReviewMode();
    var chWrongIds = getChapterWrongQuestionIds(ch.id);

    // Breadcrumbs
    dom.contextBreadcrumbs.innerHTML = '';
    var chBadge = document.createElement('span');
    chBadge.className = 'crumb-badge';
    chBadge.textContent = ch.title + ' (' + ch.questionCount + ' câu)';
    dom.contextBreadcrumbs.appendChild(chBadge);

    if (reviewActive) {
      var revBadge = document.createElement('span');
      revBadge.className = 'crumb-badge crumb-badge-review';
      revBadge.textContent =
        'Phiên ôn câu sai (' + state.reviewSession.questionIds.length + ' câu)';
      dom.contextBreadcrumbs.appendChild(revBadge);
    } else if (setObj) {
      var setBadge = document.createElement('span');
      setBadge.className = 'crumb-badge crumb-badge-secondary';
      setBadge.textContent =
        setObj.title + ' • ' + setObj.rangeLabel + ' (' + setObj.questionIds.length + ' câu)';
      dom.contextBreadcrumbs.appendChild(setBadge);
    }

    // Chapter Wrong Review Button in Header
    if (reviewActive) {
      dom.btnChapterWrongReview.disabled = false;
      dom.btnChapterWrongReview.className = 'btn-wrong-review is-active';
      dom.btnChapterWrongReviewText.textContent =
        'Đang ôn câu sai (' + chWrongIds.length + ' còn sai)';
    } else {
      var wrongCount = chWrongIds.length;
      dom.btnChapterWrongReview.disabled = wrongCount === 0;
      dom.btnChapterWrongReview.className =
        'btn-wrong-review' + (wrongCount > 0 ? ' has-wrong' : '');
      dom.btnChapterWrongReviewText.textContent = 'Ôn tập câu sai (' + wrongCount + ')';
    }

    // Main Title & Subtitle
    if (reviewActive) {
      dom.contextTitle.textContent = 'Ôn tập câu sai — ' + ch.title + ': ' + ch.subtitle;
      dom.contextSubtitle.textContent =
        'Làm lại trực tiếp các câu đã chọn sai trong ' + ch.title + '.';
    } else if (setObj) {
      dom.contextTitle.textContent =
        ch.title + ' — ' + setObj.title + ' (' + setObj.rangeLabel + ')';
      dom.contextSubtitle.textContent = ch.subtitle;
    }

    // View Mode Buttons
    dom.btnViewSingle.classList.toggle('active', state.viewMode === 'single');
    dom.btnViewList.classList.toggle('active', state.viewMode === 'list');
    dom.keyboardHintBar.hidden = state.viewMode !== 'single';

    // Set Filter Chips vs Review Mode Controls
    if (reviewActive) {
      dom.setFilterGroup.hidden = true;
      dom.btnQuickResetSet.hidden = true;
      dom.reviewModeBanner.hidden = false;

      var rStats = computeStatsForIds(
        state.reviewSession.questionIds,
        state.reviewSession.answers
      );
      dom.reviewBannerStats.textContent =
        'Tổng phiên: ' +
        rStats.total +
        ' câu • Đã sửa đúng: ' +
        rStats.correct +
        ' • Vẫn sai: ' +
        rStats.wrong +
        ' • Chưa làm lại: ' +
        rStats.unanswered;

      dom.btnRefilterWrong.textContent =
        'Lọc lại các câu vẫn còn sai (' + chWrongIds.length + ')';
    } else {
      dom.setFilterGroup.hidden = false;
      dom.btnQuickResetSet.hidden = false;
      dom.reviewModeBanner.hidden = true;

      if (setObj) {
        var sStats = computeStatsForIds(setObj.questionIds, state.answers);
        dom.filterAll.textContent = 'Tất cả (' + sStats.total + ')';
        dom.filterUnanswered.textContent = 'Chưa làm (' + sStats.unanswered + ')';
        dom.filterWrong.textContent = 'Đang sai (' + sStats.wrong + ')';

        dom.filterAll.classList.toggle('active', state.setFilter === 'all');
        dom.filterUnanswered.classList.toggle('active', state.setFilter === 'unanswered');
        dom.filterWrong.classList.toggle('active', state.setFilter === 'wrong');
      }
    }
  }

  /* ------------------------------------------------------------------------
     Rendering: Question Palette (Right Sticky Sidebar & Mobile Sheet)
     ------------------------------------------------------------------------ */
  function renderPalette() {
    var reviewActive = isReviewMode();
    var ch = getActiveChapter();
    var setObj = getActiveSet();
    var paletteIds = getPaletteQuestionIds();
    var answerMap = reviewActive ? state.reviewSession.answers : state.answers;
    var pStats = computeStatsForIds(paletteIds, answerMap);

    if (reviewActive) {
      dom.paletteSubtitle.textContent =
        'Ôn câu sai ' + ch.title + ' • ' + paletteIds.length + ' câu';
      dom.paletteSetNav.hidden = true;
    } else if (setObj) {
      dom.paletteSubtitle.textContent =
        setObj.title + ' (' + setObj.rangeLabel + ') • ' + paletteIds.length + ' câu';
      dom.paletteSetNav.hidden = false;
      dom.btnPrevSet.disabled = setObj.setIndex <= 1;
      dom.btnNextSet.disabled = setObj.setIndex >= ch.sets.length;
    }

    dom.paletteTotalCount.textContent = String(pStats.total);
    dom.paletteCorrectCount.textContent = String(pStats.correct);
    dom.paletteWrongCount.textContent = String(pStats.wrong);
    dom.paletteUnansweredCount.textContent = String(pStats.unanswered);

    // Determine currently focused question ID
    var displayedIds = getDisplayedQuestionIds();
    var activeIdx = getActiveQuestionIndex();
    var currentFocusedQid = displayedIds[activeIdx] || null;

    var frag = document.createDocumentFragment();
    paletteIds.forEach(function (qid, idx) {
      var meta = questionMetaById.get(qid);
      var qObj = meta ? meta.question : null;
      var rec = answerMap[qid];

      var btn = document.createElement('button');
      btn.type = 'button';
      btn.dataset.qid = qid;

      var statusClass = 'is-unanswered';
      var statusLabel = 'Chưa làm';
      if (rec) {
        if (rec.isCorrect) {
          statusClass = 'is-correct';
          statusLabel = 'Làm đúng';
        } else {
          statusClass = 'is-wrong';
          statusLabel = 'Làm sai';
        }
      }

      var isCurrent = qid === currentFocusedQid;
      btn.className =
        'palette-btn ' + statusClass + (isCurrent ? ' is-current' : '');
      btn.textContent = String(idx + 1);

      var originalLabel = qObj ? qObj.label : 'Câu ' + (idx + 1);
      btn.title = 'Ô ' + (idx + 1) + ' • ' + originalLabel + ' (' + statusLabel + ')';
      btn.setAttribute('aria-label', btn.title);

      btn.addEventListener('click', function () {
        jumpToPaletteQuestion(qid);
        if (window.innerWidth <= 860) {
          closeAllDrawers();
        }
      });

      frag.appendChild(btn);
    });

    dom.paletteGrid.innerHTML = '';
    dom.paletteGrid.appendChild(frag);

    // Update Mobile Sticky Bottom Bar
    if (state.viewMode === 'single') {
      dom.btnMobilePrevQ.hidden = false;
      dom.btnMobileNextQ.hidden = false;
      dom.btnMobilePrevQ.disabled = activeIdx <= 0 || displayedIds.length === 0;
      dom.btnMobileNextQ.disabled =
        displayedIds.length === 0 || activeIdx >= displayedIds.length - 1;
      dom.mobilePaletteSummaryText.textContent =
        displayedIds.length > 0
          ? 'Câu ' +
            (activeIdx + 1) +
            '/' +
            displayedIds.length +
            ' • Đúng ' +
            pStats.correct +
            ' • Sai ' +
            pStats.wrong
          : 'Bảng câu hỏi';
    } else {
      dom.btnMobilePrevQ.hidden = true;
      dom.btnMobileNextQ.hidden = true;
      dom.mobilePaletteSummaryText.textContent =
        'Bảng câu hỏi (' +
        pStats.answered +
        '/' +
        pStats.total +
        ' • Đúng ' +
        pStats.correct +
        ' • Sai ' +
        pStats.wrong +
        ')';
    }
  }

  /* ------------------------------------------------------------------------
     Rendering: Individual Question Card (100% Verbatim & Safe TextContent)
     ------------------------------------------------------------------------ */
  function buildQuestionCardElement(qid, posIndex, totalDisplayed) {
    var meta = questionMetaById.get(qid);
    if (!meta) return document.createElement('div');

    var q = meta.question;
    var reviewActive = isReviewMode();
    var answerRecord = getAnswerRecordForCurrentMode(qid);
    var isAnswered = Boolean(answerRecord);

    var card = document.createElement('article');
    card.className = 'question-card';
    card.id = 'qcard-' + q.id;
    card.dataset.qid = q.id;

    // 1. Header Row: Position Pill + Verbatim Label + LMS Note Badge + Section + Status Pill
    var header = document.createElement('div');
    header.className = 'q-card-header';

    var metaLeft = document.createElement('div');
    metaLeft.className = 'q-meta-left';

    var indexPill = document.createElement('span');
    indexPill.className = 'q-index-pill';
    indexPill.textContent = '#' + (posIndex + 1) + '/' + totalDisplayed;
    metaLeft.appendChild(indexPill);

    var labelSpan = document.createElement('span');
    labelSpan.className = 'q-label-text';
    labelSpan.textContent = q.label; // Verbatim e.g. "Câu 1" or "Câu 95 — ĐÃ SỬA"
    metaLeft.appendChild(labelSpan);

    if (q.note) {
      var noteBadge = document.createElement('span');
      noteBadge.className = 'q-note-badge';
      noteBadge.innerHTML = ICONS.noteWarn;
      var noteTextNode = document.createElement('span');
      noteTextNode.textContent = q.note;
      noteBadge.appendChild(noteTextNode);
      metaLeft.appendChild(noteBadge);
    }

    if (q.section) {
      var secTag = document.createElement('span');
      secTag.className = 'q-section-tag';
      secTag.textContent = q.section;
      metaLeft.appendChild(secTag);
    }

    var statusBadge = document.createElement('span');
    if (!isAnswered) {
      statusBadge.className = 'q-status-badge q-status-unanswered';
      statusBadge.textContent = reviewActive ? 'Chờ bạn làm lại' : 'Chưa trả lời';
    } else if (answerRecord.isCorrect) {
      statusBadge.className = 'q-status-badge q-status-correct';
      statusBadge.innerHTML = ICONS.check + '<span>Chính xác</span>';
    } else {
      statusBadge.className = 'q-status-badge q-status-wrong';
      statusBadge.innerHTML =
        ICONS.cross + '<span>Chưa đúng (Đáp án: ' + escapeHtml(q.correctKey) + ')</span>';
    }

    header.appendChild(metaLeft);
    header.appendChild(statusBadge);
    card.appendChild(header);

    // 2. Question Stem (100% Verbatim via textContent — protects < 15°, <70%, etc.)
    var stem = document.createElement('p');
    stem.className = 'q-stem';
    stem.textContent = q.question;
    card.appendChild(stem);

    // 3. Options List (Supports 2, 3, 4+ choices)
    var optionsList = document.createElement('div');
    optionsList.className = 'q-options-list';

    q.options.forEach(function (opt) {
      var optBtn = document.createElement('button');
      optBtn.type = 'button';
      var isUserPick = isAnswered && answerRecord.selectedKey === opt.key;
      var isRightChoice = Boolean(opt.isCorrect || opt.key === q.correctKey);

      var stateCls = '';
      var feedbackText = '';
      var feedbackIcon = '';

      if (isAnswered) {
        optBtn.classList.add('is-locked');
        if (isUserPick && isRightChoice) {
          stateCls = 'state-correct-selected';
          feedbackText = 'Chính xác';
          feedbackIcon = ICONS.check;
        } else if (isUserPick && !isRightChoice) {
          stateCls = 'state-wrong-selected';
          feedbackText = 'Bạn đã chọn';
          feedbackIcon = ICONS.cross;
        } else if (!isUserPick && isRightChoice) {
          stateCls = 'state-correct-reveal';
          feedbackText = 'Đáp án đúng';
          feedbackIcon = ICONS.check;
        } else {
          stateCls = 'state-neutral-locked';
        }
      }

      optBtn.className =
        'option-btn' +
        (isAnswered ? ' is-locked ' + stateCls : '');

      var keyBox = document.createElement('span');
      keyBox.className = 'option-key-box';
      keyBox.textContent = opt.key;
      optBtn.appendChild(keyBox);

      var bodySpan = document.createElement('span');
      bodySpan.className = 'option-body';
      bodySpan.textContent = opt.text;
      optBtn.appendChild(bodySpan);

      if (feedbackText) {
        var fbTag = document.createElement('span');
        fbTag.className = 'option-feedback-tag';
        fbTag.innerHTML = feedbackIcon;
        var fbLabel = document.createElement('span');
        fbLabel.textContent = feedbackText;
        fbTag.appendChild(fbLabel);
        optBtn.appendChild(fbTag);
      }

      if (!isAnswered) {
        optBtn.addEventListener('click', function () {
          handleSelectOption(q.id, opt.key, posIndex);
        });
      }

      optionsList.appendChild(optBtn);
    });

    card.appendChild(optionsList);

    // 4. Instant Detailed Explanation Box (Shown as soon as answered)
    if (isAnswered) {
      var explainBox = document.createElement('div');
      explainBox.className = 'explanation-box';

      var explainHeader = document.createElement('div');
      explainHeader.className = 'explanation-header';

      var explainTitle = document.createElement('span');
      explainTitle.className = 'explanation-title';
      explainTitle.innerHTML = ICONS.bulb;
      var explainTitleText = document.createElement('span');
      explainTitleText.textContent = 'Giải thích chi tiết (Đáp án chuẩn: ' + q.correctKey + ')';
      explainTitle.appendChild(explainTitleText);

      explainHeader.appendChild(explainTitle);
      explainBox.appendChild(explainHeader);

      var explainBody = document.createElement('p');
      explainBody.className = 'explanation-body';
      explainBody.textContent =
        q.explanation || 'Đáp án chuẩn cho câu hỏi này là phương án ' + q.correctKey + '.';
      explainBox.appendChild(explainBody);

      card.appendChild(explainBox);
    }

    // 5. Card Footer Controls
    if (state.viewMode === 'single') {
      var footer = document.createElement('div');
      footer.className = 'q-card-footer';

      var prevBtn = document.createElement('button');
      prevBtn.type = 'button';
      prevBtn.className = 'q-nav-btn';
      prevBtn.disabled = posIndex <= 0;
      prevBtn.innerHTML = ICONS.arrowLeft + '<span>Câu trước</span>';
      prevBtn.addEventListener('click', function () {
        navigateSingleStep(-1);
      });

      var centerActions = document.createElement('div');
      centerActions.style.display = 'flex';
      centerActions.style.alignItems = 'center';
      centerActions.style.gap = '10px';

      if (isAnswered) {
        var retryBtn = document.createElement('button');
        retryBtn.type = 'button';
        retryBtn.className = 'btn-retry-question';
        retryBtn.innerHTML = ICONS.retry + '<span>Làm lại câu này</span>';
        retryBtn.addEventListener('click', function () {
          handleRetrySingleQuestion(q.id, posIndex);
        });
        centerActions.appendChild(retryBtn);
      }

      var nextBtn = document.createElement('button');
      nextBtn.type = 'button';
      nextBtn.className = 'q-nav-btn q-nav-btn-primary';
      nextBtn.disabled = posIndex >= totalDisplayed - 1;
      nextBtn.innerHTML = '<span>Câu tiếp theo</span>' + ICONS.arrowRight;
      nextBtn.addEventListener('click', function () {
        navigateSingleStep(1);
      });

      footer.appendChild(prevBtn);
      footer.appendChild(centerActions);
      footer.appendChild(nextBtn);
      card.appendChild(footer);
    } else if (isAnswered) {
      // Compact retry action in List View
      var listFooter = document.createElement('div');
      listFooter.className = 'q-card-footer';
      listFooter.style.justifyContent = 'flex-end';

      var retryListBtn = document.createElement('button');
      retryListBtn.type = 'button';
      retryListBtn.className = 'btn-retry-question';
      retryListBtn.innerHTML = ICONS.retry + '<span>Làm lại câu này</span>';
      retryListBtn.addEventListener('click', function () {
        handleRetrySingleQuestion(q.id, posIndex);
      });

      listFooter.appendChild(retryListBtn);
      card.appendChild(listFooter);
    }

    return card;
  }

  /* ------------------------------------------------------------------------
     Rendering: Questions Container & Set Completion Card
     ------------------------------------------------------------------------ */
  var listObserver = null;

  function disconnectListObserver() {
    if (listObserver) {
      listObserver.disconnect();
      listObserver = null;
    }
  }

  function setupListScrollObserver() {
    disconnectListObserver();
    if (state.viewMode !== 'list' || !('IntersectionObserver' in window)) return;

    var cards = dom.questionsContainer.querySelectorAll('.question-card');
    if (!cards.length) return;

    listObserver = new IntersectionObserver(
      function (entries) {
        var bestEntry = null;
        for (var i = 0; i < entries.length; i++) {
          if (entries[i].isIntersecting) {
            bestEntry = entries[i];
            break;
          }
        }
        if (bestEntry && bestEntry.target && bestEntry.target.dataset.qid) {
          var visibleQid = bestEntry.target.dataset.qid;
          var displayed = getDisplayedQuestionIds();
          var foundIdx = displayed.indexOf(visibleQid);
          if (foundIdx !== -1 && foundIdx !== getActiveQuestionIndex()) {
            setActiveQuestionIndex(foundIdx);
            highlightActivePaletteButton(visibleQid);
          }
        }
      },
      {
        root: null,
        rootMargin: '-95px 0px -68% 0px',
        threshold: 0.05
      }
    );

    cards.forEach(function (c) {
      listObserver.observe(c);
    });
  }

  function highlightActivePaletteButton(qid) {
    var btns = dom.paletteGrid.querySelectorAll('.palette-btn');
    btns.forEach(function (b) {
      b.classList.toggle('is-current', b.dataset.qid === qid);
    });
  }

  function renderQuestionsList() {
    disconnectListObserver();
    var displayedIds = getDisplayedQuestionIds();
    clampCurrentQuestionIndex();
    var activeIdx = getActiveQuestionIndex();

    dom.questionsContainer.innerHTML = '';

    // Empty state handling (e.g. filter has 0 matches)
    if (displayedIds.length === 0) {
      var emptyCard = document.createElement('div');
      emptyCard.className = 'empty-state-card';

      var title = document.createElement('h3');
      title.className = 'empty-state-title';

      var desc = document.createElement('p');
      desc.className = 'empty-state-desc';

      var actionBtn = document.createElement('button');
      actionBtn.type = 'button';
      actionBtn.className = 'btn-primary-sm';

      if (isReviewMode()) {
        title.textContent = 'Tuyệt vời! Không còn câu sai nào trong chương này';
        desc.textContent =
          'Bạn đã khắc phục chính xác toàn bộ các câu hỏi từng làm sai của chương này.';
        actionBtn.textContent = 'Quay về Bài tập trong Chương';
        actionBtn.addEventListener('click', function () {
          exitWrongReviewMode();
        });
      } else if (state.setFilter === 'wrong') {
        title.textContent = 'Không có câu làm sai nào trong bài tập này';
        desc.textContent = 'Bài tập hiện tại không có câu nào đang trả lời sai.';
        actionBtn.textContent = 'Hiển thị tất cả câu hỏi trong bài';
        actionBtn.addEventListener('click', function () {
          changeSetFilter('all');
        });
      } else {
        title.textContent = 'Bạn đã hoàn thành tất cả câu hỏi trong bài này!';
        desc.textContent = 'Không còn câu hỏi nào chưa làm trong bài tập hiện tại.';
        actionBtn.textContent = 'Xem lại toàn bộ câu trong bài';
        actionBtn.addEventListener('click', function () {
          changeSetFilter('all');
        });
      }

      emptyCard.appendChild(title);
      emptyCard.appendChild(desc);
      emptyCard.appendChild(actionBtn);
      dom.questionsContainer.appendChild(emptyCard);
      renderCompletionBanner();
      return;
    }

    if (state.viewMode === 'single') {
      var currentQid = displayedIds[activeIdx];
      var singleCard = buildQuestionCardElement(currentQid, activeIdx, displayedIds.length);
      dom.questionsContainer.appendChild(singleCard);
    } else {
      var frag = document.createDocumentFragment();
      displayedIds.forEach(function (qid, idx) {
        var cardEl = buildQuestionCardElement(qid, idx, displayedIds.length);
        frag.appendChild(cardEl);
      });
      dom.questionsContainer.appendChild(frag);
      setupListScrollObserver();
    }

    renderCompletionBanner();
  }

  function renderCompletionBanner() {
    if (isReviewMode()) {
      var rIds = state.reviewSession.questionIds;
      var rStats = computeStatsForIds(rIds, state.reviewSession.answers);
      var chWrongLeft = getChapterWrongQuestionIds(state.reviewSession.chapterId).length;

      if (rIds.length > 0 && rStats.unanswered === 0) {
        dom.setCompletionCard.hidden = false;
        dom.setCompletionCard.innerHTML = '';

        var infoDiv = document.createElement('div');
        infoDiv.className = 'completion-info';
        var h3 = document.createElement('h3');
        h3.textContent =
          chWrongLeft === 0
            ? 'Hoàn tất phiên ôn tập — Bạn đã sửa đúng 100% câu sai!'
            : 'Đã hoàn thành lượt ôn tập (' + rStats.correct + '/' + rStats.total + ' câu đúng)';
        var p = document.createElement('p');
        p.textContent =
          chWrongLeft === 0
            ? 'Toàn bộ câu sai trong chương này đã được khắc phục thành công.'
            : 'Hiện vẫn còn ' +
              chWrongLeft +
              ' câu sai trong chương. Bạn có thể lọc lại để làm tiếp đến khi đúng hết.';
        infoDiv.appendChild(h3);
        infoDiv.appendChild(p);

        var actionsDiv = document.createElement('div');
        actionsDiv.className = 'completion-actions';

        if (chWrongLeft > 0) {
          var btnAgain = document.createElement('button');
          btnAgain.type = 'button';
          btnAgain.className = 'btn-primary-sm';
          btnAgain.textContent = 'Làm tiếp ' + chWrongLeft + ' câu vẫn còn sai';
          btnAgain.addEventListener('click', function () {
            refilterRemainingWrongQuestions();
          });
          actionsDiv.appendChild(btnAgain);
        }

        var btnExit = document.createElement('button');
        btnExit.type = 'button';
        btnExit.className = chWrongLeft === 0 ? 'btn-primary-sm' : 'btn-secondary-sm';
        btnExit.textContent = 'Quay lại Bài tập bình thường';
        btnExit.addEventListener('click', function () {
          exitWrongReviewMode();
        });
        actionsDiv.appendChild(btnExit);

        dom.setCompletionCard.appendChild(infoDiv);
        dom.setCompletionCard.appendChild(actionsDiv);
      } else {
        dom.setCompletionCard.hidden = true;
      }
      return;
    }

    var ch = getActiveChapter();
    var setObj = getActiveSet();
    if (!setObj) {
      dom.setCompletionCard.hidden = true;
      return;
    }

    var sStats = computeStatsForIds(setObj.questionIds, state.answers);
    if (sStats.total > 0 && sStats.unanswered === 0) {
      dom.setCompletionCard.hidden = false;
      dom.setCompletionCard.innerHTML = '';

      var pct = Math.round((sStats.correct / sStats.total) * 100);
      var info = document.createElement('div');
      info.className = 'completion-info';
      var titleEl = document.createElement('h3');
      titleEl.textContent =
        'Hoàn thành ' +
        setObj.title +
        ' (' +
        ch.title +
        ') — Đạt ' +
        sStats.correct +
        '/' +
        sStats.total +
        ' câu (' +
        pct +
        '%)';
      var subEl = document.createElement('p');
      subEl.textContent =
        sStats.wrong > 0
          ? 'Bạn có ' +
            sStats.wrong +
            ' câu chưa chính xác trong bài này. Hãy ôn lại câu sai hoặc sang bài tiếp theo.'
          : 'Xuất sắc! Bạn đã trả lời chính xác tuyệt đối toàn bộ câu hỏi trong bài này.';
      info.appendChild(titleEl);
      info.appendChild(subEl);

      var actWrap = document.createElement('div');
      actWrap.className = 'completion-actions';

      var chWrong = getChapterWrongQuestionIds(ch.id);
      if (chWrong.length > 0) {
        var btnRev = document.createElement('button');
        btnRev.type = 'button';
        btnRev.className = 'btn-secondary-sm';
        btnRev.textContent = 'Ôn câu sai ' + ch.title + ' (' + chWrong.length + ')';
        btnRev.addEventListener('click', function () {
          startChapterWrongReview(ch.id);
        });
        actWrap.appendChild(btnRev);
      }

      if (setObj.setIndex < ch.sets.length) {
        var btnNext = document.createElement('button');
        btnNext.type = 'button';
        btnNext.className = 'btn-primary-sm';
        btnNext.textContent = 'Sang Bài ' + (setObj.setIndex + 1) + ' →';
        btnNext.addEventListener('click', function () {
          selectChapterSet(ch.id, setObj.setIndex + 1);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        });
        actWrap.appendChild(btnNext);
      } else {
        var nextChapter = chapters.find(function (c) {
          return c.chapterNumber === ch.chapterNumber + 1;
        });
        if (nextChapter) {
          var btnNextCh = document.createElement('button');
          btnNextCh.type = 'button';
          btnNextCh.className = 'btn-primary-sm';
          btnNextCh.textContent = 'Sang ' + nextChapter.title + ' →';
          btnNextCh.addEventListener('click', function () {
            selectChapterSet(nextChapter.id, 1);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          });
          actWrap.appendChild(btnNextCh);
        }
      }

      dom.setCompletionCard.appendChild(info);
      dom.setCompletionCard.appendChild(actWrap);
    } else {
      dom.setCompletionCard.hidden = true;
    }
  }

  function renderAll() {
    renderGlobalStats();
    renderSidebar();
    renderContextHeader();
    renderQuestionsList();
    renderPalette();
    applyAppModeUI();
  }

  /* ------------------------------------------------------------------------
     Theory Mode: Data Loading, Rendering, Table of Contents & Mode Switching
     ------------------------------------------------------------------------ */
  var rawTheoryData = window.THEORY_DATA;
  var theoryChapters = [];
  var theoryChapterById = new Map();
  var theoryTocObserver = null;

  var theoryUiState = {
    appMode: 'quiz', // 'quiz' | 'theory' | 'mock'
    activeTheoryChapterId: 'chapter-1'
  };

  var CALLOUT_ICONS = {
    info: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>',
    formula:
      '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 2 7 12 12 22 7 12 2"></polygon><polyline points="2 17 12 22 22 17"></polyline><polyline points="2 12 12 17 22 12"></polyline></svg>',
    tip: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18h6"></path><path d="M10 22h4"></path><path d="M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.3 1 2.1V18h6v-1.2c0-.8.4-1.6 1-2.1A7 7 0 0 0 12 2z"></path></svg>',
    warning:
      '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>'
  };

  function normalizeTheoryData(data) {
    theoryChapters = [];
    theoryChapterById = new Map();
    if (!data || !Array.isArray(data.chapters)) return false;

    theoryChapters = data.chapters
      .slice()
      .sort(function (a, b) {
        return (Number(a.chapterNumber) || 0) - (Number(b.chapterNumber) || 0);
      })
      .map(function (ch) {
        var norm = {
          id: ch.id || 'chapter-' + ch.chapterNumber,
          chapterNumber: Number(ch.chapterNumber) || 1,
          title: ch.title || 'Chương ' + ch.chapterNumber,
          subtitle: ch.subtitle || '',
          sourceNote: ch.sourceNote || '',
          quizSummary: ch.quizSummary || '',
          sections: Array.isArray(ch.sections) ? ch.sections : []
        };
        theoryChapterById.set(norm.id, norm);
        return norm;
      });

    return theoryChapters.length > 0;
  }

  function isTheoryMode() {
    return theoryUiState.appMode === 'theory';
  }

  function isMockMode() {
    return theoryUiState.appMode === 'mock';
  }

  function loadTheoryUiState() {
    var firstId = theoryChapters[0] ? theoryChapters[0].id : 'chapter-1';
    theoryUiState = {
      appMode: 'quiz',
      activeTheoryChapterId: firstId
    };
    try {
      var raw = localStorage.getItem(THEORY_UI_KEY);
      if (!raw) return;
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return;
      if (parsed.appMode === 'theory' || parsed.appMode === 'quiz' || parsed.appMode === 'mock') {
        theoryUiState.appMode = parsed.appMode;
      }
      if (parsed.activeTheoryChapterId && theoryChapterById.has(parsed.activeTheoryChapterId)) {
        theoryUiState.activeTheoryChapterId = parsed.activeTheoryChapterId;
      }
    } catch (e) {
      // Ignore storage errors gracefully
    }
  }

  function saveTheoryUiState() {
    try {
      localStorage.setItem(THEORY_UI_KEY, JSON.stringify(theoryUiState));
    } catch (e) {}
  }

  function getActiveTheoryChapter() {
    return theoryChapterById.get(theoryUiState.activeTheoryChapterId) || theoryChapters[0] || null;
  }

  function disconnectTheoryTocObserver() {
    if (theoryTocObserver) {
      theoryTocObserver.disconnect();
      theoryTocObserver = null;
    }
  }

  function highlightActiveTheoryToc(sectionId) {
    if (!dom.theoryTocList) return;
    var links = dom.theoryTocList.querySelectorAll('.theory-toc-link');
    links.forEach(function (link) {
      link.classList.toggle('is-active', link.dataset.sectionId === sectionId);
    });
  }

  function setupTheoryTocObserver() {
    disconnectTheoryTocObserver();
    if (!isTheoryMode() || !('IntersectionObserver' in window) || !dom.theoryContentContainer) {
      return;
    }
    var sectionEls = dom.theoryContentContainer.querySelectorAll('.theory-section-card');
    if (!sectionEls.length) return;

    theoryTocObserver = new IntersectionObserver(
      function (entries) {
        for (var i = 0; i < entries.length; i++) {
          if (entries[i].isIntersecting && entries[i].target && entries[i].target.id) {
            highlightActiveTheoryToc(entries[i].target.id);
            break;
          }
        }
      },
      {
        root: null,
        rootMargin: '-120px 0px -65% 0px',
        threshold: 0.05
      }
    );

    sectionEls.forEach(function (el) {
      theoryTocObserver.observe(el);
    });
  }

  function jumpToTheorySection(sectionId) {
    var target = document.getElementById(sectionId);
    if (target) {
      highlightActiveTheoryToc(sectionId);
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function renderTheorySidebar() {
    if (!dom.theorySidebarList) return;
    var activeTCh = getActiveTheoryChapter();
    var frag = document.createDocumentFragment();

    theoryChapters.forEach(function (tCh) {
      var quizCh = chapterById.get(tCh.id);
      var isCurrent = activeTCh && activeTCh.id === tCh.id;

      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'theory-sidebar-btn' + (isCurrent ? ' is-active' : '');
      btn.dataset.theoryChapterId = tCh.id;

      var qCountText = quizCh ? quizCh.questionCount + ' câu trắc nghiệm' : '';
      btn.innerHTML =
        '<div class="theory-sidebar-top">' +
        '<span class="ch-num-badge">' +
        escapeHtml(tCh.title) +
        '</span>' +
        '<span class="ch-q-total">' +
        escapeHtml(tCh.sections.length + ' mục lớn') +
        '</span>' +
        '</div>' +
        '<div class="theory-sidebar-sub">' +
        escapeHtml(tCh.subtitle) +
        '</div>' +
        (qCountText
          ? '<div class="theory-sidebar-meta">' + escapeHtml(qCountText) + '</div>'
          : '');

      btn.addEventListener('click', function () {
        selectTheoryChapter(tCh.id);
        closeAllDrawers();
      });

      frag.appendChild(btn);
    });

    dom.theorySidebarList.innerHTML = '';
    dom.theorySidebarList.appendChild(frag);
  }

  function buildTheoryBlockElement(block) {
    if (!block || !block.type) return null;

    if (block.type === 'paragraph') {
      var p = document.createElement('p');
      p.className = 'theory-paragraph';
      p.innerHTML = renderRichInlineText(block.text || '');
      return p;
    }

    if (block.type === 'subheading') {
      var h4 = document.createElement('h4');
      h4.className = 'theory-subheading';
      h4.textContent = block.text || '';
      return h4;
    }

    if (block.type === 'bullets' && Array.isArray(block.items)) {
      var ul = document.createElement('ul');
      ul.className = 'theory-bullets';
      block.items.forEach(function (itemText) {
        var li = document.createElement('li');
        li.innerHTML = renderRichInlineText(itemText);
        ul.appendChild(li);
      });
      return ul;
    }

    if (block.type === 'table' && Array.isArray(block.headers) && Array.isArray(block.rows)) {
      var wrapBlock = document.createElement('div');
      wrapBlock.className = 'theory-table-block';

      if (block.caption) {
        var cap = document.createElement('div');
        cap.className = 'theory-table-caption';
        cap.textContent = block.caption;
        wrapBlock.appendChild(cap);
      }

      var scrollWrap = document.createElement('div');
      scrollWrap.className = 'theory-table-wrap';

      var table = document.createElement('table');
      table.className = 'theory-table';

      var thead = document.createElement('thead');
      var headTr = document.createElement('tr');
      block.headers.forEach(function (hText) {
        var th = document.createElement('th');
        th.textContent = hText;
        headTr.appendChild(th);
      });
      thead.appendChild(headTr);
      table.appendChild(thead);

      var tbody = document.createElement('tbody');
      block.rows.forEach(function (row) {
        var tr = document.createElement('tr');
        row.forEach(function (cellText) {
          var td = document.createElement('td');
          td.innerHTML = renderRichInlineText(cellText);
          tr.appendChild(td);
        });
        tbody.appendChild(tr);
      });
      table.appendChild(tbody);

      scrollWrap.appendChild(table);
      wrapBlock.appendChild(scrollWrap);
      return wrapBlock;
    }

    if (block.type === 'callout') {
      var variant = ['info', 'formula', 'tip', 'warning'].indexOf(block.variant) !== -1
        ? block.variant
        : 'info';
      var box = document.createElement('div');
      box.className = 'theory-callout is-' + variant;

      var titleDiv = document.createElement('div');
      titleDiv.className = 'theory-callout-title';
      titleDiv.innerHTML =
        (CALLOUT_ICONS[variant] || CALLOUT_ICONS.info) +
        '<span>' +
        escapeHtml(block.title || 'Ghi chú quan trọng') +
        '</span>';
      box.appendChild(titleDiv);

      if (Array.isArray(block.items) && block.items.length > 0) {
        var list = document.createElement('ul');
        list.className = 'theory-callout-list';
        block.items.forEach(function (it) {
          var li = document.createElement('li');
          li.innerHTML = renderRichInlineText(it);
          list.appendChild(li);
        });
        box.appendChild(list);
      }
      return box;
    }

    return null;
  }

  function renderTheoryWorkspace() {
    if (!dom.theoryWorkspace) return;
    disconnectTheoryTocObserver();

    if (!theoryChapters.length) {
      dom.theoryContentContainer.innerHTML =
        '<div class="error-card"><h2>Không tìm thấy dữ liệu lý thuyết (<code>theory_data.js</code>)</h2><p>Vui lòng đảm bảo file <code>theory_data.js</code> nằm cùng thư mục với <code>index.html</code>.</p></div>';
      return;
    }

    var activeTCh = getActiveTheoryChapter();
    if (!activeTCh) return;
    var quizCh = chapterById.get(activeTCh.id);

    // 1. Quick Chapter Selector Pills (Chương 1 -> Chương 6)
    var tabsFrag = document.createDocumentFragment();
    theoryChapters.forEach(function (tCh) {
      var tabBtn = document.createElement('button');
      tabBtn.type = 'button';
      tabBtn.role = 'tab';
      var isCurrent = tCh.id === activeTCh.id;
      tabBtn.className = 'theory-ch-pill' + (isCurrent ? ' is-active' : '');
      tabBtn.setAttribute('aria-selected', isCurrent ? 'true' : 'false');
      tabBtn.dataset.theoryChapterId = tCh.id;
      tabBtn.textContent = tCh.title;
      tabBtn.addEventListener('click', function () {
        selectTheoryChapter(tCh.id);
      });
      tabsFrag.appendChild(tabBtn);
    });
    dom.theoryChapterTabs.innerHTML = '';
    dom.theoryChapterTabs.appendChild(tabsFrag);

    // 2. Chapter Hero Card
    dom.theoryHeroCard.innerHTML = '';
    var heroTop = document.createElement('div');
    heroTop.className = 'theory-hero-top';

    var badgesWrap = document.createElement('div');
    badgesWrap.className = 'theory-hero-badges';
    badgesWrap.innerHTML =
      '<span class="crumb-badge">' +
      escapeHtml(activeTCh.title) +
      '</span>' +
      '<span class="crumb-badge crumb-badge-secondary">' +
      escapeHtml(activeTCh.sections.length + ' mục trọng tâm') +
      '</span>' +
      (quizCh
        ? '<span class="crumb-badge crumb-badge-secondary">' +
          escapeHtml(quizCh.questionCount + ' câu trắc nghiệm') +
          '</span>'
        : '');

    var quickQuizBtn = document.createElement('button');
    quickQuizBtn.type = 'button';
    quickQuizBtn.className = 'btn-primary-sm';
    quickQuizBtn.textContent = 'Làm trắc nghiệm ' + activeTCh.title + ' →';
    quickQuizBtn.addEventListener('click', function () {
      goToChapterQuiz(activeTCh.id);
    });

    heroTop.appendChild(badgesWrap);
    heroTop.appendChild(quickQuizBtn);
    dom.theoryHeroCard.appendChild(heroTop);

    var h2 = document.createElement('h2');
    h2.className = 'theory-hero-title';
    h2.textContent = activeTCh.title + ' — ' + activeTCh.subtitle;
    dom.theoryHeroCard.appendChild(h2);

    if (activeTCh.sourceNote) {
      var srcP = document.createElement('p');
      srcP.className = 'theory-hero-source';
      srcP.textContent = activeTCh.sourceNote;
      dom.theoryHeroCard.appendChild(srcP);
    }

    if (activeTCh.chapterNumber === 1 && rawTheoryData && rawTheoryData.overview) {
      var ovDiv = document.createElement('div');
      ovDiv.className = 'theory-overview-box';
      ovDiv.innerHTML = renderRichInlineText(rawTheoryData.overview);
      dom.theoryHeroCard.appendChild(ovDiv);
    }

    // 3. Mobile/Tablet Inline TOC + Right Desktop Sticky TOC
    dom.theoryMobileToc.innerHTML = '';
    var mTocTitle = document.createElement('div');
    mTocTitle.className = 'theory-mobile-toc-title';
    mTocTitle.textContent = 'Mục lục nhanh ' + activeTCh.title;
    dom.theoryMobileToc.appendChild(mTocTitle);

    var mTocChips = document.createElement('div');
    mTocChips.className = 'theory-mobile-toc-chips';

    var dTocFrag = document.createDocumentFragment();
    dom.theoryTocSubtitle.textContent = activeTCh.title + ' • ' + activeTCh.sections.length + ' mục';

    activeTCh.sections.forEach(function (sec, sIdx) {
      var mChip = document.createElement('button');
      mChip.type = 'button';
      mChip.className = 'theory-mobile-toc-chip';
      mChip.textContent = sec.roman + '. ' + sec.title;
      mChip.addEventListener('click', function () {
        jumpToTheorySection(sec.id);
      });
      mTocChips.appendChild(mChip);

      var dLink = document.createElement('button');
      dLink.type = 'button';
      dLink.className = 'theory-toc-link' + (sIdx === 0 ? ' is-active' : '');
      dLink.dataset.sectionId = sec.id;
      dLink.innerHTML =
        '<span class="theory-toc-roman">' +
        escapeHtml(sec.roman + '.') +
        '</span><span>' +
        escapeHtml(sec.title) +
        '</span>';
      dLink.addEventListener('click', function () {
        jumpToTheorySection(sec.id);
      });
      dTocFrag.appendChild(dLink);
    });

    dom.theoryMobileToc.appendChild(mTocChips);
    dom.theoryTocList.innerHTML = '';
    dom.theoryTocList.appendChild(dTocFrag);
    dom.btnTheoryTocToQuiz.textContent = 'Làm bài tập ' + activeTCh.title + ' →';

    // 4. Sections Content
    var contentFrag = document.createDocumentFragment();
    activeTCh.sections.forEach(function (sec) {
      var secEl = document.createElement('section');
      secEl.className = 'theory-section-card';
      secEl.id = sec.id;

      var secHead = document.createElement('div');
      secHead.className = 'theory-section-header';

      var romanBadge = document.createElement('span');
      romanBadge.className = 'theory-roman-badge';
      romanBadge.textContent = sec.roman;

      var secTitle = document.createElement('h3');
      secTitle.className = 'theory-section-title';
      secTitle.textContent = sec.title;

      secHead.appendChild(romanBadge);
      secHead.appendChild(secTitle);
      secEl.appendChild(secHead);

      var blocksWrap = document.createElement('div');
      blocksWrap.className = 'theory-blocks';
      if (Array.isArray(sec.blocks)) {
        sec.blocks.forEach(function (blk) {
          var el = buildTheoryBlockElement(blk);
          if (el) blocksWrap.appendChild(el);
        });
      }
      secEl.appendChild(blocksWrap);
      contentFrag.appendChild(secEl);
    });

    dom.theoryContentContainer.innerHTML = '';
    dom.theoryContentContainer.appendChild(contentFrag);

    // 5. Bottom CTA Card ("Làm bài tập trắc nghiệm Chương này →") & Prev/Next Chapter Buttons
    dom.theoryBottomFooter.innerHTML = '';
    var ctaCard = document.createElement('div');
    ctaCard.className = 'theory-cta-card';

    var ctaText = document.createElement('div');
    ctaText.className = 'theory-cta-text';
    var ctaH3 = document.createElement('h3');
    ctaH3.textContent = 'Sẵn sàng kiểm tra kiến thức ' + activeTCh.title + '?';
    var ctaP = document.createElement('p');
    ctaP.textContent = quizCh
      ? 'Chuyển thẳng sang ' +
        quizCh.sets.length +
        ' bài tập trắc nghiệm (' +
        quizCh.questionCount +
        ' câu hỏi kèm giải thích chi tiết) của ' +
        activeTCh.title +
        '.'
      : activeTCh.quizSummary || 'Luyện tập các câu hỏi trắc nghiệm của chương này.';
    ctaText.appendChild(ctaH3);
    ctaText.appendChild(ctaP);

    var ctaBtn = document.createElement('button');
    ctaBtn.type = 'button';
    ctaBtn.id = 'btnTheoryToQuizBottom';
    ctaBtn.className = 'btn-theory-to-quiz-lg';
    ctaBtn.textContent = 'Làm bài tập trắc nghiệm Chương này →';
    ctaBtn.addEventListener('click', function () {
      goToChapterQuiz(activeTCh.id);
    });

    ctaCard.appendChild(ctaText);
    ctaCard.appendChild(ctaBtn);
    dom.theoryBottomFooter.appendChild(ctaCard);

    var stepNav = document.createElement('div');
    stepNav.className = 'theory-chapter-step-nav';

    var currentPos = theoryChapters.findIndex(function (c) {
      return c.id === activeTCh.id;
    });
    var prevTCh = currentPos > 0 ? theoryChapters[currentPos - 1] : null;
    var nextTCh =
      currentPos !== -1 && currentPos < theoryChapters.length - 1
        ? theoryChapters[currentPos + 1]
        : null;

    var prevStepBtn = document.createElement('button');
    prevStepBtn.type = 'button';
    prevStepBtn.className = 'btn-theory-step';
    prevStepBtn.disabled = !prevTCh;
    prevStepBtn.textContent = prevTCh ? '← Lý thuyết ' + prevTCh.title : '← Đây là Chương đầu tiên';
    if (prevTCh) {
      prevStepBtn.addEventListener('click', function () {
        selectTheoryChapter(prevTCh.id);
      });
    }

    var nextStepBtn = document.createElement('button');
    nextStepBtn.type = 'button';
    nextStepBtn.className = 'btn-theory-step';
    nextStepBtn.disabled = !nextTCh;
    nextStepBtn.textContent = nextTCh ? 'Lý thuyết ' + nextTCh.title + ' →' : 'Đã đến Chương cuối cùng';
    if (nextTCh) {
      nextStepBtn.addEventListener('click', function () {
        selectTheoryChapter(nextTCh.id);
      });
    }

    stepNav.appendChild(prevStepBtn);
    stepNav.appendChild(nextStepBtn);
    dom.theoryBottomFooter.appendChild(stepNav);

    renderTheorySidebar();
    setupTheoryTocObserver();
  }

  /* ------------------------------------------------------------------------
     Mock Exams ("Thi thử") Module — 5 Exams + Random 60-Q + Timed/Practice
     ------------------------------------------------------------------------ */
  var rawMockData = window.MOCK_EXAM_DATA;
  var mockExams = [];
  var mockExamById = new Map();
  var mockQuestionById = new Map(); // qid -> { question, exam }
  var mockTimerInterval = null;

  var mockState = {
    version: 1,
    bestScores: {}, // { [examId]: { bestScore10, bestCorrect, total, attempts, lastAttemptAt } }
    history: [], // recent submissions
    wrongIds: [], // unique mock question IDs answered wrong
    settings: {
      durationMinutes: 60,
      shuffleQuestions: false,
      shuffleOptions: false
    },
    activeSession: null
  };

  function normalizeMockData(data) {
    mockExams = [];
    mockExamById = new Map();
    mockQuestionById = new Map();
    if (!data || !Array.isArray(data.exams) || data.exams.length === 0) return false;

    mockExams = data.exams
      .slice()
      .sort(function (a, b) {
        return (Number(a.examNumber) || 0) - (Number(b.examNumber) || 0);
      })
      .map(function (ex) {
        var qs = Array.isArray(ex.questions) ? ex.questions.slice() : [];
        var normEx = {
          id: ex.id || 'mock-' + ex.examNumber,
          examNumber: Number(ex.examNumber) || 1,
          title: ex.title || 'Đề thi thử ' + ex.examNumber,
          subtitle: ex.subtitle || '',
          sourceFile: ex.sourceFile || '',
          questionCount: qs.length,
          defaultMinutes: Number(ex.defaultMinutes) || 60,
          questions: qs
        };
        mockExamById.set(normEx.id, normEx);
        qs.forEach(function (q) {
          mockQuestionById.set(q.id, { question: q, exam: normEx });
        });
        return normEx;
      });

    return mockExams.length > 0;
  }

  function createDefaultMockState() {
    return {
      version: 1,
      bestScores: {},
      history: [],
      wrongIds: [],
      settings: {
        durationMinutes: 60,
        shuffleQuestions: false,
        shuffleOptions: false
      },
      activeSession: null
    };
  }

  function loadMockState() {
    var defaults = createDefaultMockState();
    try {
      var raw = localStorage.getItem(MOCK_STORAGE_KEY);
      if (!raw) {
        mockState = defaults;
        return;
      }
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') {
        mockState = defaults;
        return;
      }

      var cleanBest = {};
      if (parsed.bestScores && typeof parsed.bestScores === 'object') {
        Object.keys(parsed.bestScores).forEach(function (eid) {
          var b = parsed.bestScores[eid];
          if (b && typeof b === 'object') {
            cleanBest[eid] = {
              bestScore10: Number(b.bestScore10) || 0,
              bestCorrect: Number(b.bestCorrect) || 0,
              total: Number(b.total) || 60,
              attempts: Number(b.attempts) || 0,
              lastAttemptAt: Number(b.lastAttemptAt) || 0
            };
          }
        });
      }

      var cleanHistory = Array.isArray(parsed.history)
        ? parsed.history.slice(0, 30).filter(function (h) {
            return h && typeof h === 'object' && typeof h.title === 'string';
          })
        : [];

      var cleanWrong = Array.isArray(parsed.wrongIds)
        ? parsed.wrongIds.filter(function (qid, idx, arr) {
            return mockQuestionById.has(qid) && arr.indexOf(qid) === idx;
          })
        : [];

      var dur = Number(parsed.settings && parsed.settings.durationMinutes);
      if ([30, 45, 60, 90].indexOf(dur) === -1) dur = 60;

      var cleanSettings = {
        durationMinutes: dur,
        shuffleQuestions: Boolean(parsed.settings && parsed.settings.shuffleQuestions),
        shuffleOptions: Boolean(parsed.settings && parsed.settings.shuffleOptions)
      };

      var cleanSession = null;
      if (
        parsed.activeSession &&
        typeof parsed.activeSession === 'object' &&
        Array.isArray(parsed.activeSession.questionItems) &&
        parsed.activeSession.questionItems.length > 0
      ) {
        var s = parsed.activeSession;
        var validItems = s.questionItems.filter(function (it) {
          return it && mockQuestionById.has(it.qid);
        });
        if (validItems.length > 0) {
          var validSet = {};
          validItems.forEach(function (it) {
            validSet[it.qid] = true;
          });
          var cleanAns = {};
          if (s.answers && typeof s.answers === 'object') {
            Object.keys(s.answers).forEach(function (qid) {
              var rec = s.answers[qid];
              if (validSet[qid] && rec && typeof rec.selectedKey === 'string') {
                var qObj = mockQuestionById.get(qid).question;
                cleanAns[qid] = {
                  selectedKey: rec.selectedKey,
                  isCorrect: rec.selectedKey === qObj.correctKey
                };
              }
            });
          }
          var cleanFlag = {};
          if (s.flagged && typeof s.flagged === 'object') {
            Object.keys(s.flagged).forEach(function (qid) {
              if (validSet[qid] && s.flagged[qid]) cleanFlag[qid] = true;
            });
          }
          var mode = ['timed', 'practice', 'wrong-review'].indexOf(s.mode) !== -1 ? s.mode : 'timed';
          var vMode = s.viewMode === 'list' ? 'list' : 'single';
          var rFilter = ['all', 'correct', 'wrong', 'blank', 'flagged'].indexOf(s.resultFilter) !== -1
            ? s.resultFilter
            : 'all';
          var curIdx = Math.max(0, Math.min(Number(s.currentIndex) || 0, validItems.length - 1));
          cleanSession = {
            examId: String(s.examId || 'mock-1'),
            title: String(s.title || 'Đề thi thử'),
            mode: mode,
            viewMode: vMode,
            questionItems: validItems,
            answers: cleanAns,
            flagged: cleanFlag,
            currentIndex: curIdx,
            durationSeconds: Math.max(60, Number(s.durationSeconds) || 3600),
            remainingSeconds: Math.max(0, Number(s.remainingSeconds) || 0),
            startedAt: Number(s.startedAt) || Date.now(),
            submitted: Boolean(s.submitted),
            resultFilter: rFilter
          };
        }
      }

      mockState = {
        version: 1,
        bestScores: cleanBest,
        history: cleanHistory,
        wrongIds: cleanWrong,
        settings: cleanSettings,
        activeSession: cleanSession
      };
    } catch (e) {
      mockState = defaults;
    }
  }

  function saveMockState() {
    try {
      localStorage.setItem(MOCK_STORAGE_KEY, JSON.stringify(mockState));
    } catch (e) {}
  }

  function shuffleArrayCopy(arr) {
    var copy = arr.slice();
    for (var i = copy.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function formatSecondsMMSS(totalSec) {
    var sec = Math.max(0, Math.floor(totalSec));
    var mins = Math.floor(sec / 60);
    var rem = sec % 60;
    return (mins < 10 ? '0' : '') + mins + ':' + (rem < 10 ? '0' : '') + rem;
  }

  function formatTimestampVi(ts) {
    if (!ts) return 'Chưa thi';
    try {
      var d = new Date(ts);
      var dd = ('0' + d.getDate()).slice(-2);
      var mm = ('0' + (d.getMonth() + 1)).slice(-2);
      var hh = ('0' + d.getHours()).slice(-2);
      var mi = ('0' + d.getMinutes()).slice(-2);
      return dd + '/' + mm + '/' + d.getFullYear() + ' ' + hh + ':' + mi;
    } catch (e) {
      return '';
    }
  }

  function stopMockTimer() {
    if (mockTimerInterval) {
      clearInterval(mockTimerInterval);
      mockTimerInterval = null;
    }
  }

  function updateMockTimerDisplay() {
    var s = mockState.activeSession;
    if (!dom.mockTimerBox || !dom.mockTimerValue) return;
    if (!s || s.mode !== 'timed') {
      dom.mockTimerBox.hidden = true;
      return;
    }
    dom.mockTimerBox.hidden = false;
    dom.mockTimerValue.textContent = formatSecondsMMSS(s.remainingSeconds);
    dom.mockTimerBox.classList.remove('is-warn', 'is-urgent');
    if (!s.submitted) {
      if (s.remainingSeconds <= 60) {
        dom.mockTimerBox.classList.add('is-urgent');
      } else if (s.remainingSeconds <= 300) {
        dom.mockTimerBox.classList.add('is-warn');
      }
    }
  }

  function startMockTimerIfNeeded() {
    stopMockTimer();
    var s = mockState.activeSession;
    if (!isMockMode() || !s || s.mode !== 'timed' || s.submitted) return;
    updateMockTimerDisplay();
    mockTimerInterval = setInterval(function () {
      var cur = mockState.activeSession;
      if (!isMockMode() || !cur || cur.mode !== 'timed' || cur.submitted) {
        stopMockTimer();
        return;
      }
      if (cur.remainingSeconds > 0) {
        cur.remainingSeconds -= 1;
        saveMockState();
        updateMockTimerDisplay();
      }
      if (cur.remainingSeconds <= 0) {
        stopMockTimer();
        submitActiveMockExam(true);
      }
    }, 1000);
  }

  function buildMixedExamQuestions() {
    // Draw 12 randomized questions from each of the 5 mock exams (= 60 questions balanced)
    var pool = [];
    mockExams.forEach(function (ex) {
      var picked = shuffleArrayCopy(ex.questions).slice(0, 12);
      picked.forEach(function (q) {
        pool.push(q);
      });
    });
    return shuffleArrayCopy(pool);
  }

  function startMockSession(examId, mode) {
    var questionsList = [];
    var sessionTitle = '';
    var shouldShuffleQ = Boolean(mockState.settings.shuffleQuestions);
    var shouldShuffleOpt = Boolean(mockState.settings.shuffleOptions);

    if (examId === 'mock-mixed') {
      questionsList = buildMixedExamQuestions();
      sessionTitle = 'Đề tổng hợp ngẫu nhiên (60 câu)';
      shouldShuffleQ = false; // already randomized balanced across 5 exams
    } else if (examId === 'mock-wrong') {
      if (!mockState.wrongIds.length) {
        showToast('Hiện chưa có câu làm sai nào trong 5 đề thi thử!');
        return;
      }
      questionsList = mockState.wrongIds
        .map(function (qid) {
          var meta = mockQuestionById.get(qid);
          return meta ? meta.question : null;
        })
        .filter(Boolean);
      sessionTitle = 'Ôn tập câu làm sai Thi thử (' + questionsList.length + ' câu)';
      mode = 'wrong-review';
    } else {
      var ex = mockExamById.get(examId);
      if (!ex) return;
      questionsList = ex.questions.slice();
      sessionTitle = ex.title;
    }

    if (shouldShuffleQ) {
      questionsList = shuffleArrayCopy(questionsList);
    }

    var questionItems = questionsList.map(function (q) {
      var keys = q.options.map(function (o) {
        return o.key;
      });
      if (shouldShuffleOpt) {
        keys = shuffleArrayCopy(keys);
      }
      return { qid: q.id, optionOrder: keys };
    });

    var durSec = (Number(mockState.settings.durationMinutes) || 60) * 60;
    mockState.activeSession = {
      examId: examId,
      title: sessionTitle,
      mode: mode,
      viewMode: 'single',
      questionItems: questionItems,
      answers: {},
      flagged: {},
      currentIndex: 0,
      durationSeconds: durSec,
      remainingSeconds: durSec,
      startedAt: Date.now(),
      submitted: false,
      resultFilter: 'all'
    };

    saveMockState();
    applyAppModeUI();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function updateMockWrongBank(qid, isCorrect) {
    var idx = mockState.wrongIds.indexOf(qid);
    if (isCorrect) {
      if (idx !== -1) mockState.wrongIds.splice(idx, 1);
    } else if (idx === -1) {
      mockState.wrongIds.push(qid);
    }
  }

  function submitActiveMockExam(isAutoTimeout) {
    var s = mockState.activeSession;
    if (!s || s.submitted) return;

    stopMockTimer();
    closeMockSubmitModal();
    s.submitted = true;
    s.resultFilter = 'all';
    s.currentIndex = 0;

    var correct = 0;
    var total = s.questionItems.length;
    s.questionItems.forEach(function (it) {
      var rec = s.answers[it.qid];
      var qObj = mockQuestionById.get(it.qid).question;
      if (rec) {
        var ok = rec.selectedKey === qObj.correctKey;
        rec.isCorrect = ok;
        if (ok) correct++;
        updateMockWrongBank(it.qid, ok);
      }
    });

    var score10 = total > 0 ? Math.round((correct / total) * 100) / 10 : 0;
    var usedSec =
      s.mode === 'timed' ? Math.max(0, s.durationSeconds - s.remainingSeconds) : 0;
    var now = Date.now();

    var prevBest = mockState.bestScores[s.examId];
    mockState.bestScores[s.examId] = {
      bestScore10: prevBest ? Math.max(prevBest.bestScore10, score10) : score10,
      bestCorrect: prevBest ? Math.max(prevBest.bestCorrect, correct) : correct,
      total: total,
      attempts: (prevBest ? prevBest.attempts : 0) + 1,
      lastAttemptAt: now
    };

    mockState.history.unshift({
      id: 'hist-' + now,
      examId: s.examId,
      title: s.title,
      mode: s.mode,
      correct: correct,
      total: total,
      score10: score10,
      durationUsedSec: usedSec,
      finishedAt: now
    });
    if (mockState.history.length > 30) {
      mockState.history = mockState.history.slice(0, 30);
    }

    saveMockState();
    renderMockWorkspace();
    renderMockPalette();
    renderMockSidebar();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast(
      isAutoTimeout
        ? 'Hết giờ làm bài! Đạt ' + score10 + '/10 (' + correct + '/' + total + ' câu đúng).'
        : 'Đã nộp bài! Kết quả: ' + score10 + '/10 (' + correct + '/' + total + ' câu đúng).'
    );
  }

  function openMockSubmitModal() {
    var s = mockState.activeSession;
    if (!s || s.submitted || !dom.mockSubmitModal) return;
    var answered = Object.keys(s.answers).length;
    var total = s.questionItems.length;
    var unanswered = Math.max(0, total - answered);
    var flaggedCount = Object.keys(s.flagged).filter(function (k) {
      return s.flagged[k];
    }).length;
    dom.mockSubmitModalDesc.textContent =
      'Bạn đã trả lời ' +
      answered +
      '/' +
      total +
      ' câu' +
      (unanswered > 0 ? ' (còn ' + unanswered + ' câu bỏ trống)' : '') +
      (flaggedCount > 0 ? ' và đánh dấu xem lại ' + flaggedCount + ' câu.' : '.') +
      ' Bạn có chắc chắn muốn nộp bài để chấm điểm ngay?';
    dom.mockSubmitModal.hidden = false;
  }

  function closeMockSubmitModal() {
    if (dom.mockSubmitModal) dom.mockSubmitModal.hidden = true;
  }

  function exitMockSessionToHub() {
    stopMockTimer();
    mockState.activeSession = null;
    saveMockState();
    applyAppModeUI();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function getMockFilteredItems() {
    var s = mockState.activeSession;
    if (!s) return [];
    if (!s.submitted || s.resultFilter === 'all') {
      return s.questionItems;
    }
    return s.questionItems.filter(function (it) {
      var rec = s.answers[it.qid];
      if (s.resultFilter === 'correct') return Boolean(rec && rec.isCorrect);
      if (s.resultFilter === 'wrong') return Boolean(rec && !rec.isCorrect);
      if (s.resultFilter === 'blank') return !rec;
      if (s.resultFilter === 'flagged') return Boolean(s.flagged[it.qid]);
      return true;
    });
  }

  function renderMockSidebar() {
    if (!dom.mockSidebarList) return;
    var activeSess = mockState.activeSession;
    var frag = document.createDocumentFragment();

    // Quick Back to Hub Button
    var hubBtn = document.createElement('button');
    hubBtn.type = 'button';
    hubBtn.className = 'theory-sidebar-btn' + (!activeSess ? ' is-active' : '');
    hubBtn.innerHTML =
      '<div class="theory-sidebar-top">' +
      '<span class="ch-num-badge">Tổng quan</span>' +
      '<span class="ch-q-total">' +
      mockExams.length +
      ' đề • 300 câu</span>' +
      '</div>' +
      '<div class="theory-sidebar-sub">Chọn đề thi thử &amp; Lịch sử làm bài</div>';
    hubBtn.addEventListener('click', function () {
      exitMockSessionToHub();
      closeAllDrawers();
    });
    frag.appendChild(hubBtn);

    // Wrong review button in sidebar
    var wrongBtn = document.createElement('button');
    wrongBtn.type = 'button';
    var wrongCount = mockState.wrongIds.length;
    var isWrongSess = activeSess && activeSess.examId === 'mock-wrong';
    wrongBtn.className =
      'sidebar-wrong-btn' +
      (wrongCount > 0 ? ' has-wrong' : '') +
      (isWrongSess ? ' is-review-active' : '');
    wrongBtn.disabled = wrongCount === 0 && !isWrongSess;
    wrongBtn.innerHTML =
      '<span>Ôn câu sai Thi thử</span><span class="wrong-count-pill">' + wrongCount + ' câu</span>';
    wrongBtn.addEventListener('click', function () {
      startMockSession('mock-wrong', 'wrong-review');
      closeAllDrawers();
    });
    frag.appendChild(wrongBtn);

    mockExams.forEach(function (ex) {
      var best = mockState.bestScores[ex.id];
      var isCur = activeSess && activeSess.examId === ex.id;
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'theory-sidebar-btn' + (isCur ? ' is-active' : '');
      var bestStr = best
        ? 'Cao nhất: ' + best.bestScore10 + '/10 (' + best.bestCorrect + '/' + best.total + ')'
        : 'Chưa làm bài';
      btn.innerHTML =
        '<div class="theory-sidebar-top">' +
        '<span class="ch-num-badge">' +
        escapeHtml(ex.title) +
        '</span>' +
        '<span class="ch-q-total">' +
        ex.questionCount +
        ' câu</span>' +
        '</div>' +
        '<div class="theory-sidebar-meta">' +
        escapeHtml(bestStr) +
        '</div>';
      btn.addEventListener('click', function () {
        startMockSession(ex.id, 'timed');
        closeAllDrawers();
      });
      frag.appendChild(btn);
    });

    dom.mockSidebarList.innerHTML = '';
    dom.mockSidebarList.appendChild(frag);
  }

  function renderMockHub() {
    if (!dom.mockWorkspace) return;
    dom.mockWorkspace.innerHTML = '';

    if (!mockExams.length) {
      var errBox = document.createElement('div');
      errBox.className = 'data-error-box';
      var errTitle = document.createElement('strong');
      errTitle.textContent = 'Chưa nạp được dữ liệu 5 đề thi thử (mock_data.js).';
      var errHint = document.createElement('p');
      errHint.textContent =
        'Trình duyệt có thể đang giữ bộ nhớ đệm cũ. Vui lòng nhấn Ctrl + F5 (hoặc tải lại trang) để nạp dữ liệu mới nhất.';
      errBox.appendChild(errTitle);
      errBox.appendChild(errHint);
      dom.mockWorkspace.appendChild(errBox);
      return;
    }

    // 1. Hero + Settings Bar
    var hero = document.createElement('section');
    hero.className = 'mock-hub-hero';

    var top = document.createElement('div');
    top.className = 'mock-hub-top';

    var titleWrap = document.createElement('div');
    var h2 = document.createElement('h2');
    h2.className = 'mock-hub-title';
    h2.textContent = 'Phòng Thi Thử Khoa Học Trái Đất (GE1013)';
    var desc = document.createElement('p');
    desc.className = 'mock-hub-desc';
    desc.textContent =
      '5 bộ đề thi thử chuẩn (60 câu/đề = 300 câu) và chế độ Đề tổng hợp ngẫu nhiên. Hỗ trợ thi bấm giờ như thi thật hoặc ôn tập xem giải thích tức thì.';
    titleWrap.appendChild(h2);
    titleWrap.appendChild(desc);

    var wrongBtn = document.createElement('button');
    wrongBtn.type = 'button';
    var wrongCount = mockState.wrongIds.length;
    wrongBtn.className = 'btn-wrong-review' + (wrongCount > 0 ? ' has-wrong' : '');
    wrongBtn.disabled = wrongCount === 0;
    wrongBtn.textContent = 'Ôn tập câu làm sai (' + wrongCount + ')';
    wrongBtn.addEventListener('click', function () {
      startMockSession('mock-wrong', 'wrong-review');
    });

    top.appendChild(titleWrap);
    top.appendChild(wrongBtn);
    hero.appendChild(top);

    // Config bar: duration + shuffle questions + shuffle options
    var cfg = document.createElement('div');
    cfg.className = 'mock-config-bar';

    var durLabel = document.createElement('label');
    durLabel.className = 'mock-config-item';
    durLabel.textContent = 'Thời gian thi thử:';
    var durSel = document.createElement('select');
    durSel.className = 'mock-select';
    durSel.id = 'mockDurationSelect';
    [30, 45, 60, 90].forEach(function (mins) {
      var opt = document.createElement('option');
      opt.value = String(mins);
      opt.textContent = mins + ' phút';
      if (mockState.settings.durationMinutes === mins) opt.selected = true;
      durSel.appendChild(opt);
    });
    durSel.addEventListener('change', function () {
      mockState.settings.durationMinutes = Number(durSel.value) || 60;
      saveMockState();
    });
    durLabel.appendChild(durSel);
    cfg.appendChild(durLabel);

    var shufQLabel = document.createElement('label');
    shufQLabel.className = 'mock-toggle-label';
    var shufQInp = document.createElement('input');
    shufQInp.type = 'checkbox';
    shufQInp.checked = Boolean(mockState.settings.shuffleQuestions);
    shufQInp.addEventListener('change', function () {
      mockState.settings.shuffleQuestions = shufQInp.checked;
      saveMockState();
    });
    shufQLabel.appendChild(shufQInp);
    var shufQSpan = document.createElement('span');
    shufQSpan.textContent = 'Xáo trộn thứ tự câu hỏi';
    shufQLabel.appendChild(shufQSpan);
    cfg.appendChild(shufQLabel);

    var shufOLabel = document.createElement('label');
    shufOLabel.className = 'mock-toggle-label';
    var shufOInp = document.createElement('input');
    shufOInp.type = 'checkbox';
    shufOInp.checked = Boolean(mockState.settings.shuffleOptions);
    shufOInp.addEventListener('change', function () {
      mockState.settings.shuffleOptions = shufOInp.checked;
      saveMockState();
    });
    shufOLabel.appendChild(shufOInp);
    var shufOSpan = document.createElement('span');
    shufOSpan.textContent = 'Xáo trộn đáp án A/B/C/D';
    shufOLabel.appendChild(shufOSpan);
    cfg.appendChild(shufOLabel);

    hero.appendChild(cfg);
    dom.mockWorkspace.appendChild(hero);

    // 2. Grid of 5 Mock Tests + Mixed Mode
    var grid = document.createElement('div');
    grid.className = 'mock-hub-grid';

    // Mixed 60-Q Card
    var mixedCard = document.createElement('article');
    mixedCard.className = 'mock-exam-card mock-exam-card-special';
    var mixedBest = mockState.bestScores['mock-mixed'];
    mixedCard.innerHTML =
      '<div>' +
      '<div class="mock-card-header">' +
      '<span class="crumb-badge">ĐỀ TỔNG HỢP NGẪU NHIÊN</span>' +
      '<span class="mock-status-pill' +
      (mixedBest ? ' is-done' : '') +
      '">' +
      (mixedBest ? 'Đã thi ' + mixedBest.attempts + ' lần' : 'Rút ngẫu nhiên 12 câu/đề') +
      '</span>' +
      '</div>' +
      '<h3 class="mock-card-title" style="margin-top:8px">Đề tổng hợp ngẫu nhiên (60 câu)</h3>' +
      '<p class="mock-card-sub">Tạo đề mới mỗi lần bấm bằng cách chọn ngẫu nhiên cân đối 12 câu từ mỗi đề trong 5 Đề thi thử (tổng 60 câu).</p>' +
      '</div>' +
      '<div class="mock-card-stats">' +
      '<span>Số câu: <b>60 câu</b></span>' +
      '<span>Điểm cao nhất: <b>' +
      (mixedBest ? mixedBest.bestScore10 + '/10 (' + mixedBest.bestCorrect + '/60)' : '—') +
      '</b></span>' +
      '<span>Lần gần nhất: <b>' +
      (mixedBest ? escapeHtml(formatTimestampVi(mixedBest.lastAttemptAt)) : 'Chưa thi') +
      '</b></span>' +
      '</div>';

    var mixedActions = document.createElement('div');
    mixedActions.className = 'mock-card-actions';
    var btnMixTimed = document.createElement('button');
    btnMixTimed.type = 'button';
    btnMixTimed.className = 'btn-primary-sm';
    btnMixTimed.textContent = 'Thi thử ngẫu nhiên (' + mockState.settings.durationMinutes + 'p)';
    btnMixTimed.addEventListener('click', function () {
      startMockSession('mock-mixed', 'timed');
    });
    var btnMixPrac = document.createElement('button');
    btnMixPrac.type = 'button';
    btnMixPrac.className = 'btn-secondary-sm';
    btnMixPrac.textContent = 'Ôn tập ngẫu nhiên';
    btnMixPrac.addEventListener('click', function () {
      startMockSession('mock-mixed', 'practice');
    });
    mixedActions.appendChild(btnMixTimed);
    mixedActions.appendChild(btnMixPrac);
    mixedCard.appendChild(mixedActions);
    grid.appendChild(mixedCard);

    // 5 Mock Exam Cards
    mockExams.forEach(function (ex) {
      var best = mockState.bestScores[ex.id];
      var card = document.createElement('article');
      card.className = 'mock-exam-card';

      var topDiv = document.createElement('div');
      var hdr = document.createElement('div');
      hdr.className = 'mock-card-header';
      hdr.innerHTML =
        '<span class="crumb-badge">Đề số ' +
        ex.examNumber +
        '</span>' +
        '<span class="mock-status-pill' +
        (best ? ' is-done' : '') +
        '">' +
        (best ? 'Đã hoàn thành (' + best.attempts + ' lượt)' : 'Chưa làm') +
        '</span>';
      topDiv.appendChild(hdr);

      var h3 = document.createElement('h3');
      h3.className = 'mock-card-title';
      h3.style.marginTop = '8px';
      h3.textContent = ex.title;
      topDiv.appendChild(h3);

      var subP = document.createElement('p');
      subP.className = 'mock-card-sub';
      subP.textContent = ex.subtitle;
      topDiv.appendChild(subP);

      var statsDiv = document.createElement('div');
      statsDiv.className = 'mock-card-stats';
      statsDiv.innerHTML =
        '<span>Số câu: <b>' +
        ex.questionCount +
        ' câu</b></span>' +
        '<span>Điểm cao nhất: <b>' +
        (best ? best.bestScore10 + '/10 (' + best.bestCorrect + '/' + best.total + ')' : '—') +
        '</b></span>' +
        '<span>Lần cuối: <b>' +
        (best ? escapeHtml(formatTimestampVi(best.lastAttemptAt)) : 'Chưa thi') +
        '</b></span>';

      var actDiv = document.createElement('div');
      actDiv.className = 'mock-card-actions';

      var btnTimed = document.createElement('button');
      btnTimed.type = 'button';
      btnTimed.className = 'btn-primary-sm';
      btnTimed.textContent = 'Thi thử (Bấm giờ)';
      btnTimed.addEventListener('click', function () {
        startMockSession(ex.id, 'timed');
      });

      var btnPractice = document.createElement('button');
      btnPractice.type = 'button';
      btnPractice.className = 'btn-secondary-sm';
      btnPractice.textContent = 'Chế độ Ôn tập';
      btnPractice.addEventListener('click', function () {
        startMockSession(ex.id, 'practice');
      });

      actDiv.appendChild(btnTimed);
      actDiv.appendChild(btnPractice);

      card.appendChild(topDiv);
      card.appendChild(statsDiv);
      card.appendChild(actDiv);
      grid.appendChild(card);
    });

    dom.mockWorkspace.appendChild(grid);

    // 3. Attempt History Card
    if (mockState.history.length > 0) {
      var histCard = document.createElement('section');
      histCard.className = 'mock-history-card';

      var histHdr = document.createElement('div');
      histHdr.className = 'mock-history-header';
      var histTitle = document.createElement('h3');
      histTitle.textContent = 'Lịch sử thi thử gần đây (' + mockState.history.length + ' lượt)';
      var clearHistBtn = document.createElement('button');
      clearHistBtn.type = 'button';
      clearHistBtn.className = 'btn-subtle-action';
      clearHistBtn.textContent = 'Xóa lịch sử thi thử';
      clearHistBtn.addEventListener('click', function () {
        mockState.bestScores = {};
        mockState.history = [];
        mockState.wrongIds = [];
        saveMockState();
        renderMockWorkspace();
        renderMockSidebar();
        showToast('Đã xóa lịch sử thi thử và danh sách câu sai thi thử.');
      });
      histHdr.appendChild(histTitle);
      histHdr.appendChild(clearHistBtn);
      histCard.appendChild(histHdr);

      var histList = document.createElement('div');
      histList.className = 'mock-history-list';
      mockState.history.slice(0, 10).forEach(function (h) {
        var row = document.createElement('div');
        row.className = 'mock-history-row';
        var left = document.createElement('span');
        left.textContent =
          h.title +
          ' • ' +
          (h.mode === 'timed' ? 'Thi bấm giờ' : h.mode === 'wrong-review' ? 'Ôn câu sai' : 'Ôn tập') +
          ' • ' +
          formatTimestampVi(h.finishedAt);
        var right = document.createElement('span');
        right.className = 'mock-history-score';
        right.textContent = h.score10 + '/10 (' + h.correct + '/' + h.total + ' câu)';
        row.appendChild(left);
        row.appendChild(right);
        histList.appendChild(row);
      });
      histCard.appendChild(histList);
      dom.mockWorkspace.appendChild(histCard);
    }
  }

  function renderMockPalette() {
    var s = mockState.activeSession;
    if (!dom.mockPaletteGrid || !s) return;

    updateMockTimerDisplay();

    var total = s.questionItems.length;
    var answered = 0;
    var flagged = 0;
    var correct = 0;
    var wrong = 0;

    s.questionItems.forEach(function (it) {
      var rec = s.answers[it.qid];
      if (rec) {
        answered++;
        if (rec.isCorrect) correct++;
        else wrong++;
      }
      if (s.flagged[it.qid]) flagged++;
    });

    dom.mockPaletteTitle.textContent = s.title;
    dom.mockPaletteSubtitle.textContent =
      (s.mode === 'timed'
        ? s.submitted
          ? 'Đã chấm điểm'
          : 'Đang làm bài thi thử'
        : s.mode === 'wrong-review'
        ? 'Ôn lại câu làm sai'
        : 'Chế độ Ôn tập') +
      ' • ' +
      total +
      ' câu';

    dom.mockPaletteTotal.textContent = String(total);
    if (s.mode === 'timed' && !s.submitted) {
      dom.mockPaletteAnsweredLabel.textContent = 'Đã chọn';
      dom.mockPaletteAnswered.textContent = String(answered);
      dom.mockPaletteFlaggedLabel.textContent = 'Xem lại';
      dom.mockPaletteFlagged.textContent = String(flagged);
      dom.mockPaletteRemaining.textContent = String(total - answered);
      dom.mockPaletteLegend.innerHTML =
        '<span class="legend-item"><i class="legend-swatch swatch-unanswered"></i>Chưa làm</span>' +
        '<span class="legend-item"><i class="legend-swatch swatch-selected"></i>Đã chọn</span>' +
        '<span class="legend-item"><i class="legend-swatch swatch-flagged"></i>Xem lại</span>';
      dom.btnMockSubmitExam.hidden = false;
      dom.btnMockSubmitExam.textContent = 'Nộp bài & Chấm điểm';
    } else {
      dom.mockPaletteAnsweredLabel.textContent = 'Đúng';
      dom.mockPaletteAnswered.textContent = String(correct);
      dom.mockPaletteFlaggedLabel.textContent = 'Sai';
      dom.mockPaletteFlagged.textContent = String(wrong);
      dom.mockPaletteRemaining.textContent = String(total - answered);
      dom.mockPaletteLegend.innerHTML =
        '<span class="legend-item"><i class="legend-swatch swatch-unanswered"></i>Chưa làm</span>' +
        '<span class="legend-item"><i class="legend-swatch swatch-correct"></i>Đúng</span>' +
        '<span class="legend-item"><i class="legend-swatch swatch-wrong"></i>Sai</span>';
      dom.btnMockSubmitExam.hidden = s.submitted || s.mode === 'wrong-review';
      dom.btnMockSubmitExam.textContent = 'Kết thúc & Lưu điểm';
    }

    var filtered = getMockFilteredItems();
    var activeItem = filtered[s.currentIndex] || null;
    var activeQid = activeItem ? activeItem.qid : null;

    var frag = document.createDocumentFragment();
    s.questionItems.forEach(function (it, idx) {
      var rec = s.answers[it.qid];
      var isFlag = Boolean(s.flagged[it.qid]);
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.dataset.qid = it.qid;

      var cls = 'is-unanswered';
      if (s.mode === 'timed' && !s.submitted) {
        if (rec) cls = 'is-selected';
      } else if (rec) {
        cls = rec.isCorrect ? 'is-correct' : 'is-wrong';
      }

      btn.className =
        'palette-btn ' +
        cls +
        (isFlag ? ' is-flagged' : '') +
        (it.qid === activeQid ? ' is-current' : '');
      btn.textContent = String(idx + 1);
      btn.title = 'Câu ' + (idx + 1) + (isFlag ? ' (Đã đánh dấu xem lại)' : '');
      btn.addEventListener('click', function () {
        jumpToMockQuestion(it.qid);
        if (window.innerWidth <= 860) closeAllDrawers();
      });
      frag.appendChild(btn);
    });

    dom.mockPaletteGrid.innerHTML = '';
    dom.mockPaletteGrid.appendChild(frag);

    // Sync Mobile Bottom Bar
    if (dom.mobileBottomBar && !dom.mobileBottomBar.hidden) {
      if (s.viewMode === 'single') {
        dom.btnMobilePrevQ.hidden = false;
        dom.btnMobileNextQ.hidden = false;
        dom.btnMobilePrevQ.disabled = s.currentIndex <= 0 || filtered.length === 0;
        dom.btnMobileNextQ.disabled = filtered.length === 0 || s.currentIndex >= filtered.length - 1;
        dom.mobilePaletteSummaryText.textContent =
          filtered.length > 0
            ? 'Câu ' + (s.currentIndex + 1) + '/' + filtered.length + ' • Đã chọn ' + answered
            : 'Bảng câu hỏi';
      } else {
        dom.btnMobilePrevQ.hidden = true;
        dom.btnMobileNextQ.hidden = true;
        dom.mobilePaletteSummaryText.textContent =
          'Bảng câu hỏi (' + answered + '/' + total + ')';
      }
    }
  }

  function buildMockQuestionCard(item, posIndex, totalDisplayed) {
    var s = mockState.activeSession;
    var meta = mockQuestionById.get(item.qid);
    if (!meta) return document.createElement('div');
    var q = meta.question;
    var rec = s.answers[item.qid] || null;
    var isFlagged = Boolean(s.flagged[item.qid]);
    var revealAnswer = s.mode !== 'timed' ? Boolean(rec) : s.submitted;

    var card = document.createElement('article');
    card.className = 'question-card';
    card.id = 'mock-qcard-' + item.qid;
    card.dataset.qid = item.qid;

    // Header
    var header = document.createElement('div');
    header.className = 'q-card-header';

    var metaLeft = document.createElement('div');
    metaLeft.className = 'q-meta-left';

    var indexPill = document.createElement('span');
    indexPill.className = 'q-index-pill';
    indexPill.textContent = '#' + (posIndex + 1) + '/' + totalDisplayed;
    metaLeft.appendChild(indexPill);

    var labelSpan = document.createElement('span');
    labelSpan.className = 'q-label-text';
    labelSpan.textContent = meta.exam.title + ' • ' + q.label;
    metaLeft.appendChild(labelSpan);

    var rightGroup = document.createElement('div');
    rightGroup.style.display = 'flex';
    rightGroup.style.alignItems = 'center';
    rightGroup.style.gap = '8px';
    rightGroup.style.flexWrap = 'wrap';

    // Flag button (available in timed & practice)
    var flagBtn = document.createElement('button');
    flagBtn.type = 'button';
    flagBtn.className = 'btn-flag-question' + (isFlagged ? ' is-flagged' : '');
    flagBtn.textContent = isFlagged ? '⚑ Đã đánh dấu' : '⚐ Đánh dấu xem lại';
    flagBtn.addEventListener('click', function () {
      if (s.flagged[item.qid]) delete s.flagged[item.qid];
      else s.flagged[item.qid] = true;
      saveMockState();
      renderMockWorkspace();
      renderMockPalette();
    });
    rightGroup.appendChild(flagBtn);

    var statusBadge = document.createElement('span');
    if (revealAnswer) {
      if (rec && rec.isCorrect) {
        statusBadge.className = 'q-status-badge q-status-correct';
        statusBadge.innerHTML = ICONS.check + '<span>Chính xác</span>';
      } else if (rec && !rec.isCorrect) {
        statusBadge.className = 'q-status-badge q-status-wrong';
        statusBadge.innerHTML =
          ICONS.cross + '<span>Chưa đúng (Đáp án: ' + escapeHtml(q.correctKey) + ')</span>';
      } else {
        statusBadge.className = 'q-status-badge q-status-unanswered';
        statusBadge.textContent = 'Bỏ trống (Đáp án: ' + q.correctKey + ')';
      }
    } else if (rec) {
      statusBadge.className = 'q-status-badge q-status-unanswered';
      statusBadge.textContent = 'Đã chọn đáp án';
    } else {
      statusBadge.className = 'q-status-badge q-status-unanswered';
      statusBadge.textContent = 'Chưa chọn';
    }
    rightGroup.appendChild(statusBadge);

    header.appendChild(metaLeft);
    header.appendChild(rightGroup);
    card.appendChild(header);

    // Stem (safe textContent)
    var stem = document.createElement('p');
    stem.className = 'q-stem';
    stem.textContent = q.question;
    card.appendChild(stem);

    // Options (respecting optionOrder if shuffled, displaying A/B/C/D sequentially)
    var optionsList = document.createElement('div');
    optionsList.className = 'q-options-list';
    var optByKey = {};
    q.options.forEach(function (o) {
      optByKey[o.key] = o;
    });

    var orderKeys =
      Array.isArray(item.optionOrder) && item.optionOrder.length === q.options.length
        ? item.optionOrder
        : q.options.map(function (o) {
            return o.key;
          });
    var displayLetters = ['A', 'B', 'C', 'D'];

    orderKeys.forEach(function (origKey, oIdx) {
      var opt = optByKey[origKey];
      if (!opt) return;

      var optBtn = document.createElement('button');
      optBtn.type = 'button';
      var isUserPick = Boolean(rec && rec.selectedKey === opt.key);
      var isRightChoice = opt.key === q.correctKey;

      var cls = 'option-btn';
      var fbText = '';
      var fbIcon = '';

      if (revealAnswer) {
        cls += ' is-locked';
        if (isUserPick && isRightChoice) {
          cls += ' state-correct-selected';
          fbText = 'Chính xác';
          fbIcon = ICONS.check;
        } else if (isUserPick && !isRightChoice) {
          cls += ' state-wrong-selected';
          fbText = 'Bạn đã chọn';
          fbIcon = ICONS.cross;
        } else if (!isUserPick && isRightChoice) {
          cls += ' state-correct-reveal';
          fbText = 'Đáp án đúng';
          fbIcon = ICONS.check;
        } else {
          cls += ' state-neutral-locked';
        }
      } else if (isUserPick) {
        cls += ' is-exam-selected';
      }

      optBtn.className = cls;

      var keyBox = document.createElement('span');
      keyBox.className = 'option-key-box';
      keyBox.textContent = displayLetters[oIdx] || opt.key;
      optBtn.appendChild(keyBox);

      var bodySpan = document.createElement('span');
      bodySpan.className = 'option-body';
      bodySpan.textContent = opt.text;
      optBtn.appendChild(bodySpan);

      if (fbText) {
        var fbTag = document.createElement('span');
        fbTag.className = 'option-feedback-tag';
        fbTag.innerHTML = fbIcon;
        var fbLbl = document.createElement('span');
        fbLbl.textContent = fbText;
        fbTag.appendChild(fbLbl);
        optBtn.appendChild(fbTag);
      }

      if (!revealAnswer) {
        optBtn.addEventListener('click', function () {
          handleSelectMockOption(item.qid, opt.key, posIndex);
        });
      }

      optionsList.appendChild(optBtn);
    });

    card.appendChild(optionsList);

    // Explanation block (when answered in Practice/Wrong-Review, or after Submit in Timed)
    if (revealAnswer) {
      var explainBox = document.createElement('div');
      explainBox.className = 'explanation-box';

      var explainHeader = document.createElement('div');
      explainHeader.className = 'explanation-header';
      var explainTitle = document.createElement('span');
      explainTitle.className = 'explanation-title';
      explainTitle.innerHTML = ICONS.bulb;
      var explainTitleText = document.createElement('span');
      explainTitleText.textContent = 'Giải thích chi tiết';
      explainTitle.appendChild(explainTitleText);
      explainHeader.appendChild(explainTitle);
      explainBox.appendChild(explainHeader);

      var explainBody = document.createElement('p');
      explainBody.className = 'explanation-body';
      explainBody.textContent = q.explanation || '';
      explainBox.appendChild(explainBody);
      card.appendChild(explainBox);
    }

    // Footer Controls
    if (s.viewMode === 'single') {
      var footer = document.createElement('div');
      footer.className = 'q-card-footer';

      var prevBtn = document.createElement('button');
      prevBtn.type = 'button';
      prevBtn.className = 'q-nav-btn';
      prevBtn.disabled = posIndex <= 0;
      prevBtn.innerHTML = ICONS.arrowLeft + '<span>Câu trước</span>';
      prevBtn.addEventListener('click', function () {
        navigateMockSingle(-1);
      });

      var mid = document.createElement('div');
      mid.style.display = 'flex';
      mid.style.gap = '10px';
      if (s.mode !== 'timed' && rec) {
        var retryBtn = document.createElement('button');
        retryBtn.type = 'button';
        retryBtn.className = 'btn-retry-question';
        retryBtn.innerHTML = ICONS.retry + '<span>Làm lại câu này</span>';
        retryBtn.addEventListener('click', function () {
          delete s.answers[item.qid];
          saveMockState();
          renderMockWorkspace();
          renderMockPalette();
        });
        mid.appendChild(retryBtn);
      }

      var nextBtn = document.createElement('button');
      nextBtn.type = 'button';
      nextBtn.className = 'q-nav-btn q-nav-btn-primary';
      nextBtn.disabled = posIndex >= totalDisplayed - 1;
      nextBtn.innerHTML = '<span>Câu tiếp theo</span>' + ICONS.arrowRight;
      nextBtn.addEventListener('click', function () {
        navigateMockSingle(1);
      });

      footer.appendChild(prevBtn);
      footer.appendChild(mid);
      footer.appendChild(nextBtn);
      card.appendChild(footer);
    }

    return card;
  }

  function handleSelectMockOption(qid, selectedKey, posIndex) {
    var s = mockState.activeSession;
    if (!s || s.submitted) return;
    var meta = mockQuestionById.get(qid);
    if (!meta) return;

    var isCorrect = selectedKey === meta.question.correctKey;
    s.answers[qid] = {
      selectedKey: selectedKey,
      isCorrect: isCorrect
    };
    s.currentIndex = posIndex;

    if (s.mode !== 'timed') {
      updateMockWrongBank(qid, isCorrect);
    }

    saveMockState();
    renderMockWorkspace();
    renderMockPalette();
    if (s.mode !== 'timed') renderMockSidebar();
  }

  function navigateMockSingle(delta) {
    var s = mockState.activeSession;
    if (!s) return;
    var filtered = getMockFilteredItems();
    var nextIdx = s.currentIndex + delta;
    if (nextIdx < 0 || nextIdx >= filtered.length) return;
    s.currentIndex = nextIdx;
    saveMockState();
    renderMockWorkspace();
    renderMockPalette();
  }

  function jumpToMockQuestion(qid) {
    var s = mockState.activeSession;
    if (!s) return;
    var filtered = getMockFilteredItems();
    var idx = filtered.findIndex(function (it) {
      return it.qid === qid;
    });
    if (idx === -1 && s.submitted && s.resultFilter !== 'all') {
      s.resultFilter = 'all';
      filtered = getMockFilteredItems();
      idx = filtered.findIndex(function (it) {
        return it.qid === qid;
      });
    }
    if (idx === -1) return;
    s.currentIndex = idx;
    saveMockState();
    renderMockWorkspace();
    renderMockPalette();

    if (s.viewMode === 'list') {
      var targetEl = document.getElementById('mock-qcard-' + qid);
      if (targetEl) targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function renderMockWorkspace() {
    if (!dom.mockWorkspace) return;
    var s = mockState.activeSession;
    if (!s) {
      renderMockHub();
      return;
    }

    dom.mockWorkspace.innerHTML = '';

    // 1. Session Context Header
    var headerCard = document.createElement('section');
    headerCard.className = 'context-card';

    var topRow = document.createElement('div');
    topRow.className = 'context-top-row';
    var badges = document.createElement('div');
    badges.className = 'context-badges';
    badges.innerHTML =
      '<span class="crumb-badge">' +
      escapeHtml(s.title) +
      '</span>' +
      '<span class="crumb-badge crumb-badge-secondary">' +
      (s.mode === 'timed'
        ? s.submitted
          ? 'Đã nộp bài'
          : 'Thi bấm giờ'
        : s.mode === 'wrong-review'
        ? 'Ôn tập câu sai'
        : 'Chế độ Ôn tập') +
      '</span>';

    var backBtn = document.createElement('button');
    backBtn.type = 'button';
    backBtn.className = 'btn-secondary-sm';
    backBtn.textContent = '← Quay lại danh sách đề';
    backBtn.addEventListener('click', exitMockSessionToHub);

    topRow.appendChild(badges);
    topRow.appendChild(backBtn);
    headerCard.appendChild(topRow);

    var h2 = document.createElement('h2');
    h2.className = 'context-title';
    h2.textContent = s.title;
    headerCard.appendChild(h2);

    var toolbar = document.createElement('div');
    toolbar.className = 'context-toolbar';

    // View mode toggle (Single vs List)
    var seg = document.createElement('div');
    seg.className = 'segmented-control';
    var btnS = document.createElement('button');
    btnS.type = 'button';
    btnS.className = 'seg-btn' + (s.viewMode === 'single' ? ' active' : '');
    btnS.textContent = 'Từng câu';
    btnS.addEventListener('click', function () {
      s.viewMode = 'single';
      saveMockState();
      renderMockWorkspace();
      renderMockPalette();
    });
    var btnL = document.createElement('button');
    btnL.type = 'button';
    btnL.className = 'seg-btn' + (s.viewMode === 'list' ? ' active' : '');
    btnL.textContent = 'Tất cả câu';
    btnL.addEventListener('click', function () {
      s.viewMode = 'list';
      saveMockState();
      renderMockWorkspace();
      renderMockPalette();
    });
    seg.appendChild(btnS);
    seg.appendChild(btnL);
    toolbar.appendChild(seg);

    if (s.submitted) {
      var filterGroup = document.createElement('div');
      filterGroup.className = 'filter-chips';
      [
        { key: 'all', label: 'Tất cả' },
        { key: 'correct', label: 'Đúng' },
        { key: 'wrong', label: 'Sai' },
        { key: 'blank', label: 'Bỏ trống' },
        { key: 'flagged', label: 'Đánh dấu' }
      ].forEach(function (f) {
        var chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'chip-btn' + (s.resultFilter === f.key ? ' active' : '');
        chip.textContent = f.label;
        chip.addEventListener('click', function () {
          s.resultFilter = f.key;
          s.currentIndex = 0;
          saveMockState();
          renderMockWorkspace();
          renderMockPalette();
        });
        filterGroup.appendChild(chip);
      });
      toolbar.appendChild(filterGroup);
    }

    var spacer = document.createElement('div');
    spacer.className = 'toolbar-spacer';
    toolbar.appendChild(spacer);

    if (!s.submitted && s.mode !== 'wrong-review') {
      var submitTopBtn = document.createElement('button');
      submitTopBtn.type = 'button';
      submitTopBtn.className = 'btn-primary-sm';
      submitTopBtn.textContent = s.mode === 'timed' ? 'Nộp bài' : 'Kết thúc & Lưu điểm';
      submitTopBtn.addEventListener('click', function () {
        if (s.mode === 'timed') openMockSubmitModal();
        else submitActiveMockExam(false);
      });
      toolbar.appendChild(submitTopBtn);
    }

    headerCard.appendChild(toolbar);
    dom.mockWorkspace.appendChild(headerCard);

    // 2. Result Summary Card (after submission)
    if (s.submitted) {
      var total = s.questionItems.length;
      var correct = 0;
      var wrong = 0;
      var blank = 0;
      s.questionItems.forEach(function (it) {
        var r = s.answers[it.qid];
        if (!r) blank++;
        else if (r.isCorrect) correct++;
        else wrong++;
      });
      var score10 = total > 0 ? Math.round((correct / total) * 100) / 10 : 0;

      var resCard = document.createElement('section');
      resCard.className = 'mock-result-card';
      var resTop = document.createElement('div');
      resTop.className = 'mock-result-top';

      var scoreBox = document.createElement('div');
      scoreBox.className = 'mock-score-circle';
      scoreBox.innerHTML =
        '<div class="mock-score-big">' +
        score10 +
        '/10</div><div class="mock-score-caption">Thang điểm 10</div>';

      var resInfo = document.createElement('div');
      resInfo.style.flex = '1';
      resInfo.innerHTML =
        '<h3 style="margin:0 0 8px;font-size:1.06rem">Kết quả ' +
        escapeHtml(s.title) +
        '</h3>';
      var bd = document.createElement('div');
      bd.className = 'mock-result-breakdown';
      bd.innerHTML =
        '<span class="mock-bd-pill is-ok">Đúng: ' +
        correct +
        '/' +
        total +
        '</span>' +
        '<span class="mock-bd-pill is-err">Sai: ' +
        wrong +
        '</span>' +
        '<span class="mock-bd-pill">Bỏ trống: ' +
        blank +
        '</span>';
      resInfo.appendChild(bd);

      var retryMockBtn = document.createElement('button');
      retryMockBtn.type = 'button';
      retryMockBtn.className = 'btn-primary-sm';
      retryMockBtn.textContent = 'Thi lại đề này';
      retryMockBtn.addEventListener('click', function () {
        startMockSession(s.examId, s.mode);
      });

      resTop.appendChild(scoreBox);
      resTop.appendChild(resInfo);
      resTop.appendChild(retryMockBtn);
      resCard.appendChild(resTop);
      dom.mockWorkspace.appendChild(resCard);
    }

    // 3. Questions List
    var filtered = getMockFilteredItems();
    var qWrap = document.createElement('div');
    qWrap.className = 'questions-container';

    if (filtered.length === 0) {
      var empty = document.createElement('div');
      empty.className = 'empty-state-card';
      var eh3 = document.createElement('h3');
      eh3.className = 'empty-state-title';
      eh3.textContent = 'Không có câu hỏi nào thuộc bộ lọc hiện tại';
      var eBtn = document.createElement('button');
      eBtn.type = 'button';
      eBtn.className = 'btn-primary-sm';
      eBtn.textContent = 'Hiển thị tất cả câu hỏi';
      eBtn.addEventListener('click', function () {
        s.resultFilter = 'all';
        s.currentIndex = 0;
        saveMockState();
        renderMockWorkspace();
        renderMockPalette();
      });
      empty.appendChild(eh3);
      empty.appendChild(eBtn);
      qWrap.appendChild(empty);
    } else if (s.viewMode === 'single') {
      if (s.currentIndex < 0 || s.currentIndex >= filtered.length) s.currentIndex = 0;
      qWrap.appendChild(buildMockQuestionCard(filtered[s.currentIndex], s.currentIndex, filtered.length));
    } else {
      var frag = document.createDocumentFragment();
      filtered.forEach(function (it, idx) {
        frag.appendChild(buildMockQuestionCard(it, idx, filtered.length));
      });
      qWrap.appendChild(frag);
    }

    dom.mockWorkspace.appendChild(qWrap);
  }

  function applyAppModeUI() {
    var theoryActive = isTheoryMode();
    var mockActive = isMockMode();
    var quizActive = !theoryActive && !mockActive;

    if (dom.btnModeTheory && dom.btnModeQuiz && dom.btnModeMock) {
      dom.btnModeTheory.classList.toggle('is-active', theoryActive);
      dom.btnModeTheory.setAttribute('aria-selected', theoryActive ? 'true' : 'false');
      dom.btnModeQuiz.classList.toggle('is-active', quizActive);
      dom.btnModeQuiz.setAttribute('aria-selected', quizActive ? 'true' : 'false');
      dom.btnModeMock.classList.toggle('is-active', mockActive);
      dom.btnModeMock.setAttribute('aria-selected', mockActive ? 'true' : 'false');
    }

    if (!mockActive) {
      stopMockTimer();
    }

    if (theoryActive) {
      disconnectListObserver();
      dom.workspaceHeaderCard.hidden = true;
      dom.reviewModeBanner.hidden = true;
      dom.questionsContainer.hidden = true;
      dom.setCompletionCard.hidden = true;
      dom.keyboardHintBar.hidden = true;
      dom.paletteSidebar.hidden = true;
      dom.mobileBottomBar.hidden = true;
      dom.chapterListContainer.hidden = true;
      if (dom.mockSidebarList) dom.mockSidebarList.hidden = true;
      if (dom.mockWorkspace) dom.mockWorkspace.hidden = true;
      if (dom.mockPaletteSidebar) dom.mockPaletteSidebar.hidden = true;

      dom.theorySidebarList.hidden = false;
      dom.theoryWorkspace.hidden = false;
      dom.theoryTocSidebar.hidden = false;

      if (dom.sidebarTitle) dom.sidebarTitle.textContent = 'Lý thuyết 6 Chương';
      if (dom.sidebarMetaText) {
        dom.sidebarMetaText.textContent =
          theoryChapters.length + ' chương • Bảng biểu & Mẹo bẫy LMS';
      }

      var activeTCh = getActiveTheoryChapter();
      if (dom.modeNavStatus && activeTCh) {
        dom.modeNavStatus.textContent = 'Đang đọc: ' + activeTCh.title + ' — ' + activeTCh.subtitle;
      }

      renderTheoryWorkspace();
    } else if (mockActive) {
      disconnectListObserver();
      disconnectTheoryTocObserver();
      dom.workspaceHeaderCard.hidden = true;
      dom.reviewModeBanner.hidden = true;
      dom.questionsContainer.hidden = true;
      dom.setCompletionCard.hidden = true;
      dom.keyboardHintBar.hidden = true;
      dom.paletteSidebar.hidden = true;
      dom.chapterListContainer.hidden = true;
      dom.theorySidebarList.hidden = true;
      dom.theoryWorkspace.hidden = true;
      dom.theoryTocSidebar.hidden = true;

      if (dom.mockSidebarList) dom.mockSidebarList.hidden = false;
      if (dom.mockWorkspace) dom.mockWorkspace.hidden = false;

      var hasSession = Boolean(mockState.activeSession);
      if (dom.mockPaletteSidebar) dom.mockPaletteSidebar.hidden = !hasSession;
      dom.mobileBottomBar.hidden = !hasSession;

      if (dom.sidebarTitle) dom.sidebarTitle.textContent = 'Đề Thi Thử (5 Đề)';
      if (dom.sidebarMetaText) {
        dom.sidebarMetaText.textContent = mockExams.length + ' đề • 300 câu chuẩn GE1013';
      }
      if (dom.modeNavStatus) {
        dom.modeNavStatus.textContent = hasSession
          ? 'Đang thi thử: ' + mockState.activeSession.title
          : 'Phòng Thi thử: 5 đề (60 câu/đề) + Đề tổng hợp ngẫu nhiên';
      }

      renderMockSidebar();
      renderMockWorkspace();
      if (hasSession) {
        renderMockPalette();
        startMockTimerIfNeeded();
      }
    } else {
      disconnectTheoryTocObserver();
      dom.theorySidebarList.hidden = true;
      dom.theoryWorkspace.hidden = true;
      dom.theoryTocSidebar.hidden = true;
      if (dom.mockSidebarList) dom.mockSidebarList.hidden = true;
      if (dom.mockWorkspace) dom.mockWorkspace.hidden = true;
      if (dom.mockPaletteSidebar) dom.mockPaletteSidebar.hidden = true;

      dom.workspaceHeaderCard.hidden = false;
      dom.questionsContainer.hidden = false;
      dom.paletteSidebar.hidden = false;
      dom.mobileBottomBar.hidden = false;
      dom.chapterListContainer.hidden = false;

      if (dom.sidebarTitle) dom.sidebarTitle.textContent = 'Chương & Bài tập';
      if (dom.sidebarMetaText) {
        dom.sidebarMetaText.textContent =
          chapters.length +
          ' chương • ' +
          totalCourseQuestions +
          ' câu • Bài ' +
          (rawData && rawData.setSize ? rawData.setSize : 20) +
          ' câu';
      }

      var activeCh = getActiveChapter();
      var activeSet = getActiveSet();
      if (dom.modeNavStatus && activeCh) {
        dom.modeNavStatus.textContent = isReviewMode()
          ? 'Đang ôn tập câu sai: ' + activeCh.title
          : 'Đang luyện tập: ' + activeCh.title + (activeSet ? ' — ' + activeSet.title : '');
      }
    }
  }

  function switchAppMode(mode, options) {
    if (mode !== 'theory' && mode !== 'quiz' && mode !== 'mock') return;
    var opts = options || {};
    if (mode === 'theory' && !opts.preserveTheoryChapter) {
      var curQuizCh = getActiveChapter();
      if (curQuizCh && theoryChapterById.has(curQuizCh.id) && !opts.keepSavedTheoryChapter) {
        theoryUiState.activeTheoryChapterId = curQuizCh.id;
      }
    }
    theoryUiState.appMode = mode;
    saveTheoryUiState();
    closeAllDrawers();

    if (mode === 'quiz') {
      renderAll();
    } else {
      applyAppModeUI();
    }

    if (!opts.silentScroll) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  function selectTheoryChapter(chapterId) {
    if (!theoryChapterById.has(chapterId)) return;
    theoryUiState.activeTheoryChapterId = chapterId;
    theoryUiState.appMode = 'theory';
    saveTheoryUiState();
    applyAppModeUI();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function goToChapterQuiz(chapterId) {
    if (!chapterById.has(chapterId)) return;
    var ch = chapterById.get(chapterId);
    theoryUiState.appMode = 'quiz';
    theoryUiState.activeTheoryChapterId = chapterId;
    saveTheoryUiState();
    selectChapterSet(chapterId, 1);
    showToast('Đã chuyển sang luyện tập trắc nghiệm ' + ch.title + ' (Bài 1)');
  }

  /* ------------------------------------------------------------------------
     User Interactions: Answering, Retrying, Navigating, Filtering
     ------------------------------------------------------------------------ */
  function handleSelectOption(qid, selectedKey, posIndex) {
    var meta = questionMetaById.get(qid);
    if (!meta) return;
    var q = meta.question;
    var isCorrect = selectedKey === q.correctKey;
    var now = Date.now();

    if (isReviewMode()) {
      // Save in current review session (keeps question visible on screen!)
      state.reviewSession.answers[qid] = {
        selectedKey: selectedKey,
        isCorrect: isCorrect
      };
      state.reviewSession.currentIndex = posIndex;

      // Also persist immediately to global chapter answers in localStorage!
      state.answers[qid] = {
        selectedKey: selectedKey,
        isCorrect: isCorrect,
        updatedAt: now
      };
    } else {
      state.answers[qid] = {
        selectedKey: selectedKey,
        isCorrect: isCorrect,
        updatedAt: now
      };
      state.currentQuestionIndex = posIndex;
    }

    saveState();

    // Surgical card replacement so List View never loses scroll position
    var existingCard = document.getElementById('qcard-' + qid);
    var displayedIds = getDisplayedQuestionIds();
    if (existingCard && existingCard.parentNode) {
      var updatedCard = buildQuestionCardElement(qid, posIndex, displayedIds.length);
      existingCard.replaceWith(updatedCard);
      if (state.viewMode === 'list' && listObserver) {
        listObserver.observe(updatedCard);
      }
    } else {
      renderQuestionsList();
    }

    renderGlobalStats();
    renderSidebar();
    renderContextHeader();
    renderPalette();
    renderCompletionBanner();
  }

  function handleRetrySingleQuestion(qid, posIndex) {
    if (isReviewMode()) {
      delete state.reviewSession.answers[qid];
      state.reviewSession.currentIndex = posIndex;
    } else {
      delete state.answers[qid];
      state.currentQuestionIndex = posIndex;
    }
    saveState();

    var existingCard = document.getElementById('qcard-' + qid);
    var displayedIds = getDisplayedQuestionIds();
    if (existingCard && existingCard.parentNode) {
      var freshCard = buildQuestionCardElement(qid, posIndex, displayedIds.length);
      existingCard.replaceWith(freshCard);
      if (state.viewMode === 'list' && listObserver) {
        listObserver.observe(freshCard);
      }
    } else {
      renderQuestionsList();
    }

    renderGlobalStats();
    renderSidebar();
    renderContextHeader();
    renderPalette();
    renderCompletionBanner();
  }

  function navigateSingleStep(delta) {
    var displayed = getDisplayedQuestionIds();
    if (!displayed.length) return;
    var nextIdx = getActiveQuestionIndex() + delta;
    if (nextIdx < 0 || nextIdx >= displayed.length) return;

    setActiveQuestionIndex(nextIdx);
    saveState();
    renderQuestionsList();
    renderPalette();

    // Keep top of workspace comfortably in view
    var card = dom.questionsContainer.querySelector('.question-card');
    if (card) {
      var rect = card.getBoundingClientRect();
      if (rect.top < 70 || rect.top > window.innerHeight * 0.45) {
        card.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  }

  function jumpToPaletteQuestion(qid) {
    var displayed = getDisplayedQuestionIds();
    var targetIdx = displayed.indexOf(qid);

    // If a setFilter was hiding this question, reset filter to 'all' automatically
    if (targetIdx === -1 && !isReviewMode() && state.setFilter !== 'all') {
      state.setFilter = 'all';
      state.filterSnapshotIds = null;
      displayed = getDisplayedQuestionIds();
      targetIdx = displayed.indexOf(qid);
      renderContextHeader();
      renderQuestionsList();
    }

    if (targetIdx === -1) return;

    setActiveQuestionIndex(targetIdx);
    saveState();

    if (state.viewMode === 'single') {
      renderQuestionsList();
      renderPalette();
      var singleCard = dom.questionsContainer.querySelector('.question-card');
      if (singleCard) {
        singleCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    } else {
      highlightActivePaletteButton(qid);
      var targetCard = document.getElementById('qcard-' + qid);
      if (targetCard) {
        targetCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  }

  function toggleChapterExpand(chapterId) {
    var idx = state.expandedChapterIds.indexOf(chapterId);
    if (idx === -1) {
      state.expandedChapterIds.push(chapterId);
    } else {
      state.expandedChapterIds.splice(idx, 1);
    }
    saveState();
    renderSidebar();
  }

  function selectChapterSet(chapterId, setIndex) {
    if (!chapterById.has(chapterId)) return;
    state.reviewSession = null;
    state.activeChapterId = chapterId;
    state.activeSetIndex = setIndex;
    state.currentQuestionIndex = 0;
    state.setFilter = 'all';
    state.filterSnapshotIds = null;

    if (state.expandedChapterIds.indexOf(chapterId) === -1) {
      state.expandedChapterIds.push(chapterId);
    }

    saveState();
    renderAll();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function changeViewMode(mode) {
    if (mode !== 'single' && mode !== 'list') return;
    if (state.viewMode === mode) return;
    var targetQid = getDisplayedQuestionIds()[getActiveQuestionIndex()] || null;
    state.viewMode = mode;
    saveState();
    renderContextHeader();
    renderQuestionsList();
    renderPalette();

    if (mode === 'list' && targetQid) {
      var el = document.getElementById('qcard-' + targetQid);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  }

  function changeSetFilter(filterName) {
    if (['all', 'unanswered', 'wrong'].indexOf(filterName) === -1) return;
    state.setFilter = filterName;
    rebuildFilterSnapshot();
    state.currentQuestionIndex = 0;
    saveState();
    renderContextHeader();
    renderQuestionsList();
    renderPalette();
  }

  /* ------------------------------------------------------------------------
     Wrong Questions Review Mode Logic
     ------------------------------------------------------------------------ */
  function startChapterWrongReview(chapterId) {
    var ch = chapterById.get(chapterId);
    if (!ch) return;
    var wrongIds = getChapterWrongQuestionIds(chapterId);
    if (wrongIds.length === 0) {
      showToast(ch.title + ' hiện chưa có câu nào làm sai!');
      return;
    }

    state.activeChapterId = chapterId;
    if (state.expandedChapterIds.indexOf(chapterId) === -1) {
      state.expandedChapterIds.push(chapterId);
    }

    state.reviewSession = {
      active: true,
      chapterId: chapterId,
      questionIds: wrongIds,
      currentIndex: 0,
      answers: {} // Unlocked fresh pass!
    };

    saveState();
    renderAll();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast('Bắt đầu ôn tập ' + wrongIds.length + ' câu sai của ' + ch.title);
  }

  function refilterRemainingWrongQuestions() {
    if (!isReviewMode()) return;
    var chId = state.reviewSession.chapterId;
    var remainingWrongIds = getChapterWrongQuestionIds(chId);

    state.reviewSession = {
      active: true,
      chapterId: chId,
      questionIds: remainingWrongIds,
      currentIndex: 0,
      answers: {}
    };

    saveState();
    renderAll();
    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (remainingWrongIds.length === 0) {
      showToast('Chúc mừng! Bạn đã khắc phục hết câu sai của chương này.');
    } else {
      showToast('Đã lọc lại ' + remainingWrongIds.length + ' câu vẫn còn sai để làm tiếp.');
    }
  }

  function restartCurrentReviewPass() {
    if (!isReviewMode()) return;
    state.reviewSession.answers = {};
    state.reviewSession.currentIndex = 0;
    saveState();
    renderAll();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast('Đã mở khóa lại các lựa chọn trong phiên ôn tập hiện tại.');
  }

  function exitWrongReviewMode() {
    if (!isReviewMode()) return;
    var chId = state.reviewSession.chapterId;
    state.reviewSession = null;
    state.activeChapterId = chId;
    state.setFilter = 'all';
    state.filterSnapshotIds = null;
    clampCurrentQuestionIndex();
    saveState();
    renderAll();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* ------------------------------------------------------------------------
     Reset Progress Modal Logic (Set / Chapter / Entire Course)
     ------------------------------------------------------------------------ */
  function openResetModal(defaultScope) {
    var ch = getActiveChapter();
    var setObj = getActiveSet();
    var gStats = computeGlobalStats();
    var chIds = ch.questions.map(function (q) {
      return q.id;
    });
    var chStats = computeStatsForIds(chIds, state.answers);

    if (setObj) {
      var sStats = computeStatsForIds(setObj.questionIds, state.answers);
      dom.resetOptSetLabel.hidden = isReviewMode();
      dom.resetOptSetTitle.textContent =
        'Làm lại ' + setObj.title + ' — ' + ch.title + ' (' + setObj.rangeLabel + ')';
      dom.resetOptSetDesc.textContent =
        'Xóa kết quả ' +
        sStats.answered +
        '/' +
        sStats.total +
        ' câu đã làm trong ' +
        setObj.title +
        '.';
    }

    dom.resetOptChapterTitle.textContent = 'Reset toàn bộ ' + ch.title;
    dom.resetOptChapterDesc.textContent =
      'Xóa kết quả ' +
      chStats.answered +
      '/' +
      chStats.total +
      ' câu đã làm trong ' +
      ch.title +
      ' (' +
      ch.subtitle +
      ').';

    dom.resetOptAllDesc.textContent =
      'Xóa toàn bộ kết quả ' +
      gStats.answered +
      '/' +
      gStats.total +
      ' câu đã làm của cả 6 chương để học lại từ đầu.';

    var scopeToSelect = defaultScope || (isReviewMode() ? 'chapter' : 'set');
    var radio = dom.resetModal.querySelector(
      'input[name="resetScope"][value="' + scopeToSelect + '"]'
    );
    if (radio) radio.checked = true;

    dom.resetModal.hidden = false;
  }

  function closeResetModal() {
    dom.resetModal.hidden = true;
  }

  function executeConfirmedReset() {
    var checked = dom.resetModal.querySelector('input[name="resetScope"]:checked');
    var scope = checked ? checked.value : 'set';
    var ch = getActiveChapter();
    var setObj = getActiveSet();

    if (scope === 'set' && setObj) {
      setObj.questionIds.forEach(function (qid) {
        delete state.answers[qid];
      });
      state.currentQuestionIndex = 0;
      state.setFilter = 'all';
      state.filterSnapshotIds = null;
      saveState();
      closeResetModal();
      renderAll();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      showToast('Đã làm mới tiến độ ' + setObj.title + ' (' + ch.title + ')');
      return;
    }

    if (scope === 'chapter' && ch) {
      ch.questions.forEach(function (q) {
        delete state.answers[q.id];
      });
      if (isReviewMode() && state.reviewSession.chapterId === ch.id) {
        state.reviewSession = null;
      }
      state.currentQuestionIndex = 0;
      state.setFilter = 'all';
      state.filterSnapshotIds = null;
      saveState();
      closeResetModal();
      renderAll();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      showToast('Đã reset toàn bộ tiến độ của ' + ch.title);
      return;
    }

    if (scope === 'all') {
      state.answers = {};
      state.reviewSession = null;
      state.currentQuestionIndex = 0;
      state.setFilter = 'all';
      state.filterSnapshotIds = null;
      saveState();
      closeResetModal();
      renderAll();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      showToast('Đã reset toàn bộ tiến độ của cả 6 chương (528 câu)');
    }
  }

  /* ------------------------------------------------------------------------
     Fast Offline Question Search Modal
     ------------------------------------------------------------------------ */
  function openSearchModal() {
    dom.searchModal.hidden = false;
    dom.searchInput.focus();
    dom.searchInput.select();
  }

  function closeSearchModal() {
    dom.searchModal.hidden = true;
  }

  function performSearch(rawQuery) {
    var qTrim = (rawQuery || '').trim();
    dom.searchResultsList.innerHTML = '';

    if (qTrim.length < 2) {
      dom.searchMetaText.textContent =
        'Nhập ít nhất 2 ký tự để tìm kiếm nhanh trong ' + totalCourseQuestions + ' câu hỏi.';
      return;
    }

    var needleNorm = stripVietnameseTones(qTrim);
    var matches = [];

    chapters.forEach(function (ch) {
      ch.questions.forEach(function (q) {
        var hay =
          q.label +
          ' ' +
          (q.note || '') +
          ' ' +
          q.question +
          ' ' +
          q.options
            .map(function (o) {
              return o.text;
            })
            .join(' ') +
          ' ' +
          (q.explanation || '');
        if (stripVietnameseTones(hay).indexOf(needleNorm) !== -1) {
          matches.push(q.id);
        }
      });
    });

    dom.searchMetaText.textContent =
      matches.length > 0
        ? 'Tìm thấy ' +
          matches.length +
          ' câu hỏi phù hợp' +
          (matches.length > 60 ? ' (hiển thị 60 kết quả đầu tiên):' : ':')
        : 'Không tìm thấy câu hỏi nào khớp với "' + qTrim + '".';

    var frag = document.createDocumentFragment();
    matches.slice(0, 60).forEach(function (qid) {
      var meta = questionMetaById.get(qid);
      if (!meta) return;
      var q = meta.question;

      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'search-hit-btn';

      var metaLine = document.createElement('div');
      metaLine.className = 'search-hit-meta';
      var rec = state.answers[qid];
      var statusNote = !rec ? 'Chưa làm' : rec.isCorrect ? '✓ Đã làm đúng' : '✕ Đang sai';
      metaLine.textContent =
        meta.chapterTitle +
        ' • ' +
        meta.setTitle +
        ' • ' +
        q.label +
        ' (' +
        statusNote +
        ')';

      var qLine = document.createElement('div');
      qLine.className = 'search-hit-q';
      qLine.textContent = q.question;

      btn.appendChild(metaLine);
      btn.appendChild(qLine);

      btn.addEventListener('click', function () {
        closeSearchModal();
        if (isTheoryMode() || isMockMode()) {
          switchAppMode('quiz', { silentScroll: true });
        }
        state.reviewSession = null;
        state.activeChapterId = meta.chapterId;
        state.activeSetIndex = meta.setIndex;
        state.setFilter = 'all';
        state.filterSnapshotIds = null;
        state.currentQuestionIndex = meta.indexInSet;
        if (state.expandedChapterIds.indexOf(meta.chapterId) === -1) {
          state.expandedChapterIds.push(meta.chapterId);
        }
        saveState();
        renderAll();
        if (state.viewMode === 'list') {
          var cardEl = document.getElementById('qcard-' + qid);
          if (cardEl) cardEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      });

      frag.appendChild(btn);
    });

    dom.searchResultsList.appendChild(frag);
  }

  /* ------------------------------------------------------------------------
     Keyboard Shortcuts & Event Listeners
     ------------------------------------------------------------------------ */
  function bindEvents() {
    dom.btnThemeToggle.addEventListener('click', toggleTheme);

    // Drawers
    dom.btnMobileSidebar.addEventListener('click', openChapterDrawer);
    dom.btnCloseSidebar.addEventListener('click', closeAllDrawers);
    dom.btnMobileOpenPalette.addEventListener('click', openPaletteDrawer);
    dom.btnClosePalette.addEventListener('click', closeAllDrawers);
    dom.drawerBackdrop.addEventListener('click', closeAllDrawers);

    // Mobile Bottom Prev/Next
    dom.btnMobilePrevQ.addEventListener('click', function () {
      if (isMockMode()) navigateMockSingle(-1);
      else navigateSingleStep(-1);
    });
    dom.btnMobileNextQ.addEventListener('click', function () {
      if (isMockMode()) navigateMockSingle(1);
      else navigateSingleStep(1);
    });

    // View Mode Switch
    dom.btnViewSingle.addEventListener('click', function () {
      changeViewMode('single');
    });
    dom.btnViewList.addEventListener('click', function () {
      changeViewMode('list');
    });

    // Set Filters
    dom.filterAll.addEventListener('click', function () {
      changeSetFilter('all');
    });
    dom.filterUnanswered.addEventListener('click', function () {
      changeSetFilter('unanswered');
    });
    dom.filterWrong.addEventListener('click', function () {
      changeSetFilter('wrong');
    });

    // Chapter Wrong Review Controls
    dom.btnChapterWrongReview.addEventListener('click', function () {
      var ch = getActiveChapter();
      if (!ch) return;
      if (isReviewMode()) {
        exitWrongReviewMode();
      } else {
        startChapterWrongReview(ch.id);
      }
    });
    dom.btnRefilterWrong.addEventListener('click', refilterRemainingWrongQuestions);
    dom.btnRestartReviewPass.addEventListener('click', restartCurrentReviewPass);
    dom.btnExitReviewMode.addEventListener('click', exitWrongReviewMode);

    // Palette Prev/Next Set
    dom.btnPrevSet.addEventListener('click', function () {
      var ch = getActiveChapter();
      var setObj = getActiveSet();
      if (ch && setObj && setObj.setIndex > 1) {
        selectChapterSet(ch.id, setObj.setIndex - 1);
      }
    });
    dom.btnNextSet.addEventListener('click', function () {
      var ch = getActiveChapter();
      var setObj = getActiveSet();
      if (ch && setObj && setObj.setIndex < ch.sets.length) {
        selectChapterSet(ch.id, setObj.setIndex + 1);
      }
    });

    // Reset Modal
    dom.btnOpenResetModal.addEventListener('click', function () {
      openResetModal(isReviewMode() ? 'chapter' : 'set');
    });
    dom.btnQuickResetSet.addEventListener('click', function () {
      openResetModal('set');
    });
    dom.btnCloseResetModal.addEventListener('click', closeResetModal);
    dom.btnCancelReset.addEventListener('click', closeResetModal);
    dom.btnConfirmReset.addEventListener('click', executeConfirmedReset);
    dom.resetModal.addEventListener('click', function (e) {
      if (e.target === dom.resetModal) closeResetModal();
    });

    // Search Modal
    dom.btnOpenSearch.addEventListener('click', openSearchModal);
    dom.btnCloseSearchModal.addEventListener('click', closeSearchModal);
    dom.searchModal.addEventListener('click', function (e) {
      if (e.target === dom.searchModal) closeSearchModal();
    });
    dom.searchInput.addEventListener('input', function () {
      performSearch(dom.searchInput.value);
    });

    // Mode Switcher, Theory & Mock Controls
    if (dom.btnModeTheory) {
      dom.btnModeTheory.addEventListener('click', function () {
        switchAppMode('theory');
      });
    }
    if (dom.btnModeQuiz) {
      dom.btnModeQuiz.addEventListener('click', function () {
        switchAppMode('quiz');
      });
    }
    if (dom.btnModeMock) {
      dom.btnModeMock.addEventListener('click', function () {
        switchAppMode('mock');
      });
    }
    if (dom.btnTheoryTocToQuiz) {
      dom.btnTheoryTocToQuiz.addEventListener('click', function () {
        var activeTCh = getActiveTheoryChapter();
        if (activeTCh) goToChapterQuiz(activeTCh.id);
      });
    }
    if (dom.btnCloseMockPalette) {
      dom.btnCloseMockPalette.addEventListener('click', closeAllDrawers);
    }
    if (dom.btnMockBackToHub) {
      dom.btnMockBackToHub.addEventListener('click', exitMockSessionToHub);
    }
    if (dom.btnMockSubmitExam) {
      dom.btnMockSubmitExam.addEventListener('click', function () {
        var s = mockState.activeSession;
        if (!s || s.submitted) return;
        if (s.mode === 'timed') openMockSubmitModal();
        else submitActiveMockExam(false);
      });
    }
    if (dom.btnCloseMockSubmitModal) {
      dom.btnCloseMockSubmitModal.addEventListener('click', closeMockSubmitModal);
    }
    if (dom.btnCancelMockSubmit) {
      dom.btnCancelMockSubmit.addEventListener('click', closeMockSubmitModal);
    }
    if (dom.btnConfirmMockSubmit) {
      dom.btnConfirmMockSubmit.addEventListener('click', function () {
        submitActiveMockExam(false);
      });
    }
    if (dom.mockSubmitModal) {
      dom.mockSubmitModal.addEventListener('click', function (e) {
        if (e.target === dom.mockSubmitModal) closeMockSubmitModal();
      });
    }

    // Scroll Top Floating Button
    window.addEventListener(
      'scroll',
      function () {
        dom.btnScrollTop.hidden = window.scrollY < 450;
      },
      { passive: true }
    );
    dom.btnScrollTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    // Global Keyboard Shortcuts
    document.addEventListener('keydown', function (e) {
      // Ctrl+K / Cmd+K for search
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (dom.searchModal.hidden) openSearchModal();
        else closeSearchModal();
        return;
      }

      // Esc closes modals / drawers
      if (e.key === 'Escape') {
        if (dom.mockSubmitModal && !dom.mockSubmitModal.hidden) {
          closeMockSubmitModal();
          return;
        }
        if (!dom.resetModal.hidden) {
          closeResetModal();
          return;
        }
        if (!dom.searchModal.hidden) {
          closeSearchModal();
          return;
        }
        closeAllDrawers();
        return;
      }

      // Ignore single-key shortcuts when modal/drawer is open, in Theory Mode, or typing in an input
      if (isTheoryMode()) return;
      if (
        !dom.resetModal.hidden ||
        !dom.searchModal.hidden ||
        (dom.mockSubmitModal && !dom.mockSubmitModal.hidden) ||
        !dom.drawerBackdrop.hidden
      ) {
        return;
      }
      var activeEl = document.activeElement;
      var activeTag = activeEl && activeEl.tagName ? String(activeEl.tagName).toUpperCase() : '';
      if (
        activeTag === 'INPUT' ||
        activeTag === 'TEXTAREA' ||
        activeTag === 'SELECT' ||
        (activeEl && activeEl.isContentEditable)
      ) {
        return;
      }
      if (e.ctrlKey || e.altKey || e.metaKey) return;

      // Mock Exam Single Card Shortcuts
      if (isMockMode()) {
        var ms = mockState.activeSession;
        if (!ms || ms.viewMode !== 'single') return;
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          navigateMockSingle(-1);
          return;
        }
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          navigateMockSingle(1);
          return;
        }
        var mFiltered = getMockFilteredItems();
        var mItem = mFiltered[ms.currentIndex];
        if (!mItem) return;
        if (e.key.toLowerCase() === 'f') {
          e.preventDefault();
          if (ms.flagged[mItem.qid]) delete ms.flagged[mItem.qid];
          else ms.flagged[mItem.qid] = true;
          saveMockState();
          renderMockWorkspace();
          renderMockPalette();
          return;
        }
        var mReveal = ms.mode !== 'timed' ? Boolean(ms.answers[mItem.qid]) : ms.submitted;
        if (!mReveal) {
          var mMeta = mockQuestionById.get(mItem.qid);
          if (!mMeta) return;
          var mOrder =
            Array.isArray(mItem.optionOrder) && mItem.optionOrder.length === mMeta.question.options.length
              ? mItem.optionOrder
              : mMeta.question.options.map(function (o) {
                  return o.key;
                });
          var mKeyIdx = { '1': 0, '2': 1, '3': 2, '4': 3, A: 0, B: 1, C: 2, D: 3 }[e.key.toUpperCase()];
          if (mKeyIdx !== undefined && mOrder[mKeyIdx]) {
            e.preventDefault();
            handleSelectMockOption(mItem.qid, mOrder[mKeyIdx], ms.currentIndex);
          }
        }
        return;
      }

      // Single Card Mode Shortcuts
      if (state.viewMode === 'single') {
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          navigateSingleStep(-1);
          return;
        }
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          navigateSingleStep(1);
          return;
        }

        var displayed = getDisplayedQuestionIds();
        var posIdx = getActiveQuestionIndex();
        var currentQid = displayed[posIdx];
        if (!currentQid) return;

        var meta = questionMetaById.get(currentQid);
        if (!meta) return;
        var q = meta.question;
        var existingAns = getAnswerRecordForCurrentMode(currentQid);

        if (e.key.toLowerCase() === 'r' && existingAns) {
          e.preventDefault();
          handleRetrySingleQuestion(currentQid, posIdx);
          return;
        }

        if (!existingAns) {
          var keyUpper = e.key.toUpperCase();
          var numMap = { '1': 0, '2': 1, '3': 2, '4': 3 };
          if (Object.prototype.hasOwnProperty.call(numMap, e.key)) {
            var optByIdx = q.options[numMap[e.key]];
            if (optByIdx) {
              e.preventDefault();
              handleSelectOption(currentQid, optByIdx.key, posIdx);
            }
          } else if (['A', 'B', 'C', 'D'].indexOf(keyUpper) !== -1) {
            var matchedOpt = q.options.find(function (o) {
              return o.key.toUpperCase() === keyUpper;
            });
            if (matchedOpt) {
              e.preventDefault();
              handleSelectOption(currentQid, matchedOpt.key, posIdx);
            }
          }
        }
      }
    });
  }

  /* ------------------------------------------------------------------------
     Bootstrap Application
     ------------------------------------------------------------------------ */
  function init() {
    cacheDom();

    if (!normalizeQuizData(rawData)) {
      dom.dataErrorBox.hidden = false;
      dom.workspaceHeaderCard.hidden = true;
      return;
    }

    if (rawData.courseTitle) {
      dom.courseTitle.textContent = rawData.courseTitle;
    }
    dom.sidebarMetaText.textContent =
      chapters.length + ' chương • ' + totalCourseQuestions + ' câu • Bài ' + (rawData.setSize || 20) + ' câu';

    loadState();
    normalizeTheoryData(rawTheoryData);
    normalizeMockData(rawMockData);
    loadMockState();
    loadTheoryUiState();
    bindEvents();
    renderAll();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
