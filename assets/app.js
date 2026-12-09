/* ============================================================
   app.js — state, UI, and wiring for مكتب الفريق
   ============================================================ */
(function () {
  'use strict';

  var KEY = 'maktab-live-v1';
  var S = window.OfficeScene;

  var STATES = [
    { id: 'working', label: 'شغال', color: '#3ddc97' },
    { id: 'idle', label: 'متاح', color: '#8fb3b8' },
    { id: 'waiting', label: 'مستني', color: '#f2b455' },
    { id: 'break', label: 'بريك', color: '#6fa8ff' },
    { id: 'done', label: 'خلص', color: '#b18cff' }
  ];

  var PALETTES = [
    { shirt: '#2f8f8f', shirtDark: '#1f6b6b', shirtLight: '#45b3ae', skin: '#e8b78d', skinDark: '#c9956c', hair: '#1b1a1f', hairStyle: 'short' },
    { shirt: '#d4695f', shirtDark: '#a84c45', shirtLight: '#ea8479', skin: '#f0c39b', skinDark: '#d3a077', hair: '#2b1a16', hairStyle: 'long' },
    { shirt: '#7b6ae0', shirtDark: '#5b4cb5', shirtLight: '#9587f0', skin: '#d9a273', skinDark: '#b9814f', hair: '#1b1420', hairStyle: 'curly' },
    { shirt: '#4a5f6b', shirtDark: '#33454f', shirtLight: '#5f7683', skin: '#e2ab7d', skinDark: '#c08a5e', hair: '#23262a', hairStyle: 'short' },
    { shirt: '#c9a13b', shirtDark: '#a07f2a', shirtLight: '#dcb657', skin: '#e8b78d', skinDark: '#c9956c', hair: '#2a2119', hairStyle: 'bun', glasses: true },
    { shirt: '#4aa87a', shirtDark: '#357f5b', shirtLight: '#63c394', skin: '#f2cba4', skinDark: '#d3a880', hair: '#191c1b', hairStyle: 'short' },
    { shirt: '#c96f9d', shirtDark: '#a04f78', shirtLight: '#e089b6', skin: '#e6b189', skinDark: '#c39068', hair: '#241318', hairStyle: 'long' },
    { shirt: '#5b8fc9', shirtDark: '#416b9e', shirtLight: '#77a7dd', skin: '#dba877', skinDark: '#b98756', hair: '#1d1f24', hairStyle: 'short' },
    { shirt: '#b8654a', shirtDark: '#8f4a35', shirtLight: '#cf7f63', skin: '#efc7a2', skinDark: '#cfa17c', hair: '#20232b', hairStyle: 'curly' },
    { shirt: '#3f9f8f', shirtDark: '#2b7a6d', shirtLight: '#56b8a6', skin: '#e9bb92', skinDark: '#c79770', hair: '#191b1e', hairStyle: 'bun' }
  ];

  function now() { return Date.now(); }
  function m(mins) { return now() - mins * 60000; }

  var SEED = [
    /* ---- كبار المبرمجين ---- */
    { name: 'Claude Fable 5.2', role: 'سينيور كودنج', task: 'بيراجع كود المشروع كله', st: 'working', team: 'lead', palIdx: 4, log: [{ t: m(8), text: 'راجع ٣ ملفات ولقى مشكلتين' }] },
    { name: 'Claude Opus 5.5', role: 'سينيور كودنج', task: 'بيحل أصعب مشكلة في الكود', st: 'working', team: 'lead', palIdx: 7, log: [] },
    { name: 'Gemini 4 Neon', role: 'سينيور كودنج', task: 'بيقرا المشروع كله', st: 'working', team: 'lead', palIdx: 6, log: [] },

    /* ---- وكلاء الكودنج ---- */
    { name: 'Claude', role: 'مراجعة الكود', task: 'بيراجع كود المشروع', st: 'working', team: 'ai', palIdx: 0, log: [] },
    { name: 'ChatGPT', role: 'شرح وتخطيط', task: 'متاح لأي سؤال', st: 'idle', team: 'ai', palIdx: 5, log: [] },
    { name: 'Gemini', role: 'ملفات ومشاريع كبيرة', task: 'بيقرا ملفات المشروع', st: 'working', team: 'ai', palIdx: 2, log: [] },
    { name: 'GitHub Copilot', role: 'تكميل الكود', task: 'بيكمّل سطر كود', st: 'working', team: 'ai', palIdx: 8, log: [] },
    { name: 'Cursor', role: 'تعديل المشروع', task: 'بيعدّل ملفين في المشروع', st: 'working', team: 'ai', palIdx: 1, log: [] },
    { name: 'DeepSeek', role: 'حل المشاكل', task: 'متاح', st: 'idle', team: 'ai', palIdx: 9, log: [] },
    { name: 'Mistral', role: 'ردود سريعة', task: 'متاح', st: 'idle', team: 'ai', palIdx: 3, log: [] },
    { name: 'OpenRouter', role: 'توجيه الموديلات', task: 'مستني طلب', st: 'waiting', team: 'ai', palIdx: 0, log: [] },

    /* ---- مساعدين ---- */
    { name: 'Hyv', role: 'مساعد شخصي', task: 'متاح على واتساب وتليجرام', st: 'idle', team: 'assist', palIdx: 5, log: [] },
    { name: 'Muse', role: 'مساعد ذكي', task: 'مستني شغل', st: 'idle', team: 'assist', palIdx: 2, log: [] },
    { name: 'Dot', role: 'مساعد شخصي', task: 'بيرتّب يومك', st: 'idle', team: 'assist', palIdx: 7, log: [] },

    /* ---- قسم المكتب ---- */
    { name: 'HR', role: 'موارد بشرية', task: 'بيراجع طلبات الإجازة والمرتبات', st: 'working', team: 'assist', palIdx: 8,
      log: [{ t: m(35), text: 'خلّص مقابلات وظيفة المصمم' }] },
    { name: 'IT', role: 'تكنولوجيا المعلومات', task: 'بيظبط الشبكة والنسخ الاحتياطي', st: 'working', team: 'assist', palIdx: 0,
      log: [{ t: m(18), text: 'ظبّط النسخ الاحتياطي الأسبوعي' }] },

    /* ---- فريقك ---- */
    { name: 'صاصا', role: 'الكتابة والعروض', task: 'بيكتب عرض مكتب الفريق', st: 'working', team: 'staff', palIdx: 1,
      log: [{ t: m(12), text: 'سلّم مسودة العرض الأول' }, { t: m(95), text: 'رتّب ملفات الشغل' }] },
    { name: 'سوسو', role: 'إنفور M3', task: 'خلّصت سحب ٦٦٦ عميل من إنفور', st: 'done', team: 'staff', palIdx: 6,
      log: [{ t: m(40), text: 'سحبت بيانات ٦٦٦ عميل من إنفور' }] },
    { name: 'لولو', role: 'منسّق الشغل', task: 'بيوزّع المهام على الفريق', st: 'working', team: 'staff', palIdx: 2,
      log: [{ t: m(6), text: 'وزّع ٣ مهام جديدة' }] },
    { name: 'موظف جديد', role: 'لسه من غير تخصص', task: 'مستني أول مهمة', st: 'idle', team: 'staff', palIdx: 3, log: [] }
  ];

  var OFFICE_STAFF = SEED.filter(function (e) { return e.name === 'HR' || e.name === 'IT'; });

  var TEAM_LABEL = { lead: 'كبار المبرمجين', ai: 'وكلاء الكودنج', assist: 'مساعدين', staff: 'فريقك', office: 'قسم المكتب' };

  var state = load();
  if (state.__dirty) { delete state.__dirty; setTimeout(function () { save(); }, 0); }
  var ui = { sel: null, focus: 'all', narrow: false, tab: 'office', view: null, anchors: {}, zoneTags: [], armed: null };
  var saveOk = true;

  /* ---------- helpers ---------- */
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function uid() { return 'e' + Math.random().toString(36).slice(2, 9); }
  function toAr(n) { return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; }); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function st(id) {
    for (var i = 0; i < STATES.length; i++) if (STATES[i].id === id) return STATES[i];
    return STATES[1];
  }
  function ago(ts) {
    var d = Math.max(0, now() - ts);
    var mi = Math.round(d / 60000);
    if (mi < 1) return 'دلوقتي';
    if (mi < 60) return 'من ' + toAr(mi) + ' دقيقة';
    var h = Math.round(mi / 60);
    if (h < 24) return 'من ' + toAr(h) + ' ساعة';
    var dd = Math.round(h / 24);
    return dd === 1 ? 'امبارح' : 'من ' + toAr(dd) + ' يوم';
  }
  function workingCount() {
    return state.employees.filter(function (e) { return e.st === 'working'; }).length;
  }
  function liveText(n) {
    if (n === 0) return 'محدش شغال دلوقتي';
    if (n === 1) return 'واحد شغال دلوقتي';
    if (n === 2) return 'اتنين شغالين دلوقتي';
    if (n <= 10) return toAr(n) + ' شغالين دلوقتي';
    return toAr(n) + ' شغال دلوقتي';
  }
  function byId(id) {
    for (var i = 0; i < state.employees.length; i++) if (state.employees[i].id === id) return state.employees[i];
    return null;
  }
  function enriched() {
    return state.employees.map(function (e) {
      return {
        id: e.id, name: e.name, role: e.role, task: e.task, st: e.st, team: e.team,
        ai: e.team === 'ai' || e.team === 'lead',
        lead: e.team === 'lead',
        pal: PALETTES[(e.palIdx || 0) % PALETTES.length]
      };
    });
  }

  /* ---------- storage ---------- */
  function seedState() {
    return {
      v: 1,
      employees: SEED.map(function (e) {
        return {
          id: uid(), name: e.name, role: e.role, task: e.task, st: e.st, team: e.team,
          palIdx: e.palIdx, log: (e.log || []).slice()
        };
      })
    };
  }
  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return seedState();
      var d = JSON.parse(raw);
      if (!d || !Array.isArray(d.employees) || !d.employees.length) return seedState();
      d.employees.forEach(function (e) {
        e.id = e.id || uid();
        if (!e.log) e.log = [];
        if (!e.team) e.team = 'staff';
      });
      d.employees.forEach(function (e) { if (e.team === 'office') e.team = 'assist'; });
      if (!d.v2) {
        var have = d.employees.some(function (e) { return e.name === 'HR'; }) &&
                   d.employees.some(function (e) { return e.name === 'IT'; });
        if (!have) {
          OFFICE_STAFF.forEach(function (e) {
            d.employees.push({
              id: uid(), name: e.name, role: e.role, task: e.task, st: e.st, team: e.team,
              palIdx: e.palIdx, log: (e.log || []).slice()
            });
          });
        }
        d.v2 = 1;
        d.__dirty = true;
      }
      return d;
    } catch (err) {
      saveOk = false;
      return seedState();
    }
  }
  function save() {
    if (!saveOk) return;
    try { localStorage.setItem(KEY, JSON.stringify(state)); }
    catch (err) {
      saveOk = false;
      var note = $('#saveNote');
      if (note) note.textContent = 'المتصفح مش بيسمح بالحفظ هنا';
    }
    if (typeof renderTeamCards === 'function') renderTeamCards();
  }

  /* ---------- toast ---------- */
  var toastT = null;
  function toast(msg) {
    var el = $('#toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastT);
    toastT = setTimeout(function () { el.classList.remove('show'); }, 2200);
  }

  /* ---------- render ---------- */
  var svg = $('#office');
  var sceneEl = $('#scene');
  var bubblesEl = $('#bubbles');

  function focused() {
    var all = enriched();
    return ui.focus === 'all' ? all : all.filter(function (e) { return e.team === ui.focus; });
  }

  function render(opts) {
    opts = opts || {};
    renderTeamCards();
    if (ui.tab !== 'office') { updateLive(); return; }
    var emps = focused();
    var lay = S.layout(emps, ui.narrow);
    var out = S.build(svg, emps, lay);
    ui.anchors = out.anchors;
    ui.zoneTags = out.zoneTags;
    buildBubbles(emps, out.zoneTags);
    fitView(opts.animate !== false);
    renderRoster();
    updateLive();
  }

  function buildBubbles(emps, zoneTags) {
    var stageW = sceneEl.getBoundingClientRect().width;
    var visible = ui.focus === 'all' ? emps.length : emps.filter(function (e) { return e.team === ui.focus; }).length;
    var wide = stageW > 700 && visible <= 8;
    var html = '';
    emps.forEach(function (e) {
      if (ui.focus !== 'all' && e.team !== ui.focus) return;
      var s = st(e.st);
      html += '<button class="bubble' + (wide ? ' wide' : '') + (e.ai ? ' is-ai' : '') + (e.lead ? ' is-lead' : '') +
        '" data-emp="' + e.id + '">' +
        '<span class="row"><i class="bdot" style="background:' + s.color + ';box-shadow:0 0 8px ' + s.color + '"></i>' +
        (e.lead ? '<span class="crown" aria-hidden="true">★</span>' : (e.ai ? '<span class="spark" aria-hidden="true">✦</span>' : '')) +
        '<span class="bname">' + esc(e.name) + '</span>' +
        '<span class="bstate">' + s.label + '</span></span>' +
        '<span class="btask">' + esc(e.task || '—') + '</span>' +
        '</button>';
    });
    if (!ui.narrow) zoneTags.forEach(function (z) {
      html += '<div class="zone-tag ' + z.team + '" data-zone="' + z.team + '">' + esc(z.label) + '</div>';
    });
    bubblesEl.innerHTML = html;
    var hMax = 0;
    $$('.bubble', bubblesEl).forEach(function (b) { hMax = Math.max(hMax, b.offsetHeight); });
    ui.bubbleH = hMax || 46;
    placeBubbles();
  }

  function updateBubbleText() {
    state.employees.forEach(function (e) {
      var b = bubblesEl.querySelector('.bubble[data-emp="' + e.id + '"]');
      if (!b) return;
      var s = st(e.st);
      var n = $('.bname', b);
      if (n) n.textContent = e.name || 'بدون اسم';
      var sl = $('.bstate', b);
      if (sl) sl.textContent = s.label;
      var dot = $('.bdot', b);
      if (dot) { dot.style.background = s.color; dot.style.boxShadow = '0 0 8px ' + s.color; }
      var tk = $('.btask', b);
      if (tk) tk.textContent = e.task || '—';
    });
  }

  function placeBubbles() {
    var m = svg.getScreenCTM();
    if (!m) return;
    var rect = sceneEl.getBoundingClientRect();
    var p = svg.createSVGPoint();
    function put(el, x, y) {
      p.x = x; p.y = y;
      var q = p.matrixTransform(m);
      el.style.left = (q.x - rect.left).toFixed(1) + 'px';
      el.style.top = (q.y - rect.top).toFixed(1) + 'px';
    }
    $$('.bubble', bubblesEl).forEach(function (b) {
      var a = ui.anchors[b.getAttribute('data-emp')];
      if (a) put(b, a.x, a.y);
    });
    $$('.zone-tag', bubblesEl).forEach(function (t) {
      for (var i = 0; i < ui.zoneTags.length; i++) {
        if (ui.zoneTags[i].team === t.getAttribute('data-zone')) {
          put(t, ui.zoneTags[i].x, ui.zoneTags[i].y);
          break;
        }
      }
    });
  }

  /* ---------- camera ---------- */
  var animRaf = null;
  function svgBBox(list, lay) {
    var x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    var W = S.DESK.W, D = S.DESK.D;
    list.forEach(function (e) {
      var p = lay.pos[e.id];
      if (!p) return;
      var pts = [
        S.iso(p.x - 8, p.y - 40, 0), S.iso(p.x + W + 36, p.y - 40, 0),
        S.iso(p.x - 8, p.y + D + 22, 0), S.iso(p.x + W + 36, p.y + D + 22, 0)
      ];
      pts.forEach(function (q) {
        x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]);
        y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
      });
      var head = S.iso(p.x + W / 2, p.y - 24, 0);
      y0 = Math.min(y0, head[1] - 158);
    });
    if (!isFinite(x0)) return { x0: -200, y0: -200, x1: 200, y1: 200 };
    var leftPad = (lay && lay.narrow) ? 4 : (((lay && lay.aisle) || 0) + 240);
    return { x0: x0 - leftPad, y0: y0, x1: x1, y1: y1 };
  }

  function fitView(animate) {
    var rect = sceneEl.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    var emps = focused();
    if (!emps.length) emps = enriched();
    var lay = S.layout(emps, ui.narrow);
    var box = svgBBox(emps, lay);

    // fit the desks inside the stage minus screen-pixel padding for the bubbles,
    // then keep the viewBox exactly on the stage aspect so nothing is inflated away
    var bw = Math.max(1, box.x1 - box.x0);
    var bh = Math.max(1, box.y1 - box.y0);
    var sidePadPx = rect.width < 560 ? 34 : 22;
    var padTopPx = (ui.bubbleH || 46) + 12;
    var padBotPx = rect.width < 560 ? 16 : 24;
    var k = Math.min((rect.width - sidePadPx * 2) / bw, (rect.height - padTopPx - padBotPx) / bh);
    k = Math.max(k, 0.02);
    var vw = rect.width / k, vh = rect.height / k;
    var cx = (box.x0 + box.x1) / 2;
    var slack = Math.max(0, padTopPx - (rect.height - bh * k) / 2);
    var cy = (box.y0 + box.y1) / 2 - slack / k;
    setViewBox({ x: cx - vw / 2, y: cy - vh / 2, w: vw, h: vh }, animate);
  }

  function setViewBox(target, animate) {
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (animRaf) cancelAnimationFrame(animRaf);
    var from = ui.view;
    ui.view = target;
    if (!animate || !from || reduce) {
      svg.setAttribute('viewBox', [target.x, target.y, target.w, target.h].join(' '));
      placeBubbles();
      return;
    }
    var t0 = performance.now(), dur = 460;
    function step(t) {
      var k = Math.min(1, (t - t0) / dur);
      var e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      svg.setAttribute('viewBox', [
        from.x + (target.x - from.x) * e,
        from.y + (target.y - from.y) * e,
        from.w + (target.w - from.w) * e,
        from.h + (target.h - from.h) * e
      ].join(' '));
      placeBubbles();
      if (k < 1) animRaf = requestAnimationFrame(step);
      else animRaf = null;
    }
    animRaf = requestAnimationFrame(step);
  }

  /* ---------- team list (phone-first control view) ---------- */
  var TEAM_ORDER = ['staff', 'assist', 'ai', 'lead'];

  function renderTeamCards() {
    var host = $('#teamCards');
    if (!host) return;
    var all = enriched();
    var html = '';
    TEAM_ORDER.forEach(function (team) {
      var list = all.filter(function (e) { return (e.team || 'staff') === team; });
      if (!list.length) return;
      html += '<section class="tgroup" data-team="' + team + '"><h3><span>' + esc(TEAM_LABEL[team]) + '</span><i>' + toAr(list.length) + '</i></h3>';
      list.forEach(function (e) {
        var s = st(e.st);
        html += '<button class="tcard" type="button" data-emp="' + e.id + '">' +
          '<i class="tdot" style="background:' + s.color + '"></i>' +
          '<span class="tmain">' +
            '<span class="tname">' + esc(e.name || 'بدون اسم') + '</span>' +
            (e.role ? '<span class="trole">' + esc(e.role) + '</span>' : '') +
            '<span class="ttask">' + esc(e.task || 'مفيش مهمة') + '</span>' +
          '</span>' +
          '<span class="tstate">' + esc(s.label) + '</span>' +
          '<span class="tchev" aria-hidden="true">‹</span>' +
        '</button>';
      });
      html += '</section>';
    });
    if (!html) html = '<p class="tempty">مفيش حد في المكتب لسه. اضغط «إضافة موظف» تحت.</p>';
    host.innerHTML = html;
  }

  function setTab(tab) {
    if (tab !== 'office' && tab !== 'team') return;
    ui.tab = tab;
    document.body.classList.toggle('view-office', tab === 'office');
    document.body.classList.toggle('view-team', tab === 'team');
    $$('#views button').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-tab') === tab));
    });
    if (tab === 'office') {
      render({ animate: false });
      requestAnimationFrame(function () { fitView(false); });
    } else {
      renderTeamCards();
      updateLive();
    }
  }

  /* ---------- roster / header ---------- */
  function renderRoster() {
    var html = '';
    state.employees.forEach(function (e) {
      var s = st(e.st);
      html += '<button class="chip' + (e.team === 'lead' ? ' lead' : '') + '" data-emp="' + e.id + '" role="listitem">' +
        '<i class="dot" style="background:' + s.color + '"></i>' +
        '<span>' + esc(e.name) + '</span>' +
        '<span class="ctask">' + esc(e.task || '—') + '</span></button>';
    });
    html += '<button class="chip add" data-add="1"><span>＋ موظف</span></button>';
    $('#roster').innerHTML = html;
  }

  function updateLive() {
    $('#liveText').textContent = liveText(workingCount());
  }

  /* ---------- panel ---------- */
  var panel = $('#panel'), scrim = $('#scrim');

  function openPanel(id) {
    ui.sel = id;
    ui.armed = null;
    var e = byId(id);
    if (!e) return;
    $('#fName').value = e.name;
    $('#fRole').value = e.role || '';
    $('#fTask').value = e.task || '';
    $('#pName').textContent = e.name || 'بدون اسم';
    $('#pRole').textContent = (e.role || '—') + ' · ' + (TEAM_LABEL[e.team] || '');
    $('#pAvatar').innerHTML = avatarSVG(PALETTES[(e.palIdx || 0) % PALETTES.length], e.team === 'ai' || e.team === 'lead');
    renderStates(e.st);
    renderLog(e);
    var del = $('#pDelete');
    del.classList.remove('armed');
    del.textContent = 'حذف الموظف';
    panel.classList.add('open');
    panel.setAttribute('aria-hidden', 'false');
    scrim.classList.add('show');
  }

  function closePanel() {
    panel.classList.remove('open');
    panel.setAttribute('aria-hidden', 'true');
    ui.sel = null;
    if (!$('#teamSheet').classList.contains('open')) scrim.classList.remove('show');
  }

  function renderStates(cur) {
    $('#fStates').innerHTML = STATES.map(function (s) {
      return '<button type="button" data-state="' + s.id + '" aria-pressed="' + (s.id === cur) + '"' +
        (s.id === cur ? ' style="background:' + s.color + ';color:#0a1c22"' : '') + '>' +
        '<i style="background:' + s.color + '"></i>' + s.label + '</button>';
    }).join('');
  }

  function renderLog(e) {
    var log = (e.log || []).slice(0, 6);
    if (!log.length) {
      $('#fLog').innerHTML = '<li class="empty">مفيش شغل متسجل لسه.</li>';
      return;
    }
    $('#fLog').innerHTML = log.map(function (l) {
      return '<li><span>' + esc(l.text) + '</span><span class="t">' + ago(l.t) + '</span></li>';
    }).join('');
  }

  function addLog(e, text) {
    if (!text) return;
    e.log = e.log || [];
    e.log.unshift({ t: now(), text: text });
    if (e.log.length > 40) e.log.length = 40;
  }

  function commitTask() {
    var e = byId(ui.sel);
    if (!e) return;
    var v = $('#fTask').value.trim();
    if (v === (e.task || '')) return;
    if (e.task) addLog(e, 'غيّر الشغل لـ: ' + v);
    e.task = v;
    save();
    scheduleRender();
  }

  var rT = null;
  function scheduleRender(delay) {
    clearTimeout(rT);
    rT = setTimeout(function () { render({ animate: false }); }, delay || 90);
  }

  /* ---------- avatar for the panel ---------- */
  function avatarSVG(pal, ai) {
    var s = '<svg viewBox="-26 -34 52 52">';
    s += '<circle cx="0" cy="-8" r="26" fill="#0d2b36"/>';
    s += '<path d="M-18,18 C-18,-2 -9,-8 0,-8 C9,-8 18,-2 18,18 Z" fill="' + pal.shirt + '"/>';
    s += '<path d="M0,-8 C9,-8 18,-2 18,18 L4,18 C4,2 3,-4 0,-8 Z" fill="' + pal.shirtDark + '"/>';
    s += '<circle cx="0" cy="-16" r="10.5" fill="' + pal.skin + '"/>';
    if (ai) s += '<path d="M-11.5,-16 A11.5,11.5 0 0 1 11.5,-16" stroke="#7fe3ff" stroke-width="2.4" fill="none"/>';
    s += '<path d="M-10.4,-19 A10.4,10.4 0 0 1 10.4,-19 C7.4,-23.5 3.8,-24.8 0,-24.8 C-3.8,-24.8 -7.4,-23.5 -10.4,-19 Z" fill="' + pal.hair + '"/>';
    s += '<circle cx="-3.6" cy="-15" r="1.3" fill="#20303a"/><circle cx="3.6" cy="-15" r="1.3" fill="#20303a"/>';
    s += '<path d="M-2.6,-10.4 q2.6,2 5.2,0" stroke="#8a4f3c" stroke-width="1.2" fill="none" stroke-linecap="round"/>';
    return s + '</svg>';
  }

  /* ---------- team sheet ---------- */
  var sheet = $('#teamSheet');
  function openSheet() {
    var html = state.employees.map(function (e) {
      var s = st(e.st);
      return '<button class="team-row" data-emp="' + e.id + '">' +
        '<i class="dot" style="background:' + s.color + '"></i>' +
        '<span class="who"><b>' + esc(e.name) + '</b><small>' + esc(e.task || '—') + '</small></span>' +
        '<span class="st" style="color:' + s.color + '">' + s.label + '</span></button>';
    }).join('');
    if (!state.employees.length) html = '<p class="save-note">مفيش موظفين. اضغط ＋ وضيف أول واحد.</p>';
    $('#teamList').innerHTML = html;
    sheet.classList.add('open');
    sheet.setAttribute('aria-hidden', 'false');
    scrim.classList.add('show');
  }
  function closeSheet() {
    sheet.classList.remove('open');
    sheet.setAttribute('aria-hidden', 'true');
    if (!panel.classList.contains('open')) scrim.classList.remove('show');
  }

  /* ---------- actions ---------- */
  function addEmployee() {
    var team = ['lead', 'ai', 'assist', 'staff'].indexOf(ui.focus) >= 0 ? ui.focus : 'staff';
    var e = {
      id: uid(), name: 'موظف جديد', role: '', task: 'مستني أول مهمة', st: 'idle', team: team,
      palIdx: state.employees.length % PALETTES.length, log: []
    };
    state.employees.push(e);
    save();
    render({ animate: true });
    openPanel(e.id);
    setTimeout(function () {
      var f = $('#fName');
      f.focus(); f.select();
    }, 340);
  }

  function deleteEmployee(id) {
    state.employees = state.employees.filter(function (e) { return e.id !== id; });
    save();
    closePanel();
    render({ animate: true });
    toast('اتشال من المكتب');
  }

  /* ---------- events ---------- */
  document.addEventListener('click', function (ev) {
    var t = ev.target.closest ? ev.target.closest('[data-emp],[data-add],[data-focus],[data-state],[data-tab]') : null;
    if (!t) return;
    if (t.hasAttribute('data-add')) { addEmployee(); return; }
    if (t.hasAttribute('data-state')) {
      var emp = byId(ui.sel);
      if (!emp) return;
      var sid = t.getAttribute('data-state');
      if (emp.st !== sid) {
        emp.st = sid;
        addLog(emp, 'بقى ' + st(sid).label);
        save();
        renderStates(sid);
        renderLog(emp);
        render({ animate: false });
        updateBubbleText();
      }
      return;
    }
    if (t.hasAttribute('data-tab')) { setTab(t.getAttribute('data-tab')); return; }
    if (t.hasAttribute('data-focus')) {
      ui.focus = t.getAttribute('data-focus');
      $$('#zoner button').forEach(function (b) {
        b.setAttribute('aria-pressed', String(b.getAttribute('data-focus') === ui.focus));
      });
      fitView(true);
      setTimeout(debugReport, 600);
      return;
    }
    if (t.hasAttribute('data-emp')) {
      if (sheet.classList.contains('open')) closeSheet();
      openPanel(t.getAttribute('data-emp'));
    }
  });

  svg.addEventListener('click', function (ev) {
    var g = ev.target.closest ? ev.target.closest('.emp') : null;
    if (g) openPanel(g.getAttribute('data-emp'));
  });

  $('#addBtn').addEventListener('click', addEmployee);
  $('#pClose').addEventListener('click', closePanel);
  $('#pDone').addEventListener('click', closePanel);
  $('#teamBtn').addEventListener('click', openSheet);
  $('#sheetClose').addEventListener('click', closeSheet);
  scrim.addEventListener('click', function () { closePanel(); closeSheet(); });

  $('#pDelete').addEventListener('click', function () {
    var btn = $('#pDelete');
    if (!ui.armed) {
      ui.armed = true;
      btn.classList.add('armed');
      btn.textContent = 'متأكد؟ اضغط تاني';
      return;
    }
    if (ui.sel) deleteEmployee(ui.sel);
  });

  $('#fName').addEventListener('input', function () {
    var e = byId(ui.sel); if (!e) return;
    e.name = this.value;
    $('#pName').textContent = e.name || 'بدون اسم';
    updateBubbleText(); renderRoster(); save();
  });
  $('#fRole').addEventListener('input', function () {
    var e = byId(ui.sel); if (!e) return;
    e.role = this.value;
    $('#pRole').textContent = (e.role || '—') + ' · ' + (TEAM_LABEL[e.team] || '');
    save();
  });
  $('#fTask').addEventListener('input', function () {
    var e = byId(ui.sel); if (!e) return;
    e.task = this.value;
    updateBubbleText();
    save();
  });
  $('#fTask').addEventListener('change', commitTask);
  $('#fTask').addEventListener('keydown', function (ev) {
    if (ev.key === 'Enter' && !ev.shiftKey) { ev.preventDefault(); this.blur(); }
  });

  $('#logForm').addEventListener('submit', function (ev) {
    ev.preventDefault();
    var e = byId(ui.sel); if (!e) return;
    var v = $('#logInput').value.trim();
    if (!v) return;
    addLog(e, v);
    $('#logInput').value = '';
    save();
    renderLog(e);
    toast('اتسجل في آخر الشغل');
  });

  $('#resetBtn').addEventListener('click', function () {
    var btn = $('#resetBtn');
    if (!ui.armed) {
      ui.armed = true;
      btn.textContent = 'متأكد؟ اضغط تاني';
      return;
    }
    ui.armed = null;
    btn.textContent = 'رجّع الفريق الافتراضي';
    state = seedState();
    save();
    closeSheet();
    render({ animate: true });
    toast('رجّعنا الفريق الافتراضي');
  });

  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape') { closePanel(); closeSheet(); }
  });

  var rzT = null;
  window.addEventListener('resize', function () {
    clearTimeout(rzT);
    rzT = setTimeout(function () {
      var narrow = sceneEl.getBoundingClientRect().width < 820;
      var changed = narrow !== ui.narrow;
      ui.narrow = narrow;
      if (changed) render({ animate: false });
      else { fitView(false); placeBubbles(); }
      var wide = sceneEl.getBoundingClientRect().width > 980;
      $$('.bubble').forEach(function (b) { b.classList.toggle('wide', wide); });
    }, 140);
  });

  var roT = null;
  if (window.ResizeObserver) {
    var ro = new ResizeObserver(function () {
      clearTimeout(roT);
      roT = setTimeout(function () {
        var narrow = sceneEl.getBoundingClientRect().width < 820;
        if (narrow !== ui.narrow) { ui.narrow = narrow; render({ animate: false }); }
        else fitView(false);
      }, 50);
    });
    ro.observe(sceneEl);
  }
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () { fitView(false); });
  }

  function debugReport() {
    if (!window.__DEBUG_ANCHORS) return;
    var bs = $$('.bubble, .zone-tag', bubblesEl);
    var rects = bs.map(function (b) {
      return { n: b.getAttribute('data-emp') || ('zone:' + b.getAttribute('data-zone')), r: b.getBoundingClientRect() };
    });
    var hits = 0, worst = '';
    for (var i = 0; i < rects.length; i++) {
      for (var j = i + 1; j < rects.length; j++) {
        var a = rects[i].r, b = rects[j].r;
        var ox = Math.min(a.right, b.right) - Math.max(a.left, b.left);
        var oy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
        if (ox > 0 && oy > 0) { hits++; if (!worst || ox * oy > worst) worst = Math.round(ox) + 'x' + Math.round(oy); }
      }
    }
    var out = 0, outNames = [];
    rects.forEach(function (x) {
      var st2 = sceneEl.getBoundingClientRect();
      if (x.r.left < st2.left - 1 || x.r.right > st2.right + 1 || x.r.top < st2.top - 1 || x.r.bottom > st2.bottom + 1) {
        out++;
        if (outNames.length < 5) outNames.push((x.name || '?') + (x.r.left < st2.left - 1 ? '<L' : '') + (x.r.right > st2.right + 1 ? '>R' : '') + (x.r.top < st2.top - 1 ? '^T' : '') + (x.r.bottom > st2.bottom + 1 ? 'vB' : ''));
      }
    });
    var deskHits = 0, deskWorst = '', ownGap = 1e9;
    var empEls = $$('.emp', svg);
    $$('.bubble', bubblesEl).forEach(function (b) {
      var id = b.getAttribute('data-emp');
      var br = b.getBoundingClientRect();
      for (var i = 0; i < empEls.length; i++) {
        var el = empEls[i];
        var d = el.getBoundingClientRect();
        if (el.getAttribute('data-emp') === id) {
          ownGap = Math.min(ownGap, d.top - br.bottom);
          continue;
        }
        var ox = Math.min(br.right, d.right - 2) - Math.max(br.left, d.left + 2);
        var oy = Math.min(br.bottom, d.bottom - 2) - Math.max(br.top, d.top + 2);
        if (ox > 0 && oy > 0) {
          deskHits++;
          if (!deskWorst) {
            var st3 = sceneEl.getBoundingClientRect();
            deskWorst = id + '>' + el.getAttribute('data-emp') +
              ' bub[' + Math.round(br.left - st3.left) + ',' + Math.round(br.top - st3.top) + ',' + Math.round(br.right - st3.left) + ',' + Math.round(br.bottom - st3.top) + ']' +
              ' grp[' + Math.round(d.left - st3.left) + ',' + Math.round(d.top - st3.top) + ',' + Math.round(d.right - st3.left) + ',' + Math.round(d.bottom - st3.top) + ']';
          }
        }
      }
    });
    if (ownGap === 1e9) ownGap = -999;
    var probe = '';
    var b0 = $$('.bubble', bubblesEl)[0];
    if (b0) {
      var a0 = ui.anchors[b0.getAttribute('data-emp')];
      var r0 = b0.getBoundingClientRect();
      var st0 = sceneEl.getBoundingClientRect();
      var m0 = svg.getScreenCTM();
      var pt0 = svg.createSVGPoint(); pt0.x = a0.x; pt0.y = a0.y;
      var q0 = pt0.matrixTransform(m0);
      probe = ' ANCH=' + Math.round(a0.y) + ' qy=' + Math.round(q0.y - st0.top) +
        ' bubbleBottom=' + Math.round(r0.bottom - st0.top) + ' top=' + Math.round(r0.top - st0.top) +
        ' h=' + Math.round(r0.height) + ' stageH=' + Math.round(st0.height);
    }
    var w = function (sel) { var el = $(sel); return el ? Math.round(el.getBoundingClientRect().width) : 0; };
    document.title = 'DBG doc=' + document.documentElement.scrollWidth + ' body=' + document.body.scrollWidth +
      ' room=' + w('.room') + ' top=' + w('.topbar') + ' zoner=' + w('.zoner') + ' dock=' + w('.dock') + ' roster=' + w('.roster') +
      ' |' + probe + ' ownGap=' + Math.round(ownGap) + ' bxdesk=' + deskHits + '(' + deskWorst + ')' + ' overlaps=' + hits + ' worst=' + worst + ' clipped=' + out + (outNames.length ? '(' + outNames.join(',') + ')' : '') +
      ' stage=' + Math.round(sceneEl.getBoundingClientRect().width) + 'x' + Math.round(sceneEl.getBoundingClientRect().height) +
      ' vb=' + (ui.view ? [Math.round(ui.view.w), Math.round(ui.view.h)].join('x') : '?') +
      ' focus=' + ui.focus + ' bubbles=' + bs.length;
  }

  /* ---------- boot ---------- */
  if (location.search.indexOf('debug') >= 0) window.__DEBUG_ANCHORS = true;
  var qFocus = (location.search.match(/[?&]focus=([a-z]+)/) || [])[1];
  if (qFocus && ['staff', 'assist', 'ai', 'lead', 'all'].indexOf(qFocus) >= 0) ui.focus = qFocus;
  ui.narrow = sceneEl.getBoundingClientRect().width < 820;
  ui.tab = 'office';
  document.body.classList.add(ui.tab === 'team' ? 'view-team' : 'view-office');
  $$('#views button').forEach(function (b) {
    b.setAttribute('aria-pressed', String(b.getAttribute('data-tab') === ui.tab));
  });
  // on a phone, open on his own team so the desks are big enough to read
  if (ui.narrow && state.employees.length > 8) {
    ui.focus = 'staff';
    $$('#zoner button').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-focus') === 'staff'));
    });
  }
  render({ animate: false });
  requestAnimationFrame(function () {
    fitView(false);
    setTimeout(debugReport, 400);
    if (!saveOk) toast('المتصفح مش بيحفظ، أي تعديل هيضيع لو قفلت الصفحة');
  });
  setInterval(function () {
    if (ui.sel) { var e = byId(ui.sel); if (e) renderLog(e); }
  }, 60000);
})();
