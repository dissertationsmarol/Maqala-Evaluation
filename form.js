(window.MQ_BUILD = window.MQ_BUILD || {}).form = '2026-11-28b';
/* The evaluation form: criteria cards, rubric, result, comments, autosave to the spreadsheet. */
(function () {
'use strict';
var MQ = window.MQ, $ = MQ.$, $$ = MQ.$$, esc = MQ.esc, isObj = MQ.isObj;

/* ================= small helpers (rubric maths) ================= */
function rng(r) { return r.length > 1 ? r[r.length - 1] + '–' + r[0] : String(r[0]); }
function levelOf(c, m) { var s = SCALES[c.max]; for (var i = 0; i < s.length; i++) { if (s[i].indexOf(m) > -1) return i + 1; } return 0; }
function mk(d, id) { var v = d.marks && d.marks[id]; return (v === null || v === undefined || v === '') ? null : +v; }
function total(d) { return CRIT.reduce(function (a, c) { var m = mk(d, c.id); return a + (m == null ? 0 : m); }, 0); }
function secTotal(d, sid) { return CRIT.filter(function (c) { return c.sec === sid; }).reduce(function (a, c) { var m = mk(d, c.id); return a + (m == null ? 0 : m); }, 0); }
function markedCount(d) { return CRIT.filter(function (c) { return mk(d, c.id) != null; }).length; }
/* ================= every comment is compulsory and must be real (the same rule runs on the server) ================= */
var COMMENT_SPLIT = /[\s\u0000-/:-@[-`{-¿×÷ -⁯←-⯿　-〿،؛؟٫٬۔]+/;
function commentWords(t) {
  return String(t == null ? '' : t).split(COMMENT_SPLIT)
    .map(function (w) { return w.replace(/[ـً-ٰٟ]/g, ''); })
    .filter(function (w) { return w.length >= 2 && !/^[0-9٠-٩۰-۹]+$/.test(w) && !/(.)\1{3,}/.test(w); });
}
/** '' = good; 'empty', 'short' (too few words) or 'junk' (one word again and again) */
function commentProblem(t, min) {
  if (!String(t == null ? '' : t).replace(/\s+/g, '')) return 'empty';
  var words = commentWords(t), seen = {};
  words.forEach(function (w) { seen[w.toLowerCase()] = 1; });
  if (words.length < min) return 'short';
  if (Object.keys(seen).length < Math.min(3, min)) return 'junk';
  return '';
}
var CMT = [
  { key: 'm', id: 'sc-m', label: 'Methodology' }, { key: 'c', id: 'sc-c', label: 'Content' },
  { key: 'f', id: 'sc-f', label: 'Language & formalities' }, { key: 'g', id: 'f-comment', label: 'Final comprehensive comment' }
];
/** The comments that are not good enough yet: [{ key, id, label, why, n (words so far) }] */
function commentIssues(d, min) {
  var out = [], seen = [];
  CMT.forEach(function (c) {
    var t = c.key === 'g' ? (d.comment || '') : secComment(d, c.key), why = commentProblem(t, min);
    if (!why && c.key !== 'g') { var n = commentWords(t).join(' ').toLowerCase(); if (seen.indexOf(n) > -1) why = 'same'; else seen.push(n); }
    if (why) out.push({ key: c.key, id: c.id, label: c.label, why: why, n: commentWords(t).length });
  });
  return out;
}
function secComment(d, sid) { return typeof d.sec[sid] === 'string' ? d.sec[sid] : ''; }
function collatedText(d) {
  var parts = [];
  SECTIONS.forEach(function (s) { var t = secComment(d, s.id).trim(); if (t) parts.push(s.ar + ' · ' + s.en + '\n' + t); });
  return parts.join('\n\n');
}
function collatedHTML(d, withGeneral) {
  var h = '';
  SECTIONS.forEach(function (s) { var t = secComment(d, s.id).trim(); if (t) h += '<h4>' + s.ar + ' · ' + s.en + '</h4><p>' + esc(t) + '</p>'; });
  if (withGeneral && (d.comment || '').trim()) h += '<h4>تعليقات عامة · General</h4><p>' + esc(d.comment.trim()) + '</p>';
  return h;
}
function o1(k, v) { var o = {}; o[k] = v; return o; }
MQ.rubric = { rng: rng, levelOf: levelOf, mk: mk, total: total, secTotal: secTotal, markedCount: markedCount };

/* ================= state ================= */
var F = null;            // the open evaluation
var preview = {};        // level shown under each criterion (before a mark is picked)
var rubricFilter = 0, tab = 'score';
var callbacks = {};

function blankData() {
  var marks = {}; CRIT.forEach(function (c) { marks[c.id] = null; });
  return { topic: '', marks: marks, subs: {}, wc: '', sec: { m: '', c: '', f: '' }, comment: '' };
}
function normData(d) {
  var b = blankData(); d = d || {};
  d.topic = typeof d.topic === 'string' ? d.topic : '';
  d.marks = isObj(d.marks) ? Object.assign(b.marks, d.marks) : b.marks;
  d.subs = isObj(d.subs) ? d.subs : {};
  d.sec = isObj(d.sec) ? Object.assign(b.sec, d.sec) : b.sec;
  d.comment = typeof d.comment === 'string' ? d.comment : '';
  if (d.wc == null) d.wc = '';
  return d;
}
function flat(p, pre, out) {
  Object.keys(p).forEach(function (k) {
    var v = p[k], key = pre ? pre + '.' + k : k;
    if (isObj(v)) flat(v, key, out); else out[key] = v;
  });
  return out;
}
/** Applies a flat patch such as {'marks.c3': 7, 'sec.m': 'text'} to a data object. */
function applyFlat(d, f) {
  Object.keys(f).forEach(function (k) {
    var v = f[k], p = k.split('.');
    if (p.length === 1) d[k] = v; else d[p[0]][p[1]] = v;
  });
}

/* ================= criteria cards (from the first version of the form) ================= */
var CMHTML = '<div class="cm"><textarea id="__ID__" __ATTR__ dir="auto" rows="4" aria-required="true" aria-describedby="cs-__ID__"></textarea><div class="mics" hidden><button type="button" class="mic" data-mic="__ID__"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg><span>Dictate</span></button><button type="button" class="lang" data-lang aria-label="Dictation language">AR</button></div></div><p class="partial" id="pt-__ID__" dir="auto" aria-live="polite"></p><p class="cstat" id="cs-__ID__" dir="auto" role="status"></p>';

function levelBlock(c, L) {
  var r = SCALES[c.max][L.n - 1];
  return '<div class="lb l' + L.n + '"><div class="lh"><b>المستوى ' + L.ord + ' (' + L.ar + ') <em>' + L.letter + '</em></b><span class="rng">' + rng(r) + '</span></div><p>' + esc(c.lv[L.n - 1]) + '</p></div>';
}
function subControls(c, s, i) {
  var key = c.id + '_' + i, h = '';
  if (s.k === 'yn') {
    h += '<button type="button" data-act="sub" data-key="' + key + '" data-v="Y">نعم</button><button type="button" data-act="sub" data-key="' + key + '" data-v="N">لا</button>';
    if (s.wc) h += '<input id="f-wc" type="number" inputmode="numeric" min="0" placeholder="Word count" aria-label="Word count">';
  } else if (s.k === 'q') {
    QUOTE.forEach(function (q) { h += '<button type="button" data-act="sub" data-key="' + key + '" data-v="' + q[0] + '"><span>' + q[0] + '</span><small>' + q[1] + '</small></button>'; });
  } else {
    ['A', 'B', 'C', 'D'].forEach(function (l) { h += '<button type="button" data-act="sub" data-key="' + key + '" data-v="' + l + '">' + l + '</button>'; });
  }
  return h;
}
function cardHTML(c) {
  var sc = SCALES[c.max];
  var cols = LEVELS.map(function (L, i) {
    return '<div class="col l' + L.n + '" data-l="' + L.n + '"><button type="button" class="lvl" data-act="lvl" data-l="' + L.n + '" aria-pressed="false"><b>' + L.letter + '</b><span class="lar">' + L.ar + '</span><i>' + rng(sc[i]) + '</i></button><div class="chips" style="display:flex;flex-direction:column;gap:6px">' +
      sc[i].map(function (m) { return '<button type="button" class="chip" data-act="mark" data-m="' + m + '" data-l="' + L.n + '" aria-pressed="false">' + m + '</button>'; }).join('') + '</div></div>';
  }).join('');
  var subs = c.subs.map(function (s, i) { return '<div class="sub"><p>' + esc(s.t) + '</p><div class="sc">' + subControls(c, s, i) + '</div></div>'; }).join('');
  return '<article class="card crit s-' + c.sec + '" id="card-' + c.id + '" data-cid="' + c.id + '">' +
    '<header class="crit-h"><span class="num">' + c.n + '</span><div class="ttl"><h3>' + esc(c.ar) + '</h3><p class="en">' + esc(c.en) + '</p></div><div class="got"><b class="none">–</b><small>/' + c.max + '</small></div></header>' +
    '<div class="cbody"><div class="cmain"><div class="grid" role="group" aria-label="Grade">' + cols + '</div>' +
    '<div class="desc"></div>' +
    '<details class="fold"><summary><span>كل المستويات</span><span class="en">Compare all grades</span></summary>' + LEVELS.map(function (L) { return levelBlock(c, L); }).join('') + '</details>' +
    '</div><aside class="csubs"><details class="fold subs" open><summary><span>المعايير الفرعية</span><span class="en">Sub-criteria · ' + c.subs.length + '</span><span class="opt">اختياري · Optional</span><span class="tally"></span></summary>' + subs + '</details></aside></div>' +
    '</article>';
}
function subStats(c, d) {
  var sum = 0, cnt = 0, yes = 0, yn = 0, pts = { A: 4, B: 3, C: 2, D: 1 };
  c.subs.forEach(function (s, i) {
    var v = d.subs[c.id + '_' + i]; if (!v) return;
    if (s.k === 'yn') { yn++; if (v === 'Y') yes++; } else { cnt++; sum += pts[v] || 0; }
  });
  var avg = cnt ? sum / cnt : null, hint = null, LT = { 4: 'A', 3: 'B', 2: 'C', 1: 'D' };
  if (avg != null) {
    if (avg % 1 === 0.5) hint = LT[Math.ceil(avg)] + '–' + LT[Math.floor(avg)];
    else hint = LT[Math.round(avg)];
  }
  return { cnt: cnt, yn: yn, yes: yes, hint: hint };
}
function setVal(el, v) { if (el && document.activeElement !== el && el.value !== v) el.value = v; }
function renderCard(c, d) {
  var card = $('#card-' + c.id); if (!card) return;
  var m = mk(d, c.id), chosen = m == null ? 0 : levelOf(c, m), pv = preview[c.id] || chosen;
  var got = $('.got', card);
  got.className = 'got' + (chosen ? ' has l' + chosen : '');
  got.innerHTML = (m == null ? '<b class="none">–</b>' : '<b>' + m + '</b>') + '<small>/' + c.max + '</small>';
  $$('.col', card).forEach(function (cl) {
    var n = +cl.getAttribute('data-l');
    cl.classList.toggle('sel', pv === n);
    $('.lvl', cl).setAttribute('aria-pressed', pv === n ? 'true' : 'false');
    $$('.chip', cl).forEach(function (ch) { var on = (+ch.getAttribute('data-m') === m); ch.classList.toggle('on', on); ch.setAttribute('aria-pressed', on ? 'true' : 'false'); });
  });
  var desc = $('.desc', card), key = pv + ':' + c.id;
  if (desc.getAttribute('data-k') !== key) {
    desc.setAttribute('data-k', key);
    desc.innerHTML = pv ? levelBlock(c, LEVELS[pv - 1]) : '<p class="hint">اضغط على مستوى لقراءة شروطه · Tap a grade to read what it requires.</p>';
  }
  $$('.sc button[data-act=sub]', card).forEach(function (b) { b.classList.toggle('on', d.subs[b.getAttribute('data-key')] === b.getAttribute('data-v')); });
  var st = subStats(c, d), parts = [];
  if (st.cnt) parts.push('avg ≈ ' + st.hint);
  if (st.yn) parts.push(st.yes + '/' + st.yn + ' yes');
  $('.tally', card).textContent = parts.length ? '· ' + parts.join(' · ') : '';
}

/* ================= building the views (once) ================= */
/* One page, top to bottom: the maqala bar, the topic, each part (header, its criteria, its comment box), the overall comment, the result and Submit. */
function buildScore() {
  var h = '<div class="card maqbar" id="maqbar" hidden></div>';
  h += '<div class="card topic"><p class="tkrow" id="s-tk" hidden></p><label for="f-topic">موضوع المقالة<span class="en">Topic of the maqala</span></label><textarea id="f-topic" dir="auto" rows="2"></textarea><p class="hint">Taken from the sheet when it is there. Add or correct it here.</p></div>';
  SECTIONS.forEach(function (s) {
    h += '<div class="sec-h s-' + s.id + '"><div><h2>' + s.ar + '</h2><p class="en">' + s.en + '</p></div><div class="sec-sub"><b id="st-' + s.id + '">0</b>/' + SECMAX[s.id] + '</div></div>';
    CRIT.filter(function (c) { return c.sec === s.id; }).forEach(function (c) { h += cardHTML(c); });
    h += '<div class="card seccm inlinecm s-' + s.id + '"><label for="sc-' + s.id + '">تعليقات ' + s.ar + '<span class="en">Your comments on ' + s.en + '</span> <b class="req">مطلوب <span class="en">Required</span></b></label>' +
      CMHTML.replace(/__ID__/g, 'sc-' + s.id).replace('__ATTR__', 'data-sec="' + s.id + '"').replace('rows="4"', 'rows="6"') + '</div>';
  });
  $('#fv-score').innerHTML = h;
}
function buildComments() {
  var h = '<div class="card"><h3 class="h3">كل التعليقات في مكان واحد</h3><p class="en">All your section comments, exactly as written, so you can write your own summary below</p><div id="collated" class="collate empty" style="margin-top:10px"></div><button type="button" class="btn ghost wide" id="btn-insert">أضفها إلى تعليقي العام <span class="en">Add them to the overall comment</span></button></div>';
  h += '<div class="card seccm"><label for="f-comment">التعليق الشامل النهائي<span class="en">Final comprehensive comment</span> <b class="req">مطلوب <span class="en">Required</span></b></label>' + CMHTML.replace(/__ID__/g, 'f-comment').replace('__ATTR__', '').replace('rows="4"', 'rows="6"') + '</div>';
  $('#fv-comments').innerHTML = h;
}
function renderRubric() {
  var h = '';
  h += '<div class="card"><h2 style="font-size:23px">من الحرف إلى الدرجة</h2><p class="en">Grade letter → marks</p>';
  h += '<table class="rtab" style="margin-top:8px"><thead><tr><th style="text-align:start">المستوى</th><th>Letter</th><th>/10</th><th>/15</th><th>/5</th></tr></thead><tbody>';
  LEVELS.forEach(function (L, i) { h += '<tr class="l' + L.n + '"><td style="text-align:start"><b>' + L.ord + ' · ' + L.ar + '</b><br><span class="en">' + L.en + '</span></td><td><span class="lg">' + L.letter + '</span></td><td class="rg">' + rng(SCALES[10][i]) + '</td><td class="rg">' + rng(SCALES[15][i]) + '</td><td class="rg">' + rng(SCALES[5][i]) + '</td></tr>'; });
  h += '</tbody></table>';
  h += '<ul class="note-list"><li>The /15 scale applies to criterion 6 only and the /5 scale to criterion 5 only. Every other criterion is out of 10.</li>';
  h += '<li>The sub-criteria checklist uses four letters (A, B, C, D) while the rubric has five levels, so D here covers both level 4 (Weak) and level 5 (Unacceptable).</li>';
  h += '<li>The section headings in the source read Methodology ' + SECTIONS[0].src + ' and Content ' + SECTIONS[1].src + ', but the criteria beneath them add up to ' + SECMAX.m + ' and ' + SECMAX.c + '. The total is 100 either way; this form adds up the criteria marks.</li>';
  h += '<li>The sub-criteria are an aid for the supervisor and are not exhaustive (note on the checklist page).</li></ul></div>';
  h += '<div class="filters" role="group" aria-label="Show grade"><button type="button" data-f="0" aria-pressed="' + (rubricFilter === 0) + '">All grades</button>';
  LEVELS.forEach(function (L) { h += '<button type="button" class="l' + L.n + '" data-f="' + L.n + '" aria-pressed="' + (rubricFilter === L.n) + '"><span class="dotc"></span>' + L.letter + ' · ' + L.ar + '</button>'; });
  h += '</div>';
  SECTIONS.forEach(function (s) {
    h += '<div class="sec-h s-' + s.id + '"><div><h2>' + s.ar + '</h2><p class="en">' + s.en + '</p></div><div class="sec-sub"><b>' + SECMAX[s.id] + '</b> marks</div></div>';
    CRIT.filter(function (c) { return c.sec === s.id; }).forEach(function (c) {
      h += '<article class="card rb s-' + s.id + '"><header><span class="num">' + c.n + '</span><div class="ttl"><h3>' + esc(c.ar) + '</h3><p class="en">' + esc(c.en) + '</p></div><span class="mx">/' + c.max + '</span></header>';
      LEVELS.forEach(function (L) { if (!rubricFilter || rubricFilter === L.n) h += levelBlock(c, L); });
      h += '<details class="fold"><summary><span>المعايير الفرعية</span><span class="en">Sub-criteria · ' + c.subs.length + '</span><span class="opt">اختياري · Optional</span></summary><ul class="sublist">' +
        c.subs.map(function (x) { var kind = x.k === 'yn' ? 'Yes / No' : x.k === 'q' ? 'A–D · quote share' : 'A–D'; return '<li><span class="kind">' + kind + '</span><span>' + esc(x.t) + '</span></li>'; }).join('') + '</ul></details></article>';
    });
  });
  $('#fv-rubric').innerHTML = h;
}
function buildResult() {
  $('#fv-result').innerHTML =
    '<div class="card natija"><div class="res-head"><div><h2 id="r-name" dir="auto"></h2><p id="r-tk" class="tkrow" hidden></p><p id="r-topic" dir="auto" class="rtopic"></p><p class="en" id="r-meta"></p></div>' +
    '<div class="bigtot"><b id="r-total">0</b><small>/100</small></div></div>' +
    '<h3 class="h3" style="margin-top:12px">النتيجة <span class="en">Result · check your marks, then write the final comment below</span></h3>' +
    '<table class="rt" style="margin-top:6px"><tbody id="r-body"></tbody></table><p class="missing" id="r-missing"></p><p class="missing" id="r-cmissing" dir="auto"></p></div>';
  $('#fv-final').innerHTML =
    '<div class="card chkbox" id="chk-card"><h3 class="h3">رفع النسخة المصحَّحة <span class="en">Upload your checked copy · optional</span></h3>' +
    '<p class="hint" dir="auto">If you marked up the maqala (a PDF with your notes, or a Word file with your corrections), upload it here. It is saved in the shared Drive folder “Checked files”, named with your ITS, the student’s TRNO and the time. PDF or Word, up to 15 MB. You can upload more than once.</p>' +
    '<div class="chkrow"><label class="btn ghost chkpick" for="chk-file"><span aria-hidden="true">📎</span> اختيار الملف <span class="en">Choose file</span></label>' +
    '<input type="file" id="chk-file" class="vh" accept=".pdf,.docx,.doc,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document">' +
    '<span id="chk-name" class="chkname en" dir="auto">No file chosen</span></div>' +
    '<button type="button" class="btn gold wide" id="btn-upload" disabled><span aria-hidden="true">⬆</span> رفع الملف <span class="en">Upload to Checked files</span></button>' +
    '<p id="chk-msg" class="chkmsg" dir="auto" role="status" aria-live="polite"></p>' +
    '<h4 class="chkh">ما رفعتَه <span class="en">Your uploads for this student</span></h4><ul id="chk-list" class="chklist"></ul></div>' +
    '<div class="card submitbox"><p id="r-status" class="statusline"></p>' +
    '<button type="button" class="btn gold wide" id="btn-submit">إرسال التقييم النهائي <span class="en">Submit final evaluation</span></button>' +
    '<p class="hint">Everything is saved automatically as you work. Submitting tells the dissertations office that you have finished. All 10 marks and all 4 comment boxes are required before you can submit. You can still change them until the deadline.</p>' +
    '<button type="button" class="btn ghost wide" id="btn-copy">نسخ الملخص <span class="en">Copy summary</span></button>' +
    '<textarea id="copybox" hidden rows="8" readonly></textarea></div>' +
    '<div class="card toolsbox"><h3 class="h3">تحديث أو إعادة البدء <span class="en">Refresh or start again</span></h3>' +
    '<div class="toolrow"><button type="button" class="btn ghost" id="btn-refresh"><span aria-hidden="true">↻</span> تحديث <span class="en">Refresh entries</span></button>' +
    '<button type="button" class="btn danger" id="btn-reset"><span aria-hidden="true">⟲</span> إعادة ضبط الدرجات <span class="en">Reset all my marks</span></button></div>' +
    '<p class="hint"><b>Refresh</b> loads what is saved in the sheet right now (for example if you also worked on another device). <b>Reset</b> clears every mark, sub-criterion, comment and the topic you entered for this student, so you can start again. It asks you first. Files you uploaded to “Checked files” stay where they are.</p></div>';
}

/* ================= rendering ================= */
function renderScore(d) {
  setVal($('#f-topic'), d.topic || ''); setVal($('#f-wc'), d.wc == null ? '' : String(d.wc));
  CRIT.forEach(function (c) { renderCard(c, d); });
  SECTIONS.forEach(function (s) { $('#st-' + s.id).textContent = secTotal(d, s.id); setVal($('#sc-' + s.id), secComment(d, s.id)); });
  setVal($('#f-comment'), d.comment || '');
  var ch = collatedHTML(d, false), cb = $('#collated');
  cb.classList.toggle('empty', !ch);
  cb.innerHTML = ch || 'Nothing yet. Comments you write under each of the three parts appear here.';
  $('#btn-insert').disabled = !ch || F.locked;
}
function summaryText() {
  var d = F.D, L = [];
  L.push('تقييم المقالة الموسعة · Maqala evaluation');
  L.push('Student: ' + (F.student.name || '—') + ' (ITS ' + F.student.its + (F.student.trno ? ', TRNO ' + F.student.trno : '') + ')');
  L.push('Topic: ' + (d.topic || '—'));
  L.push('Evaluator: ' + (F.evaluator.name || '—'));
  L.push('');
  L.push('TOTAL: ' + total(d) + ' / 100   (' + SECTIONS.map(function (s) { return s.en + ' ' + secTotal(d, s.id) + '/' + SECMAX[s.id]; }).join(' · ') + ')');
  L.push('');
  CRIT.forEach(function (c) {
    var m = mk(d, c.id), lv = m == null ? 0 : levelOf(c, m);
    L.push(c.n + '. ' + c.en + ' — ' + (m == null ? 'not marked' : m + '/' + c.max + ' (' + LEVELS[lv - 1].letter + ', ' + LEVELS[lv - 1].en + ')'));
  });
  SECTIONS.forEach(function (s) { var t = secComment(d, s.id).trim(); if (t) { L.push(''); L.push('Comments · ' + s.en + ' (' + s.ar + '):'); L.push(t); } });
  if ((d.comment || '').trim()) { L.push(''); L.push('Overall comment:'); L.push(d.comment.trim()); }
  return L.join('\n');
}
function renderResult() {
  var d = F.D;
  $('#r-name').textContent = F.student.name || 'Student ' + F.student.its;
  $('#r-topic').textContent = d.topic || '';
  $('#r-tk').innerHTML = MQ.tkChip(F.student.takhassus); $('#r-tk').hidden = !F.student.takhassus;
  $('#r-meta').textContent = 'ITS ' + F.student.its + (F.student.trno ? ' · TRNO ' + F.student.trno : '') + ' · Evaluator ' + (F.evaluator.name || '');
  $('#r-total').textContent = total(d);
  var h = '', miss = [];
  SECTIONS.forEach(function (s) {
    h += '<tr class="srow s-' + s.id + '"><th colspan="2">' + s.ar + ' <span class="en">' + s.en + '</span></th><td class="rm">' + secTotal(d, s.id) + '<small>/' + SECMAX[s.id] + '</small></td></tr>';
    CRIT.filter(function (c) { return c.sec === s.id; }).forEach(function (c) {
      var m = mk(d, c.id), lv = m == null ? 0 : levelOf(c, m);
      if (m == null) miss.push(c.n);
      h += '<tr><td class="rn">' + c.n + '</td><td>' + esc(c.ar) + '</td><td class="rm">' + (lv ? '<span class="lt l' + lv + '">' + LEVELS[lv - 1].letter + '</span>' + m : '<span class="lt no">–</span>') + '<small>/' + c.max + '</small></td></tr>';
    });
  });
  h += '<tr class="trow"><th colspan="2">المجموع <span class="en">Total</span></th><td class="rm">' + total(d) + '<small>/100</small></td></tr>';
  $('#r-body').innerHTML = h;
  $('#r-missing').textContent = miss.length ? 'Not marked yet: criteria ' + miss.join(', ') + '.' : 'All 10 criteria are marked.';
  var ci = commentIssues(d, F.minWords), cm = $('#r-cmissing');
  cm.textContent = ci.length ? 'Comments still needed (all 4 are required): ' + ci.map(function (x) { return x.label; }).join(', ') + '.' : 'All 4 comments are written.';
  cm.classList.toggle('bad', !!ci.length);
  renderCommentStatus(ci);
  var st = $('#r-status');
  if (F.status === 'complete') st.innerHTML = '<b class="ok">✓ Submitted</b>' + (F.submittedAt ? ' · ' + esc(F.submittedAt) : '') + (F.receipt && F.receipt.sent ? '<br><span class="ok">✓ Receipt e-mailed to the Idara office</span>' : F.receipt && F.receipt.reason === 'error' ? '<br><span class="bad">The receipt e-mail could not be sent. The office can send it again.</span>' : '');
  else st.innerHTML = (miss.length || ci.length) ? '<b>In progress</b> · ' + (10 - miss.length) + ' of 10 criteria marked · ' + (4 - ci.length) + ' of 4 comments written' : '<b>Ready to submit</b> · all 10 criteria marked and all 4 comments written';
  $('#btn-submit').textContent = '';
  $('#btn-submit').innerHTML = (F.status === 'complete' ? 'تم الإرسال · أعد الإرسال بعد التعديل <span class="en">Submitted · resubmit after changes</span>' : 'إرسال التقييم النهائي <span class="en">Submit final evaluation</span>');
  $('#btn-submit').disabled = !!F.locked;
}
/** Under each comment box: what is still needed, or a tick. Red outline only after Submit was tried. */
function renderCommentStatus(ci) {
  var by = {}; (ci || commentIssues(F.D, F.minWords)).forEach(function (x) { by[x.key] = x; });
  CMT.forEach(function (c) {
    var ta = document.getElementById(c.id), p = document.getElementById('cs-' + c.id); if (!ta || !p) return;
    var x = by[c.key], left = x ? Math.max(1, F.minWords - x.n) : 0, t, cls;
    if (!x) { t = '✓ Comment written'; cls = 'ok'; }
    else if (x.why === 'same') { t = 'Required. This is the same as another comment: write this part in your own words.'; cls = 'need'; }
    else if (x.why === 'junk') { t = 'Required. Write a real comment: repeating one word does not count.'; cls = 'need'; }
    else if (x.why === 'short' && x.n > 0) { t = 'Required. ' + x.n + ' of ' + F.minWords + ' words so far: add at least ' + left + ' more.'; cls = 'need'; }
    else { t = 'Required. Write at least ' + F.minWords + ' words.'; cls = 'need'; }
    p.textContent = t; p.className = 'cstat ' + cls;
    ta.classList.toggle('need', !!(x && F.tried)); ta.setAttribute('aria-invalid', x && F.tried ? 'true' : 'false');
  });
}
/** Ten numbered dots in the header: the grade colour once a criterion is marked, a tap jumps to that criterion. */
function buildDots() {
  var h = '';
  CRIT.forEach(function (c) { h += '<button type="button" class="cdot" data-act="godot" data-cid="' + c.id + '" aria-label="Criterion ' + c.n + ', not marked yet">' + c.n + '</button>'; });
  $('#cdots').innerHTML = h;
}
function renderDots(d) {
  CRIT.forEach(function (c) {
    var b = $('#cdots [data-cid="' + c.id + '"]'); if (!b) return;
    var m = mk(d, c.id), lv = m == null ? 0 : levelOf(c, m);
    b.className = 'cdot' + (lv ? ' on l' + lv : '');
    b.setAttribute('aria-label', 'Criterion ' + c.n + (m == null ? ', not marked yet' : ', marked ' + m + ' out of ' + c.max));
    b.title = m == null ? 'Criterion ' + c.n + ': not marked' : 'Criterion ' + c.n + ': ' + m + '/' + c.max;
  });
}
function gotoCriterion(cid) {
  if (tab !== 'score') api.setTab('score');
  var el = $('#card-' + cid); if (!el) return;
  var box = $('#pbodyL'), top = el.getBoundingClientRect().top - box.getBoundingClientRect().top + box.scrollTop - 6;
  var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var far = Math.abs(top - box.scrollTop) > 2200;   // the page is long now: a very long glide is slower than a jump
  try { box.scrollTo({ top: top, behavior: calm || far ? 'auto' : 'smooth' }); } catch (e) { box.scrollTop = top; }
  el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash');
}
function renderHeader() {
  var d = F.D;
  $('#s-tk').innerHTML = MQ.tkChip(F.student.takhassus); $('#s-tk').hidden = !F.student.takhassus;
  $('#rtot').textContent = total(d); $('#ctot').textContent = total(d);
  renderDots(d);
  $('#rprog').style.width = (markedCount(d) * 10) + '%';
  $('#rprog').parentNode.setAttribute('aria-valuenow', String(markedCount(d) * 10));
}
function applyLock() {
  $('#reader').classList.toggle('locked', !!F.locked);
  $$('#fv-score input, #fv-score textarea, #fv-score button[data-act=mark], #fv-score button[data-act=sub], #fv-score .mics button, #fv-comments textarea, #fv-comments .mics button, #btn-submit, #btn-reset').forEach(function (el) { el.disabled = !!F.locked; });
  $('#btn-insert').disabled = !!F.locked || !collatedHTML(F.D, false);
  syncUpload();
  $('#lockbanner').hidden = !F.locked;
  $('#lockbanner').textContent = F.lockReason === 'closed' ? 'أُغلقت هذه السنة · This year has been closed. Marks are locked.' : 'انتهى الموعد · The deadline has passed. Marks are locked.';
}
function renderAll() {
  if (!F) return;
  renderHeader(); renderScore(F.D);
  renderResult(); renderChecked();
  applyLock(); setSync();
}

/* ================= saving ================= */
function pkey() { return 'mq.pending.' + F.student.its + '.' + F.evaluator.its; }
function persistPending() { if (Object.keys(F.pending).length) MQ.lsSet(pkey(), JSON.stringify(F.pending)); else MQ.lsDel(pkey()); }
function setSync() {
  var el = $('#sync'); if (!el) return;
  var k, t;
  if (!F) { k = 'wait'; t = ''; }
  else if (F.locked) { k = 'bad'; t = F.lockReason === 'closed' ? 'Locked · year closed' : 'Locked · deadline passed'; }
  else if (F.inflight || Object.keys(F.pending).length) { k = F.lastErr && F.lastErr.code === 'network' ? 'bad' : 'busy'; t = F.lastErr && F.lastErr.code === 'network' ? 'Offline · will retry' : 'Saving…'; }
  else if (F.lastErr) { k = 'bad'; t = 'Not saved'; }
  else { k = 'ok'; t = F.savedAt ? 'Saved ' + String(F.savedAt).slice(-5) : 'Saved'; }
  el.setAttribute('data-k', k); $('span', el).textContent = t;
  var c = $('#csync'); if (c) { c.setAttribute('data-k', k); $('span', c).textContent = k === 'ok' ? 'Saved' : t; }
}
function schedule() { clearTimeout(F.timer); F.timer = setTimeout(function () { flush().catch(function () {}); }, 900); setSync(); }
function flush(opt) {
  var mine = F;
  var p = mine.chain.then(function () { return doFlush(mine, opt || {}); });
  mine.chain = p.catch(function () {});
  return p;
}
async function doFlush(f, opt) {
  clearTimeout(f.timer);
  var keys = Object.keys(f.pending);
  if (!keys.length && !opt.submit) { setSync(); return null; }
  var snap = f.pending; f.pending = {}; f.inflight = true; setSync();
  try {
    var r = await MQ.api('saveEvaluation', { studentIts: f.student.its, evaluatorIts: f.evaluator.its, patch: snap, submit: !!opt.submit }, { keepalive: !!opt.keepalive });
    f.lastErr = null; f.retry = 0; f.savedAt = r.savedAt; f.status = r.status;
    if (r.status === 'complete' && opt.submit) f.submittedAt = r.savedAt;
    if (F === f) {
      persistPending();
      if (Object.keys(f.pending).length) f.timer = setTimeout(function () { flush().catch(function () {}); }, 300);
      renderResult();
    }
    return r;
  } catch (e) {
    f.lastErr = e;
    if (e.code === 'locked') { f.locked = true; f.lockReason = /closed/.test(e.message || '') ? 'closed' : 'deadline'; f.pending = {}; }
    else if (e.code === 'network' || e.code === 'server' || e.code === 'auth') {
      Object.keys(snap).forEach(function (k) { if (!(k in f.pending)) f.pending[k] = snap[k]; });
      f.retry = (f.retry || 0) + 1;
      clearTimeout(f.timer);
      f.timer = setTimeout(function () { if (F === f) flush().catch(function () {}); }, Math.min(30000, 3000 * f.retry));
    } else if (e.code !== 'incomplete') { f.pending = {}; }       // the server refused these values; do not resend them
    if (F === f) {
      persistPending();
      if (e.code === 'locked') applyLock();
      if (e.code !== 'incomplete' && (e.code === 'locked' || e.code === 'forbidden' || e.code === 'bad_request' || e.code === 'not_found')) {
        MQ.toast(e.message, 'bad');
        if (e.code !== 'locked') refresh(true);
      }
    }
    throw e;
  } finally {
    f.inflight = false; if (F === f) setSync();
  }
}
function edit(patch) {
  if (!F) return;
  if (F.locked) { MQ.toast(F.lockReason === 'closed' ? 'This year has been closed. Marks are locked.' : 'The deadline has passed. Marks are locked.', 'bad'); renderAll(); return; }
  var f = flat(patch, '', {});
  applyFlat(F.D, f);
  Object.assign(F.pending, f);
  F.rev++;
  persistPending();
  renderAll(); schedule();
}

/* ================= pulling changes made on another device ================= */
async function refresh(force) {
  if (!F || F.refreshing) return;
  var f = F, rev = f.rev;
  if (!force && (f.inflight || Object.keys(f.pending).length)) return;
  f.refreshing = true;
  var done = false;
  try {
    var r = await MQ.api('evaluation', { studentIts: f.student.its, evaluatorIts: f.evaluator.its });
    done = true;
    if (F !== f) return;
    MQ.skew = r.serverNow - Date.now();
    f.deadline = r.deadline; f.locked = !!r.locked && !MQ.session.user.isAdmin; f.lockReason = r.lockReason || '';
    if (r.checked && !f.uploading) { f.checked = r.checked; renderChecked(); }
    if (r.rules && r.rules.commentMinWords) f.minWords = r.rules.commentMinWords;
    if (!force && (f.rev !== rev || f.inflight || Object.keys(f.pending).length)) { applyLock(); return; }
    if (force || r.savedAt !== f.savedAt || r.status !== f.status) {
      f.D = normData(r.data); applyFlat(f.D, f.pending);
      f.savedAt = r.savedAt; f.status = r.status;
      f.lastErr = null;
      renderAll();
    } else applyLock();
  } catch (e) { /* offline: try again next time */ } finally { f.refreshing = false; }
  return done;
}
/** The Refresh button: save what is typed, then show what the sheet holds right now. */
async function refreshNow() {
  if (!F) return;
  var f = F, btns = $$('#btn-refresh, #maqbar [data-maq=refresh]'), keep = btns.map(function (b) { return b.innerHTML; });
  btns.forEach(function (b) { b.disabled = true; b.innerHTML = '↻ …'; });
  try {
    for (var i = 0; i < 30 && f.refreshing; i++) await new Promise(function (r) { setTimeout(r, 100); });
    try { await flush(); } catch (e) { if (e.code !== 'locked') { MQ.toast('Your latest changes have not reached the sheet yet, so nothing was refreshed. Check the connection and try again.', 'bad'); return; } }
    var ok = await refresh(true);
    if (F !== f) return;
    if (ok) MQ.toast('Refreshed. This is what is saved in the sheet right now.');
    else MQ.toast('Could not reach the sheet just now. Nothing was changed on screen.', 'bad');
  } finally {
    btns.forEach(function (b, i) { b.disabled = false; b.innerHTML = keep[i]; });
  }
}
/** The Reset button: remove this evaluator's whole entry for the student, after asking. */
async function resetAll() {
  var f = F; if (!f) return;
  if (f.locked) { MQ.toast(f.lockReason === 'closed' ? 'This year has been closed. Marks are locked.' : 'The deadline has passed. Marks are locked.', 'bad'); return; }
  var who = f.student.name || ('ITS ' + f.student.its);
  var ok = await MQ.confirm('Reset ALL your marks, sub-criteria, comments and topic for ' + who + '? Everything you entered for this student is cleared and cannot be brought back from here.' +
    (f.status === 'complete' ? ' You had already submitted: it goes back to not started, and the Idara office is told that the earlier receipt no longer applies.' : ''), 'Yes, reset everything', true);
  if (!ok || F !== f) return;
  clearTimeout(f.timer); f.pending = {}; f.rev++;
  var p = f.chain.then(function () { return MQ.api('resetEvaluation', { studentIts: f.student.its, evaluatorIts: f.evaluator.its }); });
  f.chain = p.catch(function () {});
  try {
    var r = await p;
    if (F !== f) return;
    f.D = normData(r.data); f.status = 'not_started'; f.savedAt = ''; f.submittedAt = ''; f.receipt = null; f.lastErr = null; f.retry = 0; preview = {};
    persistPending();
    renderAll(); api.setTab('score');
    MQ.toast('All your marks for ' + who + ' were cleared. You can start again.' + (r.notice && r.notice.sent ? ' The Idara office has been told.' : ''));
  } catch (e) {
    if (e.code === 'locked') { f.locked = true; f.lockReason = /closed/.test(e.message || '') ? 'closed' : 'deadline'; if (F === f) applyLock(); }
    MQ.toast(e.message, 'bad');
  }
}

/* ================= the evaluator's checked copy goes to Drive ================= */
var CHK_MAX = 15 * 1024 * 1024;
function chkProblem(file) {
  if (!file) return '';
  if (!/\.(pdf|docx?)$/i.test(file.name)) return 'Only a PDF or a Word file (.pdf, .docx, .doc) can be uploaded.';
  if (!file.size) return 'This file is empty.';
  if (file.size > CHK_MAX) return 'This file is ' + (file.size / 1048576).toFixed(1) + ' MB. The most that can be uploaded is 15 MB. Save it again with a smaller size and try again.';
  return '';
}
function chkSize(n) { return n >= 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB'; }
function chkMsg(text, bad) { var m = $('#chk-msg'); if (!m) return; m.textContent = text || ''; m.classList.toggle('bad', !!bad); }
/** Enable the Upload button only when a valid file is chosen, nothing is being sent and the entry is not locked. */
function syncUpload() {
  var inp = $('#chk-file'), btn = $('#btn-upload'); if (!inp || !btn || !F) return;
  var file = inp.files && inp.files[0], busy = !!F.uploading;
  inp.disabled = !!F.locked || busy;
  var pick = document.querySelector('label.chkpick'); if (pick) pick.classList.toggle('disabled', inp.disabled);
  btn.disabled = !!F.locked || busy || !file || !!chkProblem(file);
}
function renderChecked() {
  var ul = $('#chk-list'); if (!ul || !F) return;
  var list = F.checked || [];
  ul.innerHTML = list.length ? list.map(function (x) {
    return '<li><span class="fn" dir="ltr">' + esc(x.name).replace(/_/g, '_<wbr>') + '</span><span class="en">' + esc(x.at) + ' · ' + chkSize((x.kb || 1) * 1024) + '</span></li>';
  }).join('') : '<li class="none en">Nothing uploaded yet.</li>';
}
function readBase64(file) {
  return new Promise(function (resolve, reject) {
    var fr = new FileReader();
    fr.onload = function () { var s = String(fr.result || ''), i = s.indexOf(','); resolve(i >= 0 ? s.slice(i + 1) : s); };
    fr.onerror = function () { reject(new Error('This file could not be read. Choose it again.')); };
    fr.readAsDataURL(file);
  });
}
async function uploadChecked() {
  var f = F; if (!f || f.uploading) return;
  var inp = $('#chk-file'), file = inp && inp.files && inp.files[0]; if (!file) return;
  var bad = chkProblem(file); if (bad) { chkMsg(bad, true); return; }
  if (f.locked) { MQ.toast(f.lockReason === 'closed' ? 'This year has been closed. Nothing can be uploaded.' : 'The deadline has passed. Nothing can be uploaded.', 'bad'); return; }
  f.uploading = true; syncUpload();
  var btn = $('#btn-upload'), keep = btn.innerHTML; btn.innerHTML = '⬆ … <span class="en">Uploading, please keep this page open</span>';
  chkMsg('Uploading ' + file.name + ' (' + chkSize(file.size) + ')…');
  try {
    var b64 = await readBase64(file);
    var r = await MQ.api('uploadChecked', { studentIts: f.student.its, evaluatorIts: f.evaluator.its, fileName: file.name, data: b64 });
    f.checked = r.checked || f.checked;
    if (F === f) {
      inp.value = ''; var nm = $('#chk-name'); if (nm) nm.textContent = 'No file chosen';
      chkMsg('Uploaded. Saved in the folder “' + r.folder + '” as ' + r.file.name, false);
      renderChecked();
    }
    MQ.toast('Checked copy uploaded.');
  } catch (e) {
    if (e.code === 'locked') { f.locked = true; f.lockReason = /closed/.test(e.message || '') ? 'closed' : 'deadline'; if (F === f) applyLock(); }
    if (F === f) chkMsg(e.message || 'The upload failed.', true);
    MQ.toast(e.message || 'The upload failed.', 'bad');
  } finally {
    f.uploading = false;
    if (F === f) { var b2 = $('#btn-upload'); if (b2) b2.innerHTML = keep; syncUpload(); }
  }
}
function resetUploadUi() { var i = $('#chk-file'); if (i) i.value = ''; var n = $('#chk-name'); if (n) n.textContent = 'No file chosen'; chkMsg(''); }
function onChkPick() {
  var inp = $('#chk-file'), file = inp.files && inp.files[0];
  $('#chk-name').textContent = file ? file.name + ' · ' + chkSize(file.size) : 'No file chosen';
  chkMsg(file ? chkProblem(file) : '', !!(file && chkProblem(file)));
  syncUpload();
}

/* ================= dictation (the browser's own speech recognition) ================= */
var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
var rec = null, dictTarget = null, dictOn = false, dictLang = MQ.lsGet('maqala.lang') || 'ar';
var LANGS = ['ar', 'en'], LCODE = { ar: 'ar-SA', en: 'en-US' };
function fieldValue(id) { return id === 'f-comment' ? (F.D.comment || '') : secComment(F.D, id.slice(3)); }
function fieldPatch(id, v) { return id === 'f-comment' ? { comment: v } : { sec: o1(id.slice(3), v) }; }
function renderMics() {
  $$('.mics').forEach(function (m) { m.hidden = !SR; });
  $$('.mic').forEach(function (b) { var on = dictOn && dictTarget === b.getAttribute('data-mic'); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); $('span', b).textContent = on ? 'Stop' : 'Dictate'; });
  $$('.lang').forEach(function (b) { b.textContent = dictLang.toUpperCase(); });
}
function stopDict() { if (rec && dictOn) { try { rec.stop(); } catch (e) { /* ignore */ } } }
function toggleMic(id) {
  if (!SR) return;
  if (dictOn) { var same = dictTarget === id; stopDict(); if (same) return; }
  if (F.locked) return;
  dictTarget = id;
  rec = new SR();
  rec.lang = LCODE[dictLang]; rec.continuous = true; rec.interimResults = true;
  rec.onstart = function () { dictOn = true; renderMics(); };
  rec.onend = function () { dictOn = false; var p = $('#pt-' + dictTarget); if (p) p.textContent = ''; renderMics(); };
  rec.onerror = function (e) {
    if (e.error === 'not-allowed' || e.error === 'service-not-allowed') MQ.toast('Microphone access is blocked for this page. You can keep typing.', 'bad');
    else if (e.error === 'language-not-supported') MQ.toast('This browser cannot dictate in ' + dictLang.toUpperCase() + '. Tap the language button to try the other.', 'bad');
    else if (e.error !== 'no-speech' && e.error !== 'aborted') MQ.toast('Dictation stopped. Try again.', 'bad');
  };
  rec.onresult = function (ev) {
    var interim = '';
    for (var i = ev.resultIndex; i < ev.results.length; i++) {
      var r = ev.results[i], text = r[0].transcript;
      if (r.isFinal) {
        text = text.trim(); if (!text) continue;
        var cur = fieldValue(dictTarget), v = cur ? cur + (/\s$/.test(cur) ? '' : ' ') + text : text;
        var el = $('#' + dictTarget); if (el) el.value = v;
        edit(fieldPatch(dictTarget, v));
      } else interim += text;
    }
    var p = $('#pt-' + dictTarget); if (p) p.textContent = interim;
  };
  try { rec.start(); } catch (e) { MQ.toast('Dictation did not start. Try again.', 'bad'); }
}

/* ================= events ================= */
function onClick(e) {
  if (!F) return;
  var mb = e.target.closest('button[data-mic]'); if (mb) { toggleMic(mb.getAttribute('data-mic')); return; }
  if (e.target.closest('button[data-lang]')) { dictLang = LANGS[(LANGS.indexOf(dictLang) + 1) % LANGS.length]; MQ.lsSet('maqala.lang', dictLang); renderMics(); return; }
  var fb = e.target.closest('#fv-rubric button[data-f]'); if (fb) { rubricFilter = +fb.getAttribute('data-f'); renderRubric(); return; }
  var b = e.target.closest('button[data-act]');
  if (b) {
    var act = b.getAttribute('data-act');
    if (act === 'gocm') { if (callbacks.openComments) callbacks.openComments(b.getAttribute('data-sec')); return; }
    if (act === 'godot') { gotoCriterion(b.getAttribute('data-cid')); return; }
    var card = b.closest('.crit'), cid = card && card.getAttribute('data-cid'), d = F.D;
    if (act === 'lvl') { preview[cid] = +b.getAttribute('data-l'); renderCard(CR[cid], d); }
    else if (act === 'mark') {
      var m = +b.getAttribute('data-m');
      if (mk(d, cid) === m) edit({ marks: o1(cid, null) });
      else { preview[cid] = +b.getAttribute('data-l'); edit({ marks: o1(cid, m) }); }
    } else if (act === 'sub') {
      var k = b.getAttribute('data-key'), v = b.getAttribute('data-v');
      edit({ subs: o1(k, d.subs[k] === v ? null : v) });
    }
    return;
  }
  var id = e.target.id;
  if (e.target.closest('#btn-insert')) {
    var t = collatedText(F.D); if (!t) return;
    var cur = F.D.comment || '', v2 = cur + (cur.trim() ? '\n\n' : '') + t;
    $('#f-comment').value = v2; edit({ comment: v2 }); MQ.toast('Added to your overall comment');
    return;
  }
  if (e.target.closest('#btn-copy')) {
    var text = summaryText();
    (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(function () { MQ.toast('Summary copied'); }, function () {
      var ta = $('#copybox'); ta.hidden = false; ta.value = text; ta.focus(); ta.select(); MQ.toast('Select all and copy');
    });
    return;
  }
  if (e.target.closest('#btn-upload')) { uploadChecked(); return; }
  if (e.target.closest('#btn-refresh')) { refreshNow(); return; }
  if (e.target.closest('#btn-reset')) { resetAll(); return; }
  if (e.target.closest('#btn-submit')) { submit(); }
}
function onInput(e) {
  if (!F) return;
  var t = e.target;
  if (t.id === 'f-topic') edit({ topic: t.value });
  else if (t.id === 'f-wc') {
    var raw = t.value, idx = CR.c10.subs.findIndex(function (s) { return s.wc; }), p = { wc: raw === '' ? '' : +raw };
    if (raw !== '') { var n = +raw; p.subs = o1('c10_' + idx, (n >= WC_MIN && n <= WC_MAX) ? 'Y' : 'N'); }
    edit(p);
  } else if (t.getAttribute && t.getAttribute('data-sec')) edit({ sec: o1(t.getAttribute('data-sec'), t.value) });
  else if (t.id === 'f-comment') edit({ comment: t.value });
}
async function submit() {
  var miss = CRIT.filter(function (c) { return mk(F.D, c.id) == null; }).map(function (c) { return c.n; });
  var ci = commentIssues(F.D, F.minWords);
  if (miss.length || ci.length) {
    F.tried = true; renderCommentStatus(ci);
    var say = [];
    if (miss.length) say.push('Mark every criterion. Still missing: ' + miss.join(', ') + '.');
    if (ci.length) say.push('Every comment is required, at least ' + F.minWords + ' real words each. Still needed: ' + ci.map(function (x) { return x.label; }).join(', ') + '.');
    MQ.toast(say.join(' '), 'bad');
    if (miss.length) api.setTab('score');
    else { var ta = document.getElementById(ci[0].id); if (ta) { ta.scrollIntoView({ behavior: 'auto', block: 'center' }); ta.focus({ preventScroll: true }); } }
    return;
  }
  var ok = await MQ.confirm('Submit your final evaluation for ' + (F.student.name || F.student.its) + '? You can still change it until the deadline.', 'Submit', false);
  if (!ok) return;
  try {
    var res = await flush({ submit: true }), rc = res && res.receipt;
    F.receipt = rc || null;
    renderResult();
    if (rc && rc.sent) MQ.toast('Submitted. A receipt with all your marks and comments has been e-mailed to the Idara office. Thank you.');
    else if (rc && rc.reason === 'error') MQ.toast('Submitted and saved. The receipt e-mail to the Idara office could not be sent just now. The dissertations office can send it again.', 'bad');
    else if (rc && rc.reason === 'no_address' && MQ.session.user.isAdmin) MQ.toast('Submitted. No Idara e-mail is set yet, so no receipt was sent (Settings).', 'bad');
    else MQ.toast('Submitted. Thank you.');
  } catch (e) { MQ.toast(e.message, 'bad'); }
}

/* ================= public API ================= */
var api = MQ.form = {
  mounted: false,
  mount: function (cb) {
    callbacks = cb || {};
    if (api.mounted) return;
    api.mounted = true;
    buildScore(); buildDots(); buildComments(); buildResult(); renderRubric(); renderMics();
    var root = $('#reader');
    root.addEventListener('click', onClick);
    root.addEventListener('input', onInput);
    root.addEventListener('change', function (e) { if (e.target && e.target.id === 'chk-file') onChkPick(); });
    window.addEventListener('beforeunload', function (e) { if (F && (F.inflight || Object.keys(F.pending).length)) { e.preventDefault(); e.returnValue = ''; } });
    function bg() { if (F && Object.keys(F.pending).length) flush({ keepalive: true }).catch(function () {}); }
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') bg(); else refresh(); });
    window.addEventListener('pagehide', bg);
    window.addEventListener('focus', function () { refresh(); });
    setInterval(function () { if (document.visibilityState === 'visible') refresh(); }, 25000);
    setInterval(function () {
      if (!F) return;
      if (F.deadline && !MQ.session.user.isAdmin && MQ.now() > F.deadline.ms && !F.locked) { F.locked = true; renderAll(); }
      callbacks.tick && callbacks.tick();
    }, 20000);
  },
  load: async function (studentIts, evIts) {
    if (F) await api.unload();
    var r = await MQ.api('evaluation', { studentIts: studentIts, evaluatorIts: evIts || undefined });
    MQ.skew = r.serverNow - Date.now();
    F = {
      student: r.student, evaluator: r.evaluator, D: normData(r.data), status: r.status, savedAt: r.savedAt, submittedAt: '',
      deadline: r.deadline, locked: !!r.locked && !MQ.session.user.isAdmin, lockReason: r.lockReason || '', pending: {}, inflight: false, lastErr: null, timer: null, retry: 0,
      chain: Promise.resolve(), rev: 0, refreshing: false, checked: r.checked || [], uploading: false, minWords: (r.rules && r.rules.commentMinWords) || 5, tried: false
    };
    preview = {}; resetUploadUi();
    // changes typed on this device that never reached the server (closed tab, lost connection)
    var raw = MQ.lsGet(pkey());
    if (raw) {
      try {
        var p = JSON.parse(raw);
        if (isObj(p) && Object.keys(p).length && !F.locked) {
          Object.assign(F.pending, p); applyFlat(F.D, p); F.rev++;
          MQ.toast('Restored changes that had not been saved yet.');
          schedule();
        } else MQ.lsDel(pkey());
      } catch (e) { MQ.lsDel(pkey()); }
    }
    renderAll();
    return r;
  },
  unload: async function () {
    stopDict();
    if (F && (Object.keys(F.pending).length || F.inflight)) { try { await flush(); } catch (e) { /* kept in local storage */ } }
    F = null;
  },
  flushNow: function () { return F ? flush() : Promise.resolve(); },
  refreshNow: refreshNow,
  state: function () { return F; },
  busy: function () {
    var a = document.activeElement;
    return dictOn || !!(a && /^(TEXTAREA|INPUT)$/.test(a.tagName) && a.closest('.panel'));
  },
  /** 'rubric' or 'score'. 'score' is the whole entry page. 'comments' and 'result' are kept as names for the two lower parts of that same page: they scroll to them. */
  /** The “Upload checked file” shortcut at the top of the page: bring the upload card into view. */
  gotoUpload: function () {
    var c = $('#chk-card'); if (!c) return;
    c.scrollIntoView({ behavior: 'auto', block: 'center' });
    var b = $('#chk-file'); if (b && !b.disabled) b.focus({ preventScroll: true });
  },
  setTab: function (t) {
    var ent = t !== 'rubric';
    tab = ent ? 'score' : 'rubric';
    $$('#panelL .fview').forEach(function (v) { v.hidden = v.id === 'fv-rubric' ? ent : !ent; });
    $$('#panelL .ptabs button').forEach(function (b) { b.setAttribute('aria-selected', b.getAttribute('data-tab') === tab ? 'true' : 'false'); });
    if (ent && F) renderResult();
    var body = $('#pbodyL'); if (!body) return;
    var el = (t === 'comments' || t === 'result') ? $('#fv-' + t) : null;
    body.scrollTop = el ? Math.max(0, el.getBoundingClientRect().top - body.getBoundingClientRect().top + body.scrollTop - 6) : 0;
  },
  currentTab: function () { return tab; },
  focusComment: function (sec) {
    var el = $('#sc-' + sec); if (!el) return;
    var body = $('#pbodyL'); if (body) body.scrollTop = Math.max(0, el.getBoundingClientRect().top - body.getBoundingClientRect().top + body.scrollTop - 90);
    try { el.focus({ preventScroll: true }); } catch (e) { el.focus(); }
  },
  total: function () { return F ? total(F.D) : 0; },
  stopDictation: stopDict,
  renderMics: renderMics,
  tab: function () { return tab; }
};
})();
