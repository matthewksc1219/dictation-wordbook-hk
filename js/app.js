/* 默書詞書小管家 Dictation Wordbook HK - public PWA edition. MIT.
   All data stays on this device (localStorage). No account, no ads, no server. */
(function () {
'use strict';
var C = window.DWBCore, DATA = window.DWB_DATA, TPL = window.DWB_TEMPLATES || { ALL: [] };
var CLS = window.DWB_CLASSIFY || null, PSG = window.DWB_PASSAGE || { PASSAGES: [] };
var VERSION = '1.0.12';
var LS_KEY = 'dwbhk_public_v1';
var $ = function (s, r) { return (r || document).querySelector(s); };
var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function toast(msg) { var t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(t._h); t._h = setTimeout(function () { t.classList.remove('show'); }, 2600); }

/* ---------- i18n (interface chrome; learning content stays as entered) ---------- */
var I18N = {
  'zh-Hant': { home: '我要默書', books: '自建詞書', me: '我的', today: '今日默書', create: '選擇新建默書',
    photo: '拍照錄入', album: '相冊選擇', textIn: '輸入文字', review: '默書複習', recent: '近期默書',
    wrongBook: '默書錯題本', startPractice: '開始練習', startDict: '開始默書', back: '返回', save: '儲存',
    cancel: '取消', del: '刪除', edit: '編輯', add: '新增', play: '播放', next: '下一題', prev: '上一題',
    settings: '設定', privacy: '私隱同資料', backup: '備份同還原', demo: '示範資料',
    greetMorning: '早安', greetNoon: '午安', greetEvening: '晚安', ready: '準備好默書了嗎？',
    privacyShort: '唔使登入 · 冇廣告 · 資料只存你部裝置，唔上傳、冇雲端同步。換機或清瀏覽器資料前記得匯出備份。',
    firstNet: '首次開啟需要網絡；之後基本版面可離線用。' },
  'zh-Hans': { home: '我要默书', books: '自建词书', me: '我的', today: '今日默书', create: '选择新建默书',
    photo: '拍照录入', album: '相册选择', textIn: '输入文字', review: '默书复习', recent: '近期默书',
    wrongBook: '默书错题本', startPractice: '开始练习', startDict: '开始默书', back: '返回', save: '保存',
    cancel: '取消', del: '删除', edit: '编辑', add: '新增', play: '播放', next: '下一题', prev: '上一题',
    settings: '设置', privacy: '隐私与数据', backup: '备份与还原', demo: '示范数据',
    greetMorning: '早安', greetNoon: '午安', greetEvening: '晚安', ready: '准备好默书了吗？',
    privacyShort: '不用登录 · 没有广告 · 数据只存在你的装置，不上传、没有云端同步。换机或清浏览器数据前记得导出备份。',
    firstNet: '首次开启需要网络；之后基本版面可离线用。' },
  'en': { home: 'Dictation', books: 'Wordbooks', me: 'Me', today: "Today's dictation", create: 'Create dictation',
    photo: 'Take photo', album: 'Choose photo', textIn: 'Type words', review: 'Review', recent: 'Recent dictations',
    wrongBook: 'Mistake book', startPractice: 'Practice', startDict: 'Start dictation', back: 'Back', save: 'Save',
    cancel: 'Cancel', del: 'Delete', edit: 'Edit', add: 'Add', play: 'Play', next: 'Next', prev: 'Previous',
    settings: 'Settings', privacy: 'Privacy & data', backup: 'Backup & restore', demo: 'Demo data',
    greetMorning: 'Good morning', greetNoon: 'Good afternoon', greetEvening: 'Good evening', ready: 'Ready for dictation?',
    privacyShort: 'No sign-in · No ads · Your data stays on this device only. No upload, no cloud sync. Export a backup before changing devices or clearing browser data.',
    firstNet: 'First open needs a network connection; after that the basic app works offline.' }
};
function t(k) { var lang = S.settings.lang || 'zh-Hant'; return (I18N[lang] && I18N[lang][k]) || I18N['zh-Hant'][k] || k; }

/* ---------- dictionaries ---------- */
var EN_MAP = {}, ZH_MAP = {};
DATA.EN.forEach(function (w) { EN_MAP[w[0].toLowerCase()] = { word: w[0], phonetic: w[1], meaning: w[2], example: w[3], exampleZh: w[4] }; });
DATA.ZH.forEach(function (w) { ZH_MAP[w[0]] = { word: w[0], pinyin: w[1], jyutping: w[2], meaning: w[3] }; });
/* Template words join the built-in dictionary so autocomplete/enrich share
   one vocabulary (676 template items) instead of two separate lists. */
TPL.ALL.forEach(function (pack) {
  pack.words.forEach(function (w) {
    if (w.kind === 'en') {
      var k = w.text.toLowerCase();
      if (!EN_MAP[k]) EN_MAP[k] = { word: w.text, phonetic: w.phonetic || '', meaning: w.meaning || '', example: w.example || '', exampleZh: w.exampleZh || '' };
    } else if (!ZH_MAP[w.text]) {
      ZH_MAP[w.text] = { word: w.text, pinyin: w.pinyin || '', jyutping: w.jyutping || '', meaning: w.meaning || '', example: w.example || '' };
    }
  });
});
function suggestWords(q, limit) {
  q = String(q || '').trim().toLowerCase();
  if (!q) return [];
  var out = [];
  Object.keys(EN_MAP).forEach(function (k) { if (k.indexOf(q) === 0) out.push(EN_MAP[k].word); });
  Object.keys(ZH_MAP).forEach(function (k) { if (k.indexOf(q) === 0) out.push(k); });
  return out.slice(0, limit || 8);
}
function enrich(text) {
  text = String(text || '').trim();
  if (C.isEnglish(text)) {
    var e = EN_MAP[text.toLowerCase()];
    return { text: text, kind: 'en', phonetic: e ? e.phonetic : '', meaning: e ? e.meaning : '',
      example: e ? e.example : '', exampleZh: e ? e.exampleZh : '', pinyin: '', jyutping: '' };
  }
  var z = ZH_MAP[text];
  return { text: text, kind: 'zh', phonetic: '', meaning: z ? z.meaning : '', example: z ? (z.example || '') : '', exampleZh: '',
    pinyin: z ? z.pinyin : '', jyutping: z ? z.jyutping : '', readingUnknown: !z };
}

/* ---------- state ---------- */
function defaultSettings() {
  return { lang: 'zh-Hant', mode: 'general', font: 'std', lowStim: false,
    voiceLang: 'yue', voiceTone: 1, speed: 1, repeatGap: 3, wordRepeat: 2, sentRepeat: 3,
    writeSecPerChar: 6, readPunct: false, order: 'seq', showPinyin: true, toneColor: true,
    dictMode: 'self', timerOn: true, byok: [], lastBackupAt: null, backupSnoozeUntil: null,
    elder: false, voiceGuide: false, guideSeen: false, tplSubject: 'zh', tplGrade: 'all', tplTheme: 'all', tplFormat: 'all', tplClass: '全部用字', psCat: '全部', tplDone: [] };
}
function seedDemo() {
  var today = C.todayStr();
  function items(words) { return words.map(function (w) { var e = enrich(w); e.id = C.uid('w'); e.selected = true; return e; }); }
  return {
    version: VERSION, demo: true,
    profiles: [{ id: 'p1', name: '小朋友' }], activeProfile: 'p1',
    tasks: [
      { id: 'demo-zh', profile: 'p1', title: '週四默書任務', subject: 'zh', date: today, joinReview: true,
        items: items(['學習','友誼','努力','溫暖','耀眼','快樂','勇敢','認真','團結','希望']), demo: true, lastScore: null },
      { id: 'demo-en', profile: 'p1', title: '英文默書任務', subject: 'en', date: C.addDays(today, 2), joinReview: true,
        items: items(['brave','generous','honest','intelligent','lazy','messy','silly','tall','thin','funny']), demo: true, lastScore: null }
    ],
    books: [
      { id: 'demo-book5', profile: 'p1', title: 'Lesson 5 詞彙', cover: 0, demo: true,
        words: items(['morning','afternoon','evening','night','book']) },
      { id: 'demo-book6', profile: 'p1', title: '英文 Lesson 6 的單詞', cover: 1, demo: true,
        words: items(['brave','generous','honest','intelligent','lazy','messy','silly','tall','thin','funny']) }
    ],
    wrong: [], mastery: {}, stars: 0, badges: [], activity: [], receipts: [],
    teacher: { students: [], scores: [] },
    settings: defaultSettings()
  };
}
var S;
try {
  var raw = localStorage.getItem(LS_KEY);
  S = raw ? JSON.parse(raw) : seedDemo();
  if (!S.settings) S.settings = defaultSettings();
  S.settings = Object.assign(defaultSettings(), S.settings);
} catch (e) { S = seedDemo(); }
function save() { try { localStorage.setItem(LS_KEY, JSON.stringify(S)); } catch (e) { toast('儲存空間不足，請匯出備份後清理'); } }
function profile() { return S.profiles.filter(function (p) { return p.id === S.activeProfile; })[0] || S.profiles[0]; }
function myTasks() { return S.tasks.filter(function (x) { return x.profile === S.activeProfile; }); }
function myBooks() { return S.books.filter(function (x) { return x.profile === S.activeProfile; }); }
function taskById(id) { return S.tasks.filter(function (x) { return x.id === id; })[0]; }
function bookById(id) { return S.books.filter(function (x) { return x.id === id; })[0]; }
function logActivity(kind, detail) {
  S.activity.push({ date: C.todayStr(), kind: kind, detail: detail || '', profile: S.activeProfile });
  if (S.activity.length > 500) S.activity = S.activity.slice(-500);
}
function addStars(n, why) {
  S.stars += n;
  var rules = [['first-dict', '首次默書', function () { return S.activity.some(function (a) { return a.kind === 'dictation'; }); }],
    ['stars-50', '收集 50 粒星', function () { return S.stars >= 50; }],
    ['stars-200', '收集 200 粒星', function () { return S.stars >= 200; }],
    ['master-10', '掌握 10 個詞', function () { return Object.keys(S.mastery).filter(function (k) { return S.mastery[k].level >= 3; }).length >= 10; }]];
  rules.forEach(function (r) { if (S.badges.indexOf(r[0]) < 0 && r[2]()) { S.badges.push(r[0]); toast('新徽章：' + r[1] + ' 🌟'); } });
  if (why) toast('+' + n + ' 粒星 · ' + why);
}
function masteryKey(text) { return S.activeProfile + '|' + String(text).toLowerCase(); }
function recordMastery(text, correct, cause) {
  var k = masteryKey(text);
  S.mastery[k] = C.masteryAfterCause(S.mastery[k], correct, cause);
  S.mastery[k].nextReview = C.nextReviewDate(C.todayStr(), S.mastery[k].streak);
  S.mastery[k].last = C.todayStr();
  return S.mastery[k];
}
function dueReviewWords() {
  var today = C.todayStr(), out = [];
  Object.keys(S.mastery).forEach(function (k) {
    if (k.indexOf(S.activeProfile + '|') !== 0) return;
    var m = S.mastery[k];
    if (m.nextReview && m.nextReview <= today && m.level < 3) out.push(k.split('|')[1]);
  });
  S.wrong.filter(function (w) { return w.profile === S.activeProfile && w.nextReview && w.nextReview <= today; })
    .forEach(function (w) { if (out.indexOf(w.text.toLowerCase()) < 0) out.push(w.text); });
  return out;
}

/* ---------- TTS ---------- */
var voices = [];
function refreshVoices() { try { voices = window.speechSynthesis ? speechSynthesis.getVoices() : []; } catch (e) { voices = []; } }
if (window.speechSynthesis) { refreshVoices(); speechSynthesis.onvoiceschanged = refreshVoices; }
function voiceLangLabel(lang) { return { yue: '粵語', putonghua: '普通話', en: '英文' }[lang] || lang; }
function voicesFor(lang) {
  refreshVoices();
  var prefs = { yue: ['zh-hk', 'yue'], putonghua: ['zh-cn', 'zh-tw', 'cmn'], en: ['en-gb', 'en-us', 'en'] }[lang] || ['en'];
  var out = [];
  prefs.forEach(function (p) {
    voices.forEach(function (x) {
      if ((x.lang || '').toLowerCase().indexOf(p) === 0 && out.indexOf(x) < 0) out.push(x);
    });
  });
  return out;
}
function pickVoice(lang) {
  var v = voicesFor(lang);
  if (!v.length) return null;
  return v[Math.min((S.settings.voiceTone || 1) - 1, v.length - 1)];
}
function voiceReport() {
  return [['yue', '粵語'], ['putonghua', '普通話'], ['en', '英文']].map(function (p) {
    var list = voicesFor(p[0]);
    var v = pickVoice(p[0]);
    return { lang: p[0], label: p[1], voices: list,
      voice: v ? (v.name + ' (' + v.lang + ')') : null };
  });
}
function missingVoiceLangs(needed) {
  refreshVoices();
  if (!voices.length) return []; // voice list not loaded yet: cannot judge, lang tag decides
  return needed.filter(function (l) { return !voicesFor(l).length; });
}
var lastVoiceWarn = 0;
function warnNoVoice(lang) {
  var now = Date.now();
  if (now - lastVoiceWarn < 8000) return;
  lastVoiceWarn = now;
  toast('⚠️ 呢部裝置未偵測到' + voiceLangLabel(lang) + '聲，唔會用其他語言聲扮。去「我的 → 語音」睇聲音檢查。');
}
var speakQueue = [], speaking = false;
function speak(text, lang, opts) {
  opts = opts || {};
  return new Promise(function (resolve) {
    if (!window.speechSynthesis) { toast('呢部裝置唔支援朗讀'); resolve(false); return; }
    speakQueue.push({ text: text, lang: lang, opts: opts, resolve: resolve });
    pumpSpeak();
  });
}
function pumpSpeak() {
  if (speaking || !speakQueue.length) return;
  var job = speakQueue.shift(); speaking = true;
  var u = new SpeechSynthesisUtterance(job.text);
  var v = job.opts.voice || pickVoice(job.lang);
  if (!v && voices.length) {
    /* Never substitute another language's voice and pretend it is the
       requested one. Only when the voice list has not loaded at all do we
       fall through to the language tag and let the system choose. */
    warnNoVoice(job.lang);
    speaking = false; job.resolve(false); pumpSpeak(); return;
  }
  if (v) { u.voice = v; u.lang = v.lang; }
  else u.lang = { yue: 'zh-HK', putonghua: 'zh-CN', en: 'en-GB' }[job.lang] || 'en-GB';
  u.rate = (job.opts.rate || S.settings.speed || 1);
  u.pitch = (S.settings.voiceTone === 2) ? 1.15 : 1;
  var done = false;
  function finish(ok) { if (done) return; done = true; speaking = false; job.resolve(ok); pumpSpeak(); }
  u.onend = function () { finish(true); };
  u.onerror = function () { finish(false); };
  setTimeout(function () { finish(true); }, Math.max(4000, job.text.length * 450));
  try { speechSynthesis.speak(u); } catch (e) { finish(false); }
}
function stopSpeak() { speakQueue.forEach(function (j) { j.resolve(false); }); speakQueue = []; speaking = false; try { speechSynthesis.cancel(); } catch (e) {} }
function langForItem(item, subject) {
  if (item && item.kind === 'en') return 'en';
  if (subject === 'en') return 'en';
  return S.settings.voiceLang === 'putonghua' ? 'putonghua' : 'yue';
}
function speakItem(item, subject) {
  var lang = langForItem(item, subject);
  if (S.settings.voiceLang === 'both' && item.kind !== 'en' && subject !== 'en') {
    return speak(item.text, 'putonghua').then(function () { return speak(item.text, 'yue'); });
  }
  return speak(item.text, lang);
}
function pinyinHTML(py) {
  if (!py || !S.settings.showPinyin) return '';
  if (!S.settings.toneColor) return esc(py);
  var toneMap = { 'ā':1,'ē':1,'ī':1,'ō':1,'ū':1,'ǖ':1,'á':2,'é':2,'í':2,'ó':2,'ú':2,'ǘ':2,
    'ǎ':3,'ě':3,'ǐ':3,'ǒ':3,'ǔ':3,'ǚ':3,'à':4,'è':4,'ì':4,'ò':4,'ù':4,'ǜ':4 };
  return py.split(' ').map(function (syl) {
    var tone = 5;
    for (var i = 0; i < syl.length; i++) if (toneMap[syl[i]]) tone = toneMap[syl[i]];
    return '<span class="tone' + tone + '">' + esc(syl) + '</span>';
  }).join(' ');
}
function readingLine(item) {
  var bits = [];
  if (item.phonetic) bits.push(esc(item.phonetic));
  if (item.pinyin && S.settings.showPinyin) bits.push(pinyinHTML(item.pinyin));
  if (item.jyutping) bits.push(esc(item.jyutping));
  return bits.join(' · ');
}

/* ---------- router / chrome ---------- */
var view = { name: 'home', params: {} };
function go(name, params) { stopSpeak(); view = { name: name, params: params || {} }; render(); window.scrollTo(0, 0); }
function applyPrefs() {
  document.body.className = (S.settings.font === 'lg' ? 'font-lg' : S.settings.font === 'xl' ? 'font-xl' : '') +
    (S.settings.lowStim ? ' low-stim' : '') + (S.settings.elder ? ' elder font-xl low-stim' : '');
  document.documentElement.lang = S.settings.lang === 'en' ? 'en' : (S.settings.lang === 'zh-Hans' ? 'zh-Hans' : 'zh-Hant-HK');
}
function renderNav() {
  var due = dueReviewWords().length;
  var tabs = [['home', '📖', t('home')], ['books', '📚', t('books')], ['me', '🌻', t('me')]];
  $('#bottomNav').innerHTML = tabs.map(function (tb) {
    var on = (view.name === tb[0]) || (tb[0] === 'home' && ['task','create','recognize','dictate','score','wrong','practice','plan','reading','pair','packs','templates','mastery','report','classify','passage'].indexOf(view.name) >= 0) ||
      (tb[0] === 'books' && ['book','learn'].indexOf(view.name) >= 0);
    return '<button class="' + (on ? 'on' : '') + '" data-nav="' + tb[0] + '"><span class="ic">' + tb[1] + '</span>' + esc(tb[2]) +
      (tb[0] === 'home' && due ? '<span class="dot">' + due + '</span>' : '') + '</button>';
  }).join('');
  $$('#bottomNav button').forEach(function (b) { b.onclick = function () { go(b.dataset.nav); }; });
}
function render() {
  applyPrefs(); renderNav();
  $('#verBadge').textContent = 'v' + VERSION;
  var fn = VIEWS[view.name] || VIEWS.home;
  $('#app').innerHTML = '';
  fn($('#app'), view.params);
  guideAfterRender();
}
function el(html) { var d = document.createElement('div'); d.innerHTML = html; return d; }
function backBtn(label) { return '<button class="btn ghost small" data-act="back">‹ ' + esc(label || t('back')) + '</button>'; }
function bindBack(root, target) { var b = $('[data-act=back]', root); if (b) b.onclick = function () { go(target || 'home'); }; }
function modal(html) {
  var root = $('#modalRoot');
  root.innerHTML = '<div class="modal-bg"><div class="modal" role="dialog" aria-modal="true">' + html + '</div></div>';
  $('.modal-bg', root).addEventListener('click', function (e) { if (e.target.classList.contains('modal-bg')) closeModal(); });
  return $('.modal', root);
}
function closeModal() { $('#modalRoot').innerHTML = ''; }
function confirmBox(title, body, okLabel) {
  return new Promise(function (resolve) {
    var m = modal('<h2>' + esc(title) + '</h2><p>' + esc(body) + '</p><div class="row">' +
      '<button class="btn ghost" id="cfNo">' + esc(t('cancel')) + '</button>' +
      '<button class="btn" id="cfYes">' + esc(okLabel || '確定') + '</button></div>');
    $('#cfNo', m).onclick = function () { closeModal(); resolve(false); };
    $('#cfYes', m).onclick = function () { closeModal(); resolve(true); };
  });
}
function greeting() {
  var h = new Date().getHours();
  return h < 12 ? t('greetMorning') : (h < 18 ? t('greetNoon') : t('greetEvening'));
}
function subjectLabel(s) {
  var lang = S.settings.lang || 'zh-Hant';
  var map = lang === 'en' ? { zh: 'Chinese', en: 'English', py: 'Mandarin' }
    : lang === 'zh-Hans' ? { zh: '中文', en: '英文', py: '普通话' }
    : { zh: '中文', en: '英文', py: '普通話' };
  return map[s] || s;
}
function fmtDate(ds) {
  var d = new Date(ds + 'T12:00:00');
  if (isNaN(d.getTime())) return ds || '';
  if ((S.settings.lang || 'zh-Hant') === 'en') {
    return d.getDate() + ' ' + ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][d.getMonth()] + ' ' + d.getFullYear();
  }
  return d.getFullYear() + '年' + (d.getMonth() + 1) + '月' + d.getDate() + '日';
}
var LAMB_SVG = '<svg viewBox="0 0 100 100" style="width:64px;height:64px" role="img" aria-label="晨光小羊">' +
  '<circle cx="78" cy="22" r="13" fill="#f6c453"/><circle cx="78" cy="22" r="19" fill="#f6c453" opacity=".28"/>' +
  '<ellipse cx="24" cy="52" rx="10" ry="7" fill="#e8c39a" transform="rotate(-24 24 52)"/>' +
  '<ellipse cx="76" cy="52" rx="10" ry="7" fill="#e8c39a" transform="rotate(24 76 52)"/>' +
  '<circle cx="34" cy="34" r="13" fill="#fffdf7"/><circle cx="50" cy="27" r="15" fill="#fffdf7"/>' +
  '<circle cx="66" cy="34" r="13" fill="#fffdf7"/><circle cx="28" cy="48" r="11" fill="#fffdf7"/>' +
  '<circle cx="72" cy="48" r="11" fill="#fffdf7"/><ellipse cx="50" cy="58" rx="23" ry="24" fill="#f7e3c3"/>' +
  '<circle cx="41" cy="55" r="4.4" fill="#33241a"/><circle cx="59" cy="55" r="4.4" fill="#33241a"/>' +
  '<circle cx="42.6" cy="53.4" r="1.5" fill="#fff"/><circle cx="60.6" cy="53.4" r="1.5" fill="#fff"/>' +
  '<ellipse cx="33" cy="65" rx="5.5" ry="3.6" fill="#f4a988" opacity=".8"/>' +
  '<ellipse cx="67" cy="65" rx="5.5" ry="3.6" fill="#f4a988" opacity=".8"/>' +
  '<path d="M45 68 Q50 72 55 68" stroke="#8a5a24" stroke-width="2.6" fill="none" stroke-linecap="round"/></svg>';

/* ---------- views ---------- */
var VIEWS = {};

function recommendedPack() {
  var subj = S.settings.tplSubject || 'zh';
  var grade = S.settings.tplGrade && S.settings.tplGrade !== 'all' ? S.settings.tplGrade : 'P1';
  var done = S.settings.tplDone || [];
  var pool = TPL.ALL.filter(function (p) { return p.subject === subj && p.format !== '句子默書'; });
  return pool.filter(function (p) { return (p.grade === grade || p.stage === grade) && done.indexOf(p.id) < 0; })[0]
    || pool.filter(function (p) { return p.grade === grade || p.stage === grade; })[0] || pool[0] || null;
}
function startRecommended() {
  var pack = recommendedPack();
  if (!pack) { go('templates'); return; }
  if (!S.settings.tplDone) S.settings.tplDone = [];
  if (S.settings.tplDone.indexOf(pack.id) < 0) S.settings.tplDone.push(pack.id);
  var task = { id: C.uid('task'), profile: S.activeProfile, title: pack.title + ' 默書',
    subject: pack.subject, date: C.todayStr(), joinReview: true, lastScore: null,
    items: pack.words.map(function (w) { var e = Object.assign(enrich(w.text), w); e.id = C.uid('w'); e.selected = true; return e; }) };
  S.tasks.push(task); logActivity('create-task', task.title); save();
  go('dictate', { taskId: task.id });
}
VIEWS.home = function (root) {
  var today = C.todayStr();
  var tasks = myTasks().slice().sort(function (a, b) { return a.date < b.date ? -1 : 1; });
  var todayTask = tasks.filter(function (x) { return x.date === today; })[0] || tasks.filter(function (x) { return x.date > today; })[0] || tasks[0];
  var due = dueReviewWords();
  /* Elder mode: only three big things on the first screen. */
  if (S.settings.elder) {
    root.innerHTML = '<h2 style="font-size:1.5rem">' + esc(greeting()) + '，幫孫預備默書</h2>' +
      '<p class="muted">唔使登入、唔使入 Key，揀範本就開始得。撳錯唔會冇晒資料，慢慢嚟，唔使驚。</p>' +
      '<p class="muted">唔識拼音、英文都唔怕：用現成範本詞表，或者影相入詞，App 會代讀；對答案照大字字形對就得。</p>' +
      '<div class="elder-big">' +
      '<div class="entry main" data-elder="templates"><span class="ic">📚</span>1. 揀默書範本<div class="muted small">中文／英文／普通話，唔使自己入詞</div></div>' +
      '<div class="entry" data-elder="photo"><span class="ic">📷</span>2. 影相入詞<div class="muted small">影學校詞表（要 Key，可叫仔女幫手入一次）</div></div>' +
      '<div class="entry" data-elder="dictate"><span class="ic">✏️</span>3. 開始默書<div class="muted small">' +
        (todayTask ? esc(todayTask.title) + ' · ' + esc(fmtDate(todayTask.date)) : '未有任務，先揀範本') + '</div></div></div>' +
      '<button class="btn teal block" id="elderGuide" style="font-size:1.3rem;padding:16px;margin:10px 0">🧭 新手引導／唔識點算（撳呢度）</button>' +
      '<div class="row"><button class="btn ghost" id="elderHelp">🆘 唔識點算</button>' +
      '<button class="btn ghost" id="elderOff">返去一般版面</button></div>' +
      '<p class="privacy-line">資料只存呢部裝置，離線都用到範本同默書，冇廣告唔彈付費。</p>';
    $$('[data-elder]', root).forEach(function (b) {
      b.onclick = function () {
        if (b.dataset.elder === 'templates') go('templates');
        else if (b.dataset.elder === 'photo') go('create', { mode: 'photo', capture: true });
        else if (todayTask) go('dictate', { taskId: todayTask.id });
        else go('templates');
      };
    });
    $('#elderHelp', root).onclick = function () { elderHelp(); };
    var eg = $('#elderGuide', root); if (eg) eg.onclick = function () { helpModal(); };
    $('#elderOff', root).onclick = function () { S.settings.elder = false; save(); render(); };
    return;
  }
  var hasDemo = S.tasks.some(function (x) { return x.demo; }) || S.books.some(function (x) { return x.demo; });
  var html = '<h2>' + esc(greeting()) + '，' + esc(t('ready')) + '</h2>' +
    (hasDemo ? '<div class="card warm" id="demoBanner"><strong>🏷️ 而家見到嘅有「示範資料」</strong>' +
      '<p class="small" style="margin:.4em 0">標住「示範資料」嘅任務同詞書係俾你試用嘅，唔係你自己嘅；你自己入嘅唔會有呢個標籤。唔需要可以一鍵清走，唔影響你自己嘅資料。</p>' +
      '<button class="btn ghost small" id="clearDemo">🧹 一鍵清除示範資料</button></div>' : '') +
    '<button class="btn teal block" id="homeGuide" style="font-size:1.25rem;padding:16px;margin:8px 0 12px">' +
    '🧭 新手引導／唔識點算（撳呢度）</button>';
  if (!S.settings.guideSeen) {
    var recPack = recommendedPack();
    html += '<div class="card warm guide-card"><strong>👋 第一次用？撳一撳就開始到</strong>' +
      '<p class="small" style="margin:.4em 0">推薦範本撳「立即開始」即入默書，唔使入 Key、唔使先入設定；想用自己詞表就撳「自己入詞」，貼上詞語即刻默。</p>' +
      '<div class="row"><button class="btn small" id="guideStart">✏️ 立即開始' + (recPack ? '：' + esc(recPack.title) : '') + '</button>' +
      '<button class="btn teal small" id="guideOwn">✏️ 自己入詞即默</button>' +
      '<button class="btn ghost small" id="guideGo">揀其他範本</button>' +
      '<button class="btn ghost" id="guideElder" style="font-size:1.05rem">👵 幫孫預備默書撳呢度</button>' +
      '<button class="btn ghost small" id="guideSkip">略過</button></div></div>';
  }
  /* 1) Today's dictation first and most prominent. */
  if (todayTask) {
    var plan = C.countdownPlan(todayTask.date, today);
    html += '<div class="card today-hero"><span class="badge">' + esc(t('today')) + '</span> ' +
      '<span class="badge teal">' + esc(subjectLabel(todayTask.subject)) + '</span> ' +
      (todayTask.demo ? '<span class="badge soft">' + esc(t('demo')) + '</span>' : '') +
      '<div class="row" style="align-items:center"><div><h2 style="margin:.3em 0;font-size:1.5rem">' + esc(todayTask.title) + '</h2>' +
      '<div class="muted">' + esc(fmtDate(todayTask.date)) + (plan.daysLeft === 0 ? ' · 就係今日' : plan.daysLeft > 0 ? ' · 仲有 ' + plan.daysLeft + ' 日' : ' · 已過期，可改日期') +
      ' · ' + todayTask.items.length + ' 個詞' +
      (todayTask.lastScore != null ? ' · 上次得分 ' + todayTask.lastScore : '') + '</div></div>' +
      '<div class="noflex">' + LAMB_SVG + '</div></div>' +
      '<div class="row" style="margin-top:12px"><button class="btn" id="todayDict">✏️ ' + esc(t('startDict')) + '</button>' +
      '<button class="btn teal" id="todayPractice">🔊 ' + esc(t('startPractice')) + '</button></div>' +
      '<div class="row" style="margin-top:10px"><button class="btn ghost small" id="todayOpen">打開任務</button>' +
      '<button class="btn ghost small" id="todayPlan">倒數溫習計劃</button></div></div>';
  } else {
    html += '<div class="card today-hero" style="text-align:center">' + LAMB_SVG +
      '<h2>未有默書任務</h2><p>撳推薦範本即入默書，唔使入 Key；或者自己入詞即默。</p>' +
      '<button class="btn" id="emptyTpl">📚 揀預設範本</button></div>';
  }
  /* 2) Three main ways to create. */
  html += '<h3>' + esc(t('create')) + '</h3><div class="create3">' +
    '<div class="entry main" data-go="templates"><span class="ic">📚</span>預設範本<div class="muted small">按年級揀</div></div>' +
    '<div class="entry" data-go="photo"><span class="ic">📷</span>' + esc(t('photo')) + '</div>' +
    '<div class="entry" data-go="text"><span class="ic">✏️</span>' + esc(t('textIn')) + '</div></div>' +
    '<div class="row" style="margin-top:10px">' +
    '<button class="btn ghost small" data-go="album">🖼️ ' + esc(t('album')) + '</button>' +
    '<button class="btn ghost small" data-go="review">🔁 ' + esc(t('review')) + (due.length ? '（' + due.length + '）' : '') + '</button>' +
    '<button class="btn ghost small" id="wrongBtn">🔖 ' + esc(t('wrongBook')) + '</button></div>' +
    '<div class="searchbar"><input type="text" id="homeSearch" placeholder="🔍 搜尋任務、詞書、範本、詞彙…" aria-label="搜尋"></div>' +
    '<div id="searchResults"></div>';
  /* 3) Recent tasks folded, with category pills. */
  html += '<details class="fold" ' + (tasks.length ? 'open' : '') + '><summary>' + esc(t('recent')) + '（' + tasks.length + '）</summary>' +
    '<div class="pills" id="taskPills">' +
    [['all', '全部'], ['today', '今日'], ['upcoming', '即將'], ['done', '已完成']].map(function (f, i) {
      return '<button class="pill' + (i === 0 ? ' on' : '') + '" data-tf="' + f[0] + '">' + f[1] + '</button>';
    }).join('') + '</div><div id="taskList"></div></details>';
  /* Teacher entry: prominent on home for teacher role / advanced mode,
     not buried inside folded tools. */
  if (S.settings.mode === 'advanced' || S.settings.role === 'teacher') {
    html += '<button class="btn teal block" data-tool="teacher" style="font-size:1.15rem;padding:14px;margin:12px 0 4px">' +
      '🏫 教師區（批量派任務・列印・成績表）</button>';
  }
  /* 4) Tools grouped and folded in advanced; slim row in general. */
  if (S.settings.mode === 'advanced') {
    html += '<details class="fold"><summary>進階工具</summary><div class="grid4">' +
      '<div class="entry" data-tool="reading"><span class="ic">📖</span>閱讀查詞</div>' +
      '<div class="entry" data-tool="pair"><span class="ic">👨‍👩‍👧</span>親子雙人</div>' +
      '<div class="entry" data-tool="teacher"><span class="ic">🏫</span>教師區</div>' +
      '<div class="entry" data-tool="plan"><span class="ic">🗓️</span>溫習計劃</div>' +
      '<div class="entry" data-tool="mastery"><span class="ic">🌱</span>學習進度</div>' +
      '<div class="entry" data-tool="report"><span class="ic">🖨️</span>一週報告</div></div></details>';
  } else {
    html += '<div class="row" style="margin-top:6px">' +
      '<button class="btn ghost small" data-tool="reading">📖 閱讀查詞</button>' +
      '<button class="btn ghost small" data-tool="pair">👨‍👩‍👧 親子雙人</button>' +
      '<button class="btn ghost small" data-tool="plan">🗓️ 溫習計劃</button>' +
      '<button class="btn ghost small" data-tool="mastery">🌱 學習進度</button></div>';
  }
  var bk = C.backupStatus(S.settings.lastBackupAt, S.settings.backupSnoozeUntil, today);
  var hasOwnData = S.tasks.some(function (x) { return !x.demo; }) || S.books.some(function (x) { return !x.demo; }) || S.activity.length >= 3;
  if (bk.due && hasOwnData) {
    html += '<div class="card warm" id="backupCard"><strong>💾 記得備份</strong>' +
      '<p class="small" style="margin:.4em 0">' + (bk.days == null ? '你未匯出過備份。' : '你已經 ' + bk.days + ' 日冇匯出備份。') +
      '資料只存呢部裝置，換機或者清網站資料會冇晒；匯出備份唔包 AI Key。唔好清網站資料。</p>' +
      '<div class="row"><button class="btn small" id="homeExport">⬇ 立即匯出備份</button>' +
      '<button class="btn ghost small" id="homeSnooze">稍後提醒</button></div></div>';
  }
  html += '<p class="privacy-line">公開 WebApp 版 · ' + esc(t('privacyShort')) + ' ' + esc(t('firstNet')) +
    ' <button class="btn ghost small" id="installBtn" style="min-height:40px;padding:4px 12px">加入主畫面</button></p>';
  root.innerHTML = html;
  function taskCat(task) {
    if (task.lastScore != null && task.date < today) return 'done';
    if (task.date === today) return 'today';
    if (task.date > today) return 'upcoming';
    return task.lastScore != null ? 'done' : 'today';
  }
  function drawTasks(cat) {
    var list = tasks.filter(function (x) { return cat === 'all' || taskCat(x) === cat; });
    $('#taskList', root).innerHTML = list.length ? list.slice(0, 12).map(function (task) {
      return '<div class="list-item" data-task="' + task.id + '" style="cursor:pointer">' +
        '<div class="noflex" style="text-align:center;background:linear-gradient(150deg,#f6c453,#e07b39);color:#fff;border-radius:14px;padding:8px 12px;font-weight:800">' +
        esc(task.date.slice(8)) + '日<br><span class="small">' + esc(task.date.slice(5, 7)) + '月</span></div>' +
        '<div class="grow"><strong>' + esc(task.title) + '</strong><div class="muted small">' +
        esc(subjectLabel(task.subject)) + ' · ' + task.items.length + ' 詞彙' +
        (task.lastScore != null ? ' · 得分 ' + task.lastScore : '') + '</div></div><span>›</span></div>';
    }).join('') : '<p class="muted">呢類暫時冇任務。揀個預設範本開始啦。</p>';
    $$('[data-task]', root).forEach(function (n) { n.onclick = function () { go('task', { id: n.dataset.task }); }; });
  }
  drawTasks('all');
  $$('#taskPills .pill', root).forEach(function (b) {
    b.onclick = function () {
      $$('#taskPills .pill', root).forEach(function (x) { x.classList.remove('on'); });
      b.classList.add('on'); drawTasks(b.dataset.tf);
    };
  });
  var search = $('#homeSearch', root);
  search.oninput = function () {
    var q = search.value.trim().toLowerCase(), box = $('#searchResults', root);
    if (!q) { box.innerHTML = ''; return; }
    var hits = [];
    tasks.forEach(function (x) { if (x.title.toLowerCase().indexOf(q) >= 0) hits.push(['任務', x.title, 'task', x.id]); });
    myBooks().forEach(function (x) { if (x.title.toLowerCase().indexOf(q) >= 0) hits.push(['詞書', x.title, 'book', x.id]); });
    TPL.ALL.forEach(function (x) { if ((x.title + x.theme).toLowerCase().indexOf(q) >= 0) hits.push(['範本', x.title, 'templates', x.id]); });
    S.wrong.filter(function (w) { return w.profile === S.activeProfile && w.text.toLowerCase().indexOf(q) >= 0; })
      .forEach(function (w) { hits.push(['錯題', w.text, 'wrong', w.id]); });
    box.innerHTML = hits.length ? hits.slice(0, 10).map(function (h) {
      return '<div class="list-item" data-hit="' + h[2] + '" data-id="' + h[3] + '" style="cursor:pointer">' +
        '<span class="badge soft noflex">' + h[0] + '</span><div class="grow"><strong>' + esc(h[1]) + '</strong></div><span>›</span></div>';
    }).join('') : '<p class="muted small">搵唔到「' + esc(search.value) + '」，試下其他字，或者揀預設範本。</p>';
    $$('[data-hit]', box).forEach(function (n) {
      n.onclick = function () {
        if (n.dataset.hit === 'task') go('task', { id: n.dataset.id });
        else if (n.dataset.hit === 'book') go('book', { id: n.dataset.id });
        else go(n.dataset.hit);
      };
    });
  };
  var he = $('#homeExport', root);
  if (he) he.onclick = function () { exportBackup(); render(); };
  var hs = $('#homeSnooze', root);
  if (hs) hs.onclick = function () {
    S.settings.backupSnoozeUntil = C.addDays(C.todayStr(), 3); save(); render();
    toast('好，3 日後再溫和提醒');
  };
  $$('[data-go]', root).forEach(function (b) {
    b.onclick = function () {
      if (b.dataset.go === 'photo') go('create', { mode: 'photo', capture: true });
      else if (b.dataset.go === 'album') go('create', { mode: 'photo' });
      else if (b.dataset.go === 'text') go('create', { mode: 'text' });
      else if (b.dataset.go === 'templates') go('templates');
      else go('wrong', { review: true });
    };
  });
  $$('[data-tool]', root).forEach(function (b) { b.onclick = function () { go(b.dataset.tool); }; });
  var wb = $('#wrongBtn', root); if (wb) wb.onclick = function () { go('wrong'); };
  var et = $('#emptyTpl', root); if (et) et.onclick = function () { go('templates'); };
  var hg = $('#homeGuide', root); if (hg) hg.onclick = function () { helpModal(); };
  var cd = $('#clearDemo', root);
  if (cd) cd.onclick = function () {
    confirmBox('清除示範資料？', '只清標住「示範資料」嘅任務同詞書，你自己嘅資料唔受影響。', '清除示範').then(function (ok) {
      if (!ok) return;
      S.tasks = S.tasks.filter(function (x) { return !x.demo; });
      S.books = S.books.filter(function (x) { return !x.demo; });
      S.demo = false; save(); toast('示範資料已清除'); render();
    });
  };
  var gg = $('#guideGo', root);
  if (gg) gg.onclick = function () { S.settings.guideSeen = true; save(); go('templates'); };
  var gst = $('#guideStart', root);
  if (gst) gst.onclick = function () { S.settings.guideSeen = true; save(); startRecommended(); };
  var gow = $('#guideOwn', root);
  if (gow) gow.onclick = function () { S.settings.guideSeen = true; save(); go('create', { mode: 'text', quick: true }); };
  var ge = $('#guideElder', root);
  if (ge) ge.onclick = function () { S.settings.guideSeen = true; S.settings.elder = true; save(); render(); };
  var gs = $('#guideSkip', root);
  if (gs) gs.onclick = function () { S.settings.guideSeen = true; save(); render(); };
  if (todayTask) {
    $('#todayPractice', root).onclick = function () { go('practice', { taskId: todayTask.id }); };
    $('#todayDict', root).onclick = function () { go('dictate', { taskId: todayTask.id }); };
    $('#todayOpen', root).onclick = function () { go('task', { id: todayTask.id }); };
    $('#todayPlan', root).onclick = function () { go('plan', { taskId: todayTask.id }); };
  }
  var ib = $('#installBtn', root);
  if (ib) ib.onclick = function () {
    if (window._deferredInstall) { window._deferredInstall.prompt(); }
    else modal('<h2>加入主畫面</h2><p>iPhone／iPad：用 Safari 開呢頁，撳「分享」→「加入主畫面」。</p>' +
      '<p>Android：用 Chrome 開，撳選單 →「安裝應用程式」。</p><p class="muted">加咗之後可以全屏開，好似 App 咁用；首次開啟需要網絡，之後基本版面離線可用。</p>' +
      '<button class="btn block" onclick="document.getElementById(\'modalRoot\').innerHTML=\'\'">知道喇</button>');
  };
};
function elderHelp() {
  var m = modal('<h2>🆘 唔識點算？慢慢嚟</h2>' +
    '<p><strong>幫孫預備默書，只要三步：</strong></p>' +
    '<p>1. 撳「揀默書範本」，揀孫嘅年級<br>2. 撳推薦下一課（或者揀一課）<br>3. 撳「立即開始默書」，即入默書，App 會讀出嚟，孫寫完你撳啱定錯就得</p>' +
    '<p>唔識英文、普通話、拼音都唔怕：用現成範本詞表，或者影相入詞，App 會代讀；答案逐字大字顯示，照字形對就得。</p>' +
    '<p class="muted">撳錯唔會冇晒資料，隨時撳「返回」返上一步。影相認字要入一次 Key，可叫仔女幫手入，之後唔使再掂設定。</p>' +
    '<div class="row"><button class="btn ghost" id="ehSpeak">🔊 讀俾我聽</button>' +
    '<button class="btn" id="ehOk">知道喇</button></div>');
  $('#ehOk', m).onclick = closeModal;
  $('#ehSpeak', m).onclick = function () {
    if (!missingVoiceLangs(['yue']).length) speak('幫孫預備默書，只要三步。第一，揀默書範本。第二，揀一課。第三，撳立即開始默書。', 'yue');
    else toast('呢部裝置冇廣東話語音，唔會用普通話扮廣東話；請睇大字步驟，或者叫家人幫手開系統粵語語音。');
  };
}


/* ----- create task (text / photo) ----- */
VIEWS.create = function (root, p) {
  var mode = p.mode || 'text';
  root.innerHTML = backBtn() + '<h2>新建默書任務</h2>' +
    '<div class="seg" role="tablist">' +
    '<button data-m="text" class="' + (mode === 'text' ? 'on' : '') + '">✏️ 輸入文字</button>' +
    '<button data-m="photo" class="' + (mode === 'photo' ? 'on' : '') + '">📷 影相錄入</button></div>' +
    '<div id="createBody"></div>';
  bindBack(root);
  $$('.seg button', root).forEach(function (b) { b.onclick = function () { go('create', { mode: b.dataset.m }); }; });
  var body = $('#createBody', root);
  if (mode === 'text') renderTextCreate(body, p);
  else renderPhotoCreate(body, p);
};
function taskFormHTML(prefill) {
  prefill = prefill || {};
  return '<label class="flabel">任務名稱</label><input type="text" id="fTitle" value="' + esc(prefill.title || '') + '" placeholder="例如：週四默書任務">' +
    '<label class="flabel">科目</label><div class="seg" id="fSubject">' +
    ['zh', 'en', 'py'].map(function (s) { return '<button data-s="' + s + '" class="' + ((prefill.subject || 'zh') === s ? 'on' : '') + '">' + subjectLabel(s) + '</button>'; }).join('') + '</div>' +
    '<label class="flabel">默書日期</label><input type="date" id="fDate" value="' + esc(prefill.date || C.todayStr()) + '">' +
    '<div class="checkrow"><div class="grow"><strong>加入複習</strong><div class="muted small">默書日次日開始，按艾賓浩斯遺忘曲線 1／3／7／14／30 日複習</div></div>' +
    '<label class="toggle"><input type="checkbox" id="fReview" ' + (prefill.joinReview === false ? '' : 'checked') + '><i></i></label></div>';
}
function readTaskForm(root) {
  var subj = $('.seg button.on', root);
  return { title: $('#fTitle', root).value.trim() || '默書任務',
    subject: subj ? subj.dataset.s : 'zh', date: $('#fDate', root).value || C.todayStr(),
    joinReview: $('#fReview', root).checked };
}
function bindSubjectSeg(root) {
  $$('#fSubject button', root).forEach(function (b) {
    b.onclick = function () { $$('#fSubject button', root).forEach(function (x) { x.classList.remove('on'); }); b.classList.add('on'); };
  });
}
function saveTask(form, words) {
  var task = { id: C.uid('task'), profile: S.activeProfile, title: form.title, subject: form.subject,
    date: form.date, joinReview: form.joinReview, lastScore: null,
    items: words.map(function (w) {
      var e = typeof w === 'string' ? enrich(w) : Object.assign(enrich(w.text), w);
      e.id = C.uid('w'); e.selected = true; return e;
    }) };
  S.tasks.push(task); logActivity('create-task', task.title); save();
  toast('任務建立好喇');
  go('task', { id: task.id });
  return task;
}
function renderTextCreate(body, p) {
  body.innerHTML = '<div class="card">' + taskFormHTML(p) +
    '<label class="flabel">詞彙／句子（逐行一個，或用逗號、頓號分隔；編號會自動清走）</label>' +
    '<textarea id="fWords" placeholder="學習&#10;友誼&#10;努力&#10;或者：brave, generous, honest"></textarea>' +
    '<div class="muted small" id="wordCount"></div><div id="suggestBox"></div>' +
    '<button class="btn teal block" id="fSaveDict" style="margin-top:14px">✏️ 入詞即默（用今日日期，唔使填上面）</button>' +
    '<button class="btn block" id="fSave" style="margin-top:10px">建立任務（之後先默）</button>' +
    '<button class="btn ghost block" id="fImport" style="margin-top:10px">匯入 CSV／TXT 檔</button>' +
    '<input type="file" id="fFile" accept=".csv,.txt,text/plain,text/csv" class="sr-only"></div>';
  bindSubjectSeg(body);
  var ta = $('#fWords', body);
  ta.oninput = function () {
    var words = C.parseWords(ta.value);
    var unknown = words.filter(function (w) { return enrich(w).readingUnknown; });
    $('#wordCount', body).textContent = '已識別 ' + words.length + ' 個詞彙／句子（重複會自動去走）' +
      (unknown.length ? ' · 未知讀音待確認：' + unknown.slice(0, 5).join('、') + '（唔會亂估，可喺任務入面補）' : '');
    var last = ta.value.split(/[\n,，、;；]/).pop().trim();
    var sug = last && words.indexOf(last) < 0 ? suggestWords(last, 8) : suggestWords(last, 8)
      .filter(function (s) { return s.toLowerCase() !== last.toLowerCase(); });
    $('#suggestBox', body).innerHTML = sug.length
      ? '<p class="muted small" style="margin:.4em 0">詞庫建議（撳一下加入，連讀音意思）：</p><div class="pills">' +
        sug.map(function (s) {
          var e = enrich(s);
          return '<button class="pill" data-sug="' + esc(s) + '">' + esc(s) +
            (e.meaning ? ' · ' + esc(e.meaning) : '') + '</button>';
        }).join('') + '</div>' : '';
    $$('[data-sug]', body).forEach(function (b) {
      b.onclick = function () {
        var parts = ta.value.split(/([\n,，、;；])/);
        parts[parts.length - 1] = b.dataset.sug;
        ta.value = parts.join('') + '\n';
        ta.oninput(); ta.focus();
      };
    });
  };
  $('#fSave', body).onclick = function () {
    var words = C.parseWords(ta.value);
    if (!words.length) { toast('請先輸入最少一個詞彙'); return; }
    saveTask(readTaskForm(body), words);
  };
  $('#fSaveDict', body).onclick = function () {
    var words = C.parseWords(ta.value);
    if (!words.length) { toast('請先貼上或輸入最少一個詞彙'); ta.focus(); return; }
    var form = readTaskForm(body);
    if (!$('#fTitle', body).value.trim()) form.title = '今日默書（自己入詞）';
    form.date = C.todayStr();
    var task = saveTask(form, words);
    go('dictate', { taskId: task.id });
  };
  if (p.quick) setTimeout(function () { ta.focus(); }, 50);
  $('#fImport', body).onclick = function () { $('#fFile', body).click(); };
  $('#fFile', body).onchange = function (e) {
    var f = e.target.files[0]; if (!f) return;
    f.text().then(function (txt) { ta.value = txt; ta.oninput(); toast('已匯入，請檢查後建立任務'); });
  };
}

/* ----- photo intake + proofread (BYOK OCR or manual; no fake local OCR) ----- */
function renderPhotoCreate(body, p) {
  var hasKey = !!activeByok();
  body.innerHTML = '<div class="card">' + taskFormHTML(p) +
    '<h3>影相錄入</h3>' +
    '<p class="muted">影相要點：☀️ 光線足、📄 紙張放平、🚫 唔好反光、📐 鏡頭同紙面平行、🖼️ 框住成個詞表。影完會喺呢部裝置即時檢查光暗、模糊同歪斜，唔合格會溫和建議重影，但可以照繼續。可以揀多張相合併成一張詞表。</p>' +
    '<div class="card warm" style="margin:10px 0"><strong>公開版 OCR 講明先：</strong>' +
    '呢個公開版冇 Muse AI 後端，唔會扮本機 OCR。影相後有兩個做法：' +
    '<br>1. <strong>自備 AI Key（BYOK）</strong>：逐次勾選同意，先將裁剪圖傳去你自己揀嘅 AI 供應商識別；Key 只存你部裝置。' +
    '<br>2. <strong>手動校對</strong>：對住相片預覽自己入詞，唔傳相去任何地方。' +
    (hasKey ? '<br><span class="badge teal">✅ 已設定 AI Key，可以影相識別</span>'
      : '<br><span class="badge">⚠️ 未設定 AI Key，影相識別用唔到</span> ' +
        '<button class="btn small" id="goKeyBtn" style="min-height:44px">去設定 AI Key（免費）</button>' +
        '<div class="muted small">或者唔用 AI，直接影相後手動入詞都得。</div>') +
    '</div>' +
    '<div class="row"><button class="btn" id="takePhoto">📷 拍照</button>' +
    '<button class="btn ghost" id="pickPhoto">🖼️ 相冊選擇</button></div>' +
    '<input type="file" id="photoCam" accept="image/*" capture="environment" class="sr-only">' +
    '<input type="file" id="photoLib" accept="image/*" multiple class="sr-only">' +
    '<div id="photoStage" style="margin-top:14px"></div></div>';
  bindSubjectSeg(body);
  var gkb = $('#goKeyBtn', body); if (gkb) gkb.onclick = goByokSettings;
  $('#takePhoto', body).onclick = function () { $('#photoCam', body).click(); };
  $('#pickPhoto', body).onclick = function () { $('#photoLib', body).click(); };
  function onFile(e) {
    var files = Array.prototype.slice.call(e.target.files || []);
    if (!files.length) return;
    var urls = [], left = files.length;
    files.forEach(function (f, i) {
      var reader = new FileReader();
      reader.onload = function () {
        urls[i] = reader.result;
        if (--left === 0) renderCropStage(body, urls.filter(Boolean));
      };
      reader.readAsDataURL(f);
    });
    e.target.value = '';
  }
  $('#photoCam', body).onchange = onFile;
  $('#photoLib', body).onchange = onFile;
  if (p.capture) setTimeout(function () { var c = $('#photoCam', body); if (c) c.click(); }, 350);
}
function analyzePhotoQuality(dataUrl) {
  /* Local-only image checks (nothing uploaded): brightness, contrast,
     clipped-white glare, blur estimate and a text-line skew estimate. */
  return new Promise(function (resolve) {
    var img = new Image();
    img.onload = function () {
      try {
        var W = 320, H = Math.max(1, Math.round(320 * img.naturalHeight / img.naturalWidth));
        var cv = document.createElement('canvas'); cv.width = W; cv.height = H;
        var ctx = cv.getContext('2d'); ctx.drawImage(img, 0, 0, W, H);
        var px = ctx.getImageData(0, 0, W, H).data;
        var gray = new Float32Array(W * H), sum = 0, clipped = 0;
        for (var i = 0; i < W * H; i++) {
          var g = 0.299 * px[i * 4] + 0.587 * px[i * 4 + 1] + 0.114 * px[i * 4 + 2];
          gray[i] = g; sum += g; if (g > 248) clipped++;
        }
        var mean = sum / (W * H), varSum = 0;
        for (i = 0; i < W * H; i++) varSum += (gray[i] - mean) * (gray[i] - mean);
        var std = Math.sqrt(varSum / (W * H));
        var lap = [], dark = [];
        for (var y = 1; y < H - 1; y++) for (var x = 1; x < W - 1; x++) {
          var idx = y * W + x;
          lap.push(4 * gray[idx] - gray[idx - 1] - gray[idx + 1] - gray[idx - W] - gray[idx + W]);
          if (gray[idx] < mean - std * 0.6 && dark.length < 6000) dark.push([x - W / 2, y - H / 2]);
        }
        var lapMean = lap.reduce(function (a, b) { return a + b; }, 0) / Math.max(1, lap.length);
        var lapVar = lap.reduce(function (a, b) { return a + (b - lapMean) * (b - lapMean); }, 0) / Math.max(1, lap.length);
        var sorted = Array.prototype.slice.call(gray).sort(function (a, b) { return a - b; });
        var darkCount = 0;
        for (i = 0; i < W * H; i++) if (gray[i] < 110) darkCount++;
        var stats = { mean: mean, std: std, clippedPct: clipped / (W * H) * 100, blurVar: lapVar,
          darkPct: darkCount / (W * H) * 100,
          p1: sorted[Math.floor(sorted.length * 0.01)], p95: sorted[Math.floor(sorted.length * 0.95)] };
        resolve({ stats: stats, verdict: C.imageQualityVerdict(stats), skew: C.estimateSkewAngle(dark) });
      } catch (e) { resolve(null); }
    };
    img.onerror = function () { resolve(null); };
    img.src = dataUrl;
  });
}
function renderCropStage(body, dataUrls) {
  var stage = $('#photoStage', body);
  var photos = (Array.isArray(dataUrls) ? dataUrls : [dataUrls]).map(function (u) {
    return { dataUrl: u, croppedUrl: null, rotation: 0, fine: 0, enhance: false,
      quality: null, skew: null, box: { x: 0.06, y: 0.12, w: 0.88, h: 0.62 } };
  });
  var cur = 0;
  var proof = []; // {text, confidence, source, bbox}
  stage.innerHTML =
    '<h3>裁剪同檢查相片</h3>' +
    '<p class="muted small">影相要點：光線足、紙張放平、唔好反光、鏡頭同紙面平行、框住成個詞表。可以加多張相合併成一張詞表，逐張識別再合併去重。</p>' +
    '<div class="row" id="photoTabs"></div>' +
    '<div id="qualityBox" class="small" style="margin:8px 0"></div>' +
    '<div class="crop-wrap" id="cropWrap"><img id="cropImg" alt="默書相片預覽">' +
    '<div class="crop-box" id="cropBox"><div class="crop-handle" id="cropHandle"></div></div></div>' +
    '<p class="muted small">拖動金框揀默書範圍，拉右下角大圓掣改大小。</p>' +
    '<div class="row" style="margin-top:10px"><button class="btn ghost small" id="rotBtn">🔄 旋轉 90°</button>' +
    '<button class="btn ghost small" id="enhBtn">✨ 增強對比</button>' +
    '<button class="btn ghost small" id="addPhotoBtn">＋ 加多張相</button>' +
    '<button class="btn ghost small" id="delPhotoBtn">刪除呢張</button></div>' +
    '<input type="file" id="morePhotos" accept="image/*" multiple class="sr-only">' +
    '<label class="flabel">手動扶正（相片歪咗就拉）<span id="fineVal">0°</span></label>' +
    '<input type="range" id="fineAngle" min="-15" max="15" step="0.5" value="0" style="width:100%;min-height:44px">' +
    '<div id="skewBox" class="small"></div>' +
    '<label class="flabel">識別語言</label><div class="seg" id="ocrLang">' +
    '<button data-l="zh" class="on">中文</button><button data-l="en">英文</button>' +
    '<button data-l="mix">中英混合</button><button data-l="py">拼音</button></div>' +
    '<div class="checkrow"><input type="checkbox" id="ocrConsent" style="width:28px;height:28px">' +
    '<div class="grow"><strong>我同意將裁剪圖傳去我設定嘅 AI 供應商識別</strong>' +
    '<div class="muted small">只傳今次裁剪圖去你設定嘅供應商（例如 Agnes AI）；供應商點處理相片跟返佢嘅私隱政策。唔好傳私人或者兒童敏感資料相片，只傳詞表相。唔同意就用下面手動入詞，唔會傳相。相片檢查（光暗、模糊、歪斜估計）喺呢部裝置做，唔會上傳。</div></div></div>' +
    '<button class="btn block" id="ocrBtn">用自備 AI Key 識別</button>' +
    '<div id="ocrStatus" class="muted" style="margin:10px 0"></div>' +
    '<h3>校對清單</h3><p class="muted small">識別結果或者手動輸入，逐詞改好、刪走唔要嘅，先建立任務。低信心詞黃色標示要你核對；疑似錯字建議要你撳「用建議」先會改，唔會自動改答案。撳「睇相」對照原相。</p>' +
    '<div id="proofList"></div>' +
    '<div class="row"><input type="text" id="proofAdd" placeholder="加一個詞彙／句子" style="flex:2">' +
    '<button class="btn ghost noflex" id="proofAddBtn">加入</button></div>' +
    '<button class="btn block" id="proofSave" style="margin-top:14px">確認清單，建立任務</button>';
  var img = $('#cropImg', stage), wrap = $('#cropWrap', stage), box = $('#cropBox', stage);
  function photo() { return photos[cur]; }
  function applyTransform() {
    var p = photo();
    img.style.transform = 'rotate(' + (p.rotation + p.fine) + 'deg)';
    img.style.filter = p.enhance ? 'grayscale(1) contrast(1.45) brightness(1.08)' : '';
    $('#fineAngle', stage).value = p.fine;
    $('#fineVal', stage).textContent = ' ' + p.fine + '°';
    $('#enhBtn', stage).textContent = p.enhance ? '✨ 增強對比（開）' : '✨ 增強對比';
  }
  function setBoxPx(x, y, w, h) {
    box.style.left = x + 'px'; box.style.top = y + 'px'; box.style.width = w + 'px'; box.style.height = h + 'px';
    var W = wrap.clientWidth || 1, H = img.clientHeight || 1;
    photo().box = { x: x / W, y: y / H, w: w / W, h: h / H };
  }
  function restoreBox() {
    var W = wrap.clientWidth, H = img.clientHeight, b = photo().box;
    box.style.left = (b.x * W) + 'px'; box.style.top = (b.y * H) + 'px';
    box.style.width = (b.w * W) + 'px'; box.style.height = (b.h * H) + 'px';
  }
  function renderTabs() {
    $('#photoTabs', stage).innerHTML = photos.map(function (p, i) {
      return '<button class="btn ' + (i === cur ? '' : 'ghost') + ' small" data-photo-tab="' + i + '">第 ' + (i + 1) + ' 張</button>';
    }).join('') + '<span class="muted small noflex">共 ' + photos.length + ' 張</span>';
    $$('[data-photo-tab]', stage).forEach(function (b) {
      b.onclick = function () { cur = +b.dataset.photoTab; showPhoto(); };
    });
  }
  function renderQuality() {
    var p = photo(), q = $('#qualityBox', stage), sk = $('#skewBox', stage);
    if (!p.quality) { q.textContent = '🔎 本機檢查緊相片光暗同清晰度…'; sk.innerHTML = ''; return; }
    var v = p.quality;
    q.innerHTML = v.ok
      ? '<span class="badge teal">✅ 相片檢查合格</span> 光暗同清晰度可以，裁好範圍就識別得。'
      : '<span class="badge">⚠️ 相片可能影響識別</span> ' + esc(v.issues.join('；')) +
        '。建議重影一張清楚啲，或者照繼續識別，校對時逐詞核對。';
    if (p.skew != null && Math.abs(p.skew) >= 2) {
      var fix = Math.round(-p.skew * 2) / 2;
      sk.innerHTML = '📐 估計文字歪咗約 ' + Math.abs(p.skew) + '°（本機估計，唔保證準）。' +
        '<button class="btn ghost small" id="skewFix" style="min-height:44px">套用扶正 ' + fix + '°</button> 或者自己拉上面滑桿。';
      $('#skewFix', stage).onclick = function () { photo().fine = fix; applyTransform(); toast('已扶正 ' + fix + '°，唔啱可以拉滑桿微調'); };
    } else sk.innerHTML = '';
  }
  function showPhoto() {
    renderTabs();
    img.onload = function () { restoreBox(); };
    img.src = photo().dataUrl;
    applyTransform(); renderQuality();
    if (!photo().quality) {
      var idx = cur;
      analyzePhotoQuality(photo().dataUrl).then(function (res) {
        if (res) { photos[idx].quality = res.verdict; photos[idx].skew = res.skew; }
        else photos[idx].quality = { ok: true, issues: [] };
        if (idx === cur) renderQuality();
      });
    }
  }
  var drag = null;
  box.addEventListener('pointerdown', function (e) {
    var isHandle = e.target.id === 'cropHandle';
    drag = { mode: isHandle ? 'resize' : 'move', x: e.clientX, y: e.clientY,
      l: box.offsetLeft, t: box.offsetTop, w: box.offsetWidth, h: box.offsetHeight };
    box.setPointerCapture(e.pointerId); e.preventDefault();
  });
  box.addEventListener('pointermove', function (e) {
    if (!drag) return;
    var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    var W = wrap.clientWidth, H = img.clientHeight;
    if (drag.mode === 'move') {
      setBoxPx(Math.max(0, Math.min(W - drag.w, drag.l + dx)), Math.max(0, Math.min(H - drag.h, drag.t + dy)), drag.w, drag.h);
    } else {
      setBoxPx(drag.l, drag.t, Math.max(60, Math.min(W - drag.l, drag.w + dx)), Math.max(50, Math.min(H - drag.t, drag.h + dy)));
    }
  });
  box.addEventListener('pointerup', function () { drag = null; });
  $('#rotBtn', stage).onclick = function () {
    photo().rotation = (photo().rotation + 90) % 360; applyTransform();
    toast('已旋轉 ' + photo().rotation + '°（識別時會按呢個方向裁剪）');
  };
  $('#enhBtn', stage).onclick = function () {
    photo().enhance = !photo().enhance; applyTransform();
    toast(photo().enhance ? '增強對比開' : '增強對比關');
  };
  $('#fineAngle', stage).oninput = function () { photo().fine = +this.value; applyTransform(); };
  $('#addPhotoBtn', stage).onclick = function () { $('#morePhotos', stage).click(); };
  $('#morePhotos', stage).onchange = function (e) {
    var files = Array.prototype.slice.call(e.target.files || []);
    if (!files.length) return;
    var firstNew = photos.length, left = files.length;
    files.forEach(function (f) {
      var reader = new FileReader();
      reader.onload = function () {
        photos.push({ dataUrl: reader.result, croppedUrl: null, rotation: 0, fine: 0, enhance: false,
          quality: null, skew: null, box: { x: 0.06, y: 0.12, w: 0.88, h: 0.62 } });
        if (--left === 0) { cur = firstNew; showPhoto(); toast('已加入相片，而家共 ' + photos.length + ' 張'); }
      };
      reader.readAsDataURL(f);
    });
    e.target.value = '';
  };
  $('#delPhotoBtn', stage).onclick = function () {
    if (photos.length <= 1) { toast('最少留一張相'); return; }
    photos.splice(cur, 1); cur = Math.max(0, cur - 1); showPhoto();
  };
  $$('#ocrLang button', stage).forEach(function (b) {
    b.onclick = function () { $$('#ocrLang button', stage).forEach(function (x) { x.classList.remove('on'); }); b.classList.add('on'); };
  });
  function showProofPhoto(it) {
    var p = photos[it.source || 0] || photos[0];
    var src = p.croppedUrl || p.dataUrl;
    var hasBox = p.croppedUrl && it.bbox && it.bbox.length === 4 &&
      it.bbox.every(function (n) { return typeof n === 'number' && n >= 0 && n <= 1; }) && it.bbox[2] > 0 && it.bbox[3] > 0;
    var m = modal('<h2>對照相片</h2><p class="muted small">詞彙：「' + esc(it.text) + '」· 來自第 ' + ((it.source || 0) + 1) + ' 張相' +
      (hasBox ? '，金框係 AI 標示嘅位置，唔保證準。' : '。AI 冇俾可靠座標，成張相俾你對照，唔會假標位置。') + '</p>' +
      '<div style="position:relative;overflow:auto;max-height:62vh"><div id="zoomWrap" style="position:relative;transform-origin:0 0">' +
      '<img src="' + src + '" alt="詞表相片" style="display:block;width:100%">' +
      (hasBox ? '<div style="position:absolute;border:3px solid #e8a33d;background:rgba(246,196,83,.25);left:' + (it.bbox[0] * 100) +
        '%;top:' + (it.bbox[1] * 100) + '%;width:' + (it.bbox[2] * 100) + '%;height:' + (it.bbox[3] * 100) + '%"></div>' : '') +
      '</div></div>' +
      '<div class="row" style="margin-top:12px"><button class="btn ghost small" id="zoomBtn">🔍 放大／縮小</button>' +
      '<button class="btn small" id="zoomClose">關閉</button></div>');
    var zoomed = false;
    $('#zoomBtn', m).onclick = function () {
      zoomed = !zoomed;
      $('#zoomWrap', m).style.transform = zoomed ? 'scale(2)' : '';
    };
    $('#zoomClose', m).onclick = closeModal;
  }
  function renderProof() {
    var list = $('#proofList', stage);
    if (!proof.length) { list.innerHTML = '<p class="muted">清單係空嘅。用 AI 識別，或者喺下面手動加詞。</p>'; return; }
    list.innerHTML = proof.map(function (it, i) {
      var low = it.confidence != null && it.confidence < 0.75;
      var sugg = suggestionFor(it.text);
      return '<div class="list-item" style="' + (low ? 'background:#fff6d8;border-color:#e8c95a' : '') + '">' +
        '<span class="badge ' + (low ? '' : 'teal') + ' noflex">' + (i + 1) + '</span>' +
        '<div class="grow"><input type="text" data-proof="' + i + '" value="' + esc(it.text) + '" style="min-height:48px">' +
        '<div class="small muted">' + (photos.length > 1 ? '來自第 ' + ((it.source || 0) + 1) + ' 張相 · ' : '') +
        (it.confidence != null ? '信心 ' + Math.round(it.confidence * 100) + '%' + (low ? ' · 請核對' : '') : '手動加入') + '</div>' +
        (sugg ? '<div class="small">疑似「' + esc(sugg) + '」？<button class="btn ghost small" data-sugg="' + i + '" style="min-height:44px">用建議</button></div>' : '') +
        '</div><div class="noflex"><button class="icon-btn" data-viewproof="' + i + '" aria-label="睇相">🖼️</button>' +
        '<button class="icon-btn" data-delproof="' + i + '" aria-label="刪除">🗑️</button></div></div>';
    }).join('');
    $$('[data-proof]', list).forEach(function (inp) { inp.oninput = function () { proof[+inp.dataset.proof].text = inp.value; }; });
    $$('[data-delproof]', list).forEach(function (b) { b.onclick = function () { proof.splice(+b.dataset.delproof, 1); renderProof(); }; });
    $$('[data-sugg]', list).forEach(function (b) {
      b.onclick = function () { proof[+b.dataset.sugg].text = suggestionFor(proof[+b.dataset.sugg].text); renderProof(); };
    });
    $$('[data-viewproof]', list).forEach(function (b) {
      b.onclick = function () { showProofPhoto(proof[+b.dataset.viewproof]); };
    });
  }
  renderProof();
  $('#proofAddBtn', stage).onclick = function () {
    var v = $('#proofAdd', stage).value.trim(); if (!v) return;
    C.parseWords(v).forEach(function (w) { proof.push({ text: w, confidence: null, source: cur }); });
    $('#proofAdd', stage).value = ''; renderProof();
  };
  function croppedDataUrl(p) {
    return new Promise(function (resolve) {
      var src = new Image();
      src.onload = function () {
        var sx = p.box.x * src.naturalWidth, sy = p.box.y * src.naturalHeight;
        var sw = p.box.w * src.naturalWidth, sh = p.box.h * src.naturalHeight;
        var total = p.rotation + p.fine;
        var rot90 = Math.abs(p.rotation % 180) === 90;
        var scale = Math.min(1, 1600 / Math.max(rot90 ? sh : sw, rot90 ? sw : sh));
        var canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round((rot90 ? sh : sw) * scale));
        canvas.height = Math.max(1, Math.round((rot90 ? sw : sh) * scale));
        var ctx = canvas.getContext('2d');
        ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, canvas.width, canvas.height);
        if (p.enhance) ctx.filter = 'grayscale(1) contrast(1.45) brightness(1.08)';
        ctx.translate(canvas.width / 2, canvas.height / 2);
        ctx.rotate(total * Math.PI / 180);
        ctx.drawImage(src, sx, sy, sw, sh, -sw * scale / 2, -sh * scale / 2, sw * scale, sh * scale);
        var url = canvas.toDataURL('image/jpeg', 0.88);
        p.croppedUrl = url;
        resolve(url);
      };
      src.src = p.dataUrl;
    });
  }
  function runOCR() {
    var status = $('#ocrStatus', stage);
    var btn = $('#ocrBtn', stage);
    var keyCfg = activeByok();
    if (!keyCfg) {
      status.innerHTML = '⚠️ 未設定 AI Key，所以識別唔到。撳下面掣去設定（Agnes／Gemini 約 2 分鐘，唔綁卡），或者用手動校對入詞。<br>' +
        '<button class="btn small" id="ocrGoKey" style="min-height:48px;margin-top:8px">去設定 AI Key</button>';
      $('#ocrGoKey', stage).onclick = goByokSettings;
      return;
    }
    if (!$('#ocrConsent', stage).checked) {
      status.innerHTML = '⚠️ 請先勾選上面「我同意」格，先會傳裁剪圖去你嘅 AI 供應商（' + esc(keyCfg.name || '你設定嘅供應商') + '）。唔同意可以用手動入詞，唔會傳相。';
      $('#ocrConsent', stage).focus();
      return;
    }
    var lang = $('.seg button.on', stage).dataset.l;
    btn.disabled = true;
    var all = [], errors = [];
    var chain = Promise.resolve();
    photos.forEach(function (p, pi) {
      chain = chain.then(function () {
        status.textContent = '⏳ 第 ' + (pi + 1) + '／' + photos.length + ' 張：裁剪緊相片…';
        return croppedDataUrl(p);
      }).then(function (cropped) {
        status.textContent = '⏳ 第 ' + (pi + 1) + '／' + photos.length + ' 張：傳去 ' +
          (keyCfg.name || 'AI 供應商') + ' 識別中，通常幾秒至半分鐘，請留喺呢頁…';
        return byokVision(keyCfg,
          'Extract dictation vocabulary from this image. Language mode: ' + lang +
          '. Remove numbering, headings, dates, percentages and instructions. ' +
          'Reply ONLY JSON: {"items":[{"text":"...","confidence":0.0,"bbox":[x,y,w,h]}]} ' +
          'with confidence 0-1 per item and bbox as fractions of image width/height (omit bbox if unsure). ' +
          'Keep Traditional Chinese characters as printed; keep English words lowercase.',
          cropped);
      }).then(function (txt) {
        var parsed = parseAIJson(txt);
        if (!parsed || !parsed.items || !parsed.items.length) {
          errors.push('第 ' + (pi + 1) + ' 張搵唔到詞彙清單，可能太矇或者框錯範圍');
          return;
        }
        parsed.items.forEach(function (it) {
          if (String(it.text || '').trim()) all.push({ text: String(it.text).trim(),
            confidence: typeof it.confidence === 'number' ? it.confidence : null,
            bbox: Array.isArray(it.bbox) ? it.bbox : null, source: pi });
        });
      }).catch(function (err) {
        errors.push('第 ' + (pi + 1) + ' 張：' + (err.message || err));
      });
    });
    chain.then(function () {
      btn.disabled = false;
      if (all.length) {
        proof = C.mergeProofItems(all);
        renderProof();
        status.innerHTML = '✅ 識別完成，合併去重後 ' + proof.length + ' 項，請逐詞校對先建立任務。相片唔會保存喺呢個 App。' +
          (errors.length ? '<br>⚠️ 有相未識別到：' + esc(errors.join('；')) : '');
      } else {
        status.innerHTML = '❌ 識別失敗：' + esc(errors.join('；') || '搵唔到詞彙') +
          '<br>可以換增強模式重試、重新影／裁剪，或者喺下面校對清單手動入詞。' +
          '<br><button class="btn small" id="ocrRetryEnh" style="min-height:48px;margin-top:8px">✨ 換增強模式重試</button>';
        var rb = $('#ocrRetryEnh', stage);
        if (rb) rb.onclick = function () {
          photos.forEach(function (p) { p.enhance = true; });
          applyTransform(); runOCR();
        };
      }
    });
  }
  $('#ocrBtn', stage).onclick = runOCR;
  $('#proofSave', stage).onclick = function () {
    var words = proof.map(function (it) { return it.text.trim(); }).filter(Boolean);
    if (!words.length) { toast('清單係空嘅，請先加詞'); return; }
    var lowLeft = proof.filter(function (it) { return it.confidence != null && it.confidence < 0.75; }).length;
    var doSave = function () { saveTask(readTaskForm(body), words); };
    if (lowLeft) confirmBox('仲有低信心詞', '有 ' + lowLeft + ' 個低信心詞未必啱，建議核對晒先。仍然建立任務？', '仍然建立').then(function (ok) { if (ok) doSave(); });
    else doSave();
  };
  showPhoto();
}

function suggestionFor(text) {
  text = String(text || '').trim();
  var simp = { '温':'溫','团':'團','乐':'樂','学':'學','习':'習','认':'認','报':'報','国':'國','语':'語',
    '汉':'漢','读':'讀','写':'寫','听':'聽','说':'說','爱':'愛','欢':'歡','庆':'慶','节':'節','历':'歷',
    '书':'書','笔':'筆','纸':'紙','门':'門','开':'開','关':'關','时':'時','间':'間','长':'長','马':'馬',
    '鸟':'鳥','鱼':'魚','龙':'龍','云':'雲','风':'風','电':'電','车':'車','飞':'飛','机':'機','话':'話' };
  if (text === '報樂') return '快樂';
  var converted = text.split('').map(function (ch) { return simp[ch] || ch; }).join('');
  if (converted !== text && ZH_MAP[converted]) return converted;
  /* Common shape-similar confusions: only suggest when the result is a
     known word, and only apply when the user taps the suggestion. */
  var shape = { '未':'末','末':'未','己':'已','已':'己','入':'人','人':'入','太':'大','目':'日','日':'目',
    '玉':'王','王':'玉','土':'士','士':'土','千':'干','牛':'午','午':'牛','睛':'晴','晴':'睛','渴':'喝',
    '喝':'渴','辨':'辯','辯':'辨','燥':'躁','躁':'燥','侯':'候','候':'侯','即':'既','既':'即' };
  for (var i = 0; i < text.length; i++) {
    if (shape[text[i]]) {
      var cand = text.slice(0, i) + shape[text[i]] + text.slice(i + 1);
      if (ZH_MAP[cand]) return cand;
    }
  }
  if (C.isEnglish(text) && !EN_MAP[text.toLowerCase()]) {
    var lower = text.toLowerCase();
    var fixes = [
      lower.replace(/^i(?=[a-z])/, 'l'),
      lower.replace(/rn/g, 'm'),
      lower.replace(/vv/g, 'w'),
      lower.replace(/0/g, 'o'),
      lower.replace(/1/g, 'l'),
      lower.replace(/cl/g, 'd')
    ];
    for (i = 0; i < fixes.length; i++) if (EN_MAP[fixes[i]]) return fixes[i];
    var best = null, bestD = 3;
    Object.keys(EN_MAP).forEach(function (w) {
      var d = levenshtein(lower, w);
      if (d < bestD) { bestD = d; best = w; }
    });
    if (best && bestD <= 2) return best;
  }
  return null;
}
function levenshtein(a, b) {
  var m = [];
  for (var i = 0; i <= b.length; i++) m[i] = [i];
  for (var j = 0; j <= a.length; j++) m[0][j] = j;
  for (i = 1; i <= b.length; i++) for (j = 1; j <= a.length; j++) {
    m[i][j] = Math.min(m[i - 1][j] + 1, m[i][j - 1] + 1, m[i - 1][j - 1] + (a[j - 1] === b[i - 1] ? 0 : 1));
  }
  return m[b.length][a.length];
}
function parseAIJson(txt) {
  try { return JSON.parse(txt); } catch (e) {}
  var m = String(txt).match(/\{[\s\S]*\}/);
  if (m) { try { return JSON.parse(m[0]); } catch (e) {} }
  return null;
}
/* ----- BYOK helpers: presets, plain-language errors, test connection ----- */
var BYOK_PRESETS = {
  agnes: { label: 'Agnes AI（識睇相，試用期 $0、唔綁卡）', name: 'Agnes AI',
    endpoint: 'https://apihub.agnes-ai.com/v1', model: 'agnes-3.0-flash',
    note: '去 platform.agnes-ai.com 申請 API Key，貼上嚟就用得，endpoint 同模型已自動填。' +
      'Agnes 官方文件：agnes-3.0-flash 支援文字＋圖片輸入（識睇相），可用嚟影相 OCR 同改手寫。' +
      '收費：定價表列價 input US$0.05／output US$0.15（每 1M tokens），Angel User Trial Price 目前係 $0，' +
      '即係試用期內免費；試用期完可能開始收費，申請／使用前請核實收費，唔再免費就停，唔好綁卡。' +
      '唔好傳私人或者兒童敏感資料相片，只傳詞表／默書紙相。' },
  gemini: { label: 'Google Gemini（免費、唔綁卡，推薦）', name: 'Google Gemini',
    endpoint: 'https://generativelanguage.googleapis.com/v1beta/openai', model: 'gemini-3.5-flash',
    note: '去 aistudio.google.com/apikey 用 Google 帳戶申請，免費額度唔使綁卡。免費版內容可能俾 Google 用嚟改進產品，唔好傳敏感相。模型名以 AI Studio 顯示為準，可改。' },
  groq: { label: 'Groq（免費、唔綁卡）', name: 'Groq',
    endpoint: 'https://api.groq.com/openai/v1', model: 'qwen/qwen3.8-27b',
    note: '去 console.groq.com/keys 申請，免費唔使綁卡，支援瀏覽器直連。模型名以 Groq 控制台為準，可改；要用識睇相嘅 vision 模型。' },
  openai: { label: 'OpenAI（收費，要綁卡）', name: 'OpenAI',
    endpoint: 'https://api.openai.com/v1', model: 'gpt-4o-mini',
    note: 'OpenAI 要俾錢同綁卡先用到，唔想俾錢請揀上面免費兩間。' },
  custom: { label: '自訂（OpenAI 相容）', name: '', endpoint: '', model: '',
    note: '填供應商俾嘅 OpenAI 相容 endpoint 同識睇相嘅模型名。唔支援瀏覽器直連（CORS）嘅供應商喺呢度會連唔到，要換支援直連嘅。' }
};
function presetForEndpoint(endpoint) {
  endpoint = String(endpoint || '');
  if (endpoint.indexOf('agnes-ai.com') >= 0) return 'agnes';
  if (endpoint.indexOf('generativelanguage.googleapis.com') >= 0) return 'gemini';
  if (endpoint.indexOf('api.groq.com') >= 0) return 'groq';
  if (endpoint.indexOf('api.openai.com') >= 0) return 'openai';
  return 'custom';
}
function activeByok() {
  return (S.settings.byok || []).filter(function (k) { return k.key && k.endpoint && k.model; })[0] || null;
}
function normalizeChatUrl(endpoint) {
  var ep = String(endpoint || '').trim().replace(/\s+/g, '');
  if (ep && !/^https?:\/\//i.test(ep)) ep = 'https://' + ep;
  ep = ep.replace(/\/+$/, '');
  if (/\/chat\/completions$/i.test(ep)) return ep;
  return ep + '/chat/completions';
}
function aiPlainError(status, bodyText) {
  var detail = '';
  try {
    var j = JSON.parse(bodyText);
    detail = (j.error && (j.error.message || j.error.code)) || j.message || '';
  } catch (e) { detail = String(bodyText || '').slice(0, 120); }
  var tail = detail ? '（供應商訊息：' + detail + '）' : '';
  if (status === 401 || status === 403) return 'AI Key 無效或者未開通。請去「我的 → AI Key」檢查 Key 有冇貼啱、係咪嗰間供應商嘅 Key，再撳「測試連線」。' + tail;
  if (status === 404) return '搵唔到呢個 endpoint 或者模型。請檢查 endpoint 網址同模型名有冇打錯，模型名要跟供應商控制台顯示嘅寫法。' + tail;
  if (status === 400) return '供應商唔接受今次請求，多數係模型唔識睇相，或者模型名唔啱。請換識睇相（vision）嘅模型再試。' + tail;
  if (status === 429) return '免費額度用完或者太密。等一陣再試，或者去供應商控制台睇額度；唔使急住俾錢升級。' + tail;
  if (status >= 500) return 'AI 供應商暫時忙／故障。等幾分鐘再試，或者改用人手入詞。' + tail;
  return 'AI 供應商回覆錯誤 ' + status + '。請撳「測試連線」檢查設定，或者改用人手入詞。' + tail;
}
function byokChat(cfg, messages, maxTokens) {
  var url = normalizeChatUrl(cfg.endpoint);
  var ctrl = ('AbortController' in window) ? new AbortController() : null;
  var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 60000) : null;
  return fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + String(cfg.key || '').trim() },
    body: JSON.stringify({ model: String(cfg.model || '').trim(), messages: messages, temperature: 0, max_tokens: maxTokens || 1500 }),
    signal: ctrl ? ctrl.signal : undefined
  }).then(function (r) {
    if (timer) clearTimeout(timer);
    if (!r.ok) return r.text().then(function (t) { throw new Error(aiPlainError(r.status, t)); });
    return r.json();
  }).then(function (j) {
    var c = j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content;
    if (Array.isArray(c)) c = c.map(function (part) { return part.text || ''; }).join('');
    if (!c) throw new Error('AI 有回覆但內容係空嘅。請換一個識睇相嘅模型再試，或者手動入詞。');
    return c;
  }).catch(function (err) {
    if (timer) clearTimeout(timer);
    if (err && err.name === 'AbortError') throw new Error('等太耐冇回覆（超過 60 秒）。請檢查網絡再試，或者改用人手入詞。');
    if (err instanceof TypeError) throw new Error('連唔到 AI 供應商。可能係：冇網絡、endpoint 網址打錯，或者呢間供應商唔支援瀏覽器直連（CORS）。請去「我的 → AI Key」撳「測試連線」檢查，或者換 Agnes／Gemini／Groq 呢啲支援瀏覽器直連嘅供應商。');
    throw err;
  });
}
function byokVision(cfg, prompt, imageDataUrl) {
  return byokChat(cfg, [{ role: 'user', content: [
    { type: 'text', text: prompt },
    { type: 'image_url', image_url: { url: imageDataUrl } }
  ] }], 1500);
}
function testByok(cfg) {
  return byokChat(cfg, [{ role: 'user', content: 'Reply with the single word OK.' }], 10)
    .then(function () { return true; });
}
function goByokSettings() {
  go('me');
  setTimeout(function () {
    var card = document.getElementById('byokCard');
    if (card) { card.scrollIntoView({ behavior: 'smooth', block: 'start' }); card.style.outline = '3px solid #e07b39'; }
  }, 80);
}

function exportBackup() {
  var data = C.stripSecrets(S);
  downloadFile('dictation-wordbook-backup-' + C.todayStr() + '.json', JSON.stringify(data, null, 2), 'application/json');
  S.settings.lastBackupAt = C.todayStr();
  S.settings.backupSnoozeUntil = null;
  save();
  toast('備份已下載（唔包 AI Key）');
}
/* ----- task detail ----- */
VIEWS.task = function (root, p) {
  var task = taskById(p.id);
  if (!task) { root.innerHTML = '<p>搵唔到任務。</p>'; return; }
  var selected = task.items.filter(function (i) { return i.selected !== false; }).length;
  var html = backBtn() + '<div class="row" style="align-items:center"><h2 style="flex:1">' + esc(task.title) + '</h2>' +
    '<button class="btn ghost small noflex" id="shareTask">分享</button>' +
    '<button class="btn ghost small noflex" id="qrTask">派任務 QR</button></div>' +
    '<p><span class="badge teal">' + esc(subjectLabel(task.subject)) + '</span> ' + esc(fmtDate(task.date)) +
    (task.demo ? ' <span class="badge soft">' + esc(t('demo')) + '</span>' : '') +
    ' <button class="btn ghost small" id="editTask">編輯任務</button></p>' +
    '<p class="muted">加入複習：' + (task.joinReview ? '開（1／3／7／14／30 日）' : '關') +
    (task.lastScore != null ? ' · 上次得分 ' + task.lastScore : '') + '</p>' +
    '<div class="row" style="align-items:center"><strong style="flex:1">已選 ' + selected + ' / ' + task.items.length + ' 題</strong>' +
    '<button class="btn ghost small noflex" id="selAll">全選</button></div>' +
    '<div class="progress"><i style="width:' + (task.items.length ? selected / task.items.length * 100 : 0) + '%"></i></div><div id="itemList">';
  task.items.forEach(function (item, i) {
    html += '<div class="list-item"><span class="badge teal noflex">' + (i + 1) + '</span>' +
      '<div class="grow"><strong style="font-size:1.15rem">' + esc(item.text) + '</strong>' +
      '<div class="muted small">' + readingLine(item) + (item.meaning ? ' · ' + esc(item.meaning) : '') + '</div></div>' +
      '<button class="icon-btn" data-play="' + i + '" aria-label="播放">🔊</button>' +
      '<label class="toggle"><input type="checkbox" data-sel="' + i + '" ' + (item.selected !== false ? 'checked' : '') + '><i></i></label>' +
      '<button class="icon-btn" data-up="' + i + '" aria-label="上移">↑</button>' +
      '<button class="icon-btn" data-edit="' + i + '" aria-label="編輯">✏️</button>' +
      '<button class="icon-btn" data-del="' + i + '" aria-label="刪除">🗑️</button></div>';
  });
  html += '</div><div class="row"><input type="text" id="addWord" placeholder="加詞彙／句子" style="flex:2">' +
    '<button class="btn ghost noflex" id="addWordBtn">加入</button></div>' +
    '<div class="row" style="margin-top:16px"><button class="btn teal" id="goRecognize">認字</button>' +
    '<button class="btn" id="goDictate">✏️ 開始默寫</button>' +
    '<button class="btn teal" id="goPractice">練習</button></div>' +
    '<div class="row" style="margin-top:10px"><button class="btn ghost small" id="goGrade">📷 影相改默書</button>' +
    '<button class="btn ghost small" id="goPlan">🗓️ 倒數溫習計劃</button>' +
    '<button class="btn ghost small" id="printList">🖨️ 列印清單</button></div>' +
    '<button class="btn danger block" id="delTask" style="margin-top:14px">刪除呢個任務</button>';
  root.innerHTML = html;
  bindBack(root);
  function rerender() { save(); render(); }
  $$('[data-play]', root).forEach(function (b) { b.onclick = function () { speakItem(task.items[+b.dataset.play], task.subject); }; });
  $$('[data-sel]', root).forEach(function (c) { c.onchange = function () { task.items[+c.dataset.sel].selected = c.checked; rerender(); }; });
  $$('[data-up]', root).forEach(function (b) {
    b.onclick = function () { var i = +b.dataset.up; if (i > 0) { var tmp = task.items[i - 1]; task.items[i - 1] = task.items[i]; task.items[i] = tmp; rerender(); } };
  });
  $$('[data-del]', root).forEach(function (b) {
    b.onclick = function () { task.items.splice(+b.dataset.del, 1); rerender(); };
  });
  $$('[data-edit]', root).forEach(function (b) {
    b.onclick = function () { editItemModal(task.items[+b.dataset.edit], function () { rerender(); }); };
  });
  $('#selAll', root).onclick = function () { task.items.forEach(function (i) { i.selected = true; }); rerender(); };
  $('#addWordBtn', root).onclick = function () {
    var v = $('#addWord', root).value.trim(); if (!v) return;
    C.parseWords(v).forEach(function (w) { var e = enrich(w); e.id = C.uid('w'); e.selected = true; task.items.push(e); });
    rerender();
  };
  $('#editTask', root).onclick = function () {
    var m = modal('<h2>編輯任務</h2>' + taskFormHTML(task) +
      '<div class="row" style="margin-top:14px"><button class="btn ghost" id="etCancel">取消</button>' +
      '<button class="btn" id="etSave">儲存</button></div>');
    bindSubjectSeg(m);
    $('#etCancel', m).onclick = closeModal;
    $('#etSave', m).onclick = function () { Object.assign(task, readTaskForm(m)); closeModal(); rerender(); };
  };
  $('#delTask', root).onclick = function () {
    confirmBox('刪除任務？', '「' + task.title + '」會被刪除，唔可以還原。', '刪除').then(function (ok) {
      if (!ok) return;
      S.tasks = S.tasks.filter(function (x) { return x.id !== task.id; }); save(); go('home');
    });
  };
  $('#goRecognize', root).onclick = function () { go('recognize', { taskId: task.id }); };
  $('#goDictate', root).onclick = function () { go('dictate', { taskId: task.id }); };
  $('#goPractice', root).onclick = function () { go('practice', { taskId: task.id }); };
  $('#goGrade', root).onclick = function () { go('grade', { taskId: task.id }); };
  $('#goPlan', root).onclick = function () { go('plan', { taskId: task.id }); };
  $('#printList', root).onclick = function () { printTaskList(task); };
  $('#shareTask', root).onclick = function () { shareTaskModal(task); };
  $('#qrTask', root).onclick = function () { qrTaskModal(task); };
};
function editItemModal(item, done) {
  var m = modal('<h2>編輯詞彙</h2>' +
    '<label class="flabel">詞彙／句子</label><input type="text" id="eiText" value="' + esc(item.text) + '">' +
    '<label class="flabel">意思</label><input type="text" id="eiMeaning" value="' + esc(item.meaning || '') + '">' +
    '<label class="flabel">拼音（普通話）</label><input type="text" id="eiPinyin" value="' + esc(item.pinyin || '') + '">' +
    '<label class="flabel">粵拼</label><input type="text" id="eiJyut" value="' + esc(item.jyutping || '') + '">' +
    '<label class="flabel">音標（英文）</label><input type="text" id="eiPhon" value="' + esc(item.phonetic || '') + '">' +
    '<label class="flabel">例句</label><input type="text" id="eiEx" value="' + esc(item.example || '') + '">' +
    '<div class="row" style="margin-top:14px"><button class="btn ghost" id="eiCancel">取消</button>' +
    '<button class="btn" id="eiSave">儲存</button></div>');
  $('#eiCancel', m).onclick = closeModal;
  $('#eiSave', m).onclick = function () {
    item.text = $('#eiText', m).value.trim() || item.text;
    item.meaning = $('#eiMeaning', m).value.trim();
    item.pinyin = $('#eiPinyin', m).value.trim();
    item.jyutping = $('#eiJyut', m).value.trim();
    item.phonetic = $('#eiPhon', m).value.trim();
    item.example = $('#eiEx', m).value.trim();
    item.kind = C.isEnglish(item.text) ? 'en' : 'zh';
    save(); closeModal(); done && done();
  };
}
function printTaskList(task) {
  var w = window.open('', '_blank');
  if (!w) { toast('瀏覽器封鎖咗列印視窗'); return; }
  w.document.write('<html><head><title>' + esc(task.title) + '</title><style>body{font-family:sans-serif;padding:24px}h1{font-size:22px}.grid{display:flex;flex-wrap:wrap;gap:6px}.cell{width:72px;height:72px;border:1.5px solid #999;display:flex;align-items:center;justify-content:center;font-size:30px;color:#ccc}li{font-size:20px;margin:8px 0}</style></head><body>' +
    '<h1>' + esc(task.title) + '（' + esc(fmtDate(task.date)) + '）</h1><ol>' +
    task.items.map(function (i) { return '<li>' + esc(i.text) + (i.pinyin ? '（' + esc(i.pinyin) + '）' : '') + '</li>'; }).join('') +
    '</ol><h2>改正練習</h2>' + task.items.map(function (i) {
      return '<p><strong>' + esc(i.text) + '</strong></p><div class="grid">' +
        i.text.split('').map(function () { return '<span class="cell"></span><span class="cell"></span><span class="cell"></span>'; }).join('') + '</div>';
    }).join('') + '<script>window.print()<\/script></body></html>');
  w.document.close();
}
function taskSharePayload(task) {
  return { type: 'task', title: task.title, subject: task.subject, date: task.date,
    words: task.items.filter(function (i) { return i.selected !== false; }).map(function (i) { return i.text; }) };
}
function shareTaskModal(task) {
  var code = C.encodeShare(taskSharePayload(task));
  var m = modal('<h2>分享任務</h2><p class="muted">分享碼只包任務名、科目、日期同詞彙，唔包姓名同進度。對方喺「我的 → 匯入分享碼」貼上就得。</p>' +
    '<textarea readonly id="shareCode">' + esc(code) + '</textarea>' +
    '<div class="row" style="margin-top:12px"><button class="btn ghost" id="scClose">關閉</button>' +
    '<button class="btn" id="scCopy">複製分享碼</button></div>');
  $('#scClose', m).onclick = closeModal;
  $('#scCopy', m).onclick = function () {
    var ta = $('#shareCode', m); ta.select();
    if (navigator.clipboard) navigator.clipboard.writeText(code).then(function () { toast('已複製'); });
    else { document.execCommand('copy'); toast('已複製'); }
  };
}
function drawQR(canvas, text) {
  var qr = qrcode(0, 'M'); qr.addData(text); qr.make();
  var n = qr.getModuleCount(), size = 320, cell = size / n;
  canvas.width = size; canvas.height = size;
  var ctx = canvas.getContext('2d');
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, size, size); ctx.fillStyle = '#33241a';
  for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) if (qr.isDark(r, c)) ctx.fillRect(c * cell, r * cell, Math.ceil(cell), Math.ceil(cell));
  return n;
}
function qrTaskModal(task) {
  var code = C.encodeShare(taskSharePayload(task));
  var tooLong = code.length > 900;
  var m = modal('<h2>派任務 QR</h2><p class="muted">內容預覽：' + esc(task.title) + ' · ' + esc(subjectLabel(task.subject)) +
    ' · ' + task.items.length + ' 詞彙。唔包姓名同進度。</p>' +
    (tooLong ? '<p>詞彙太多，QR 會掃唔到，改用分享碼：</p><textarea readonly>' + esc(code) + '</textarea>'
      : '<div class="qr-box"><canvas id="qrCanvas"></canvas></div><p class="muted small" style="text-align:center">學生用呢個 App「我的 → 掃 QR 匯入」掃描。</p>') +
    '<button class="btn block" id="qrClose">關閉</button>');
  if (!tooLong) { try { drawQR($('#qrCanvas', m), code); } catch (e) { toast('QR 生成失敗，改用分享碼'); } }
  $('#qrClose', m).onclick = closeModal;
}

/* ----- recognize / stroke order / tracing ----- */
VIEWS.recognize = function (root, p) {
  var task = p.taskId ? taskById(p.taskId) : null;
  var book = p.bookId ? bookById(p.bookId) : null;
  var items = (task ? task.items : book ? book.words : []).filter(function (i) { return i.selected !== false; });
  if (!items.length) { root.innerHTML = backBtn() + '<p>未有詞彙。</p>'; bindBack(root); return; }
  var idx = 0, charIdx = 0, mode = 'recognize';
  function draw() {
    var item = items[idx];
    var chars = item.text.split('');
    if (charIdx >= chars.length) charIdx = 0;
    var ch = chars[charIdx];
    var strokes = window.STROKES && window.STROKES[ch];
    var html = backBtn() + '<h2 style="text-align:center">認字</h2>' +
      '<div class="row" style="align-items:center"><strong>第 ' + (idx + 1) + ' 題</strong>' +
      '<span class="muted" style="text-align:right">共 ' + items.length + ' 題</span></div>' +
      '<div class="progress"><i style="width:' + ((idx + 1) / items.length * 100) + '%"></i></div>' +
      '<div class="seg" style="margin:14px 0"><button data-mode="recognize" class="' + (mode === 'recognize' ? 'on' : '') + '">認字</button>' +
      '<button data-mode="stroke" class="' + (mode === 'stroke' ? 'on' : '') + '">筆順動畫</button>' +
      '<button data-mode="trace" class="' + (mode === 'trace' ? 'on' : '') + '">跟寫描寫</button></div>';
    if (mode === 'recognize') {
      html += '<div class="tian"><span class="ch">' + esc(item.kind === 'en' ? item.text.slice(0, 2) : ch) + '</span></div>' +
        '<div style="text-align:center;font-size:1.6rem;font-weight:800">' +
        chars.map(function (c, i) { return '<span style="' + (i === charIdx ? 'color:var(--amber);text-decoration:underline' : '') + '">' + esc(c) + '</span>'; }).join('') + '</div>' +
        '<p style="text-align:center" class="muted">' + readingLine(item) + (item.meaning ? ' · ' + esc(item.meaning) : '') + '</p>' +
        (item.example && item.example.indexOf(item.text) >= 0
          ? '<p style="text-align:center;font-size:1.1rem">例句：' + esc(item.example) + (item.exampleZh ? '<br><span class="muted small">' + esc(item.exampleZh) + '</span>' : '') + '</p>' : '') +
        (CLS && !S.settings.elder ? '<div class="card" style="text-align:center"><strong>🏷️ 用字分類</strong>' +
          classTagsHTML(item, item.kind === 'en' ? 'en' : 'zh') +
          (item.kind !== 'en' && S.settings.mode === 'advanced' ? '<p class="muted small">' + esc(CLS.zhDetail(item.text)) + '</p>' : '') +
          '</div>' : '') +
        (item.kind !== 'en' && chars.length > 1 ? '<div class="row"><button class="btn ghost small" id="charPrev">‹ 上一個字</button><button class="btn ghost small" id="charNext">下一個字 ›</button></div>' : '');
    } else if (mode === 'stroke') {
      html += '<div class="tian"><canvas id="strokeCanvas" width="600" height="600"></canvas></div>' +
        '<p style="text-align:center" class="muted">' + (strokes ? '共 ' + strokes.length + ' 筆 · ' + readingLine(item)
          : '「' + esc(ch) + '」筆順資料未收錄（公開版收錄 ' + Object.keys(window.STROKES || {}).length + ' 個常用字），可以去「跟寫描寫」練習，唔會亂估筆順。') + '</p>' +
        (strokes ? '<div class="row"><button class="btn ghost small" id="strokePrev">‹ 上一筆</button>' +
          '<button class="btn teal small" id="strokePlay">▶ 播放筆順</button>' +
          '<button class="btn ghost small" id="strokeNext">下一筆 ›</button></div>' +
          '<label class="flabel">動畫速度</label><div class="seg" id="strokeSpeed">' +
          '<button data-sp="1400">慢</button><button data-sp="900" class="on">中</button><button data-sp="500">快</button></div>' : '');
    } else {
      html += '<div class="tian"><span class="ch" id="traceGhost" style="color:#e8dcc4">' + esc(item.kind === 'en' ? item.text[0] : ch) + '</span>' +
        '<canvas id="traceCanvas" width="600" height="600"></canvas></div>' +
        '<p class="muted" style="text-align:center">用手指、Apple Pencil 或滑鼠跟住寫。寫得唔啱唔扣分，慢慢嚟。</p>' +
        '<div class="row"><button class="btn ghost small" id="traceGhostBtn">淡色範字開／關</button>' +
        '<button class="btn ghost small" id="traceUndo">復原一筆</button>' +
        '<button class="btn ghost small" id="traceClear">清除</button>' +
        '<button class="btn teal small" id="traceDone">寫完喇</button></div>' +
        '<label class="flabel">筆粗幼</label><input type="range" id="traceWidth" min="4" max="26" value="12" style="width:100%">';
    }
    html += '<div class="row" style="margin-top:16px"><button class="btn ghost" id="rPrev" ' + (idx === 0 ? 'disabled' : '') + '>‹ ' + esc(t('prev')) + '</button>' +
      '<button class="btn teal" id="rPlay">▶ ' + esc(t('play')) + '</button>' +
      '<button class="btn" id="rNext">' + (idx >= items.length - 1 ? '完成' : esc(t('next')) + ' ›') + '</button></div>';
    root.innerHTML = html;
    bindBack(root, task ? 'task' : 'books');
    if (task) { var bb = $('[data-act=back]', root); if (bb) bb.onclick = function () { go('task', { id: task.id }); }; }
    $$('[data-mode]', root).forEach(function (b) { b.onclick = function () { mode = b.dataset.mode; draw(); }; });
    $('#rPlay', root).onclick = function () { speakItem(item, task ? task.subject : 'en'); };
    $('#rPrev', root).onclick = function () { if (idx > 0) { idx--; charIdx = 0; draw(); } };
    $('#rNext', root).onclick = function () {
      recordMastery(item.text, true); save();
      if (idx >= items.length - 1) { addStars(5, '認字完成'); save(); go(task ? 'task' : 'books', task ? { id: task.id } : {}); }
      else { idx++; charIdx = 0; draw(); }
    };
    var cp = $('#charPrev', root), cn = $('#charNext', root);
    if (cp) cp.onclick = function () { charIdx = Math.max(0, charIdx - 1); draw(); };
    if (cn) cn.onclick = function () { charIdx = Math.min(chars.length - 1, charIdx + 1); draw(); };
    if (mode === 'stroke' && strokes) initStroke(root, strokes);
    if (mode === 'trace') initTrace(root, item);
  }
  draw();
};
function initStroke(root, strokes) {
  var canvas = $('#strokeCanvas', root), ctx = canvas.getContext('2d');
  var shown = strokes.length, timer = null, speed = 900;
  function drawStrokes(upto, partial) {
    ctx.clearRect(0, 0, 600, 600);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    strokes.forEach(function (stroke, si) {
      if (si > upto) return;
      var pts = stroke.map(function (pt) { return [pt[0] / 1024 * 600, (1024 - pt[1]) / 1024 * 600]; });
      var n = (si === upto && partial != null) ? Math.max(2, Math.floor(pts.length * partial)) : pts.length;
      ctx.beginPath();
      ctx.strokeStyle = si === upto ? '#e07b39' : '#4a2c17';
      ctx.lineWidth = si === upto ? 26 : 22;
      pts.slice(0, n).forEach(function (pt, i) { if (i === 0) ctx.moveTo(pt[0], pt[1]); else ctx.lineTo(pt[0], pt[1]); });
      ctx.stroke();
    });
  }
  drawStrokes(strokes.length - 1, 1);
  $$('#strokeSpeed button', root).forEach(function (b) {
    b.onclick = function () { $$('#strokeSpeed button', root).forEach(function (x) { x.classList.remove('on'); }); b.classList.add('on'); speed = +b.dataset.sp; };
  });
  $('#strokePrev', root).onclick = function () { clearInterval(timer); shown = Math.max(1, shown - 1); drawStrokes(shown - 1, 1); };
  $('#strokeNext', root).onclick = function () { clearInterval(timer); shown = Math.min(strokes.length, shown + 1); drawStrokes(shown - 1, 1); };
  $('#strokePlay', root).onclick = function () {
    clearInterval(timer); var si = 0;
    function playStroke() {
      if (si >= strokes.length) { drawStrokes(strokes.length - 1, 1); return; }
      var start = Date.now();
      timer = setInterval(function () {
        var p = Math.min(1, (Date.now() - start) / speed);
        drawStrokes(si, p);
        if (p >= 1) { clearInterval(timer); si++; setTimeout(playStroke, 160); }
      }, 30);
    }
    playStroke();
  };
}
function initTrace(root, item) {
  var canvas = $('#traceCanvas', root), ctx = canvas.getContext('2d');
  ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#4a2c17';
  var drawing = false, paths = [], current = null;
  function pos(e) {
    var r = canvas.getBoundingClientRect();
    return [(e.clientX - r.left) / r.width * 600, (e.clientY - r.top) / r.height * 600];
  }
  function redraw() {
    ctx.clearRect(0, 0, 600, 600);
    paths.forEach(function (path) {
      ctx.lineWidth = path.w; ctx.beginPath();
      path.pts.forEach(function (pt, i) { if (i === 0) ctx.moveTo(pt[0], pt[1]); else ctx.lineTo(pt[0], pt[1]); });
      ctx.stroke();
    });
  }
  canvas.addEventListener('pointerdown', function (e) {
    drawing = true; current = { w: +$('#traceWidth', root).value, pts: [pos(e)] };
    paths.push(current); canvas.setPointerCapture(e.pointerId); e.preventDefault();
  });
  canvas.addEventListener('pointermove', function (e) { if (!drawing) return; current.pts.push(pos(e)); redraw(); });
  canvas.addEventListener('pointerup', function () { drawing = false; });
  $('#traceClear', root).onclick = function () { paths = []; redraw(); };
  $('#traceUndo', root).onclick = function () { paths.pop(); redraw(); };
  $('#traceGhostBtn', root).onclick = function () {
    var g = $('#traceGhost', root); g.style.visibility = g.style.visibility === 'hidden' ? '' : 'hidden';
  };
  $('#traceDone', root).onclick = function () {
    if (!paths.length) { toast('先寫一筆試下啦'); return; }
    recordMastery(item.text, true); addStars(2, '跟寫完成'); logActivity('trace', item.text); save();
    toast('寫得好，繼續加油 🌻');
  };
}

/* ----- practice ----- */
VIEWS.practice = function (root, p) {
  var task = p.taskId ? taskById(p.taskId) : null;
  var book = p.bookId ? bookById(p.bookId) : null;
  var items = (task ? task.items : book ? book.words : []).filter(function (i) { return i.selected !== false; });
  if (!items.length) { root.innerHTML = backBtn() + '<p>未有詞彙。</p>'; bindBack(root); return; }
  var subject = task ? task.subject : 'en';
  root.innerHTML = backBtn() + '<h2>練習</h2>' +
    '<div class="card warm"><strong>開始前 check-in</strong><p class="muted">而家精神點？攰就少做啲，唔扣星。</p>' +
    '<div class="seg" id="moodSeg"><button data-n="5">😴 好攰 · 做 5 題</button>' +
    '<button data-n="10" class="on">🙂 還可以 · 10 題</button><button data-n="99">💪 精神 · 全部</button></div></div>' +
    '<div class="grid2">' +
    '<div class="entry" data-pm="four"><span class="ic">🪜</span>四步學習</div>' +
    '<div class="entry" data-pm="listen"><span class="ic">👂</span>聽音選詞</div>' +
    '<div class="entry" data-pm="listencomp"><span class="ic">🎧</span>聆聽理解</div>' +
    '<div class="entry" data-pm="sentence"><span class="ic">📝</span>句子默書</div>' +
    '<div class="entry" data-pm="pinyin"><span class="ic">🗣️</span>普通話拼音</div>' +
    '<div class="entry" data-pm="cover"><span class="ic">🙈</span>遮字默寫</div>' +
    '<div class="entry" data-pm="recognize"><span class="ic">🔤</span>認字筆順</div>' +
    '<div class="entry" data-pm="shadow"><span class="ic">🎤</span>跟讀</div></div>' +
    '<p class="muted small">答錯唔扣星，會入待鞏固慢慢再練。連續練習約 15 分鐘記得休息護眼。</p>';
  bindBack(root, task ? 'task' : 'books');
  if (task) { var bb = $('[data-act=back]', root); if (bb) bb.onclick = function () { go('task', { id: task.id }); }; }
  $$('#moodSeg button', root).forEach(function (b) {
    b.onclick = function () { $$('#moodSeg button', root).forEach(function (x) { x.classList.remove('on'); }); b.classList.add('on'); };
  });
  $$('[data-pm]', root).forEach(function (b) {
    b.onclick = function () {
      var limit = +($('.seg button.on', root).dataset.n || 10);
      var pool = C.shuffle(items).slice(0, Math.min(limit, items.length));
      var mode = b.dataset.pm;
      if (mode === 'recognize') go('recognize', task ? { taskId: task.id } : { bookId: book.id });
      else if (mode === 'four') fourStep(root, pool, subject, task, book);
      else if (mode === 'listen') listenQuiz(root, pool, subject, task, book);
      else if (mode === 'listencomp') listenComp(root, pool, subject, task, book);
      else if (mode === 'sentence') sentenceDictate(root, pool, subject, task, book);
      else if (mode === 'pinyin') pinyinQuiz(root, pool, task, book);
      else if (mode === 'cover') coverWrite(root, pool, subject, task, book);
      else if (mode === 'shadow') shadowRead(root, pool, subject, task, book);
    };
  });
};
function practiceDone(root, task, book, correct, total, label) {
  addStars(Math.max(2, correct), label + '完成');
  logActivity('practice', label); save();
  root.innerHTML = '<div class="card warm" style="text-align:center">' + LAMB_SVG +
    '<h2>做得好！</h2><p>' + esc(label) + '：答啱 ' + correct + ' / ' + total + '。答錯嘅已經入待鞏固，之後慢慢再練，唔使驚。</p>' +
    '<button class="btn block" id="pdBack">返回</button></div>';
  $('#pdBack', root).onclick = function () { go(task ? 'task' : 'books', task ? { id: task.id } : {}); };
}
function distractors(item, pool, field, n) {
  var vals = [];
  pool.forEach(function (i) { if (i.text !== item.text && i[field] && vals.indexOf(i[field]) < 0) vals.push(i[field]); });
  var dict = item.kind === 'en' ? DATA.EN.map(function (w) { return field === 'meaning' ? w[2] : w[0]; })
    : DATA.ZH.map(function (w) { return field === 'meaning' ? w[3] : w[0]; });
  C.shuffle(dict).forEach(function (v) { if (vals.length < n && v !== item[field] && vals.indexOf(v) < 0) vals.push(v); });
  return C.shuffle(vals.slice(0, n).concat([item[field]]));
}
function fourStep(root, pool, subject, task, book) {
  var idx = 0, step = 0, correct = 0, totalQ = 0; // step 0 preview,1 cloze,2 spelling,3 meaning
  function draw() {
    if (idx >= pool.length) { practiceDone(root, task, book, correct, totalQ, '四步學習'); return; }
    var item = pool[idx];
    var head = '<div class="row" style="align-items:center"><strong>' +
      (step === 0 ? '預覽' : '第 ' + (step + 1) + ' 步') + '</strong>' +
      '<span class="muted" style="text-align:right">' + (idx + 1) + ' / ' + pool.length + '</span></div>' +
      '<div class="progress"><i style="width:' + ((idx * 4 + step + 1) / (pool.length * 4) * 100) + '%"></i></div>';
    if (step === 0) {
      root.innerHTML = head + '<div class="bigword">' + esc(item.text) + '</div>' +
        '<p style="text-align:center" class="muted">' + readingLine(item) + (item.meaning ? ' · ' + esc(item.meaning) : '') + '</p>' +
        '<div style="text-align:center"><button class="btn teal" id="fsPlay">🔊 播放</button></div>' +
        '<h3>這個詞你熟嗎？</h3>' +
        '<button class="opt" data-fam="2">1　我認識</button>' +
        '<button class="opt" data-fam="1">2　模糊認識</button>' +
        '<button class="opt" data-fam="0">3　不認識</button>';
      $('#fsPlay', root).onclick = function () { speakItem(item, subject); };
      $$('[data-fam]', root).forEach(function (b) {
        b.onclick = function () {
          var fam = +b.dataset.fam;
          var m = recordMastery(item.text, fam === 2);
          if (fam === 0) m.level = Math.min(m.level, 1);
          save(); step = 1; draw();
        };
      });
    } else if (step === 1) {
      if (!item.example || item.example.indexOf(item.text) < 0) { step = 2; draw(); return; }
      var sentence = item.example;
      var cloze = item.kind === 'en'
        ? sentence.replace(new RegExp(item.text, 'i'), '_____')
        : sentence.replace(item.text, '_____');
      if (cloze === sentence) cloze = sentence + ' _____';
      var opts = distractors(item, pool, 'text', 3);
      root.innerHTML = head + '<p style="font-size:1.35rem;text-align:center;font-weight:700">' + esc(cloze) + '</p>' +
        (item.exampleZh ? '<p class="muted" style="text-align:center">' + esc(item.exampleZh.replace(item.meaning || '', '_____')) + '</p>' : '') +
        '<div style="text-align:center"><button class="btn teal small" id="fsPlay">🔊 播放句子</button></div><div id="fsOpts">' +
        opts.map(function (o, i) { return '<button class="opt" data-o="' + esc(o) + '">' + 'ABCD'[i] + '　' + esc(o) + '</button>'; }).join('') + '</div><p id="fsFb"></p>';
      $('#fsPlay', root).onclick = function () { speak(sentence.replace(item.text, '...'), item.kind === 'en' ? 'en' : langForItem(item, subject)); };
      bindOptions(root, item.text, function (ok) { totalQ++; if (ok) correct++; recordMastery(item.text, ok); save(); step = 2; setTimeout(draw, 900); });
    } else if (step === 2) {
      if (item.kind !== 'en') { step = 3; draw(); return; }
      var blanks = C.spellingBlanks(item.text);
      var filled = {};
      var letters = C.shuffle(blanks.map(function (i) { return item.text[i]; })
        .concat(C.shuffle('abcdefghijklmnopqrstuvwxyz'.split('')).slice(0, 4)));
      function renderSpell() {
        var display = item.text.split('').map(function (ch, i) {
          if (blanks.indexOf(i) < 0) return '<span>' + esc(ch) + '</span>';
          return '<span style="color:var(--amber);text-decoration:underline">' + esc(filled[i] || '_') + '</span>';
        }).join('');
        root.innerHTML = head + '<div class="bigword">' + display + '</div>' +
          '<p class="muted" style="text-align:center">' + esc(item.meaning || '') + ' · 點字母補上空格</p>' +
          '<div class="letter-tiles">' + letters.map(function (l, i) {
            return '<button class="tile" data-tile="' + i + '">' + esc(l) + '</button>';
          }).join('') + '</div>' +
          '<div class="row"><button class="btn ghost small" id="spHint">提示</button>' +
          '<button class="btn ghost small" id="spUndo">退回一個字母</button>' +
          '<button class="btn teal small" id="spDone">完成</button></div><p id="fsFb"></p>';
        $$('[data-tile]', root).forEach(function (b) {
          b.onclick = function () {
            var empty = blanks.filter(function (i) { return !filled[i]; })[0];
            if (empty == null) return;
            filled[empty] = letters[+b.dataset.tile]; renderSpell();
          };
        });
        $('#spHint', root).onclick = function () {
          var empty = blanks.filter(function (i) { return !filled[i]; })[0];
          if (empty != null) { filled[empty] = item.text[empty]; renderSpell(); toast('提示咗一個字母，唔扣分'); }
        };
        $('#spUndo', root).onclick = function () {
          var filledIdx = blanks.filter(function (i) { return filled[i]; });
          if (filledIdx.length) delete filled[filledIdx[filledIdx.length - 1]];
          renderSpell();
        };
        $('#spDone', root).onclick = function () {
          var guess = item.text.split('').map(function (ch, i) { return blanks.indexOf(i) >= 0 ? (filled[i] || '_') : ch; }).join('');
          var ok = C.checkAnswer(item.text, guess);
          totalQ++; if (ok) correct++;
          recordMastery(item.text, ok); save();
          $('#fsFb', root).innerHTML = ok ? '✅ 拼啱喇！' : '唔緊要，正確拼法係 <strong>' + esc(item.text) + '</strong>，入咗待鞏固。';
          setTimeout(function () { step = 3; draw(); }, 1100);
        };
      }
      renderSpell();
    } else {
      var field = item.meaning ? 'meaning' : 'text';
      var opts2 = distractors(item, pool, field, 3);
      root.innerHTML = head + '<div class="bigword">' + esc(item.text) + '</div>' +
        '<p class="muted" style="text-align:center">' + readingLine(item) + '</p><div id="fsOpts">' +
        opts2.map(function (o, i) { return '<button class="opt" data-o="' + esc(o) + '">' + 'ABCD'[i] + '　' + esc(o) + '</button>'; }).join('') +
        '</div><p id="fsFb"></p>';
      bindOptions(root, item[field], function (ok) {
        totalQ++; if (ok) correct++; recordMastery(item.text, ok); save();
        idx++; step = 0; setTimeout(draw, 900);
      });
    }
  }
  draw();
}
function bindOptions(root, answer, done) {
  var answered = false;
  $$('#fsOpts .opt', root).forEach(function (b) {
    b.onclick = function () {
      if (answered) return; answered = true;
      var ok = b.dataset.o === answer;
      b.classList.add(ok ? 'right' : 'wrong');
      $$('#fsOpts .opt', root).forEach(function (x) { if (x.dataset.o === answer) x.classList.add('right'); });
      var fb = $('#fsFb', root);
      if (fb) fb.innerHTML = ok ? '✅ 答啱喇，好叻！' : '唔緊要，答案係 <strong>' + esc(answer) + '</strong>，記住佢啦。';
      done(ok);
    };
  });
}
function listenQuiz(root, pool, subject, task, book) {
  var idx = 0, correct = 0;
  function draw() {
    if (idx >= pool.length) { practiceDone(root, task, book, correct, pool.length, '聽音選詞'); return; }
    var item = pool[idx];
    var opts = distractors(item, pool, 'text', 3);
    root.innerHTML = '<h2>聽音選詞 ' + (idx + 1) + '/' + pool.length + '</h2>' +
      '<div style="text-align:center;margin:20px 0"><button class="btn teal" id="lqPlay" style="min-height:76px;font-size:1.2rem">🔊 聽一聽</button></div>' +
      '<div id="fsOpts">' + opts.map(function (o, i) { return '<button class="opt" data-o="' + esc(o) + '">' + 'ABCD'[i] + '　' + esc(o) + '</button>'; }).join('') +
      '</div><p id="fsFb"></p>';
    $('#lqPlay', root).onclick = function () { speakItem(item, subject); };
    bindOptions(root, item.text, function (ok) { if (ok) correct++; recordMastery(item.text, ok); save(); idx++; setTimeout(draw, 900); });
  }
  draw();
}

/* Listening comprehension: hear word/sentence, choose meaning. Language
   separated (yue/putonghua/en); missing voice is stated, never faked. */
function listenComp(root, pool, subject, task, book) {
  var lang = subject === 'en' ? 'en' : (S.settings.voiceLang === 'putonghua' ? 'putonghua' : 'yue');
  var idx = 0, correct = 0;
  function draw() {
    if (idx >= pool.length) { practiceDone(root, task, book, correct, pool.length, '聆聽理解'); return; }
    var item = pool[idx];
    var hearSentence = idx % 2 === 1 && item.example;
    var field = item.meaning ? 'meaning' : 'text';
    var opts = distractors(item, pool, field, 3);
    var noVoice = missingVoiceLangs([lang]).length > 0;
    root.innerHTML = '<h2>🎧 聆聽理解 ' + (idx + 1) + '/' + pool.length + '</h2>' +
      '<p class="muted" style="text-align:center">聆聽語言：' + voiceLangLabel(lang) +
      (hearSentence ? ' · 聽句子揀意思' : ' · 聽詞語揀意思') + '</p>' +
      (noVoice ? '<div class="card warm"><strong>⚠️ 呢部裝置未偵測到' + voiceLangLabel(lang) + '聲</strong>' +
        '<p class="small">唔會用其他語言把聲扮。可以去「我的 → 語音檢查」睇安裝步驟，或者家長讀題。</p></div>' : '') +
      '<div style="text-align:center;margin:16px 0"><button class="btn teal" id="lcPlay" style="min-height:76px;font-size:1.2rem">🔊 聽一聽</button></div>' +
      '<div id="fsOpts">' + opts.map(function (o, i) {
        return '<button class="opt" data-o="' + esc(o) + '">' + 'ABCD'[i] + '　' + esc(o) + '</button>';
      }).join('') + '</div><p id="fsFb"></p>';
    $('#lcPlay', root).onclick = function () {
      if (hearSentence) speak(item.example, item.kind === 'en' ? 'en' : lang);
      else speak(item.text, item.kind === 'en' ? 'en' : lang);
    };
    bindOptions(root, item[field], function (ok) {
      if (ok) correct++;
      recordMastery(item.text, ok, ok ? '' : 'listening'); save();
      idx++; setTimeout(draw, 1000);
    });
  }
  draw();
}
/* Sentence dictation from example sentences or sentence items. Punctuation
   reading follows settings; checking ignores punctuation unless readPunct. */
function sentenceDictate(root, pool, subject, task, book) {
  var sents = pool.map(function (i) {
    var isSent = /[。！？.!?]/.test(i.text) && i.text.length > 4;
    return { text: isSent ? i.text : (i.example || ''), word: i.text, kind: i.kind,
      meaning: i.exampleZh || i.meaning || '' };
  }).filter(function (s) { return s.text; });
  if (!sents.length) {
    root.innerHTML = '<div class="card warm"><h2>句子默書</h2><p>呢批詞未有例句。可以去預設範本揀「句子默書」包，或者編輯詞彙加例句。</p>' +
      '<div class="row"><button class="btn" id="sdTpl">去揀句子範本</button>' +
      '<button class="btn ghost" id="sdBack">返回</button></div></div>';
    $('#sdTpl', root).onclick = function () { go('templates'); };
    $('#sdBack', root).onclick = function () { go(task ? 'task' : 'books', task ? { id: task.id } : {}); };
    return;
  }
  var idx = 0, correct = 0;
  function draw() {
    if (idx >= sents.length) { practiceDone(root, task, book, correct, sents.length, '句子默書'); return; }
    var s = sents[idx];
    var lang = s.kind === 'en' ? 'en' : (S.settings.voiceLang === 'putonghua' ? 'putonghua' : 'yue');
    var readText = s.text;
    if (S.settings.readPunct) {
      readText = readText.replace(/。/g, '。句號').replace(/，/g, '，逗號')
        .replace(/！/g, '！感嘆號').replace(/？/g, '？問號')
        .replace(/\./g, '. full stop').replace(/,/g, ', comma');
    }
    root.innerHTML = '<h2>📝 句子默書 ' + (idx + 1) + '/' + sents.length + '</h2>' +
      '<p class="muted" style="text-align:center">聆聽語言：' + voiceLangLabel(lang) +
      ' · 標點' + (S.settings.readPunct ? '會讀出嚟，核對計標點' : '唔讀，核對唔計標點') + '</p>' +
      '<div style="text-align:center;margin:14px 0"><button class="btn teal" id="sdPlay" style="min-height:64px">🔊 聽句子（可重聽）</button></div>' +
      '<label class="flabel">寫低成句（打字）或者寫喺簿再自評</label>' +
      '<input type="text" id="sdInput" autocomplete="off" style="font-size:1.2rem">' +
      '<div class="row" style="margin-top:12px"><button class="btn" id="sdCheck">核對</button>' +
      '<button class="btn ghost" id="sdShow">睇答案自評</button></div><p id="sdFb"></p>';
    $('#sdPlay', root).onclick = function () { speak(readText, lang); };
    function finish(ok, given) {
      if (ok) correct++;
      recordMastery(s.word, ok, ok ? '' : C.errorCause(s.text, given || '')); save();
      $('#sdFb', root).innerHTML = (ok ? '✅ 成句寫啱，好叻！' : '唔緊要，正確句子係：<strong>' + esc(s.text) + '</strong>') +
        (s.meaning ? '<br><span class="muted">' + esc(s.meaning) + '</span>' : '');
      setTimeout(function () { idx++; draw(); }, 1600);
    }
    $('#sdCheck', root).onclick = function () {
      var given = $('#sdInput', root).value;
      finish(C.checkSentence(s.text, given, S.settings.readPunct), given);
    };
    $('#sdShow', root).onclick = function () {
      $('#sdFb', root).innerHTML = '答案：<strong>' + esc(s.text) + '</strong>' +
        '<div class="row" style="margin-top:10px"><button class="btn teal small" id="sdRight">✅ 我寫啱</button>' +
        '<button class="btn ghost small" id="sdWrong">寫錯咗</button></div>';
      $('#sdRight', root).onclick = function () { finish(true, s.text); };
      $('#sdWrong', root).onclick = function () { finish(false, ''); };
    };
  }
  draw();
}
function pinyinQuiz(root, pool, task, book) {
  var zhPool = pool.filter(function (i) { return i.kind !== 'en' && i.pinyin; });
  if (!zhPool.length) {
    root.innerHTML = '<div class="card warm"><h2>普通話拼音練習</h2><p>呢批詞未有拼音資料。可以去分級詞庫包加中文詞，或者編輯詞彙補拼音。</p>' +
      '<button class="btn block" id="pqBack">返回</button></div>';
    $('#pqBack', root).onclick = function () { go(task ? 'task' : 'books', task ? { id: task.id } : {}); };
    return;
  }
  var idx = 0, correct = 0;
  function draw() {
    if (idx >= zhPool.length) { practiceDone(root, task, book, correct, zhPool.length, '拼音練習'); return; }
    var item = zhPool[idx];
    var mode = idx % 3; // 0 hanzi->pinyin, 1 pinyin->hanzi, 2 tone
    var head = '<h2>普通話拼音 ' + (idx + 1) + '/' + zhPool.length + '</h2>';
    if (mode === 0) {
      var opts = distractors(item, zhPool, 'pinyin', 3);
      root.innerHTML = head + '<div class="bigword">' + esc(item.text) + '</div>' +
        '<p class="muted" style="text-align:center">邊個係正確拼音？</p><div id="fsOpts">' +
        opts.map(function (o, i) { return '<button class="opt" data-o="' + esc(o) + '">' + 'ABCD'[i] + '　' + pinyinHTML(o) + '</button>'; }).join('') +
        '</div><p id="fsFb"></p><div style="text-align:center"><button class="btn teal small" id="pqPlay">🔊 普通話讀一次</button></div>';
      $('#pqPlay', root).onclick = function () { speak(item.text, 'putonghua'); };
      bindOptions(root, item.pinyin, function (ok) { if (ok) correct++; recordMastery(item.text, ok); save(); idx++; setTimeout(draw, 900); });
    } else if (mode === 1) {
      var opts2 = distractors(item, zhPool, 'text', 3);
      root.innerHTML = head + '<div class="bigword">' + pinyinHTML(item.pinyin) + '</div>' +
        '<p class="muted" style="text-align:center">邊個係正確漢字？</p><div id="fsOpts">' +
        opts2.map(function (o, i) { return '<button class="opt" data-o="' + esc(o) + '">' + 'ABCD'[i] + '　' + esc(o) + '</button>'; }).join('') +
        '</div><p id="fsFb"></p>';
      bindOptions(root, item.text, function (ok) { if (ok) correct++; recordMastery(item.text, ok); save(); idx++; setTimeout(draw, 900); });
    } else {
      var syl = item.pinyin.split(' ')[0];
      var toneMap = { 'ā':1,'ē':1,'ī':1,'ō':1,'ū':1,'á':2,'é':2,'í':2,'ó':2,'ú':2,'ǎ':3,'ě':3,'ǐ':3,'ǒ':3,'ǔ':3,'à':4,'è':4,'ì':4,'ò':4,'ù':4 };
      var tone = 5; for (var i = 0; i < syl.length; i++) if (toneMap[syl[i]]) tone = toneMap[syl[i]];
      var labels = { 1: '一聲（陰平）', 2: '二聲（陽平）', 3: '三聲（上聲）', 4: '四聲（去聲）', 5: '輕聲' };
      root.innerHTML = head + '<div class="bigword">' + esc(item.text[0]) + ' <span class="muted" style="font-size:1.4rem">' + pinyinHTML(syl) + '</span></div>' +
        '<p class="muted" style="text-align:center">第一個字係第幾聲？</p><div id="fsOpts">' +
        [1, 2, 3, 4].map(function (tn) { return '<button class="opt" data-o="' + labels[tn] + '">' + labels[tn] + '</button>'; }).join('') +
        '</div><p id="fsFb"></p><div style="text-align:center"><button class="btn teal small" id="pqPlay">🔊 普通話讀一次</button></div>';
      $('#pqPlay', root).onclick = function () { speak(item.text, 'putonghua'); };
      bindOptions(root, labels[tone], function (ok) { if (ok) correct++; recordMastery(item.text, ok); save(); idx++; setTimeout(draw, 900); });
    }
  }
  draw();
}
function coverWrite(root, pool, subject, task, book) {
  var idx = 0, correct = 0;
  function draw() {
    if (idx >= pool.length) { practiceDone(root, task, book, correct, pool.length, '遮字默寫'); return; }
    var item = pool[idx];
    root.innerHTML = '<h2>遮字默寫 ' + (idx + 1) + '/' + pool.length + '</h2>' +
      '<div class="card" style="text-align:center"><div class="bigword" id="cwWord">' + esc(item.text) + '</div>' +
      '<p class="muted">' + readingLine(item) + (item.meaning ? ' · ' + esc(item.meaning) : '') + '</p>' +
      '<button class="btn teal" id="cwCover">記住喇，遮住佢</button></div><div id="cwStage"></div>';
    $('#cwCover', root).onclick = function () {
      $('#cwWord', root).textContent = '🙈';
      $('#cwStage', root).innerHTML = '<label class="flabel">寫返出嚟（打字）</label>' +
        '<input type="text" id="cwInput" autocomplete="off"><button class="btn block" id="cwCheck" style="margin-top:12px">核對</button><p id="cwFb"></p>';
      $('#cwInput', root).focus();
      $('#cwCheck', root).onclick = function () {
        var guess = $('#cwInput', root).value;
        var ok = C.checkAnswer(item.text, guess);
        if (ok) correct++;
        recordMastery(item.text, ok, C.errorCause(item.text, guess)); save();
        $('#cwFb', root).innerHTML = ok ? '✅ 寫啱喇！' : '唔緊要，正確係 <strong>' + esc(item.text) + '</strong>（錯因：' + causeLabel(C.errorCause(item.text, guess)) + '）';
        setTimeout(function () { idx++; draw(); }, 1200);
      };
    };
  }
  draw();
}
function causeLabel(code) {
  return { correct: '正確', blank: '未作答', 'double-letter': '雙寫字母', vowel: '母音混淆',
    'missing-letter': '漏字母', 'extra-letter': '多字母', 'letter-order': '字母次序',
    'missing-or-extra': '漏／多字母', spelling: '拼寫', listening: '聆聽理解', 'missing-char': '漏字',
    'extra-char': '多字', 'similar-char': '形近／同音字' }[code] || code;
}
function shadowRead(root, pool, subject, task, book) {
  var idx = 0;
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  function draw() {
    if (idx >= pool.length) { practiceDone(root, task, book, pool.length, pool.length, '跟讀'); return; }
    var item = pool[idx];
    root.innerHTML = '<h2>跟讀 ' + (idx + 1) + '/' + pool.length + '</h2>' +
      '<div class="bigword">' + esc(item.text) + '</div>' +
      '<p class="muted" style="text-align:center">' + readingLine(item) + '</p>' +
      '<div class="row"><button class="btn teal" id="shPlay">🔊 聽示範</button>' +
      (SR ? '<button class="btn" id="shRec">🎤 我讀一次</button>' : '') +
      '<button class="btn ghost" id="shTape">⏺ 錄低自己讀</button></div>' +
      (SR ? '<p id="shResult" class="muted" style="text-align:center"></p>'
        : '<p class="muted">呢部裝置／瀏覽器唔支援語音辨識，唔會扮做到。可以錄低自己讀，再播返嚟同示範對照，自己聽下啱唔啱；錄音只留喺呢頁，唔上傳唔保存。</p>') +
      '<div id="shTapeBox" style="text-align:center"></div>' +
      '<button class="btn block" id="shNext" style="margin-top:14px">下一題</button>';
    $('#shPlay', root).onclick = function () { speakItem(item, subject); };
    $('#shNext', root).onclick = function () { idx++; draw(); };
    $('#shTape', root).onclick = function () {
      var box = $('#shTapeBox', root);
      if (!navigator.mediaDevices || !window.MediaRecorder) {
        box.innerHTML = '<p class="muted">呢部裝置唔支援錄音。可以聽示範跟住讀出聲，自己聽下啱唔啱。</p>'; return;
      }
      navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
        var chunks = [], rec = new MediaRecorder(stream);
        rec.ondataavailable = function (e) { chunks.push(e.data); };
        rec.onstop = function () {
          stream.getTracks().forEach(function (t) { t.stop(); });
          var url = URL.createObjectURL(new Blob(chunks, { type: rec.mimeType || 'audio/webm' }));
          box.innerHTML = '<p class="muted small">你嘅錄音（只留呢頁，唔上傳）：</p>' +
            '<audio controls src="' + url + '" style="width:100%;max-width:340px"></audio>' +
            '<p class="muted small">播完再聽示範對照下。呢個唔係評分，鼓勵你開口讀就已經好好。</p>';
        };
        rec.start();
        box.innerHTML = '<p>⏺ 錄緊…讀完撳停</p><button class="btn" id="shTapeStop">⏹ 停，播返俾我聽</button>';
        $('#shTapeStop', box).onclick = function () { rec.stop(); };
        setTimeout(function () { if (rec.state === 'recording') rec.stop(); }, 15000);
      }).catch(function () {
        box.innerHTML = '<p class="muted">開唔到麥克風，可能未俾權限。可以聽示範跟住讀出聲。</p>';
      });
    };
    if (SR) $('#shRec', root).onclick = function () {
      var rec = new SR();
      rec.lang = item.kind === 'en' ? 'en-GB' : (S.settings.voiceLang === 'putonghua' ? 'zh-CN' : 'zh-HK');
      rec.interimResults = false;
      $('#shResult', root).textContent = '聆聽中，請讀出嚟…';
      rec.onresult = function (e) {
        var heard = e.results[0][0].transcript;
        var ok = C.checkAnswer(item.text, heard);
        $('#shResult', root).innerHTML = '聽到你讀：「' + esc(heard) + '」' + (ok ? ' ✅ 好準！' : '，再聽示範試多次啦，唔扣分。');
        recordMastery(item.text, ok); save();
      };
      rec.onerror = function () { $('#shResult', root).textContent = '辨識唔到，可能要俾麥克風權限，或者環境太嘈。再試一次啦。'; };
      try { rec.start(); } catch (e) { $('#shResult', root).textContent = '啟動唔到麥克風。'; }
    };
  }
  draw();
}

/* ----- dictation run + score ----- */
VIEWS.dictate = function (root, p) {
  var task = taskById(p.taskId);
  if (!task) { root.innerHTML = '<p>搵唔到任務。</p>'; return; }
  var items = task.items.filter(function (i) { return i.selected !== false; });
  if (S.settings.order === 'random') items = C.shuffle(items);
  if (!items.length) { root.innerHTML = backBtn() + '<p>未有已選詞彙。</p>'; bindBack(root); return; }
  var idx = 0, results = [], paused = false, timer = null, cancelled = false, parentRead = false;
  function clearTimer() { if (timer) { clearInterval(timer); timer = null; } }
  function waitSec(sec, onTick) {
    return new Promise(function (resolve) {
      if (!S.settings.timerOn) { resolve(); return; }
      var left = sec; onTick(left);
      timer = setInterval(function () {
        if (cancelled) { clearTimer(); resolve(); return; }
        if (paused) return;
        left -= 0.25; onTick(Math.max(0, Math.ceil(left)));
        if (left <= 0) { clearTimer(); resolve(); }
      }, 250);
    });
  }
  function ringHTML(sec, total, label) {
    var pct = total ? Math.max(0, Math.min(1, sec / total)) : 0;
    var circ = 2 * Math.PI * 80;
    return '<div class="count-ring"><svg width="190" height="190"><circle cx="95" cy="95" r="80" fill="none" stroke="#f3e3c2" stroke-width="14"/>' +
      '<circle cx="95" cy="95" r="80" fill="none" stroke="#e8a33d" stroke-width="14" stroke-linecap="round" ' +
      'stroke-dasharray="' + circ + '" stroke-dashoffset="' + (circ * (1 - pct)) + '"/></svg>' +
      '<div class="count-num">' + sec + '<small>' + esc(label) + '</small></div></div>';
  }
  function drawShell(inner) {
    root.innerHTML = '<div class="row" style="align-items:center"><button class="btn ghost small noflex" id="dQuit">‹ 離開</button>' +
      '<h2 style="flex:1;text-align:center;margin:0">默書進行中</h2><span class="badge soft noflex">第 ' + (idx + 1) + ' 題</span></div>' +
      '<div class="row"><strong>第 ' + (idx + 1) + ' 題</strong><span class="muted" style="text-align:right">共 ' + items.length + ' 題</span></div>' +
      '<div class="progress"><i style="width:' + (idx / items.length * 100) + '%"></i></div>' +
      '<div class="card" id="dStage">' + inner + '</div>' +
      '<button class="btn ghost block" id="dPause">⏸ 暫停</button>';
    $('#dQuit', root).onclick = function () {
      confirmBox('離開默書？', '今次進度唔會保存。', '離開').then(function (ok) {
        if (ok) { cancelled = true; clearTimer(); stopSpeak(); go('task', { id: task.id }); }
      });
    };
    $('#dPause', root).onclick = function () {
      paused = !paused;
      this.textContent = paused ? '▶ 繼續' : '⏸ 暫停';
      if (paused) stopSpeak();
    };
  }
  function runItem() {
    if (cancelled) return;
    if (idx >= items.length) { finish(); return; }
    var item = items[idx];
    var isSentence = item.text.length > 12 || /[。！？.!?]/.test(item.text);
    var repeats = isSentence ? S.settings.sentRepeat : S.settings.wordRepeat;
    var readText = item.text;
    if (isSentence && S.settings.readPunct) {
      readText = readText.replace(/。/g, '。句號').replace(/，/g, '，逗號').replace(/！/g, '！感嘆號').replace(/？/g, '？問號');
    }
    var rep = 0;
    function listenPhase() {
      rep++;
      drawShell('<h3 style="text-align:center">' + (parentRead ? '請家長讀出呢題' : '留心聆聽') + '</h3>' +
        (parentRead ? '<div class="card warm" style="text-align:center"><div class="muted small">家長專用，唔好俾小朋友睇</div>' +
          '<div class="bigword">' + esc(item.text) + '</div><div class="muted">' + readingLine(item) + '</div></div>' : '') +
        '<p style="text-align:center"><span class="badge teal">第 ' + rep + ' 次</span></p>' +
        '<div id="dRing">' + ringHTML(3, 3, '秒') + '</div>' +
        '<div class="wave"><i></i><i style="animation-delay:.15s"></i><i style="animation-delay:.3s"></i><i style="animation-delay:.45s"></i><i style="animation-delay:.6s"></i></div>' +
        '<p style="text-align:center"><strong>請先聆聽</strong><br><span class="muted">詞彙共讀 ' + repeats + ' 次 ' +
        Array.from({ length: repeats }, function (_, i) { return i < rep ? '●' : '○'; }).join(' ') + '</span></p>');
      var lang = langForItem(item, task.subject);
      var speakOnce = function () {
        if (parentRead) return new Promise(function (res) { setTimeout(res, 3000); });
        if (S.settings.voiceLang === 'both' && item.kind !== 'en' && task.subject !== 'en') {
          return speak(readText, 'putonghua').then(function () { return speak(readText, 'yue'); });
        }
        return speak(readText, lang);
      };
      waitSec(1, function (s) { var r = $('#dRing', root); if (r) r.innerHTML = ringHTML(Math.max(s, 1), 3, '秒'); })
        .then(speakOnce)
        .then(function () {
          if (cancelled) return;
          if (rep < repeats) {
            return waitSec(S.settings.repeatGap, function (s) {
              var r = $('#dRing', root); if (r) r.innerHTML = ringHTML(s, S.settings.repeatGap, '秒後重讀');
            }).then(listenPhase);
          }
          writePhase(item);
        });
    }
    function writePhase(item) {
      var writeSec = Math.max(8, item.text.replace(/\s/g, '').length * S.settings.writeSecPerChar);
      drawShell('<h3 style="text-align:center">而家寫低佢</h3><div id="dRing">' + ringHTML(writeSec, writeSec, '秒書寫時間') + '</div>' +
        '<p class="muted" style="text-align:center">寫喺默書簿，或者用打字模式。唔使急，寫完撳下面。</p>' +
        '<button class="btn block" id="dWritten">寫完喇</button>');
      var done = false;
      $('#dWritten', root).onclick = function () { if (!done) { done = true; clearTimer(); answerPhase(item); } };
      if (S.settings.timerOn) {
        waitSec(writeSec, function (s) { var r = $('#dRing', root); if (r) r.innerHTML = ringHTML(s, writeSec, '秒書寫時間'); })
          .then(function () { if (!done && !cancelled) { done = true; answerPhase(item); } });
      } else {
        var ring = $('#dRing', root);
        if (ring) ring.innerHTML = '<p style="text-align:center;font-size:1.2rem">✍️ 慢慢寫，寫完撳下面<br><span class="muted small">書寫計時已關閉</span></p>';
      }
    }
    function answerPhase(item) {
      if (S.settings.dictMode === 'type') {
        drawShell('<h3 style="text-align:center">打字作答</h3><label class="flabel">你寫嘅答案</label>' +
          '<input type="text" id="dInput" autocomplete="off" style="font-size:1.3rem;text-align:center">' +
          '<button class="btn block" id="dCheck" style="margin-top:14px">核對</button><p id="dFb"></p>');
        $('#dInput', root).focus();
        $('#dCheck', root).onclick = function () {
          var guess = $('#dInput', root).value;
          var ok = C.checkAnswer(item.text, guess);
          results.push({ text: item.text, given: guess, ok: ok, cause: C.errorCause(item.text, guess) });
          $('#dFb', root).innerHTML = ok ? '✅ 寫啱喇！' : '正確係 <strong>' + esc(item.text) + '</strong>，唔緊要，入錯題本慢慢練。';
          setTimeout(function () { idx++; runItem(); }, 1200);
        };
      } else {
        drawShell('<h3 style="text-align:center">對下答案</h3><div class="bigword">' + esc(item.text) + '</div>' +
          '<p class="muted" style="text-align:center">' + readingLine(item) + (item.meaning ? ' · ' + esc(item.meaning) : '') + '</p>' +
          '<div class="row"><button class="btn teal" id="dRight">✅ 寫對了</button>' +
          '<button class="btn ghost" id="dWrong">寫錯了，入錯題本</button></div>');
        $('#dRight', root).onclick = function () { results.push({ text: item.text, given: item.text, ok: true, cause: 'correct' }); idx++; runItem(); };
        $('#dWrong', root).onclick = function () { results.push({ text: item.text, given: '', ok: false, cause: 'similar-char' }); idx++; runItem(); };
      }
    }
    listenPhase();
  }
  function finish() {
    var right = results.filter(function (r) { return r.ok; }).length;
    var score = results.length ? Math.round(right / results.length * 100) : 0;
    task.lastScore = score;
    results.forEach(function (r) {
      recordMastery(r.text, r.ok, r.cause);
      if (!r.ok) {
        var existing = S.wrong.filter(function (w) { return w.profile === S.activeProfile && w.text === r.text; })[0];
        if (existing) { existing.count = (existing.count || 1) + 1; existing.cause = r.cause; existing.nextReview = C.addDays(C.todayStr(), 1); existing.streak = 0; }
        else S.wrong.push({ id: C.uid('wrong'), profile: S.activeProfile, text: r.text, cause: r.cause,
          count: 1, streak: 0, addedAt: C.todayStr(), lastWrongAt: C.todayStr(), nextReview: C.addDays(C.todayStr(), 1), fromTask: task.title });
      } else {
        var w = S.wrong.filter(function (x) { return x.profile === S.activeProfile && x.text === r.text; })[0];
        if (w) { w.streak = (w.streak || 0) + 1; w.nextReview = C.nextReviewDate(C.todayStr(), w.streak); }
      }
    });
    logActivity('dictation', task.title + ' ' + score);
    addStars(5 + right, '默書完成');
    save();
    if (S.settings.dictMode === 'type') {
      /* typing: auto-marked already, straight to result + comment */
      go('score', { taskId: task.id, results: results, score: score });
    } else {
      var m = modal('<h2 style="text-align:center">默完喇！點批改？</h2>' +
        '<p class="muted" style="text-align:center">揀一個，唔使去設定搵。</p>' +
        '<button class="btn block" id="amSelf" style="font-size:1.15rem;padding:16px;margin:8px 0">✅ 睇批改結果（逐字自評）</button>' +
        '<button class="btn teal block" id="amPhoto" style="font-size:1.15rem;padding:16px;margin:8px 0">📷 影相批改（手寫相）</button>' +
        '<button class="btn ghost block" id="amParent" style="font-size:1.15rem;padding:16px;margin:8px 0">👨‍👩‍👧 家長逐字批改</button>');
      $('#amSelf', m).onclick = function () { closeModal(); go('score', { taskId: task.id, results: results, score: score }); };
      $('#amPhoto', m).onclick = function () { closeModal(); go('grade', { taskId: task.id }); };
      $('#amParent', m).onclick = function () { closeModal(); go('grade', { taskId: task.id, manual: true }); };
    }
  }
  var neededLangs = [];
  items.forEach(function (it) {
    if (it.kind === 'en' || task.subject === 'en') { if (neededLangs.indexOf('en') < 0) neededLangs.push('en'); }
    else if (S.settings.voiceLang === 'both') {
      ['putonghua', 'yue'].forEach(function (l) { if (neededLangs.indexOf(l) < 0) neededLangs.push(l); });
    } else {
      var l = langForItem(it, task.subject);
      if (neededLangs.indexOf(l) < 0) neededLangs.push(l);
    }
  });
  var missing = missingVoiceLangs(neededLangs);
  if (missing.length) {
    root.innerHTML = backBtn() + '<h2>開波前聲音檢查</h2><div class="card warm">' +
      '<p>⚠️ 呢部裝置未偵測到<strong>' + esc(missing.map(voiceLangLabel).join('、')) + '</strong>聲。' +
      '為免用錯語言聲扮啱，唔會照播。你可以：</p>' +
      '<p class="small">1️⃣ 去「我的 → 語音同默書規則」睇聲音檢查，按提示喺系統設定加返語音；<br>' +
      '2️⃣ 家長讀題模式：題目只俾家長睇，由家長讀出；<br>3️⃣ 返回任務，遲啲再默。</p>' +
      '<button class="btn block" id="preVoice">🔊 去聲音檢查</button>' +
      '<button class="btn teal block" id="preParent" style="margin-top:10px">👨‍👩‍👧 家長讀題開始</button>' +
      '<button class="btn ghost block" id="preBack" style="margin-top:10px">返回任務</button></div>';
    bindBack(root, 'task');
    var pbb = $('[data-act=back]', root); if (pbb) pbb.onclick = function () { go('task', { id: task.id }); };
    $('#preVoice', root).onclick = function () { go('me'); };
    $('#preParent', root).onclick = function () { parentRead = true; runItem(); };
    $('#preBack', root).onclick = function () { go('task', { id: task.id }); };
    return;
  }
  runItem();
};
/* ----- marking / grading system ----- */
function markingSettings() {
  if (!S.settings.marking) S.settings.marking = { standard: 'gentle', per: 'word',
    punctuation: false, caseSensitive: false, tone: true, variants: '牀床 嘆歎 孃娘 裏裡' };
  return S.settings.marking;
}
function variantOK(a, b) {
  var groups = (markingSettings().variants || '').split(/\s+/).filter(Boolean);
  return groups.some(function (g) { return g.indexOf(a) >= 0 && g.indexOf(b) >= 0; });
}
function autoComment(results) {
  var right = results.filter(function (r) { return r.ok; });
  var wrong = results.filter(function (r) { return !r.ok; });
  var causes = {};
  wrong.forEach(function (r) { var c = causeLabel(r.cause || 'other'); causes[c] = (causes[c] || 0) + 1; });
  var topCause = Object.keys(causes).sort(function (a, b) { return causes[b] - causes[a]; })[0];
  var txt = '今次啱咗 ' + right.length + '／' + results.length + '。';
  if (right.length) txt += right.slice(0, 3).map(function (r) { return '「' + r.text + '」'; }).join('、') + ' 寫得啱，好叻！';
  if (wrong.length) txt += ' 要留意：' + wrong.slice(0, 3).map(function (r) { return '「' + r.text + '」'; }).join('、') +
    (topCause ? '，多數係' + topCause + '，' : '，') + '入咗錯題本，按複習日子慢慢練就得，唔使急。';
  else txt += ' 全部寫啱，繼續保持！';
  txt += ' 下一步建議：' + (wrong.length ? '先重默錯嗰啲，再做形近／同音分類練習。' : '可以挑戰下一課或者全篇默書。');
  return txt;
}
function markingPanelHTML(results) {
  var ms = markingSettings();
  var causes = {};
  results.filter(function (r) { return !r.ok; }).forEach(function (r) {
    var c = causeLabel(r.cause || 'other'); causes[c] = (causes[c] || 0) + 1;
  });
  return '<div class="card"><h3 style="margin-top:0">📝 批改</h3>' +
    '<p class="muted small">評分標準：<strong>' + (ms.standard === 'school' ? '學校版（每詞計分，錯一詞扣一詞分）' : '溫和版（SEN：唔扣星，講啱咗幾多）') + '</strong>；' +
    '標點' + (ms.punctuation ? '計分' : '唔計分') + '、英文大小寫' + (ms.caseSensitive ? '計' : '唔計') +
    '、拼音聲調' + (ms.tone ? '計' : '唔計') + '、異體字接受：' + esc(ms.variants) + '。漏字多字喺逐字核對標示，唔額外扣星。</p>' +
    '<div class="row" style="flex-wrap:wrap"><button class="btn ghost small" data-mstd="gentle">溫和版</button>' +
    '<button class="btn ghost small" data-mstd="school">學校版</button>' +
    '<button class="btn ghost small" id="mTogglePunc">標點計分：' + (ms.punctuation ? '開' : '關') + '</button>' +
    '<button class="btn ghost small" id="mToggleCase">大小寫計：' + (ms.caseSensitive ? '開' : '關') + '</button>' +
    '<button class="btn ghost small" id="mToggleTone">聲調計：' + (ms.tone ? '開' : '關') + '</button></div>' +
    (Object.keys(causes).length ? '<p class="small"><strong>錯因統計：</strong>' +
      Object.keys(causes).map(function (c) { return esc(c) + ' × ' + causes[c]; }).join('、') + '</p>' : '') +
    '<label class="small"><strong>評語（可修改）</strong></label>' +
    '<textarea id="mComment" rows="3">' + esc(autoComment(results)) + '</textarea>' +
    '<div class="row"><input id="mSign" placeholder="家長／老師簽名" style="flex:1">' +
    '<input id="mDate" type="date" value="' + C.todayStr() + '" style="flex:1"></div>' +
    '<div class="row" style="flex-wrap:wrap;margin-top:8px">' +
    '<button class="btn small" id="mPrintReport">🖨️ 列印批改報告 PDF</button>' +
    '<button class="btn teal small" id="mRedoWrong">🔁 只重默錯嗰啲</button>' +
    '<button class="btn ghost small" id="mSaveRecord">💾 保存批改紀錄</button></div>' +
    '<p class="muted small">爭議字形可撳每題「改判」推翻判斷，分數即時更新並記錄；OCR 低信心唔會自動判錯，要人確認。</p></div>';
}
function bindMarkingPanel(root, task, results, rerender) {
  $$('[data-mstd]', root).forEach(function (b) {
    b.onclick = function () { markingSettings().standard = b.dataset.mstd; save(); rerender(); };
  });
  var tp = $('#mTogglePunc', root); if (tp) tp.onclick = function () { var m = markingSettings(); m.punctuation = !m.punctuation; save(); rerender(); };
  var tc = $('#mToggleCase', root); if (tc) tc.onclick = function () { var m = markingSettings(); m.caseSensitive = !m.caseSensitive; save(); rerender(); };
  var tt = $('#mToggleTone', root); if (tt) tt.onclick = function () { var m = markingSettings(); m.tone = !m.tone; save(); rerender(); };
  var pr = $('#mPrintReport', root);
  if (pr) pr.onclick = function () {
    var right = results.filter(function (r) { return r.ok; }).length;
    var comment = ($('#mComment', root) || {}).value || '';
    var sign = ($('#mSign', root) || {}).value || '';
    var date = ($('#mDate', root) || {}).value || C.todayStr();
    var causes = {};
    results.filter(function (r) { return !r.ok; }).forEach(function (r) {
      var c = causeLabel(r.cause || 'other'); causes[c] = (causes[c] || 0) + 1;
    });
    var m = modal('<div class="print-area"><h2>默書批改報告</h2>' +
      '<p>' + esc(task ? task.title : '默書') + ' · ' + esc(date) + ' · 啱咗 ' + right + '／' + results.length + '</p>' +
      results.map(function (r, i) {
        return '<p>' + (i + 1) + '. ' + (r.ok ? '✅' : '❌') + ' <strong style="font-size:1.3rem">' + esc(r.text) + '</strong>' +
          (!r.ok && r.given ? '（寫咗：' + esc(r.given) + '，錯因：' + esc(causeLabel(r.cause)) + '）' : '') +
          (r.overridden ? '（家長改判）' : '') + '</p>';
      }).join('') +
      (Object.keys(causes).length ? '<p><strong>錯因統計：</strong>' +
        Object.keys(causes).map(function (c) { return esc(c) + ' × ' + causes[c]; }).join('、') + '</p>' : '') +
      '<p><strong>評語：</strong>' + esc(comment) + '</p>' +
      '<p>家長／老師簽名：' + esc(sign || '＿＿＿＿＿＿') + '　日期：' + esc(date) + '</p></div>' +
      '<button class="btn block" onclick="window.print()">🖨️ 列印／存 PDF</button>' +
      '<button class="btn ghost block" id="mRepClose">關閉</button>');
    $('#mRepClose', m).onclick = closeModal;
  };
  var rw = $('#mRedoWrong', root);
  if (rw) rw.onclick = function () {
    var wrongTexts = results.filter(function (r) { return !r.ok; }).map(function (r) { return r.text; });
    if (!wrongTexts.length) { toast('今次冇錯，唔使重默'); return; }
    var t = { id: C.uid('task'), profile: S.activeProfile, title: '重默錯題・' + (task ? task.title : ''),
      subject: task ? task.subject : 'zh', date: C.todayStr(), joinReview: true, lastScore: null,
      items: wrongTexts.map(function (x) { var e = enrich(x); e.id = C.uid('w'); e.selected = true; return e; }) };
    S.tasks.push(t); save(); go('dictate', { taskId: t.id });
  };
  var sr = $('#mSaveRecord', root);
  if (sr) sr.onclick = function () {
    if (!S.markingRecords) S.markingRecords = [];
    S.markingRecords.unshift({ id: C.uid('mark'), date: C.todayStr(), title: task ? task.title : '默書',
      right: results.filter(function (r) { return r.ok; }).length, total: results.length,
      comment: ($('#mComment', root) || {}).value || '', sign: ($('#mSign', root) || {}).value || '',
      results: results.map(function (r) { return { text: r.text, ok: !!r.ok, given: r.given || '', cause: r.cause || '', overridden: !!r.overridden }; }) });
    S.markingRecords = S.markingRecords.slice(0, 100); save(); toast('批改紀錄已保存，可喺「我的」翻查');
  };
}

VIEWS.score = function (root, p) {
  var task = taskById(p.taskId);
  var results = p.results || [];
  var right = results.filter(function (r) { return r.ok; }).length;
  var wrong = results.length - right;
  var elder = S.settings.elder;
  var rightWords = results.filter(function (r) { return r.ok; }).map(function (r) { return r.text; });
  var praise = rightWords.length
    ? '讀俾孫聽：「你今次啱咗 ' + right + ' 個，' + rightWords.slice(0, 3).join('、') + ' 都寫啱咗，好叻呀，繼續加油！」'
    : '讀俾孫聽：「今次我哋一齊練過，唔緊要，慢慢嚟，下次會更好。」';
  var html = '<h2 style="text-align:center">' + (elder ? '默書完成' : '默書得分') + '</h2><div class="card warm" style="text-align:center">' + LAMB_SVG +
    '<p>' + (elder ? '今次默書啱咗' : '今次默書對了') + '</p><div style="font-size:3.4rem;font-weight:800;color:var(--brown)">' + right +
    '<span class="muted" style="font-size:1.4rem">/' + results.length + '</span></div>' +
    '<div class="grid4" style="grid-template-columns:1fr 1fr 1fr">' +
    '<div class="card" style="margin:0"><strong style="color:var(--green);font-size:1.5rem">' + right + '</strong><br>對了</div>' +
    '<div class="card" style="margin:0"><strong style="color:var(--red);font-size:1.5rem">' + wrong + '</strong><br>錯了</div>' +
    (elder ? '' : '<div class="card" style="margin:0"><strong style="color:var(--amber);font-size:1.5rem">' + p.score + '</strong><br>得分</div>') + '</div>' +
    (elder ? '<p style="font-size:1.15rem"><strong>' + esc(praise) + '</strong></p>' : '') +
    '<div class="progress" style="margin-top:12px"><i style="width:' + p.score + '%"></i></div>' +
    '<p class="muted">' + (wrong === 0 ? '全部寫啱，太叻喇！🌟' : '錯咗嘅已經入錯題本，按複習日子慢慢練返，唔扣星。') + '</p></div>' +
    '<h3>今次題目</h3>' + results.map(function (r, i) {
      return '<div class="list-item" style="background:' + (r.ok ? '#eef7f0' : '#fdf0ee') + '">' +
        '<span class="badge ' + (r.ok ? 'teal' : '') + ' noflex">' + (i + 1) + '</span>' +
        '<div class="grow"><strong>' + esc(r.text) + '</strong>' +
        (r.blank ? '<div class="muted small">未作答</div>'
          : (!r.ok && r.given ? '<div class="muted small">你寫：' + esc(r.given) + ' · 錯因：' + esc(causeLabel(r.cause)) + '</div>' : '')) +
        '</div><span style="font-size:1.4rem">' + (r.ok ? '✅' : '❌') + '</span>' +
        '<button class="btn ghost small noflex" data-override="' + i + '">改判</button></div>';
    }).join('') +
    markingPanelHTML(results) +
    '<button class="btn block" id="scoreShare" style="margin-top:14px">📤 分享成績</button>' +
    '<div class="row" style="margin-top:10px"><button class="btn ghost small" id="scorePrint">🖨️ 列印改正紙</button>' +
    '<button class="btn ghost small" id="scoreReceipt">🧾 完成回條 QR</button></div>' +
    '<button class="btn teal block" id="scoreBack" style="margin-top:10px">返回默書</button>';
  root.innerHTML = html;
  bindMarkingPanel(root, task, results, function () {
    var r2 = results.filter(function (r) { return r.ok; }).length;
    go('score', { taskId: p.taskId, results: results,
      score: results.length ? Math.round(r2 / results.length * 100) : 0 });
  });
  $$('[data-override]', root).forEach(function (b) {
    b.onclick = function () {
      var r = results[Number(b.dataset.override)];
      r.ok = !r.ok; r.overridden = true;
      toast('已改判：「' + r.text + '」而家當' + (r.ok ? '啱' : '錯'));
      var r2 = results.filter(function (x) { return x.ok; }).length;
      go('score', { taskId: p.taskId, results: results,
        score: results.length ? Math.round(r2 / results.length * 100) : 0 });
    };
  });
  $('#scoreBack', root).onclick = function () { go('task', { id: p.taskId }); };
  $('#scoreShare', root).onclick = function () {
    var text = '《' + (task ? task.title : '默書') + '》得分 ' + p.score + '（對 ' + right + '/' + results.length + '）— 默書詞書小管家';
    if (navigator.share) navigator.share({ title: '默書成績', text: text }).catch(function () {});
    else if (navigator.clipboard) navigator.clipboard.writeText(text).then(function () { toast('成績摘要已複製'); });
  };
  $('#scorePrint', root).onclick = function () { if (task) printTaskList(task); };
  $('#scoreReceipt', root).onclick = function () {
    var payload = { type: 'receipt', title: task ? task.title : '默書', date: C.todayStr(),
      score: p.score, right: right, total: results.length, nick: profile().name };
    var code = C.encodeShare(payload);
    var m = modal('<h2>完成回條</h2><p class="muted">家長／教師用呢個 App「我的 → 匯入回條」掃描或貼碼記錄成績。回條包檔案暱稱、任務名、日期同分數。</p>' +
      '<div class="qr-box"><canvas id="rcCanvas"></canvas></div>' +
      '<textarea readonly>' + esc(code) + '</textarea><button class="btn block" id="rcClose">關閉</button>');
    try { drawQR($('#rcCanvas', m), code); } catch (e) {}
    $('#rcClose', m).onclick = closeModal;
  };
};

/* ----- handwriting grading (BYOK or manual) ----- */
VIEWS.grade = function (root, p) {
  var task = taskById(p.taskId);
  if (!task) { root.innerHTML = '<p>搵唔到任務。</p>'; return; }
  var items = task.items.filter(function (i) { return i.selected !== false; });
  root.innerHTML = backBtn() + '<h2>影相改默書</h2>' +
    '<div class="card warm"><strong>公開版講明先：</strong>冇 Muse AI 後端。影手寫相後，可以用自備 AI Key（BYOK，逐次同意先傳相）辨識，' +
    '或者用人手改卷模式逐題撳對／錯。手寫辨識準確度受字跡同影相影響，低信心題目必須人手確認先入分，唔會扮全自動改卷。</div>' +
    '<div class="row"><button class="btn" id="gPhoto">📷 影手寫默書相</button>' +
    '<button class="btn ghost" id="gManual">✋ 人手改卷</button></div>' +
    '<input type="file" id="gFile" accept="image/*" capture="environment" class="sr-only">' +
    '<div id="gStage" style="margin-top:14px"></div>';
  bindBack(root, 'task');
  var bb = $('[data-act=back]', root); if (bb) bb.onclick = function () { go('task', { id: task.id }); };
  function renderGrading(rows, photoUrl) {
    var stage = $('#gStage', root);
    stage.innerHTML = (photoUrl ? '<img class="photo" src="' + photoUrl + '" alt="手寫默書相">' : '') +
      '<h3>逐題確認</h3><p class="muted small">每一題都要逐字確認啱定錯，未確認唔會當啱，全部確認先入分。學生冇寫就撳「未作答」。</p>' +
      rows.map(function (r, i) {
        return '<div class="list-item"><span class="badge teal noflex">' + (i + 1) + '</span>' +
          '<div class="grow"><strong>' + esc(r.target) + '</strong>' +
          (r.heard ? '<div class="muted small">辨識到：「' + esc(r.heard) + '」' +
            (r.confidence != null ? ' · 信心 ' + Math.round(r.confidence * 100) + '%' : '') + '</div>' : '') +
          '</div><div class="seg noflex" style="min-width:240px">' +
          '<button data-gr="' + i + '" data-v="1" class="' + (r.ok === true ? 'on' : '') + '">✅ 對</button>' +
          '<button data-gr="' + i + '" data-v="0" class="' + (r.ok === false && !r.blank ? 'on' : '') + '">❌ 錯</button>' +
          '<button data-gr="' + i + '" data-v="blank" class="' + (r.blank ? 'on' : '') + '">⬜ 未作答</button></div>' +
          (r.ok == null ? '<div class="muted small" style="color:var(--amber);font-weight:700">未確認</div>' : '') + '</div>';
      }).join('') +
      '<button class="btn block" id="gFinish" style="margin-top:14px">確認入分</button>';
    $$('[data-gr]', stage).forEach(function (b) {
      b.onclick = function () {
        var r = rows[+b.dataset.gr];
        if (b.dataset.v === 'blank') { r.ok = false; r.blank = true; r.heard = ''; }
        else { r.ok = b.dataset.v === '1'; r.blank = false; }
        renderGrading(rows, photoUrl);
      };
    });
    $('#gFinish', stage).onclick = function () {
      var pending = rows.filter(function (r) { return r.ok == null; }).length;
      if (pending) { toast('仲有 ' + pending + ' 題未確認，逐題撳對／錯／未作答先入分'); return; }
      var results = rows.map(function (r) {
        return { text: r.target, given: r.blank ? '' : (r.heard || ''), ok: !!r.ok,
          blank: !!r.blank, cause: r.ok ? 'correct' : (r.blank ? 'blank' : C.errorCause(r.target, r.heard || '')) };
      });
      var right = results.filter(function (r) { return r.ok; }).length;
      var score = results.length ? Math.round(right / results.length * 100) : 0;
      task.lastScore = score;
      results.forEach(function (r) {
        recordMastery(r.text, r.ok);
        if (!r.ok && !S.wrong.some(function (w) { return w.profile === S.activeProfile && w.text === r.text; })) {
          S.wrong.push({ id: C.uid('wrong'), profile: S.activeProfile, text: r.text, cause: r.cause,
            count: 1, streak: 0, addedAt: C.todayStr(), lastWrongAt: C.todayStr(), nextReview: C.addDays(C.todayStr(), 1), fromTask: task.title });
        }
      });
      logActivity('dictation', task.title + ' 改卷 ' + score); addStars(5 + right, '改卷完成'); save();
      go('score', { taskId: task.id, results: results, score: score });
    };
  }
  $('#gManual', root).onclick = function () {
    renderGrading(items.map(function (i) { return { target: i.text, heard: '', ok: null, confidence: null }; }), null);
  };
  $('#gPhoto', root).onclick = function () { $('#gFile', root).click(); };
  $('#gFile', root).onchange = function (e) {
    var f = e.target.files[0]; if (!f) return;
    var reader = new FileReader();
    reader.onload = function () {
      var dataUrl = reader.result;
      var stage = $('#gStage', root);
      var hasKey = !!activeByok();
      stage.innerHTML = '<img class="photo" src="' + dataUrl + '" alt="手寫默書相">' +
        '<div class="checkrow"><input type="checkbox" id="gConsent" style="width:28px;height:28px">' +
        '<div class="grow"><strong>我同意將呢張相傳去我設定嘅 AI 供應商辨識手寫</strong>' +
        '<div class="muted small">只傳呢張手寫默書相去你設定嘅供應商（例如 Agnes AI）；唔好傳私人或者兒童敏感資料相片。唔同意就用人手改卷，唔會傳相。' + (hasKey ? '' : '（⚠️ 未設定 AI Key，辨識用唔到）') + '</div></div></div>' +
        (hasKey ? '' : '<button class="btn ghost block" id="gGoKey" style="margin-bottom:10px">去設定 AI Key（免費）</button>') +
        '<button class="btn block" id="gAI">用自備 AI Key 辨識</button><p id="gStatus" class="muted"></p>';
      var ggk = $('#gGoKey', stage); if (ggk) ggk.onclick = goByokSettings;
      $('#gAI', stage).onclick = function () {
        var cfg = activeByok();
        var status = $('#gStatus', stage);
        if (!cfg) {
          status.innerHTML = '⚠️ 未設定 AI Key，所以辨識唔到。撳上面「去設定 AI Key」，或者改用人手改卷。';
          return;
        }
        if (!$('#gConsent', stage).checked) { status.textContent = '⚠️ 請先勾選同意格，先會傳相去你嘅 AI 供應商。'; $('#gConsent', stage).focus(); return; }
        $('#gAI', stage).disabled = true;
        status.textContent = '⏳ 辨識中…通常幾秒至半分鐘，請留喺呢頁。';
        byokVision(cfg,
          'This is a photo of handwritten dictation answers. Target words in order: ' +
          JSON.stringify(items.map(function (i) { return i.text; })) +
          '. For each target, read the handwritten answer. Reply ONLY JSON: ' +
          '{"rows":[{"target":"...","heard":"...","ok":true,"confidence":0.0}]}. ' +
          'If unreadable, heard="" and confidence low.',
          dataUrl).then(function (txt) {
          var parsed = parseAIJson(txt);
          if (!parsed || !parsed.rows) throw new Error('AI 有回覆但搵唔到辨識結果。請重新影清楚啲再試，或者用人手改卷。');
          var rows = items.map(function (item, i) {
            var r = parsed.rows[i] || {};
            var conf = typeof r.confidence === 'number' ? r.confidence : null;
            var heard = String(r.heard || '');
            /* Low confidence or unreadable: leave unconfirmed for a human,
               never auto-judge right or wrong. */
            var ok = (!heard || (conf != null && conf < 0.6)) ? null : !!r.ok;
            return { target: item.text, heard: heard, ok: ok, confidence: conf };
          });
          renderGrading(rows, dataUrl);
        }).catch(function (err) {
          $('#gAI', stage).disabled = false;
          status.innerHTML = '❌ 辨識失敗：' + esc(err.message || err) + '<br>可以重試，或者改用人手改卷。';
        });
      };
    };
    reader.readAsDataURL(f);
  };
};

/* ----- wrong book / review ----- */
VIEWS.wrong = function (root, p) {
  var mine = S.wrong.filter(function (w) { return w.profile === S.activeProfile; });
  var due = mine.filter(function (w) { return w.nextReview && w.nextReview <= C.todayStr(); });
  var html = backBtn() + '<h2>' + esc(t('wrongBook')) + '</h2>' +
    '<div class="card warm"><strong>待複習 ' + due.length + ' 個</strong> · 錯題本共 ' + mine.length + ' 個。' +
    '按 1／3／7／14／30 日間隔重溫，連續答啱會拉長間隔，唔扣星。</div>';
  if (due.length) html += '<button class="btn block" id="reviewNow">🔁 而家複習到期錯題</button>';
  if (!mine.length) html += '<div class="card" style="text-align:center">' + LAMB_SVG + '<p>錯題本係空嘅，做得好！繼續保持。</p></div>';
  var causes = {}; mine.forEach(function (w) { causes[w.cause] = 1; });
  html += '<div class="pills" id="wrongPills"><button class="pill on" data-wf="all">全部</button>' +
    '<button class="pill" data-wf="zh">中文</button><button class="pill" data-wf="en">英文</button>' +
    Object.keys(causes).map(function (c) {
      return '<button class="pill" data-wf="cause:' + esc(c) + '">' + esc(causeLabel(c)) + '</button>';
    }).join('') + '</div><div id="wrongList"></div>';
  root.innerHTML = html;
  bindBack(root);
  function drawWrong(f) {
    var list = mine.filter(function (w) {
      if (f === 'all') return true;
      if (f === 'zh') return !/^[A-Za-z]/.test(w.text);
      if (f === 'en') return /^[A-Za-z]/.test(w.text);
      return w.cause === f.slice(6);
    });
    $('#wrongList', root).innerHTML = list.length ? list.map(function (w) {
    var e = enrich(w.text);
    return '<div class="list-item"><div class="grow"><strong style="font-size:1.15rem">' + esc(w.text) + '</strong>' +
      '<div class="muted small">' + readingLine(e) + ' · 錯因：' + esc(causeLabel(w.cause)) +
      ' · 錯過 ' + (w.count || 1) + ' 次 · 下次複習 ' + esc(w.nextReview || '-') + '</div></div>' +
      '<button class="icon-btn" data-wplay="' + esc(w.text) + '" aria-label="播放">🔊</button>' +
      '<button class="icon-btn" data-wdel="' + w.id + '" aria-label="刪除">🗑️</button></div>';
    }).join('') : '<p class="muted">呢類暫時冇錯題，做得好！</p>';
    $$('[data-wplay]', root).forEach(function (b) { b.onclick = function () { speakItem(enrich(b.dataset.wplay), 'zh'); }; });
    $$('[data-wdel]', root).forEach(function (b) {
      b.onclick = function () {
        var removed = S.wrong.filter(function (w) { return w.id === b.dataset.wdel; })[0];
        confirmBox('刪除錯題？', '刪除「' + removed.text + '」之後可以即刻復原，唔使驚撳錯。', '刪除').then(function (ok) {
          if (!ok) return;
          S.wrong = S.wrong.filter(function (w) { return w.id !== b.dataset.wdel; }); save(); render();
          var m = modal('<h2>已刪除「' + esc(removed.text) + '」</h2><p>撳錯咗？可以復原返。</p>' +
            '<div class="row"><button class="btn ghost" id="undoNo">唔使喇</button>' +
            '<button class="btn" id="undoYes">復原</button></div>');
          $('#undoNo', m).onclick = closeModal;
          $('#undoYes', m).onclick = function () { S.wrong.push(removed); save(); closeModal(); render(); toast('已復原'); };
        });
      };
    });
  }
  drawWrong('all');
  $$('#wrongPills .pill', root).forEach(function (b) {
    b.onclick = function () {
      $$('#wrongPills .pill', root).forEach(function (x) { x.classList.remove('on'); });
      b.classList.add('on'); drawWrong(b.dataset.wf);
    };
  });
  var rn = $('#reviewNow', root);
  if (rn) rn.onclick = function () {
    var task = { id: C.uid('task'), profile: S.activeProfile, title: '錯題複習', subject: 'zh',
      date: C.todayStr(), joinReview: true, lastScore: null,
      items: due.map(function (w) { var e = enrich(w.text); e.id = C.uid('w'); e.selected = true; return e; }) };
    S.tasks.push(task); save(); go('dictate', { taskId: task.id });
  };
};

/* ----- countdown plan / calendar ----- */
VIEWS.plan = function (root, p) {
  var tasks = myTasks().slice().sort(function (a, b) { return a.date < b.date ? -1 : 1; });
  var task = p.taskId ? taskById(p.taskId) : tasks[0];
  var html = backBtn() + '<h2>倒數溫習計劃</h2>';
  if (!task) { root.innerHTML = html + '<p>未有任務，先建立默書任務。</p>'; bindBack(root); return; }
  var plan = C.countdownPlan(task.date, C.todayStr());
  html += '<label class="flabel">揀任務</label><select id="planTask">' +
    tasks.map(function (x) { return '<option value="' + x.id + '" ' + (x.id === task.id ? 'selected' : '') + '>' + esc(x.title) + '（' + esc(x.date) + '）</option>'; }).join('') + '</select>' +
    '<div class="card warm"><strong>' + esc(task.title) + '</strong> · ' + esc(fmtDate(task.date)) +
    (plan.daysLeft > 0 ? ' · 仲有 ' + plan.daysLeft + ' 日' : plan.daysLeft === 0 ? ' · 就係今日' : ' · 已過期') + '</div>' +
    plan.plan.map(function (step) {
      return '<div class="list-item" style="' + (step.state === 'today' ? 'background:#fff0d2;border-color:var(--gold)' : '') + '">' +
        '<span class="badge ' + (step.state === 'today' ? '' : 'soft') + ' noflex">D-' + step.offset + '</span>' +
        '<div class="grow"><strong>' + esc(step.label) + '</strong><div class="muted small">' + esc(fmtDate(step.date)) +
        (step.state === 'today' ? ' · 今日做' : step.state === 'past' ? ' · 已過' : '') + '</div></div>' +
        (step.state !== 'past' ? '<button class="btn teal small noflex" data-plan-go="' + step.offset + '">開始</button>' : '') + '</div>';
    }).join('') +
    '<h3>日曆</h3><div class="card">' + tasks.map(function (x) {
      return '<div class="list-item"><span class="badge soft noflex">' + esc(x.date) + '</span><div class="grow">' +
        esc(x.title) + '（' + esc(subjectLabel(x.subject)) + '）</div></div>';
    }).join('') + '</div>' +
    '<button class="btn ghost block" id="icsBtn">📅 匯出 .ics 日曆提醒</button>';
  root.innerHTML = html;
  bindBack(root);
  $('#planTask', root).onchange = function () { go('plan', { taskId: this.value }); };
  $$('[data-plan-go]', root).forEach(function (b) {
    b.onclick = function () {
      var off = +b.dataset.planGo;
      if (off === 0) go('dictate', { taskId: task.id });
      else if (off === 3) go('recognize', { taskId: task.id });
      else go('practice', { taskId: task.id });
    };
  });
  $('#icsBtn', root).onclick = function () {
    var lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Dictation Wordbook HK//EN'];
    tasks.forEach(function (x) {
      var d = x.date.replace(/-/g, '');
      lines.push('BEGIN:VEVENT', 'UID:' + x.id + '@dictation-wordbook-hk',
        'DTSTART;VALUE=DATE:' + d, 'SUMMARY:默書：' + x.title, 'END:VEVENT');
      C.reviewDates(x.date).forEach(function (rd, i) {
        lines.push('BEGIN:VEVENT', 'UID:' + x.id + '-r' + i + '@dictation-wordbook-hk',
          'DTSTART;VALUE=DATE:' + rd.replace(/-/g, ''), 'SUMMARY:複習：' + x.title, 'END:VEVENT');
      });
    });
    lines.push('END:VCALENDAR');
    downloadFile('dictation-calendar.ics', lines.join('\r\n'), 'text/calendar');
    toast('日曆檔已下載，可匯入手機日曆');
  };
};
function downloadFile(name, content, type) {
  var blob = content instanceof Blob ? content : new Blob([content], { type: type || 'text/plain;charset=utf-8' });
  var a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click();
  setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 800);
}


/* ----- mastery dashboard + parent weekly report ----- */
function masteryRows() {
  var today = C.todayStr();
  return Object.keys(S.mastery)
    .filter(function (k) { return k.indexOf(S.activeProfile + '|') === 0; })
    .map(function (k) {
      var m = S.mastery[k];
      return { text: k.split('|')[1], level: m.level || 0, right: m.right || 0,
        wrong: m.wrong || 0, streak: m.streak || 0, fam: C.familiarity(m),
        nextReview: m.nextReview || '', lastCause: m.lastCause || '',
        due: !!(m.nextReview && m.nextReview <= today && m.level < 3) };
    })
    .sort(function (x, y) { return (y.due - x.due) || (y.wrong - x.wrong) || (x.fam - y.fam); });
}
VIEWS.mastery = function (root) {
  var rows = masteryRows();
  var rep = C.weeklyReport(S, S.activeProfile, C.todayStr());
  var targeted = C.targetedWords(S.mastery, S.wrong, S.activeProfile, C.todayStr(), 10);
  var levelNames = ['新詞', '學習中', '要鞏固', '已掌握'];
  var counts = [0, 0, 0, 0];
  rows.forEach(function (r) { counts[Math.min(3, r.level)]++; });
  var html = backBtn() + '<h2>🌱 學習進度</h2>' +
    '<p class="muted">星只升唔跌，冇排名冇懲罰。呢度俾家長一眼睇明邊啲詞要跟進、幾時溫習。</p>' +
    '<p class="muted small">熟悉度點計：按答啱比例加連續答啱，再按練習次數加權——練得越多先越可信，答啱一次大約 33%，連續答啱三次約 60%，唔會一次就當掌握。</p>' +
    '<div class="grid4" style="grid-template-columns:1fr 1fr 1fr 1fr">' +
    levelNames.map(function (n, i) {
      return '<div class="card" style="margin:0;text-align:center"><strong style="font-size:1.5rem">' +
        counts[i] + '</strong><br><span class="small">' + n + '</span></div>';
    }).join('') + '</div>' +
    '<div class="card warm"><strong>今日到期溫習：' + rep.dueCount + ' 個詞</strong>' +
    '<p class="small" style="margin:.4em 0">按艾賓浩斯 1／3／7／14／30 日間隔，連續答啱會拉長間隔。</p>' +
    (targeted.length
      ? '<button class="btn block" id="mTarget">🎯 針對練習（到期＋常錯 ' + targeted.length + ' 詞）</button>'
      : '<p class="muted">暫時冇要針對練習嘅詞，做得好！可以學新範本。</p>') + '</div>';
  if (rep.causes.length) {
    var maxC = rep.causes[0].count;
    html += '<div class="card"><h3 style="margin-top:0">錯因統計</h3>' + rep.causes.map(function (c) {
      return '<div class="row" style="align-items:center;margin:6px 0"><span class="noflex" style="min-width:110px">' +
        esc(causeLabel(c.cause)) + '</span><div class="progress grow" style="margin:0"><i style="width:' +
        Math.round(c.count / maxC * 100) + '%"></i></div><strong class="noflex">' + c.count + ' 次</strong></div>';
    }).join('') + '<p class="muted small">針對練習會優先出呢啲錯因嘅詞。</p></div>';
  }
  html += '<h3>詞彙熟悉度</h3>' + (rows.length ? rows.slice(0, 30).map(function (r) {
    var e = enrich(r.text);
    return '<div class="list-item"><div class="grow"><strong style="font-size:1.1rem">' + esc(r.text) + '</strong> ' +
      '<span class="badge ' + (r.level >= 3 ? 'teal' : 'soft') + '">' + levelNames[Math.min(3, r.level)] + '</span>' +
      (r.due ? ' <span class="badge">今日到期</span>' : '') +
      '<div class="muted small">' + readingLine(e) + ' · 答啱 ' + r.right + ' · 答錯 ' + r.wrong +
      (r.lastCause ? ' · 最近錯因：' + esc(causeLabel(r.lastCause)) : '') +
      (r.nextReview ? ' · 下次溫習 ' + esc(fmtDate(r.nextReview)) : '') + '</div>' +
      '<div class="progress" style="margin:6px 0 0"><i style="width:' + r.fam + '%"></i></div></div>' +
      '<strong class="noflex">' + r.fam + '%</strong></div>';
  }).join('') : '<div class="card" style="text-align:center">' + LAMB_SVG +
    '<p>未有學習紀錄。揀個範本開始默書，進度會喺度出現。</p>' +
    '<button class="btn" id="mTpl">揀預設範本</button></div>') +
    '<div class="row" style="margin-top:14px"><button class="btn teal" id="mReport">🖨️ 家長一週報告（列印／PDF）</button></div>';
  root.innerHTML = html;
  bindBack(root);
  var mt = $('#mTarget', root);
  if (mt) mt.onclick = function () {
    var items = targeted.map(function (r) {
      var e = enrich(r.text); e.id = C.uid('w'); e.selected = true; return e;
    });
    var task = { id: C.uid('task'), profile: S.activeProfile, title: '針對練習（到期＋常錯）',
      subject: 'zh', date: C.todayStr(), joinReview: true, lastScore: null, items: items };
    S.tasks.push(task); save();
    go('practice', { taskId: task.id });
  };
  var mr = $('#mReport', root);
  if (mr) mr.onclick = function () { go('report'); };
  var mtpl = $('#mTpl', root);
  if (mtpl) mtpl.onclick = function () { go('templates'); };
};
VIEWS.report = function (root) {
  var rep = C.weeklyReport(S, S.activeProfile, C.todayStr());
  var next = rep.dueCount
    ? '今日有 ' + rep.dueCount + ' 個詞到期溫習，建議先做針對練習，唔使急住學新詞。'
    : (rep.topWrong.length
      ? '建議重溫常錯詞：' + rep.topWrong.slice(0, 3).map(function (w) { return w.text; }).join('、') + '，慢慢嚟。'
      : '進度穩定，可以揀下一課範本，或者休息下。');
  root.innerHTML = backBtn() + '<h2>🖨️ 家長一週報告</h2>' +
    '<p class="muted no-print">資料只存呢部裝置，列印或者儲存 PDF 由你決定，唔會自動上傳。</p>' +
    '<div class="card" id="reportCard" style="font-size:1.08rem;line-height:1.7">' +
    '<h2 style="margin-top:0">默書詞書小管家 · 一週報告</h2>' +
    '<p><strong>' + esc(profile().name) + '</strong> · ' + esc(fmtDate(rep.from)) + ' 至 ' + esc(fmtDate(rep.to)) + '</p>' +
    '<p>📅 練習日數：<strong>' + rep.practiceDays + ' 日</strong>（活動 ' + rep.activities + ' 次，默書 ' +
    rep.dictations + ' 次，練習 ' + rep.practices + ' 次）</p>' +
    '<p>📚 學過詞彙：<strong>' + rep.learned + ' 個</strong> · 已掌握 <strong>' + rep.mastered +
    ' 個</strong> · 學習中 ' + rep.learning + ' 個 · ⭐ ' + rep.stars + ' 粒星（只升唔跌）</p>' +
    '<h3>今週實際錯詞（' + (rep.weekWrong ? rep.weekWrong.length : 0) + ' 個）</h3>' +
    (rep.weekWrong && rep.weekWrong.length
      ? '<ul>' + rep.weekWrong.map(function (w) {
          return '<li><strong>' + esc(w.text) + '</strong>（錯 ' + w.count + ' 次' +
            (w.cause ? '，錯因：' + esc(causeLabel(w.cause)) : '') +
            (w.date ? '，' + esc(fmtDate(w.date)) : '') +
            (w.fromTask ? '，出自「' + esc(w.fromTask) + '」' : '') + '）</li>';
        }).join('') + '</ul>'
      : '<p>今週冇錯詞紀錄，做得好！</p>') +
    '<h3>常錯詞（累計）</h3>' + (rep.topWrong.length
      ? '<ul>' + rep.topWrong.map(function (w) {
          return '<li><strong>' + esc(w.text) + '</strong>（錯 ' + w.count + ' 次' +
            (w.cause ? '，錯因：' + esc(causeLabel(w.cause)) : '') + '）</li>';
        }).join('') + '</ul>'
      : '<p>今週冇常錯詞紀錄，做得好！</p>') +
    '<h3>錯因</h3><p>' + (rep.causes.length
      ? rep.causes.map(function (c) { return esc(causeLabel(c.cause)) + ' ' + c.count + ' 次'; }).join('、')
      : '暫時冇錯題紀錄') + '</p>' +
    '<h3>下一步建議</h3><p>' + esc(next) + '</p>' +
    '<p class="muted small">報告由本機紀錄生成，唔係學校成績，唔好同其他小朋友比較。</p></div>' +
    '<div class="row no-print"><button class="btn" id="repPrint">🖨️ 列印／儲存 PDF</button>' +
    '<button class="btn ghost" id="repShare">📤 分享摘要</button></div>' +
    '<p class="muted small no-print">撳列印後，喺列印畫面揀「儲存為 PDF」就可以存檔或者傳俾家人。</p>';
  bindBack(root, 'me');
  $('#repPrint', root).onclick = function () { window.print(); };
  $('#repShare', root).onclick = function () {
    var text = '《默書詞書小管家》一週報告（' + rep.from + ' 至 ' + rep.to + '）：練習 ' +
      rep.practiceDays + ' 日，學過 ' + rep.learned + ' 詞，已掌握 ' + rep.mastered + ' 詞，⭐' + rep.stars + '。' +
      (rep.weekWrong && rep.weekWrong.length ? '今週錯詞：' + rep.weekWrong.map(function (w) { return w.text; }).join('、') + '。' : '今週冇錯詞。');
    if (navigator.share) navigator.share({ title: '一週報告', text: text }).catch(function () {});
    else if (navigator.clipboard) navigator.clipboard.writeText(text).then(function () { toast('報告摘要已複製'); });
  };
};

/* ----- preset templates (incl. former graded packs, one taxonomy) ----- */
function tplItem(w) {
  var e = Object.assign(enrich(w.text), w);
  e.id = C.uid('w'); e.selected = true; return e;
}
function tplCardHTML(pack) {
  var stageLabel = pack.stage === 'KS1' ? '第一學習階段 小一至小三' : '第二學習階段 小四至小六';
  return '<div class="tpl-card ' + pack.subject + '" data-tplcard="' + pack.id + '">' +
    '<div class="row" style="align-items:flex-start"><div class="grow"><strong style="font-size:1.1rem">' + esc(pack.title) + '</strong>' +
    '<div class="tpl-tags"><span class="tag">' + esc(subjectLabel(pack.subject)) + '</span>' +
    '<span class="tag stage">' + esc(stageLabel) + '</span><span class="tag">' + esc(pack.grade) + ' 建議</span>' +
    '<span class="tag">' + esc(pack.theme) + '</span><span class="tag">' + pack.words.length +
    (pack.format === '句子默書' ? ' 句' : ' 詞') + '</span>' +
    '<span class="tag">' + esc(pack.level) + '</span>' +
    (pack.term ? '<span class="tag stage">' + esc(pack.term) + ' · 第 ' + pack.lesson + ' 課 · 建議第 ' + pack.week + ' 週</span>' : '') +
    (pack.format ? '<span class="tag">' + esc(pack.format) + '</span>' : '') +
    ((S.settings.tplDone || []).indexOf(pack.id) >= 0 ? '<span class="tag teal">✓ 做過</span>' : '') +
    '</div></div>' +
    (S.settings.mode === 'advanced' ? '<label class="checkrow noflex"><input type="checkbox" data-tplsel="' + pack.id + '"' + (window._tplSelected && window._tplSelected[pack.id] ? ' checked' : '') + ' style="width:28px;height:28px"><span class="small">批量揀</span></label>' : '') +
    '</div>' +
    '<div class="row" style="margin-top:8px">' +
    '<button class="btn ghost small" data-tplprev="' + pack.id + '">👀 預覽詞表</button>' +
    '<button class="btn small" data-tplstart="' + pack.id + '">✏️ 立即開始' + (pack.format === '句子默書' ? '句子默書' : '默書') + '</button></div>' +
    '<div class="tpl-words" id="tplw-' + pack.id + '">' +
    pack.words.map(function (w, i) {
      var strokeNote = w.kind === 'zh' ? (window.STROKES && window.STROKES[w.text[0]] ? ' · 有筆順動畫' : ' · 筆順未收錄，只描寫') : '';
      return '<div class="tpl-word"><span class="badge soft noflex">' + (i + 1) + '</span>' +
        '<div class="grow"><strong style="font-size:1.15rem">' + esc(w.text) + '</strong> ' +
        '<span class="muted small">' + readingLine(w) + (w.meaning ? ' · ' + esc(w.meaning) : '') + strokeNote + '</span>' +
        (w.example ? '<div class="muted small">' + esc(w.example) + (w.exampleZh ? ' ' + esc(w.exampleZh) : '') + '</div>' : '') +
        classTagsHTML(w, pack.subject, pack.grade) +
        (CLS && pack.subject !== 'en' && S.settings.mode === 'advanced' && !S.settings.elder
          ? '<div class="muted small">' + esc(CLS.zhDetail(w.text)) + '</div>' : '') + '</div>' +
        '<button class="icon-btn" data-tplplay="' + pack.id + ':' + i + '" aria-label="播放">🔊</button></div>';
    }).join('') +
    '<div class="row" style="margin-top:12px;flex-wrap:wrap">' +
    '<button class="btn" data-tplstart="' + pack.id + '">✏️ 立即開始默書</button>' +
    '<button class="btn ghost small" data-tpltask="' + pack.id + '">建立任務（改日期）</button>' +
    (pack.subject === 'en'
      ? '<button class="btn teal small" data-tpllearn="' + pack.id + '">四步學習</button>'
      : '<button class="btn teal small" data-tplpy="' + pack.id + '">拼音練習</button>') +
    '<button class="btn ghost small" data-tplbook="' + pack.id + '">加入詞書</button></div></div></div>';
}
VIEWS.templates = function (root) {
  var subj = S.settings.tplSubject || 'zh';
  var grade = S.settings.tplGrade || 'all';
  var theme = S.settings.tplTheme || 'all';
  var format = S.settings.tplFormat || 'all';
  var tplClass = S.settings.tplClass || '全部用字';
  var kind = 'edb';
  var tplShown = 12; /* paginate long template list: 12 cards at a time */
  window._tplSelected = window._tplSelected || {};
  function themesFor(s) {
    var seen = {};
    TPL.ALL.filter(function (p) { return p.subject === s; }).forEach(function (p) { seen[p.theme] = 1; });
    return Object.keys(seen);
  }
  root.innerHTML = backBtn() + '<h2>📚 預設默書範本</h2>' +
    '<p class="muted small">參考教育局《香港小學學習字詞表》學習階段同小學英文課程詞彙表主題編製，' +
    '原創選詞同例句，<strong>非教育局官方教材，未經官方認可</strong>。官方字詞表：' +
    '<a href="https://www.edbchinese.hk/lexlist" target="_blank" rel="noopener">edbchinese.hk/lexlist</a>。' +
    '唔使登入、唔使入 Key 就用到。</p>' +
    '<div class="seg" id="tplSubj">' +
    [['zh', '中文'], ['en', '英文'], ['py', '普通話拼音']].map(function (s) {
      return '<button data-s="' + s[0] + '" class="' + (subj === s[0] ? 'on' : '') + '">' + s[1] + '</button>';
    }).join('') + '</div>' +
    '<div class="pills" id="tplGrades"></div>' +
    (S.settings.mode === 'advanced'
      ? '<div class="pills" id="tplThemes"></div><div class="pills" id="tplFormats"></div>'
      : '<details class="fold"><summary>更多篩選（主題／格式，唔揀都得）</summary>' +
        '<div class="pills" id="tplThemes"></div><div class="pills" id="tplFormats"></div></details>') +
    (S.settings.mode === 'advanced' && !S.settings.elder
      ? '<p class="muted small" style="margin:.2em 0">🏷️ 按用字分類篩選（進階）：</p><div class="pills" id="tplClasses"></div>' : '') +
    '<div class="row" style="margin:10px 0;flex-wrap:wrap">' +
    '<button class="btn teal small" id="goClassify">🏷️ 按用字分類練習</button>' +
    '<button class="btn small" id="goPassage">📜 全句／全篇默書・範文庫</button></div>' +
    '<div id="tplSmart"></div>' +
    (S.settings.mode === 'advanced'
      ? '<div class="searchbar"><input type="text" id="tplSearch" placeholder="🔍 搜尋範本或詞彙…" aria-label="搜尋範本"></div>'
      : '<details class="fold"><summary>🔍 搜尋範本或詞彙</summary><div class="searchbar">' +
        '<input type="text" id="tplSearch" placeholder="打範本名或詞彙…" aria-label="搜尋範本"></div></details>') +
    '<div id="tplList"></div>' +
    (S.settings.mode === 'advanced'
      ? '<div id="tplBulkBar" style="position:sticky;bottom:calc(84px + env(safe-area-inset-bottom));z-index:40;background:#4a2c17;color:#fff3d9;border-radius:16px;padding:10px 12px;margin-top:14px;display:flex;gap:10px;align-items:center;box-shadow:0 6px 24px rgba(58,33,16,.35)">' +
        '<span id="tplSelCount" style="flex:1;font-weight:700">已揀 0 課</span>' +
        '<button class="btn teal" id="tplBulk">批量建立任務</button></div>' +
        '<p class="muted small">老師：勾選多課範本，批量掣固定喺底部，唔使碌到底；列印同成績喺教師區。</p>' : '') +
    '<details class="fold"><summary>常用詞參考包（舊分級詞庫包）</summary>' +
    '<p class="muted small">呢啲係常用詞參考包，唔係按教育局階段編嘅範本，所以分開收喺呢度，唔同上面範本混淆。</p>' +
    '<div id="packList"></div></details>';
  bindBack(root);
  function drawPills() {
    $('#tplGrades', root).innerHTML = [['all', '全部年級'], ['KS1', '小一至小三'], ['KS2', '小四至小六'],
      ['P1', 'P1'], ['P2', 'P2'], ['P3', 'P3'], ['P4', 'P4'], ['P5', 'P5'], ['P6', 'P6']].map(function (g) {
      return '<button class="pill' + (grade === g[0] ? ' on' : '') + '" data-g="' + g[0] + '">' + g[1] + '</button>';
    }).join('');
    $('#tplThemes', root).innerHTML = '<button class="pill' + (theme === 'all' ? ' on' : '') + '" data-th="all">全部主題</button>' +
      themesFor(subj).map(function (th) {
        return '<button class="pill' + (theme === th ? ' on' : '') + '" data-th="' + esc(th) + '">' + esc(th) + '</button>';
      }).join('');
    $$('#tplGrades .pill', root).forEach(function (b) {
      b.onclick = function () { grade = b.dataset.g; tplShown = 12; S.settings.tplGrade = grade; save(); drawPills(); drawList(); };
    });
    $$('#tplThemes .pill', root).forEach(function (b) {
      b.onclick = function () { theme = b.dataset.th; tplShown = 12; S.settings.tplTheme = theme; save(); drawPills(); drawList(); };
    });
    $('#tplFormats', root).innerHTML = [['all', '全部格式'], ['詞語默書', '詞語默書'],
      ['句子默書', '句子默書'], ['拼音默書', '拼音默書'], ['英文串字＋意思', '英文串字＋意思'],
      ['listen', '👂 聽默（只聽唔睇）']].map(function (f) {
      return '<button class="pill' + (format === f[0] ? ' on' : '') + '" data-fmt="' + f[0] + '">' + f[1] + '</button>';
    }).join('');
    $$('#tplFormats .pill', root).forEach(function (b) {
      b.onclick = function () { format = b.dataset.fmt; tplShown = 12; S.settings.tplFormat = format; save(); drawPills(); drawList(); };
    });
    var clsBox = $('#tplClasses', root);
    if (clsBox && CLS) {
      clsBox.innerHTML = CLS.CLASSES[subj].map(function (c) {
        return '<button class="pill' + (tplClass === c ? ' on' : '') + '" data-cls="' + esc(c) + '">' + esc(c) + '</button>';
      }).join('');
      $$('#tplClasses .pill', root).forEach(function (b) {
        b.onclick = function () { tplClass = b.dataset.cls; tplShown = 12; S.settings.tplClass = tplClass; save(); drawPills(); drawList(); };
      });
    }
    drawSmart();
  }
  function smartWords(kind) {
    if (kind === 'due') {
      return dueReviewWords().slice(0, 10).map(function (t) { return enrich(t); });
    }
    if (kind === 'wrong') {
      return C.targetedWords(S.mastery, S.wrong, S.activeProfile, C.todayStr(), 10)
        .map(function (r) { return enrich(r.text); });
    }
    var packs = TPL.ALL.filter(function (p) {
      return p.subject === subj && p.format !== '句子默書' &&
        (grade === 'all' || p.grade === grade || p.stage === grade);
    });
    var words = [];
    packs.forEach(function (p) {
      if (kind === 'sprint' && p.level === '基礎') return;
      p.words.forEach(function (w) { words.push(w); });
    });
    var seen = {}, uniq = [];
    C.shuffle(words).forEach(function (w) {
      var k = w.text.toLowerCase();
      if (!seen[k]) { seen[k] = 1; uniq.push(w); }
    });
    return uniq.slice(0, 10);
  }
  function drawSmart() {
    var box = $('#tplSmart', root);
    if (!box) return;
    var done = S.settings.tplDone || [];
    var nextPack = null;
    if (true) {
      nextPack = TPL.ALL.filter(function (p) {
        return p.subject === subj && p.format !== '句子默書' &&
          (grade === 'all' || p.grade === grade || p.stage === grade) &&
          done.indexOf(p.id) < 0;
      })[0] || null;
    }
    box.innerHTML = (nextPack
      ? '<div class="card today-hero" style="padding:14px"><strong style="font-size:1.15rem">⭐ 推薦下一課：' + esc(nextPack.title) + '</strong>' +
        '<div class="muted small">' + esc(nextPack.grade) + ' · ' + esc(nextPack.theme) + ' · ' + nextPack.words.length + ' 詞（記住你揀嘅年級）</div>' +
        '<button class="btn block" data-nextpack="' + nextPack.id + '" style="margin-top:8px">✏️ 立即開始呢課默書</button></div>' : '') +
      (S.settings.mode === 'advanced' || S.settings.elder ? '' : '<details class="fold"><summary>🧠 智能溫習包（溫習／衝刺／錯題，唔揀都得）</summary>') +
      '<div class="card warm"><strong>🧠 智能溫習包（自動生成）</strong>' +
      '<p class="small" style="margin:.4em 0">溫習包混合之前課詞，衝刺包揀進階挑戰詞，錯題包跟你嘅錯題同到期溫習。</p>' +
      '<div class="row" style="flex-wrap:wrap">' +
      '<button class="btn teal small" data-smart="review">🔁 溫習包</button>' +
      '<button class="btn teal small" data-smart="sprint">🚀 測驗前衝刺包</button>' +
      '<button class="btn teal small" data-smart="wrong">🔖 錯題重溫包</button>' +
      '<button class="btn teal small" data-smart="due">⏰ 到期溫習包</button></div>' +
      (S.settings.mode === 'advanced' && !S.settings.elder && CLS
        ? '<p class="small" style="margin:.6em 0 .2em"><strong>🏷️ 用字分類專題包：</strong></p><div class="pills">' +
          CLS.CLASSES[subj].filter(function (c) { return c !== '全部用字'; }).map(function (c) {
            return '<button class="pill" data-clspack="' + esc(c) + '">' + esc(c) + '專題</button>';
          }).join('') + '</div>' : '') +
      (nextPack ? '<p style="margin:.6em 0 0"><strong>👵 推薦下一課：' + esc(nextPack.title) + '</strong>（' +
        esc(nextPack.term || '') + ' · 第 ' + nextPack.lesson + ' 課） ' +
        '<button class="btn small" data-nextpack="' + nextPack.id + '">開始呢課</button></p>' : '') +
      '</div>' + (S.settings.mode === 'advanced' || S.settings.elder ? '' : '</details>');
    $$('[data-smart]', box).forEach(function (b) {
      b.onclick = function () {
        var words = smartWords(b.dataset.smart);
        if (!words.length) { toast(b.dataset.smart === 'wrong' ? '暫時冇錯題，做得好！' : '呢個篩選暫時冇詞，試下全部年級'); return; }
        var names = { review: '溫習包', sprint: '測驗前衝刺包', wrong: '錯題重溫包', due: '到期溫習包' };
        var task = { id: C.uid('task'), profile: S.activeProfile,
          title: names[b.dataset.smart] + '默書', subject: subj === 'py' ? 'zh' : subj,
          date: C.todayStr(), joinReview: true, lastScore: null,
          items: words.map(function (w) { var e = Object.assign(enrich(w.text), w); e.id = C.uid('w'); e.selected = true; return e; }) };
        S.tasks.push(task); logActivity('create-task', task.title); save();
        go('dictate', { taskId: task.id });
      };
    });
    $$('[data-clspack]', box).forEach(function (b) {
      b.onclick = function () {
        var cls = b.dataset.clspack, seen = {}, words = [];
        TPL.ALL.filter(function (pk) { return pk.subject === subj && pk.format !== '句子默書'; })
          .forEach(function (pk) { pk.words.forEach(function (w) {
            if (CLS.matchClass(w, subj, cls, pk.grade) && !seen[w.text]) { seen[w.text] = 1; words.push(w); }
          }); });
        words = C.shuffle(words).slice(0, 10);
        if (!words.length) { toast('呢個分類暫時冇詞'); return; }
        var task = { id: C.uid('task'), profile: S.activeProfile, title: cls + '專題默書',
          subject: subj === 'py' ? 'zh' : subj, date: C.todayStr(), joinReview: true, lastScore: null,
          items: words.map(function (w) { var e = Object.assign(enrich(w.text), w); e.id = C.uid('w'); e.selected = true; return e; }) };
        S.tasks.push(task); logActivity('create-task', task.title); save();
        go('dictate', { taskId: task.id });
      };
    });
    var nb = $('[data-nextpack]', box);
    if (nb) nb.onclick = function () {
      var pack = packById(nb.dataset.nextpack);
      if (pack) startPack(pack);
    };
  }
  function startPack(pack) {
    if (!S.settings.tplDone) S.settings.tplDone = [];
    if (S.settings.tplDone.indexOf(pack.id) < 0) S.settings.tplDone.push(pack.id);
    var task = { id: C.uid('task'), profile: S.activeProfile, title: pack.title + ' 默書',
      subject: pack.subject, date: C.todayStr(), joinReview: true, lastScore: null,
      items: pack.words.map(tplItem) };
    S.tasks.push(task); logActivity('create-task', task.title); save();
    go('dictate', { taskId: task.id });
  }
  function filtered() {
    var q = ($('#tplSearch', root).value || '').trim().toLowerCase();
    return TPL.ALL.filter(function (p) {
      if (p.subject !== subj) return false;
      if (grade === 'KS1' || grade === 'KS2') { if (p.stage !== grade) return false; }
      else if (grade !== 'all' && p.grade !== grade) return false;
      if (theme !== 'all' && p.theme !== theme) return false;
      if (format === 'listen') { /* listen-only dictation works for every pack */ }
      else if (format !== 'all' && p.format !== format) return false;
      if (S.settings.mode === 'advanced' && CLS && tplClass !== '全部用字' &&
        !p.words.some(function (w) { return CLS.matchClass(w, subj, tplClass, p.grade); })) return false;
      if (q && (p.title + p.theme + p.words.map(function (w) { return w.text; }).join(' ')).toLowerCase().indexOf(q) < 0) return false;
      return true;
    });
  }
  function packById(id) { return TPL.ALL.filter(function (p) { return p.id === id; })[0]; }
  function drawList() {
    var list = filtered();
    var page = list.slice(0, tplShown);
    $('#tplList', root).innerHTML = list.length
      ? '<p class="muted small" style="margin:.4em 0">共 ' + list.length + ' 課，而家顯示頭 ' + page.length + ' 課</p>' +
        page.map(tplCardHTML).join('') +
        (list.length > page.length
          ? '<button class="btn ghost block" id="tplMore" style="margin-top:10px">載入更多（仲有 ' + (list.length - page.length) + ' 課）</button>' : '')
      : '<div class="card" style="text-align:center">' + LAMB_SVG + '<p>呢個篩選暫時冇範本。試下揀「全部年級」或者其他主題。</p></div>';
    var more = $('#tplMore', root);
    if (more) more.onclick = function () { tplShown += 12; drawList(); };
    bindCards(); updateSelCount();
  }
  function updateSelCount() {
    var el = $('#tplSelCount', root);
    if (el) el.textContent = '已揀 ' + Object.keys(window._tplSelected || {}).length + ' 課';
  }
  function bindCards() {
    $$('[data-tplsel]', root).forEach(function (c) {
      c.onchange = function () {
        if (c.checked) window._tplSelected[c.dataset.tplsel] = 1;
        else delete window._tplSelected[c.dataset.tplsel];
        updateSelCount();
      };
    });
    $$('[data-tplprev]', root).forEach(function (b) {
      b.onclick = function () {
        var box = $('#tplw-' + b.dataset.tplprev, root);
        box.classList.toggle('open');
        b.textContent = box.classList.contains('open') ? '收起詞表' : '👀 預覽詞表';
      };
    });
    $$('[data-tplplay]', root).forEach(function (b) {
      b.onclick = function () {
        var parts = b.dataset.tplplay.split(':');
        var pack = packById(parts[0]);
        speakItem(pack.words[+parts[1]], pack.subject === 'py' ? 'zh' : pack.subject);
      };
    });
    $$('[data-tplstart]', root).forEach(function (b) {
      b.onclick = function () { startPack(packById(b.dataset.tplstart)); };
    });
    $$('[data-tpltask]', root).forEach(function (b) {
      b.onclick = function () {
        var pack = packById(b.dataset.tpltask);
        saveTask({ title: pack.title + ' 默書', subject: pack.subject,
          date: C.todayStr(), joinReview: true }, pack.words);
      };
    });
    $$('[data-tplbook]', root).forEach(function (b) {
      b.onclick = function () {
        var pack = packById(b.dataset.tplbook);
        var book = { id: C.uid('book'), profile: S.activeProfile, title: pack.title,
          cover: Math.floor(Math.random() * 6), words: pack.words.map(tplItem) };
        S.books.push(book); save(); toast('已加入詞書'); go('book', { id: book.id });
      };
    });
    $$('[data-tpllearn]', root).forEach(function (b) {
      b.onclick = function () {
        var pack = packById(b.dataset.tpllearn);
        var fakeBook = { id: '_tpl', title: pack.title, words: pack.words.map(tplItem) };
        fourStep(root, fakeBook.words, 'en', null, fakeBook);
      };
    });
    $$('[data-tplpy]', root).forEach(function (b) {
      b.onclick = function () {
        var pack = packById(b.dataset.tplpy);
        pinyinQuiz(root, pack.words.map(tplItem), null, null);
      };
    });
  }
  $$('#tplSubj button', root).forEach(function (b) {
    b.onclick = function () {
      subj = b.dataset.s; theme = 'all'; tplClass = '全部用字'; tplShown = 12;
      S.settings.tplSubject = subj; S.settings.tplTheme = 'all'; S.settings.tplClass = tplClass; save();
      $$('#tplSubj button', root).forEach(function (x) { x.classList.toggle('on', x === b); });
      drawPills(); drawList();
    };
  });
  $('#tplSearch', root).oninput = function () { tplShown = 12; drawList(); };
  var gc = $('#goClassify', root); if (gc) gc.onclick = function () { go('classify'); };
  var gp = $('#goPassage', root); if (gp) gp.onclick = function () { go('passage'); };
  var bulk = $('#tplBulk', root);
  if (bulk) bulk.onclick = function () {
    var ids = Object.keys(window._tplSelected || {});
    if (!ids.length) { toast('請先勾選最少一課範本'); return; }
    ids.forEach(function (id, i) {
      var pack = packById(id);
      S.tasks.push({ id: C.uid('task'), profile: S.activeProfile, title: pack.title + ' 默書',
        subject: pack.subject, date: C.addDays(C.todayStr(), 3 + i), joinReview: true,
        lastScore: null, items: pack.words.map(tplItem) });
    });
    window._tplSelected = {};
    save(); toast('已批量建立 ' + ids.length + ' 個任務'); go('home');
  };
  /* former graded packs, folded under the same taxonomy */
  $('#packList', root).innerHTML = DATA.PACKS.map(function (pack) {
    return '<div class="list-item"><div class="grow"><strong>' + esc(pack.name) + '</strong>' +
      '<div class="muted small">' + esc(pack.grade) + ' · ' + pack.words.length + ' 詞 · 常用詞參考包</div></div>' +
      '<button class="btn teal small noflex" data-pack="' + pack.id + '">預覽加入</button></div>';
  }).join('');
  $$('[data-pack]', root).forEach(function (b) {
    b.onclick = function () {
      var pack = DATA.PACKS.filter(function (x) { return x.id === b.dataset.pack; })[0];
      var m = modal('<h2>' + esc(pack.name) + '</h2><p class="muted">勾選要加入嘅詞（預設全選）。</p>' +
        '<div style="max-height:40vh;overflow:auto">' + pack.words.map(function (w, i) {
          var e = enrich(w);
          return '<label class="checkrow"><input type="checkbox" data-pw="' + i + '" checked style="width:26px;height:26px">' +
            '<span class="grow"><strong>' + esc(w) + '</strong> <span class="muted small">' + readingLine(e) +
            (e.meaning ? ' · ' + esc(e.meaning) : '') + '</span></span></label>';
        }).join('') + '</div>' +
        '<div class="row" style="margin-top:12px"><button class="btn ghost" id="pkBook">加入詞書</button>' +
        '<button class="btn" id="pkTask">建立默書任務</button></div>');
      function chosen() {
        return $$('[data-pw]', m).filter(function (c) { return c.checked; }).map(function (c) { return pack.words[+c.dataset.pw]; });
      }
      $('#pkTask', m).onclick = function () {
        var words = chosen(); if (!words.length) { toast('請揀最少一個詞'); return; }
        closeModal();
        saveTask({ title: pack.name + ' 默書', subject: pack.subject,
          date: C.todayStr(), joinReview: true }, words);
      };
      $('#pkBook', m).onclick = function () {
        var words = chosen(); if (!words.length) { toast('請揀最少一個詞'); return; }
        var book = { id: C.uid('book'), profile: S.activeProfile, title: pack.name, cover: Math.floor(Math.random() * 6),
          words: words.map(function (w) { var e = enrich(w); e.id = C.uid('w'); e.selected = true; return e; }) };
        S.books.push(book); save(); closeModal(); toast('已加入詞書'); go('book', { id: book.id });
      };
    };
  });
  drawPills(); drawList();
};
VIEWS.packs = VIEWS.templates;

/* ----- use-character classification practice ----- */
function classTagsHTML(w, subject, grade) {
  if (!window.DWB_CLASSIFY || S.settings.elder) return '';
  var tags = CLS.tagsFor(w, subject, grade);
  var show = S.settings.mode === 'advanced' ? tags : tags.slice(0, 2);
  if (!show.length) return '';
  return '<div class="tpl-tags">' + show.map(function (t) {
    return '<span class="tag cls">' + esc(t) + '</span>';
  }).join('') + '</div>';
}
VIEWS.classify = function (root) {
  var types = [
    ['similar', '👀 形近字辨別', '睇部首分清形近字'],
    ['homophone', '👂 同音字揀字', '同音唔同字，睇意思揀'],
    ['polyphone', '🔀 多音字讀音', '同一個字唔同讀音'],
    ['radical', '🧩 部首配對', '認部首知字義'],
    ['enphonics', '🔤 英文 Phonics', 'silent e、雙字母、短母音'],
    ['pyconfuse', '🗣️ 拼音易混音', '平翹舌、前後鼻音、n/l']
  ];
  root.innerHTML = backBtn() + '<h2>🏷️ 按用字分類練習</h2>' +
    '<p class="muted">答錯唔扣星，會講明分別，慢慢嚟。</p>' +
    '<div class="grid2">' + types.map(function (t) {
      return '<div class="entry" data-cls="' + t[0] + '"><span class="ic">' + t[1].split(' ')[0] + '</span>' +
        t[1].slice(2) + '<div class="muted small">' + t[2] + '</div></div>';
    }).join('') + '</div><div id="clsQuiz"></div>';
  bindBack(root, 'templates');
  function shuffle(a) { return C.shuffle ? C.shuffle(a.slice()) : a.slice().sort(function () { return Math.random() - 0.5; }); }
  function makeQuestions(kind) {
    var qs = [];
    if (kind === 'similar') {
      shuffle(CLS.SIMILAR).slice(0, 8).forEach(function (g) {
        var chars = g[0].split('');
        var target = chars[Math.floor(Math.random() * chars.length)];
        var info = CLS.charInfo(target);
        if (!info.radical) return;
        qs.push({ q: '邊個字嘅部首係「' + info.radical + '」？', options: shuffle(chars),
          answer: target, why: g[1] });
      });
    } else if (kind === 'homophone') {
      shuffle(CLS.HOMOPHONE).slice(0, 8).forEach(function (g) {
        var chars = g[0].split('');
        var others = shuffle(CLS.HOMOPHONE.filter(function (x) { return x !== g; }))
          .slice(0, 2).map(function (x) { return x[0][0]; });
        qs.push({ q: '邊一組全部都係同音字？', options: shuffle([g[0]].concat(others.map(function (o) { return o + chars[1]; }))),
          answer: g[0], why: g[1] });
      });
    } else if (kind === 'polyphone') {
      shuffle(Object.keys(CLS.POLYPHONE)).slice(0, 8).forEach(function (ch) {
        var parts = CLS.POLYPHONE[ch].split('／').map(function (p) {
          var m = p.trim().match(/^([a-zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜü]+)\s+(.+)$/);
          return m ? { py: m[1], word: m[2] } : null;
        }).filter(Boolean);
        if (parts.length < 2) return;
        var pick = parts[Math.floor(Math.random() * parts.length)];
        qs.push({ q: '「' + pick.word + '」入面嘅「' + ch + '」讀邊個音？',
          options: shuffle(parts.map(function (p) { return p.py; })),
          answer: pick.py, why: '「' + ch + '」係多音字：' + CLS.POLYPHONE[ch] });
      });
    } else if (kind === 'radical') {
      var words = [];
      TPL.ZH.forEach(function (p) { p.words.forEach(function (w) { words.push(w.text); }); });
      shuffle(words).slice(0, 30).forEach(function (w) {
        if (qs.length >= 8) return;
        var ch = w[0], info = CLS.charInfo(ch);
        if (!info.radical) return;
        var others = shuffle(['氵','扌','言','木','口','日','忄','糹','足','目'].filter(function (r) { return r !== info.radical; })).slice(0, 3);
        qs.push({ q: '「' + w + '」嘅「' + ch + '」部首係邊個？',
          options: shuffle([info.radical].concat(others)), answer: info.radical,
          why: CLS.zhDetail(ch) });
      });
    } else if (kind === 'enphonics') {
      var ewords = [];
      TPL.EN.forEach(function (p) { p.words.forEach(function (w) { ewords.push(w); }); });
      shuffle(ewords).slice(0, 40).forEach(function (w) {
        if (qs.length >= 8) return;
        var tags = CLS.enPhonics(w.text);
        if (!tags.length) return;
        var all = ['silent e 長母音','雙字母組合','母音組合','雙寫字母','不發音字母','短母音'];
        var others = shuffle(all.filter(function (t) { return tags.indexOf(t) < 0; })).slice(0, 3);
        qs.push({ q: '英文詞「' + w.text + '」屬於邊種拼讀規律？',
          options: shuffle([tags[0]].concat(others)), answer: tags[0],
          why: w.text + ' ' + (w.phonetic || '') + ' ' + (w.meaning || '') + '，規律：' + tags.join('、') });
      });
    } else if (kind === 'pyconfuse') {
      var pwords = [];
      TPL.PY.forEach(function (p) { p.words.forEach(function (w) { pwords.push(w); }); });
      shuffle(pwords).slice(0, 40).forEach(function (w) {
        if (qs.length >= 8) return;
        var tags = CLS.pyTags(w.text, w.pinyin);
        var focus = tags.filter(function (t) { return ['平舌音','翹舌音','前鼻音','後鼻音','n/l 易混'].indexOf(t) >= 0; });
        if (!focus.length) return;
        var all2 = ['平舌音','翹舌音','前鼻音','後鼻音','n/l 易混'];
        var others = shuffle(all2.filter(function (t) { return focus.indexOf(t) < 0; })).slice(0, 3);
        qs.push({ q: '「' + w.text + '」（' + w.pinyin + '）有邊種易混音？',
          options: shuffle([focus[0]].concat(others)), answer: focus[0],
          why: w.text + ' ' + w.pinyin + '：' + tags.join('、') });
      });
    }
    return qs.slice(0, 8);
  }
  $$('[data-cls]', root).forEach(function (b) {
    b.onclick = function () {
      var qs = makeQuestions(b.dataset.cls), idx = 0, right = 0;
      var box = $('#clsQuiz', root);
      function drawQ() {
        if (idx >= qs.length) {
          addStars(5, '分類練習完成'); save();
          box.innerHTML = '<div class="card warm" style="text-align:center"><h2>做得好 🌻</h2>' +
            '<p>今次答啱咗 ' + right + ' 題，共 ' + qs.length + ' 題。星只升唔跌，休息下再玩啦。</p></div>';
          box.scrollIntoView({ behavior: 'smooth' });
          return;
        }
        var q = qs[idx];
        box.innerHTML = '<div class="card"><p class="muted small">第 ' + (idx + 1) + ' 題 / 共 ' + qs.length + ' 題</p>' +
          '<h3>' + esc(q.q) + '</h3>' +
          q.options.map(function (o) { return '<button class="opt" data-opt="' + esc(o) + '">' + esc(o) + '</button>'; }).join('') +
          '<div id="clsWhy"></div></div>';
        box.scrollIntoView({ behavior: 'smooth' });
        $$('[data-opt]', box).forEach(function (btn) {
          btn.onclick = function () {
            var ok = btn.dataset.opt === q.answer;
            if (ok) right++;
            $$('[data-opt]', box).forEach(function (x) {
              x.disabled = true;
              if (x.dataset.opt === q.answer) x.classList.add('right');
              else if (x === btn) x.classList.add('wrong');
            });
            $('#clsWhy', box).innerHTML = '<p>' + (ok ? '✅ 答啱喇！' : '唔緊要，睇下分別：') + esc(q.why) + '</p>' +
              '<button class="btn" id="clsNext">下一題 ›</button>';
            $('#clsNext', box).onclick = function () { idx++; drawQ(); };
          };
        });
      }
      if (!qs.length) { toast('呢類暫時未有題目'); return; }
      drawQ();
    };
  });
};

/* ----- whole-sentence / whole-passage dictation ----- */
function passageStore() {
  if (!S.passages) S.passages = [];
  if (!S.passageProgress) S.passageProgress = {};
  return S.passages;
}
VIEWS.passage = function (root, p) {
  p = p || {};
  var elder = S.settings.elder;
  if (p.id || p.custom) { passageSession(root, p); return; }
  var cat = S.settings.psCat || '全部';
  var cats = ['全部','短文','詩','詞','古文','名句','英文詩'];
  var all = PSG.PASSAGES.concat(passageStore());
  var list = all.filter(function (x) { return cat === '全部' || (x.category || '短文') === cat; });
  root.innerHTML = backBtn() + '<h2>📜 全句／全篇默書</h2>' +
    '<p class="muted">成句成篇咁默：聽寫、背默、填空默三種模式。範本短文同範文原文屬公用領域，白話大意原創，<strong>非官方教材</strong>。' +
    (elder ? '嫲嫲撳開始就得，App 會逐句代讀，寫完逐句大字對答案。' : '') + '</p>' +
    '<div class="pills" id="psCats">' + cats.map(function (c) {
      return '<button class="pill' + (cat === c ? ' on' : '') + '" data-cat="' + c + '">' + c + '</button>';
    }).join('') + '</div>' +
    '<div class="card warm"><h3>✏️ 自己貼全文</h3>' +
    '<input type="text" id="psTitle" placeholder="標題（例如：木蘭辭第一段）">' +
    '<textarea id="psText" placeholder="貼上全句或全篇文字，系統會自動分句分段，標點保留。" style="margin-top:10px"></textarea>' +
    '<div class="row" style="margin-top:10px"><button class="btn" id="psCustom">用呢篇開始默書</button>' +
    '<button class="btn ghost" id="psPhoto">📷 影相 OCR 入全文</button></div>' +
    '<p class="muted small">影相要自備 AI Key 並逐次同意，校對後先開始；唔用 AI 可以直接貼字。</p></div>' +
    '<div id="psList">' + list.map(function (x) {
      var sents = PSG.splitPassage(x.text);
      var prog = (S.passageProgress || {})[x.id];
      return '<div class="tpl-card"><strong style="font-size:1.1rem">' + esc(x.title) + '</strong>' +
        '<div class="tpl-tags"><span class="tag">' + esc(x.category || '短文') + '</span>' +
        '<span class="tag">' + esc(x.grade || '') + ' 建議</span><span class="tag">' + esc(x.level || '') + '</span>' +
        (x.author ? '<span class="tag stage">' + esc(x.dynasty || '') + ' · ' + esc(x.author) + '</span>' : '') +
        '<span class="tag">' + sents.length + ' 句</span>' +
        (prog && prog.done < sents.length ? '<span class="tag teal">續默：第 ' + (prog.done + 1) + ' 句</span>' : '') +
        '</div><p class="muted small">' + esc(x.text.slice(0, 60)) + '…</p>' +
        '<div class="row"><button class="btn small" data-ps="' + esc(x.id) + '">開始默書</button>' +
        '<button class="btn ghost small" data-psprint="' + esc(x.id) + '">🖨️ 列印默書紙</button></div></div>';
    }).join('') + '</div>';
  bindBack(root, 'templates');
  $$('#psCats .pill', root).forEach(function (b) {
    b.onclick = function () { S.settings.psCat = b.dataset.cat; save(); render(); };
  });
  $$('[data-ps]', root).forEach(function (b) {
    b.onclick = function () { go('passage', { id: b.dataset.ps }); };
  });
  $$('[data-psprint]', root).forEach(function (b) {
    b.onclick = function () {
      var x = all.filter(function (y) { return y.id === b.dataset.psprint; })[0];
      if (x) printPassage(x);
    };
  });
  $('#psCustom', root).onclick = function () {
    var text = $('#psText', root).value.trim();
    if (!text) { toast('先貼上全文啦'); return; }
    var item = { id: C.uid('ps'), subject: /[\u4e00-\u9fff]/.test(text) ? 'zh' : 'en',
      grade: '', title: $('#psTitle', root).value.trim() || '自訂全篇默書',
      level: '自訂', category: '短文', text: text, pinyin: '', jyutping: '', keywords: [], custom: true };
    passageStore().unshift(item); save();
    go('passage', { id: item.id });
  };
  $('#psPhoto', root).onclick = function () { go('create', { mode: 'photo', capture: true }); };
};
function printPassage(x) {
  var sents = PSG.splitPassage(x.text);
  var m = modal('<h2>🖨️ ' + esc(x.title) + '</h2>' +
    '<div class="seg" id="psPrintMode"><button data-pm="grid" class="on">格仔紙</button>' +
    '<button data-pm="line">橫線紙</button><button data-pm="answer">答案紙（大字）</button></div>' +
    '<div id="psPrintBody" style="margin-top:14px"></div>' +
    '<div class="row no-print" style="margin-top:12px"><button class="btn" id="psDoPrint">列印／儲存 PDF</button>' +
    '<button class="btn ghost" id="psClosePrint">關閉</button></div>');
  function draw(mode) {
    var body = $('#psPrintBody', m);
    if (mode === 'answer') {
      body.innerHTML = '<h3>' + esc(x.title) + '（答案）</h3>' +
        x.text.split(/\n+/).map(function (para) {
          return '<p style="font-size:1.5rem;line-height:2">' + esc(para) + '</p>';
        }).join('') + (x.gloss ? '<p class="muted">白話大意：' + esc(x.gloss) + '</p>' : '');
    } else if (mode === 'line') {
      body.innerHTML = '<h3>' + esc(x.title) + ' 全篇默書</h3><p>姓名：＿＿＿＿＿＿ 日期：＿＿＿＿＿＿</p>' +
        sents.map(function (s, i) {
          return '<p>第 ' + (i + 1) + ' 句</p>' +
            '<div style="border-bottom:2px solid #999;height:52px"></div>'.repeat(Math.max(1, Math.ceil(s.text.length / 18)));
        }).join('');
    } else {
      body.innerHTML = '<h3>' + esc(x.title) + ' 全篇默書</h3><p>姓名：＿＿＿＿＿＿ 日期：＿＿＿＿＿＿</p>' +
        sents.map(function (s, i) {
          var cells = '';
          for (var k = 0; k < s.text.replace(/[，。！？、；：「」\s]/g, '').length; k++)
            cells += '<span class="tian-print"></span>';
          return '<p>第 ' + (i + 1) + ' 句</p><div>' + cells + '</div>';
        }).join('');
    }
  }
  draw('grid');
  $$('#psPrintMode button', m).forEach(function (b) {
    b.onclick = function () {
      $$('#psPrintMode button', m).forEach(function (x2) { x2.classList.toggle('on', x2 === b); });
      draw(b.dataset.pm);
    };
  });
  $('#psDoPrint', m).onclick = function () { window.print(); };
  $('#psClosePrint', m).onclick = closeModal;
}
function passageSession(root, p) {
  var all = PSG.PASSAGES.concat(passageStore());
  var item = all.filter(function (x) { return x.id === p.id; })[0];
  if (!item) { root.innerHTML = backBtn() + '<p>搵唔到呢篇。</p>'; bindBack(root, 'passage'); return; }
  var sents = PSG.splitPassage(item.text);
  var elder = S.settings.elder;
  var mode = p.mode || 'listen';
  var prog = (S.passageProgress || {})[item.id] || { done: 0, answers: {} };
  var idx = Math.min(prog.done || 0, Math.max(0, sents.length - 1));
  var answers = prog.answers || {};
  var revealed = {};
  var clozeRatio = 0.2;
  function saveProg(done) {
    if (!S.passageProgress) S.passageProgress = {};
    S.passageProgress[item.id] = { done: done, answers: answers, mode: mode, at: C.todayStr() };
    save();
  }
  function speakSent(i) {
    var lang = item.subject === 'en' ? 'en' : (S.settings.voiceLang === 'putonghua' ? 'putonghua' : 'yue');
    var text = sents[i].text;
    if (!S.settings.readPunct) text = text.replace(/[，。！？、；：「」]/g, ' ');
    return speak(text, lang);
  }
  function draw() {
    var pct = sents.length ? Math.round(idx / sents.length * 100) : 0;
    var html = backBtn() + '<h2>' + esc(item.title) + '</h2>' +
      (item.author ? '<p class="muted">' + esc(item.dynasty || '') + ' · ' + esc(item.author) +
        '（古典原文屬公用領域，白話大意原創，非官方教材）</p>' : '') +
      '<div class="seg" id="psMode">' +
      [['listen','👂 聽寫'],['recite','🧠 背默'],['cloze','✏️ 填空默']].map(function (m) {
        return '<button data-m="' + m[0] + '" class="' + (mode === m[0] ? 'on' : '') + '">' + m[1] + '</button>';
      }).join('') + '</div>' +
      '<p class="muted small" style="margin:.6em 0">第 ' + (idx + 1) + ' 句 / 共 ' + sents.length + ' 句' +
      (sents[idx] ? ' · 第 ' + (sents[idx].para + 1) + ' 段' : '') + ' · 中途休息會記住進度，唔使重頭。</p>' +
      '<div class="progress"><i style="width:' + pct + '%"></i></div>';
    if (mode === 'listen') {
      html += '<div class="card warm" style="text-align:center"><p>聽 App 逐句讀出嚟，寫低你聽到嘅句子。</p>' +
        '<div class="row"><button class="btn" id="psPlay">▶ 讀呢句</button>' +
        '<button class="btn ghost" id="psSlow">🐢 慢啲讀</button></div>' +
        '<label class="checkrow"><span class="grow">讀埋標點</span>' +
        '<label class="toggle"><input type="checkbox" id="psPunct"' + (S.settings.readPunct ? ' checked' : '') + '><i></i></label></label></div>';
    } else if (mode === 'recite') {
      html += '<div class="card"><h3>先睇全文記住，再遮住默寫</h3>' +
        sents.map(function (s, i) {
          var show = revealed[i] || i === idx && revealed.current;
          return '<p style="font-size:' + (elder ? '1.5rem' : '1.15rem') + ';line-height:1.9">' +
            (show ? esc(s.text) : esc(PSG.firstCharHints(s.text)[0] || '＿＿')) +
            ' <button class="btn ghost small" data-reveal="' + i + '">' + (show ? '遮住' : '解鎖提示') + '</button></p>';
        }).join('') +
        '<p class="muted small">提示用咗唔扣星。關鍵詞：' + esc((item.keywords || []).join('、') || '—') + '</p>' +
        (item.pinyin ? '<label class="checkrow"><span class="grow">拼音提示</span>' +
          '<label class="toggle"><input type="checkbox" id="psPyHint"><i></i></label></label>' +
          '<p class="muted" id="psPyText" style="display:none">' + esc(item.pinyin) + '</p>' : '') +
        (item.jyutping ? '<p class="muted small">粵拼：' + esc(item.jyutping) + '</p>' : '') +
        (item.gloss ? '<details class="fold"><summary>白話大意（原創）</summary><p>' + esc(item.gloss) + '</p></details>' : '') +
        '</div>';
    } else {
      var cz = PSG.cloze(sents[idx].text, clozeRatio, item.keywords || []);
      html += '<div class="card"><h3>填空默：填返挖空嘅詞</h3>' +
        '<p style="font-size:' + (elder ? '1.6rem' : '1.3rem') + ';line-height:2">' + esc(cz.display) + '</p>' +
        '<label class="flabel">挖空比例</label><div class="seg" id="psClozeRatio">' +
        [[0.1,'少啲'],[0.2,'適中'],[0.4,'多啲']].map(function (r) {
          return '<button data-r="' + r[0] + '" class="' + (clozeRatio === r[0] ? 'on' : '') + '">' + r[1] + '</button>';
        }).join('') + '</div>' +
        '<p class="muted small">答案提示（唔扣星）：' + esc(cz.answers.join('、')) + '</p></div>';
    }
    html += '<label class="flabel">喺度打字默寫第 ' + (idx + 1) + ' 句（手寫就寫喺紙，之後逐句對答案）</label>' +
      '<textarea id="psAnswer" placeholder="打字默寫呢句…">' + esc(answers[idx] || '') + '</textarea>' +
      '<div class="row" style="margin-top:12px">' +
      '<button class="btn ghost" id="psPrev"' + (idx === 0 ? ' disabled' : '') + '>‹ 上一句</button>' +
      '<button class="btn teal" id="psCheck">對答案</button>' +
      '<button class="btn" id="psNext">' + (idx >= sents.length - 1 ? '完成全篇' : '下一句 ›') + '</button></div>' +
      '<div class="row" style="margin-top:10px"><button class="btn ghost small" id="psRest">☕ 休息，續默進度已儲存</button>' +
      '<button class="btn ghost small" id="psPrint">🖨️ 列印默書紙／答案紙</button></div>' +
      '<div id="psResult"></div>';
    root.innerHTML = html;
    bindBack(root, 'passage');
    $$('#psMode button', root).forEach(function (b) {
      b.onclick = function () { answers[idx] = $('#psAnswer', root).value; mode = b.dataset.m; saveProg(idx); draw(); };
    });
    var play = $('#psPlay', root);
    if (play) play.onclick = function () { speakSent(idx); };
    var slow = $('#psSlow', root);
    if (slow) slow.onclick = function () {
      var lang = item.subject === 'en' ? 'en' : (S.settings.voiceLang === 'putonghua' ? 'putonghua' : 'yue');
      speak(sents[idx].text, lang, { rate: 0.7 });
    };
    var punct = $('#psPunct', root);
    if (punct) punct.onchange = function () { S.settings.readPunct = punct.checked; save(); };
    $$('[data-reveal]', root).forEach(function (b) {
      b.onclick = function () { answers[idx] = $('#psAnswer', root).value; revealed[b.dataset.reveal] = !revealed[b.dataset.reveal]; draw(); };
    });
    var pyHint = $('#psPyHint', root);
    if (pyHint) pyHint.onchange = function () { $('#psPyText', root).style.display = pyHint.checked ? '' : 'none'; };
    $$('#psClozeRatio button', root).forEach(function (b) {
      b.onclick = function () { answers[idx] = $('#psAnswer', root).value; clozeRatio = +b.dataset.r; draw(); };
    });
    $('#psPrev', root).onclick = function () { answers[idx] = $('#psAnswer', root).value; idx = Math.max(0, idx - 1); saveProg(idx); draw(); };
    $('#psRest', root).onclick = function () { answers[idx] = $('#psAnswer', root).value; saveProg(idx); toast('進度已儲存，休息完返嚟續默'); go('passage'); };
    $('#psPrint', root).onclick = function () { printPassage(item); };
    $('#psCheck', root).onclick = function () { checkSentence(); };
    $('#psNext', root).onclick = function () {
      answers[idx] = $('#psAnswer', root).value;
      if (idx >= sents.length - 1) { finishPassage(); }
      else { idx++; saveProg(idx); draw(); }
    };
  }
  function diffHTML(d) {
    return d.ops.map(function (o) {
      if (o.type === 'ok') return esc(o.exp);
      if (o.type === 'wrong') return '<span style="background:#fdf0ee;color:var(--red);border-radius:4px;padding:0 2px" title="你寫：' + esc(o.act) + '">' + esc(o.exp) + '</span>';
      if (o.type === 'missing') return '<span style="background:#fff3d9;color:var(--amber);border-radius:4px;padding:0 2px" title="漏字">' + esc(o.exp) + '</span>';
      return '<span style="background:#e3f2ee;color:var(--teal);border-radius:4px;padding:0 2px;text-decoration:line-through" title="多字">' + esc(o.act) + '</span>';
    }).join('');
  }
  function checkSentence() {
    var act = $('#psAnswer', root).value;
    answers[idx] = act; saveProg(idx);
    var box = $('#psResult', root);
    if (!act.trim()) {
      box.innerHTML = '<div class="card"><h3>逐句對答案（大字）</h3>' +
        '<p style="font-size:' + (elder ? '2rem' : '1.6rem') + ';line-height:1.9">' + esc(sents[idx].text) + '</p>' +
        '<p class="muted">手寫嘅話，照大字逐字對，啱就撳下一句。</p>' +
        (item.subject !== 'en' && CLS ? '<p class="muted small">難字分類：' + esc(CLS.zhDetail(sents[idx].text.replace(/[，。！？、；：「」]/g, '').slice(0, 8))) + '</p>' : '') +
        '</div>';
      return;
    }
    var r = PSG.checkPassage(sents[idx].text, act, S.settings.readPunct);
    var row = r.rows[0];
    box.innerHTML = '<div class="card"><h3>' + (row.perfect ? '✅ 呢句全啱！' : '睇下邊度唔同') + '</h3>' +
      '<p style="font-size:' + (elder ? '1.8rem' : '1.4rem') + ';line-height:1.9">' + diffHTML(row.diff) + '</p>' +
      '<p class="muted">紅色係錯字、黃色係漏字、綠色劃線係多字。啱咗 ' + row.diff.right + ' 個字' +
      (row.diff.wrong ? '，錯 ' + row.diff.wrong + ' 個' : '') +
      (row.diff.missing ? '，漏 ' + row.diff.missing + ' 個' : '') +
      (row.diff.extra ? '，多 ' + row.diff.extra + ' 個' : '') + '。</p></div>';
  }
  function finishPassage() {
    var full = sents.map(function (s, i) { return answers[i] || ''; }).join('\n');
    var typed = full.replace(/\s/g, '').length > 0;
    var html = '<div class="card warm" style="text-align:center">' + LAMB_SVG + '<h2>全篇完成 🌻</h2>';
    if (typed) {
      var r = PSG.checkPassage(item.text, full, S.settings.readPunct);
      html += '<p style="font-size:1.3rem">啱咗 <strong>' + r.totals.perfectSentences + '</strong> 句（共 ' +
        r.totals.sentences + ' 句），啱咗 <strong>' + r.totals.right + '</strong> 個字</p>' +
        (elder ? '' : '<p class="muted">錯字 ' + r.totals.wrong + ' · 漏字 ' + r.totals.missing + ' · 多字 ' + r.totals.extra + '</p>');
      html += r.rows.map(function (row, i) {
        return '<div style="text-align:left;margin:10px 0"><strong>第 ' + (i + 1) + ' 句 ' +
          (row.perfect ? '✅' : '再睇下') + '</strong><p style="font-size:1.25rem;line-height:1.9">' +
          diffHTML(row.diff) + '</p></div>';
      }).join('');
      /* wrong chars into wrong book with classification */
      var seen = {};
      r.wrongChars.forEach(function (ch) {
        if (seen[ch]) return; seen[ch] = 1;
        var tags = CLS ? CLS.zhTags(ch).slice(0, 3).join('、') : '';
        if (!S.wrong.some(function (w) { return w.profile === S.activeProfile && w.text === ch; })) {
          S.wrong.push({ id: C.uid('wrong'), profile: S.activeProfile, text: ch,
            cause: '全篇默書錯字' + (tags ? '（' + tags + '）' : ''),
            nextReview: C.addDays(C.todayStr(), 1), addedAt: C.todayStr() });
        }
        recordMastery(ch, false, 'passage');
      });
      if (r.wrongChars.length) html += '<p class="muted">錯字已入錯題本，連用字分類，聽日溫習。</p>';
    } else {
      html += '<p>手寫完成，逐句大字對答案啦。</p>' + sents.map(function (s, i) {
        return '<p style="font-size:1.5rem;line-height:1.9;text-align:left">第 ' + (i + 1) + ' 句：' + esc(s.text) + '</p>';
      }).join('');
    }
    html += '<div class="row"><button class="btn" id="psAgain">再默一次</button>' +
      '<button class="btn ghost" id="psBackList">返全篇列表</button></div></div>';
    root.innerHTML = backBtn() + html;
    bindBack(root, 'passage');
    addStars(10, '全篇默書完成');
    logActivity('passage', item.title);
    if (!S.passageProgress) S.passageProgress = {};
    S.passageProgress[item.id] = { done: 0, answers: {}, mode: mode, at: C.todayStr(), completed: true };
    save();
    $('#psAgain', root).onclick = function () { go('passage', { id: item.id }); };
    $('#psBackList', root).onclick = function () { go('passage'); };
  }
  draw();
}

/* ----- layout guidance: role onboarding, wizard, help, demo ----- */
var GUIDE_FLOWS = {
  templates: { title: '揀範本默書', steps: [
    ['揀科目同年級', '撳上面「中文／英文／普通話」，再揀 P1–P6。'],
    ['揀一課範本', '撳範本卡睇詞語，唔識拼音都得，有讀音。'],
    ['開始默書', '撳「立即開始默書」，App 逐個讀，寫完對答案。']] },
  photo: { title: '影相入詞', steps: [
    ['影詞表相', '對正詞表影相，或者喺相簿揀相。'],
    ['校對詞語', 'App 列出認到嘅詞，逐個檢查，錯嘅改返。'],
    ['建立任務', '撳「建立默書任務」，之後就可以開始默。']] },
  marking: { title: '批改默書', steps: [
    ['揀批改方法', '打字自動批、影手寫相批、或者逐字撳啱錯。'],
    ['睇逐字結果', '啱綠剔、錯紅圈連正確寫法，爭議字可改判。'],
    ['評語同跟進', '改評語加簽名，列印報告，錯字入錯題本重默。']] },
  elder: { title: '長者幫孫', steps: [
    ['揀範本', '撳大掣「揀默書範本」，唔使自己入詞。'],
    ['App 代讀', '撳「開始默書」，App 讀英文普通話，孫寫字。'],
    ['照大字對答案', '答案大字顯示，照字形對，啱咗幾多個一睇明。']] }
};
var HELP_TEXT = {
  home: '首頁：揀範本、影相入詞、或者開始今日默書。唔知點做就撳「睇示範」。',
  templates: '範本頁：揀科目年級，撳範本卡預覽，撳「立即開始默書」。進階模式可按用字分類篩選。',
  create: '入詞頁：打字、貼上或者影相，校對好先建立任務。',
  dictate: '默書頁：聽 App 讀，寫喺紙上，寫完撳對答案。',
  score: '批改頁：睇啱咗幾多、逐字結果、改評語、列印報告、重默錯題。',
  passage: '全篇默書：揀短文或範文，聽寫／背默／填空默，逐句對答案。',
  classify: '分類練習：揀一種練習，逐題答，答錯有溫和提示講分別。',
  wrong: '錯題本：錯過嘅字喺度，按日子溫習，啱多次就會畢業。',
  me: '我的：改身份角色、字體、模式、備份同設定。'
};
function showRoleOnboarding() {
  var m = modal('<h2 style="text-align:center">你好！邊個用呢個 App？</h2>' +
    '<p class="muted" style="text-align:center">揀身份，我哋俾啱你嘅版面同引導。之後隨時喺「我的」改。</p>' +
    '<div class="grid2">' +
    '<button class="entry" data-role="parent"><span class="ic">👨‍👩‍👧</span>家長</button>' +
    '<button class="entry" data-role="elder"><span class="ic">👵</span>長者幫孫</button>' +
    '<button class="entry" data-role="teacher"><span class="ic">👩‍🏫</span>老師</button>' +
    '<button class="entry" data-role="kid"><span class="ic">🧒</span>小朋友自己</button></div>' +
    '<button class="btn ghost block" id="roleSkip">跳過，之後再揀</button>');
  $$('[data-role]', m).forEach(function (b) {
    b.onclick = function () {
      var role = b.dataset.role;
      S.settings.role = role; S.settings.guideSeen = true;
      if (role === 'elder') { S.settings.elder = true; S.settings.fontSize = 'xlarge'; }
      if (role === 'teacher') { S.settings.mode = 'advanced'; }
      if (role === 'kid') { S.settings.mode = 'general'; }
      save(); closeModal(); render();
      go('wizard', { flow: role === 'elder' ? 'elder' : 'templates' });
    };
  });
  $('#roleSkip', m).onclick = function () { S.settings.guideSeen = true; save(); closeModal(); };
}
function helpModal() {
  var txt = HELP_TEXT[view.name] || '撳下面分頁去唔同功能；唔知點做可以睇示範流程。';
  var m = modal('<h2>🆘 唔識點算</h2><p style="font-size:1.1rem">' + esc(txt) + '</p>' +
    '<div class="row" style="flex-wrap:wrap">' +
    '<button class="btn small" data-wiz="templates">揀範本引導</button>' +
    '<button class="btn small" data-wiz="photo">影相入詞引導</button>' +
    '<button class="btn small" data-wiz="marking">批改引導</button>' +
    '<button class="btn small" data-wiz="elder">長者幫孫引導</button></div>' +
    '<button class="btn teal block" id="helpDemo" style="margin-top:10px">▶️ 睇示範默書（唔影響真資料）</button>' +
    '<button class="btn ghost block" id="helpRole">👤 改身份角色（家長／長者／老師／小朋友）</button>' +
    '<button class="btn ghost block" id="helpClose">關閉</button>');
  $$('[data-wiz]', m).forEach(function (b) {
    b.onclick = function () { closeModal(); go('wizard', { flow: b.dataset.wiz }); };
  });
  $('#helpDemo', m).onclick = function () { closeModal(); go('demo'); };
  $('#helpRole', m).onclick = function () { closeModal(); showRoleOnboarding(); };
  $('#helpClose', m).onclick = closeModal;
}
function guideAfterRender() {
  var app = $('#app');
  if (!app) return;
  var fab = document.createElement('button');
  fab.className = 'btn small'; fab.id = 'helpFab'; fab.textContent = '🆘 唔識點算';
  fab.style.cssText = 'position:fixed;right:12px;bottom:84px;z-index:40;box-shadow:0 4px 14px rgba(0,0,0,.18)';
  fab.onclick = helpModal;
  app.appendChild(fab);
  var mg = document.getElementById('meGuide'); if (mg) mg.onclick = helpModal;
  if (!S.settings.tipsSeen) S.settings.tipsSeen = {};
  var tip = { templates: '小提示：撳範本卡可以預覽詞語，唔使入 Key 就用到。',
    passage: '小提示：範文可以逐句聽寫、背默或者填空默。',
    classify: '小提示：分類練習答錯唔扣星，會講明分別。' }[view.name];
  if (tip && !S.settings.tipsSeen[view.name] && !S.settings.reduceMotion) {
    var bubble = document.createElement('div');
    bubble.className = 'card warm'; bubble.textContent = '💡 ' + tip + '（撳一下收起，唔再彈）';
    bubble.style.cursor = 'pointer';
    bubble.onclick = function () { S.settings.tipsSeen[view.name] = true; save(); bubble.remove(); };
    app.insertBefore(bubble, app.firstChild);
  }
  if (!S.settings.role && !S.settings.guideSeen && view.name === 'home') showRoleOnboarding();
}
VIEWS.wizard = function (root, p) {
  var flow = GUIDE_FLOWS[p.flow] || GUIDE_FLOWS.templates;
  var step = p.step || 0;
  var s = flow.steps[step];
  root.innerHTML = backBtn() + '<h2>' + esc(flow.title) + '引導</h2>' +
    '<p class="muted">第 ' + (step + 1) + ' 步／共 ' + flow.steps.length + ' 步</p>' +
    '<div class="progress"><i style="width:' + Math.round((step + 1) / flow.steps.length * 100) + '%"></i></div>' +
    '<div class="card warm" style="text-align:center;padding:28px 16px">' +
    '<div style="font-size:2.6rem">' + ['①', '②', '③'][step] + '</div>' +
    '<h3 style="font-size:1.4rem">' + esc(s[0]) + '</h3><p style="font-size:1.15rem">' + esc(s[1]) + '</p></div>' +
    '<div class="row"><button class="btn ghost" id="wizPrev"' + (step === 0 ? ' disabled' : '') + '>‹ 上一步</button>' +
    (step < flow.steps.length - 1
      ? '<button class="btn grow" id="wizNext">下一步 ›</button>'
      : '<button class="btn teal grow" id="wizDone">明白，開始用</button>') + '</div>' +
    '<button class="btn ghost block" id="wizSkip" style="margin-top:8px">跳過引導（熟手）</button>';
  bindBack(root);
  var nx = $('#wizNext', root); if (nx) nx.onclick = function () { go('wizard', { flow: p.flow, step: step + 1 }); };
  var pv = $('#wizPrev', root); if (pv) pv.onclick = function () { go('wizard', { flow: p.flow, step: step - 1 }); };
  var dn = $('#wizDone', root);
  if (dn) {
    if (p.flow === 'templates' || p.flow === 'elder') {
      var rp = recommendedPack();
      dn.textContent = '✏️ 立即開始' + (rp ? '：' + rp.title : '默書');
      dn.onclick = function () { startRecommended(); };
      var alt = document.createElement('button');
      alt.className = 'btn ghost block'; alt.style.marginTop = '8px';
      alt.textContent = '揀其他範本（睇列表）';
      alt.onclick = function () { go('templates'); };
      root.appendChild(alt);
    } else {
      dn.onclick = function () {
        go(p.flow === 'photo' ? 'create' : 'home', p.flow === 'photo' ? { mode: 'photo' } : {});
      };
    }
  }
  $('#wizSkip', root).onclick = function () { go('home'); };
};
VIEWS.demo = function (root) {
  var words = ['學校', '朋友', '快樂'];
  var elder = S.settings.elder;
  root.innerHTML = backBtn() + '<h2>示範默書</h2>' +
    '<p class="muted">示範用詞，唔影響你嘅真資料。' + (elder ? '大字慢速，慢慢睇。' : '') + '</p>' +
    words.map(function (w, i) {
      return '<div class="card" style="text-align:center">' +
        '<div style="font-size:' + (elder ? '3rem' : '2.2rem') + ';font-weight:800">' + esc(w) + '</div>' +
        '<button class="btn small" data-demo-say="' + esc(w) + '">🔊 聽讀音</button> ' +
        '<span class="muted small">第 ' + (i + 1) + '／' + words.length + ' 個</span></div>';
    }).join('') +
    '<div class="card warm"><strong>示範批改：</strong>啱咗 3／3 ✅✅✅<br>' +
    '評語：「學校、朋友、快樂都寫啱，好叻！」錯字會入錯題本慢慢練，唔扣星。</div>' +
    '<button class="btn teal block" id="demoGo">明白，去揀範本真默書</button>';
  bindBack(root);
  $$('[data-demo-say]', root).forEach(function (b) {
    b.onclick = function () { speak(b.dataset.demoSay, 'yue', { rate: elder ? 0.7 : 0.9 }); };
  });
  $('#demoGo', root).onclick = function () { go('templates'); };
};

VIEWS.reading = function (root) {
  root.innerHTML = backBtn() + '<h2>閱讀查詞</h2>' +
    '<p class="muted">貼一段英文或中文文章，撳唔識嘅字查意思讀音，一鍵加入詞書。查唔到會誠實標示，可手填意思。</p>' +
    '<textarea id="readText" placeholder="The sun rises in the morning, so we eat breakfast at seven o&#39;clock."></textarea>' +
    '<div class="row" style="margin-top:10px"><button class="btn ghost small" id="readSample">用示範文章</button>' +
    '<button class="btn teal small" id="readGo">開始閱讀</button>' +
    '<button class="btn ghost small" id="readAloud">🔊 全文朗讀</button></div>' +
    '<div id="readStage" style="margin-top:14px"></div>';
  bindBack(root);
  $('#readSample', root).onclick = function () {
    $('#readText', root).value = 'The sun rises in the morning, so we eat breakfast at seven o\'clock. My sister is brave and kind. We learn together at school.';
  };
  function renderReading() {
    var text = $('#readText', root).value.trim();
    if (!text) { toast('請先貼文章'); return; }
    var stage = $('#readStage', root);
    var sentences = text.split(/(?<=[.!?。！？])\s+/);
    stage.innerHTML = '<div class="card reading">' + sentences.map(function (sent, si) {
      var words = sent.split(/(\s+)/).map(function (tok) {
        if (/^\s+$/.test(tok) || !tok) return tok;
        var clean = tok.replace(/[^A-Za-z\u4e00-\u9fff']/g, '');
        if (!clean) return esc(tok);
        if (/[\u4e00-\u9fff]/.test(clean)) {
          return clean.split('').map(function (ch) { return '<span class="w" data-w="' + esc(ch) + '">' + esc(ch) + '</span>'; }).join('');
        }
        return '<span class="w" data-w="' + esc(clean) + '">' + esc(tok) + '</span>';
      }).join('');
      return '<span class="sent" data-sent="' + si + '">' + words + '</span> ';
    }).join('') + '</div><div id="wordCard"></div>';
    $$('.w', stage).forEach(function (n) {
      n.onclick = function () { showWordCard(n.dataset.w); };
    });
    function showWordCard(w) {
      var e = enrich(w);
      var known = e.meaning || e.pinyin || e.phonetic;
      $('#wordCard', stage).innerHTML = '<div class="card warm"><div class="bigword" style="font-size:2rem">' + esc(w) + '</div>' +
        '<p style="text-align:center" class="muted">' + (known ? readingLine(e) + (e.meaning ? ' · ' + esc(e.meaning) : '')
          : '本機詞庫查唔到呢個詞，可以手填意思再加入詞書。') + '</p>' +
        (e.example ? '<p style="text-align:center">' + esc(e.example) + '<br><span class="muted">' + esc(e.exampleZh) + '</span></p>' : '') +
        '<label class="flabel">意思（可修改）</label><input type="text" id="wcMeaning" value="' + esc(e.meaning || '') + '">' +
        '<div class="row" style="margin-top:12px"><button class="btn teal small" id="wcPlay">🔊 讀音</button>' +
        '<button class="btn small" id="wcAdd">加入詞書</button></div></div>';
      $('#wcPlay', stage).onclick = function () { speakItem(e, 'zh'); };
      $('#wcAdd', stage).onclick = function () {
        var books = myBooks();
        var book = books[0];
        if (!book) { book = { id: C.uid('book'), profile: S.activeProfile, title: '我的生詞本', cover: 0, words: [] }; S.books.push(book); }
        if (book.words.some(function (x) { return x.text.toLowerCase() === w.toLowerCase(); })) { toast('詞書已經有呢個詞'); return; }
        var item = enrich(w); item.id = C.uid('w'); item.selected = true;
        item.meaning = $('#wcMeaning', stage).value.trim() || item.meaning;
        book.words.push(item); save(); toast('已加入「' + book.title + '」');
      };
    }
  }
  $('#readGo', root).onclick = renderReading;
  $('#readAloud', root).onclick = function () {
    var text = $('#readText', root).value.trim();
    if (!text) { toast('請先貼文章'); return; }
    renderReading();
    var sentences = text.split(/(?<=[.!?。！？])\s+/);
    var chain = Promise.resolve();
    sentences.forEach(function (sent, si) {
      chain = chain.then(function () {
        $$('.sent', root).forEach(function (n) { n.classList.toggle('on', +n.dataset.sent === si); });
        return speak(sent, /[\u4e00-\u9fff]/.test(sent) ? langForItem({ kind: 'zh' }, 'zh') : 'en');
      });
    });
    chain.then(function () { $$('.sent', root).forEach(function (n) { n.classList.remove('on'); }); });
  };
};
VIEWS.pair = function (root) {
  var tasks = myTasks();
  var items = tasks.length ? tasks[0].items.filter(function (i) { return i.selected !== false; }) : [];
  root.innerHTML = backBtn() + '<h2>親子雙人</h2>' +
    '<div class="grid2"><div class="entry" id="pairRead"><span class="ic">👨‍👩‍👧</span>家長讀 · 小朋友寫</div>' +
    '<div class="entry" id="pairMatch"><span class="ic">🃏</span>配對卡小遊戲</div></div><div id="pairStage" style="margin-top:14px"></div>';
  bindBack(root);
  $('#pairRead', root).onclick = function () {
    if (!items.length) { toast('先建立默書任務'); return; }
    var idx = 0, readerIsParent = true;
    var stage = $('#pairStage', root);
    function draw() {
      if (idx >= items.length) {
        stage.innerHTML = '<div class="card warm" style="text-align:center">' + LAMB_SVG + '<h3>完成喇，好合作！</h3></div>';
        addStars(5, '親子雙人完成'); save(); return;
      }
      var item = items[idx];
      stage.innerHTML = '<div class="card" style="text-align:center"><p><span class="badge">' +
        (readerIsParent ? '家長讀' : '小朋友讀') + '</span> <span class="badge teal">' +
        (readerIsParent ? '小朋友寫' : '家長寫') + '</span></p>' +
        '<div class="bigword" id="pairWord">🙈</div>' +
        '<p class="muted">讀嗰位撳「顯示詞語」讀出嚟，寫嗰位寫低，之後對答案。唔計輸贏。</p>' +
        '<div class="row"><button class="btn ghost small" id="pairShow">顯示詞語</button>' +
        '<button class="btn teal small" id="pairSwap">交換角色</button>' +
        '<button class="btn small" id="pairNext">下一題</button></div></div>';
      $('#pairShow', stage).onclick = function () { $('#pairWord', stage).textContent = item.text; };
      $('#pairSwap', stage).onclick = function () { readerIsParent = !readerIsParent; draw(); };
      $('#pairNext', stage).onclick = function () { idx++; draw(); };
    }
    draw();
  };
  $('#pairMatch', root).onclick = function () {
    var pool = [];
    myBooks().forEach(function (b) { pool = pool.concat(b.words); });
    pool = pool.filter(function (i) { return i.meaning; });
    if (pool.length < 3) pool = DATA.EN.slice(0, 8).map(function (w) { return enrich(w[0]); });
    var chosen = C.shuffle(pool).slice(0, 4);
    var cards = C.shuffle(chosen.map(function (i) { return { key: i.text, label: i.text }; })
      .concat(chosen.map(function (i) { return { key: i.text, label: i.meaning }; })));
    var stage = $('#pairStage', root);
    var open = [], matched = 0;
    stage.innerHTML = '<p class="muted">撳兩張卡，英文配中文意思。配錯唔扣分，慢慢嚟。</p><div class="grid2">' +
      cards.map(function (c, i) { return '<button class="opt" data-card="' + i + '" style="text-align:center;min-height:76px">🃏</button>'; }).join('') + '</div>';
    $$('[data-card]', stage).forEach(function (btn) {
      btn.onclick = function () {
        var i = +btn.dataset.card;
        if (btn.classList.contains('right') || open.indexOf(i) >= 0) return;
        btn.textContent = cards[i].label; open.push(i);
        if (open.length === 2) {
          var a = open[0], b = open[1];
          if (cards[a].key === cards[b].key) {
            $$('[data-card]', stage).forEach(function (x) { if (+x.dataset.card === a || +x.dataset.card === b) x.classList.add('right'); });
            matched++; open = [];
            if (matched === chosen.length) { toast('全部配啱，好叻！🌟'); addStars(5, '配對完成'); save(); }
          } else {
            setTimeout(function () {
              $$('[data-card]', stage).forEach(function (x) { if (+x.dataset.card === a || +x.dataset.card === b) x.textContent = '🃏'; });
              open = [];
            }, 900);
          }
        }
      };
    });
  };
};

/* ----- wordbooks ----- */
VIEWS.books = function (root) {
  var books = myBooks();
  var allWords = [];
  books.forEach(function (b) { allWords = allWords.concat(b.words); });
  var toLearn = allWords.filter(function (w) { var m = S.mastery[masteryKey(w.text)]; return !m || m.level === 0; }).length;
  var toConsolidate = allWords.filter(function (w) { var m = S.mastery[masteryKey(w.text)]; return m && m.level > 0 && m.level < 3; }).length;
  var html = '<h2>自建詞書 <span class="muted" style="font-size:.9rem">' + books.length + ' 本</span></h2>' +
    '<div class="card brown"><h3 style="margin-top:0">' + esc(greeting()) + '，準備好學單詞了嗎？</h3>' +
    '<div class="grid4" style="grid-template-columns:1fr 1fr 1fr;text-align:center">' +
    '<div><div style="font-size:1.8rem;font-weight:800">' + books.length + '</div>詞書數量</div>' +
    '<div><div style="font-size:1.8rem;font-weight:800">' + toLearn + '</div>待學習</div>' +
    '<div><div style="font-size:1.8rem;font-weight:800">' + toConsolidate + '</div>待鞏固</div></div>' +
    '<div class="row" style="margin-top:14px"><button class="btn" id="startLearn">✏️ 開始學習</button>' +
    '<button class="btn teal" id="startConsolidate">🔁 開始鞏固</button></div></div>' +
    '<div class="row" style="align-items:center"><h3 style="flex:1">書架</h3>' +
    '<button class="btn small noflex" id="newBook">＋ 新詞書</button></div>';
  if (!books.length) html += '<div class="card" style="text-align:center">' + LAMB_SVG + '<p>書架係空嘅，整第一本詞書啦。</p></div>';
  html += '<div class="pills" id="bookPills">' +
    [['all','全部詞書'],['learning','學習中'],['consolidate','要鞏固'],['mastered','已掌握']].map(function (f,i) {
      return '<button class="pill' + (i===0?' on':'') + '" data-bf="' + f[0] + '">' + f[1] + '</button>';
    }).join('') + '</div><div id="bookShelf"></div>';
  root.innerHTML = html;
  function bookCat(b) {
    var lv = b.words.map(function (w) { var m = S.mastery[masteryKey(w.text)]; return m ? m.level : 0; });
    if (lv.length && lv.every(function (x) { return x >= 3; })) return 'mastered';
    if (lv.some(function (x) { return x > 0 && x < 3; })) return 'consolidate';
    return 'learning';
  }
  function drawShelf(cat) {
    var list = books.filter(function (b) { return cat === 'all' || bookCat(b) === cat; });
    $('#bookShelf', root).innerHTML = list.length ? '<div class="shelf">' + list.map(function (b) {
    var dueCount = b.words.filter(function (w) { var m = S.mastery[masteryKey(w.text)]; return m && m.level > 0 && m.level < 3; }).length;
    return '<div class="book" data-book="' + b.id + '"><div class="cover c' + (b.cover || 0) % 6 + '"><span class="sun"></span>' +
      esc(b.title) + (dueCount ? ' <span class="badge">' + dueCount + '</span>' : '') + '</div>' +
      '<div class="meta"><strong>' + esc(b.title) + '</strong><div class="muted small">' + b.words.length + ' 條' +
      (b.demo ? ' · ' + esc(t('demo')) : '') + '</div></div></div>';
    }).join('') + '</div>' : '<p class="muted">呢類暫時冇詞書。去預設範本加一本啦。</p>';
    $$('[data-book]', root).forEach(function (n) { n.onclick = function () { go('book', { id: n.dataset.book }); }; });
  }
  drawShelf('all');
  $$('#bookPills .pill', root).forEach(function (b) {
    b.onclick = function () {
      $$('#bookPills .pill', root).forEach(function (x) { x.classList.remove('on'); });
      b.classList.add('on'); drawShelf(b.dataset.bf);
    };
  });
  $('#newBook', root).onclick = function () {
    var m = modal('<h2>新詞書</h2><label class="flabel">詞書名</label><input type="text" id="nbTitle" placeholder="例如：Lesson 7 詞彙">' +
      '<label class="flabel">封面顏色</label><div class="seg" id="nbCover">' +
      [0, 1, 2, 3, 4, 5].map(function (i) { return '<button data-c="' + i + '" class="' + (i === 0 ? 'on' : '') + '">' + (i + 1) + '</button>'; }).join('') + '</div>' +
      '<div class="row" style="margin-top:14px"><button class="btn ghost" id="nbCancel">取消</button><button class="btn" id="nbSave">建立</button></div>');
    $$('#nbCover button', m).forEach(function (b) {
      b.onclick = function () { $$('#nbCover button', m).forEach(function (x) { x.classList.remove('on'); }); b.classList.add('on'); };
    });
    $('#nbCancel', m).onclick = closeModal;
    $('#nbSave', m).onclick = function () {
      var title = $('#nbTitle', m).value.trim() || '我的詞書';
      var cover = +($('.seg button.on', m).dataset.c || 0);
      var book = { id: C.uid('book'), profile: S.activeProfile, title: title, cover: cover, words: [] };
      S.books.push(book); save(); closeModal(); go('book', { id: book.id });
    };
  };
  function startSession(consolidate) {
    var pool = allWords.filter(function (w) {
      var m = S.mastery[masteryKey(w.text)];
      return consolidate ? (m && m.level > 0 && m.level < 3) : (!m || m.level < 3);
    });
    if (!pool.length) { toast(consolidate ? '暫時冇待鞏固詞，做得好！' : '暫時冇待學習詞'); return; }
    var fakeBook = { id: '_session', title: consolidate ? '鞏固' : '學習', words: C.shuffle(pool).slice(0, 10) };
    fourStep(root, fakeBook.words, 'en', null, fakeBook);
  }
  $('#startLearn', root).onclick = function () { startSession(false); };
  $('#startConsolidate', root).onclick = function () { startSession(true); };
};
VIEWS.book = function (root, p) {
  var book = bookById(p.id);
  if (!book) { root.innerHTML = '<p>搵唔到詞書。</p>'; return; }
  var html = backBtn() + '<h2>' + esc(book.title) + '</h2><p class="muted">' + book.words.length + ' 條' +
    (book.demo ? ' · ' + esc(t('demo')) : '') + '</p>' +
    (book.words.length
      ? '<div class="row"><button class="btn" id="bookLearn">✏️ 開始學習</button>' +
        '<button class="btn teal" id="bookPractice">練習</button>' +
        '<button class="btn ghost" id="bookTask">變默書任務</button></div>'
      : '<div class="card warm"><strong>呢本詞書仲係 0 個詞</strong>' +
        '<p class="small" style="margin:.4em 0">下一步：喺下面貼上單詞撳「加入詞書」，或者去預設範本揀一課加入。加咗詞先開始到學習同默書。</p>' +
        '<div class="row"><button class="btn small" id="bookEmptyAdd">⬇ 去下面加詞</button>' +
        '<button class="btn teal small" id="bookEmptyTpl">📚 去揀預設範本</button></div></div>') +
    '<div style="margin-top:14px">' +
    book.words.map(function (w, i) {
      var m = S.mastery[masteryKey(w.text)];
      var lv = m ? ['新詞', '學習中', '待鞏固', '已掌握'][m.level] : '新詞';
      return '<div class="list-item"><div class="grow"><strong style="font-size:1.15rem">' + esc(w.text) + '</strong> ' +
        '<span class="badge soft">' + lv + '</span><div class="muted small">' + readingLine(w) +
        (w.meaning ? ' · ' + esc(w.meaning) : '') + (w.example ? '<br>' + esc(w.example) : '') + '</div></div>' +
        '<button class="icon-btn" data-bplay="' + i + '" aria-label="播放">🔊</button>' +
        '<button class="icon-btn" data-bedit="' + i + '" aria-label="編輯">✏️</button>' +
        '<button class="icon-btn" data-bdel="' + i + '" aria-label="刪除">🗑️</button></div>';
    }).join('') + '</div>' +
    '<label class="flabel">加單詞（逐行或逗號分隔，自動補音標／拼音／意思建議）</label>' +
    '<textarea id="bookAdd" placeholder="apple, banana, cat"></textarea>' +
    '<button class="btn block" id="bookAddBtn" style="margin-top:10px">加入詞書</button>' +
    '<button class="btn danger block" id="bookDel" style="margin-top:14px">刪除呢本詞書</button>';
  root.innerHTML = html;
  bindBack(root, 'books');
  $$('[data-bplay]', root).forEach(function (b) { b.onclick = function () { speakItem(book.words[+b.dataset.bplay], 'en'); }; });
  $$('[data-bedit]', root).forEach(function (b) { b.onclick = function () { editItemModal(book.words[+b.dataset.bedit], function () { render(); }); }; });
  $$('[data-bdel]', root).forEach(function (b) { b.onclick = function () { book.words.splice(+b.dataset.bdel, 1); save(); render(); }; });
  $('#bookAddBtn', root).onclick = function () {
    var words = C.parseWords($('#bookAdd', root).value);
    if (!words.length) { toast('請先輸入單詞'); return; }
    words.forEach(function (w) {
      if (book.words.some(function (x) { return x.text.toLowerCase() === w.toLowerCase(); })) return;
      var e = enrich(w); e.id = C.uid('w'); e.selected = true; book.words.push(e);
    });
    save(); render(); toast('已加入 ' + words.length + ' 個詞');
  };
  var bea = $('#bookEmptyAdd', root);
  if (bea) bea.onclick = function () { var ta2 = $('#bookAdd', root); ta2.scrollIntoView({ behavior: 'smooth' }); ta2.focus(); };
  var bet = $('#bookEmptyTpl', root);
  if (bet) bet.onclick = function () { go('templates'); };
  if ($('#bookLearn', root)) $('#bookLearn', root).onclick = function () {
    if (!book.words.length) { toast('詞書係空嘅'); return; }
    fourStep(root, C.shuffle(book.words).slice(0, 10), 'en', null, book);
  };
  if ($('#bookPractice', root)) $('#bookPractice', root).onclick = function () { go('practice', { bookId: book.id }); };
  if ($('#bookTask', root)) $('#bookTask', root).onclick = function () {
    saveTask({ title: book.title + ' 默書', subject: 'en', date: C.addDays(C.todayStr(), 2), joinReview: true },
      book.words.map(function (w) { return w.text; }));
  };
  $('#bookDel', root).onclick = function () {
    confirmBox('刪除詞書？', '「' + book.title + '」會被刪除。', '刪除').then(function (ok) {
      if (!ok) return;
      S.books = S.books.filter(function (x) { return x.id !== book.id; }); save(); go('books');
    });
  };
};

/* ----- me / settings / backup / BYOK / teacher ----- */
VIEWS.me = function (root) {
  var st = S.settings;
  var weekAgo = C.addDays(C.todayStr(), -6);
  var weekActs = S.activity.filter(function (a) { return a.profile === S.activeProfile && a.date >= weekAgo; });
  var learned = Object.keys(S.mastery).filter(function (k) { return k.indexOf(S.activeProfile + '|') === 0; }).length;
  var mastered = Object.keys(S.mastery).filter(function (k) { return k.indexOf(S.activeProfile + '|') === 0 && S.mastery[k].level >= 3; }).length;
  var causeCount = {};
  S.wrong.filter(function (w) { return w.profile === S.activeProfile; }).forEach(function (w) { causeCount[w.cause] = (causeCount[w.cause] || 0) + 1; });
  var html = '<h2>' + esc(t('me')) + '</h2>' +
    '<button class="btn teal block" id="meGuide" style="font-size:1.2rem;padding:14px;margin:8px 0 12px">' +
    '🧭 新手引導／唔識點算（撳呢度）</button>' +
    '<div class="card warm"><div class="row" style="align-items:center"><div class="noflex">' + LAMB_SVG + '</div>' +
    '<div><strong style="font-size:1.2rem">' + esc(profile().name) + '</strong>' +
    '<div>⭐ ' + S.stars + ' 粒星' + (S.badges.length ? ' · 徽章 ' + S.badges.length + ' 個' : '') + '</div>' +
    '<div class="muted small">學過 ' + learned + ' 個詞 · 已掌握 ' + mastered + ' 個 · 近 7 日活動 ' + weekActs.length + ' 次</div></div></div>' +
    '<label class="flabel">小朋友檔案</label><div class="row"><select id="profileSel" style="flex:2">' +
    S.profiles.map(function (pr) { return '<option value="' + pr.id + '" ' + (pr.id === S.activeProfile ? 'selected' : '') + '>' + esc(pr.name) + '</option>'; }).join('') +
    '</select><button class="btn ghost small noflex" id="addProfile">＋ 加檔案</button></div></div>' +
    '<div class="card"><h3 style="margin-top:0">一週報告（家長睇）</h3>' +
    '<p>近 7 日：活動 ' + weekActs.length + ' 次 · 默書 ' + weekActs.filter(function (a) { return a.kind === 'dictation'; }).length +
    ' 次 · 練習 ' + weekActs.filter(function (a) { return a.kind === 'practice'; }).length + ' 次</p>' +
    '<p class="muted">常錯原因：' + (Object.keys(causeCount).length
      ? Object.keys(causeCount).map(function (c) { return causeLabel(c) + ' ' + causeCount[c]; }).join('、')
      : '暫時冇錯題紀錄') + '</p>' +
    '<p class="muted small">建議：' + (dueReviewWords().length ? '今日有 ' + dueReviewWords().length + ' 個詞到期複習，做完先再學新詞。' : '今日冇到期複習，可以學新詞或者休息。') + '</p>' +
    '<div class="row"><button class="btn teal small" id="meMastery">🌱 學習進度同針對練習</button>' +
    '<button class="btn small" id="meReport">🖨️ 列印／儲存 PDF 報告</button></div></div>' +
    '<div class="card"><h3 style="margin-top:0">介面</h3>' +
    '<label class="flabel">語言</label><div class="seg" id="langSeg">' +
    [['zh-Hant', '繁體中文'], ['zh-Hans', '简体中文'], ['en', 'English']].map(function (l) {
      return '<button data-l="' + l[0] + '" class="' + (st.lang === l[0] ? 'on' : '') + '">' + l[1] + '</button>';
    }).join('') + '</div>' +
    '<label class="flabel">模式</label><div class="seg" id="modeSeg">' +
    '<button data-m="general" class="' + (st.mode === 'general' ? 'on' : '') + '">一般模式（大字少步驟）</button>' +
    '<button data-m="advanced" class="' + (st.mode === 'advanced' ? 'on' : '') + '">進階模式（功能齊全）</button></div>' +
    '<label class="flabel">字體大小</label><div class="seg" id="fontSeg">' +
    [['std', '標準'], ['lg', '大'], ['xl', '特大']].map(function (f) {
      return '<button data-f="' + f[0] + '" class="' + (st.font === f[0] ? 'on' : '') + '">' + f[1] + '</button>';
    }).join('') + '</div>' +
    '<div class="checkrow"><div class="grow"><strong>低刺激模式</strong><div class="muted small">減少動畫</div></div>' +
    '<label class="toggle"><input type="checkbox" id="lowStim" ' + (st.lowStim ? 'checked' : '') + '><i></i></label></div>' +
    '<div class="checkrow"><div class="grow"><strong>👵 長者幫孫模式</strong><div class="muted small">首屏只留揀範本、影相、開始默書；特大字大掣，唔使入 Key 用範本</div></div>' +
    '<label class="toggle"><input type="checkbox" id="elderMode" ' + (st.elder ? 'checked' : '') + '><i></i></label></div>' +
    '<div class="checkrow"><div class="grow"><strong>廣東話語音提示</strong><div class="muted small">主要步驟有廣東話提示（裝置有啱聲先讀，唔用普通話扮）</div></div>' +
    '<label class="toggle"><input type="checkbox" id="voiceGuide" ' + (st.voiceGuide ? 'checked' : '') + '><i></i></label></div></div>' +
    '<div class="card"><h3 style="margin-top:0">語音同默書規則</h3>' +
    '<label class="flabel">中文朗讀</label><div class="seg" id="voiceSeg">' +
    [['yue', '粵語'], ['putonghua', '普通話'], ['both', '先普後粵雙讀']].map(function (v) {
      return '<button data-v="' + v[0] + '" class="' + (st.voiceLang === v[0] ? 'on' : '') + '">' + v[1] + '</button>';
    }).join('') + '</div>' +
    '<label class="flabel">音色</label><div class="seg" id="toneSeg">' +
    '<button data-t="1" class="' + (st.voiceTone === 1 ? 'on' : '') + '">音色 1</button>' +
    '<button data-t="2" class="' + (st.voiceTone === 2 ? 'on' : '') + '">音色 2</button></div>' +
    '<div class="row" style="margin-top:12px"><button class="btn ghost small" id="testYue">▶ 試聽粵語</button>' +
    '<button class="btn ghost small" id="testPth">▶ 試聽普通話</button>' +
    '<button class="btn ghost small" id="testEn">▶ 試聽英文</button></div>' +
    '<div id="voiceCheck" class="muted small" style="margin-top:10px"></div>' +
    '<label class="flabel">朗讀速度</label><div class="seg" id="speedSeg">' +
    [0.7, 0.85, 1, 1.15].map(function (s) { return '<button data-s="' + s + '" class="' + (st.speed === s ? 'on' : '') + '">' + s + 'x</button>'; }).join('') + '</div>' +
    '<label class="flabel">次序</label><div class="seg" id="orderSeg">' +
    '<button data-o="seq" class="' + (st.order === 'seq' ? 'on' : '') + '">按次序</button>' +
    '<button data-o="random" class="' + (st.order === 'random' ? 'on' : '') + '">隨機</button></div>' +
    '<div class="grid2"><div><label class="flabel">重讀間隔（秒）</label><input type="number" id="setGap" min="1" max="10" value="' + st.repeatGap + '"></div>' +
    '<div><label class="flabel">每字書寫時間（秒）</label><input type="number" id="setWrite" min="2" max="20" value="' + st.writeSecPerChar + '"></div>' +
    '<div><label class="flabel">詞語朗讀次數</label><input type="number" id="setWordRep" min="1" max="5" value="' + st.wordRepeat + '"></div>' +
    '<div><label class="flabel">句子朗讀次數</label><input type="number" id="setSentRep" min="1" max="5" value="' + st.sentRepeat + '"></div></div>' +
    '<div class="checkrow"><div class="grow"><strong>讀標點符號</strong><div class="muted small">句子默書讀出句號、逗號</div></div>' +
    '<label class="toggle"><input type="checkbox" id="setPunct" ' + (st.readPunct ? 'checked' : '') + '><i></i></label></div>' +
    '<div class="checkrow"><div class="grow"><strong>書寫計時</strong><div class="muted small">關咗就唔倒數，寫完自己撳</div></div>' +
    '<label class="toggle"><input type="checkbox" id="setTimer" ' + (st.timerOn ? 'checked' : '') + '><i></i></label></div>' +
    '<label class="flabel">默書作答方式</label><div class="seg" id="dictModeSeg">' +
    '<button data-d="self" class="' + (st.dictMode === 'self' ? 'on' : '') + '">手寫自評</button>' +
    '<button data-d="type" class="' + (st.dictMode === 'type' ? 'on' : '') + '">打字核對</button></div>' +
    '<div class="checkrow"><div class="grow"><strong>顯示拼音</strong></div>' +
    '<label class="toggle"><input type="checkbox" id="setPinyin" ' + (st.showPinyin ? 'checked' : '') + '><i></i></label></div>' +
    '<div class="checkrow"><div class="grow"><strong>聲調顏色</strong></div>' +
    '<label class="toggle"><input type="checkbox" id="setToneColor" ' + (st.toneColor ? 'checked' : '') + '><i></i></label></div>' +
    '<button class="btn block" id="saveSettings" style="margin-top:12px">儲存設定</button></div>' +
    '<div class="card" id="byokCard"><h3 style="margin-top:0">AI Key（影相 OCR 要用）</h3>' +
    '<p class="muted small">一步步嚟：1️⃣ 撳「＋ 加 AI Key」→ 2️⃣ 揀供應商（預設 Agnes AI，試用期 $0 唔綁卡；或者 Google Gemini 免費唔綁卡）→ ' +
    '3️⃣ 貼上 Key（自動儲存，會顯示「已儲存 ✓」）→ 4️⃣ 撳「測試連線」見到成功 → 5️⃣ 去影相 OCR。<br>' +
    'Key 只存呢部裝置呢個瀏覽器／主畫面 App 入面，匯出備份會剔除；喺 Safari 入嘅 Key，主畫面 App 要另外入一次（兩邊儲存分開）。' +
    '費用同額度跟你揀嘅供應商，申請前請核實收費，唔好俾人推付費升級。冇 Key 時手動入詞同人手改卷照用。</p>' +
    '<div id="byokList"></div><button class="btn ghost block" id="addByok">＋ 加 AI Key</button></div>' +
    '<div class="card"><h3 style="margin-top:0">' + esc(t('backup')) + '</h3>' +
    '<p class="muted small">資料只存呢部裝置。匯出備份檔自己保管；亦可下載後上載去你自己嘅 Google Drive／OneDrive（用你自己帳戶登入，唔經我哋伺服器，唔使俾密碼）。' +
    (st.lastBackupAt ? '上次匯出備份：' + esc(fmtDate(st.lastBackupAt)) + '。' : '未匯出過備份，建議而家匯出一次。') +
    '超過 14 日冇備份，首頁會溫和提醒，可以稍後提醒，唔會遮住功能。唔好清網站資料，會整走本機記錄同 AI Key。</p>' +
    '<div class="row"><button class="btn small" id="exportBtn">⬇ 匯出備份</button>' +
    '<button class="btn ghost small" id="importBtn">⬆ 匯入備份</button></div>' +
    '<input type="file" id="importFile" accept=".json,application/json" class="sr-only">' +
    '<div class="row" style="margin-top:10px"><a class="btn ghost small" href="https://drive.google.com" target="_blank" rel="noopener">開 Google Drive</a>' +
    '<a class="btn ghost small" href="https://onedrive.live.com" target="_blank" rel="noopener">開 OneDrive</a></div>' +
    '<label class="flabel">匯入分享碼（派任務）</label><textarea id="shareIn" placeholder="貼上 DWB1. 開頭嘅分享碼"></textarea>' +
    '<div class="row" style="margin-top:10px"><button class="btn ghost small" id="shareImport">匯入分享碼</button>' +
    '<button class="btn ghost small" id="scanQR">📷 掃 QR 匯入</button></div>' +
    '<label class="flabel">匯入完成回條碼</label><textarea id="receiptIn" placeholder="貼上回條碼"></textarea>' +
    '<button class="btn ghost small" id="receiptImport" style="margin-top:10px">記錄回條成績</button>' +
    (S.receipts.length ? '<p class="muted small">已記錄回條 ' + S.receipts.length + ' 張</p>' : '') + '</div>' +
    (st.mode === 'advanced' ? '<div class="card"><h3 style="margin-top:0">教師區</h3>' +
      '<button class="btn teal block" id="goTeacher">🏫 班級批量列印同成績表</button></div>' : '') +
    '<div class="card"><h3 style="margin-top:0">' + esc(t('privacy')) + '</h3>' +
    '<p class="muted small">公開 WebApp 版：唔使登入、冇廣告、免費 MIT 開源。詞書、任務、進度、錯題、設定只存你部裝置本機，' +
    '唔上傳、冇雲端同步；換機或清瀏覽器資料會冇咗，要匯出備份。影相 OCR／改手寫只會喺你逐次同意後，' +
    '將相傳去你自己設定嘅 AI 供應商；唔同意就唔傳。首次開啟需要網絡，之後基本版面離線可用（唔係 100% 離線：AI 功能要網絡）。</p>' +
    '<p class="muted small">版本 v' + VERSION + ' · 筆順資料收錄 ' + Object.keys(window.STROKES || {}).length + ' 個常用字（Make Me a Hanzi，Arphic 授權）· QR 函式庫 MIT／Apache-2.0</p>' +
    '<div class="row" style="margin-top:10px"><button class="btn teal small" id="checkUpdate">🔄 檢查／強制更新</button></div>' +
    '<p class="muted small">睇唔到新版就撳上面：只清程式快取再重新載入，唔會刪你嘅詞書、進度同 AI Key。唔好清網站資料，嗰樣會整走本機記錄同 Key。</p>' +
    '<div class="row"><button class="btn ghost small" id="delDemo">刪除示範資料</button>' +
    '<button class="btn danger small" id="clearAll">清除全部資料</button></div></div>';
  root.innerHTML = html;
  function segBind(id, attr, fn) {
    $$('#' + id + ' button', root).forEach(function (b) {
      b.onclick = function () {
        $$('#' + id + ' button', root).forEach(function (x) { x.classList.remove('on'); });
        b.classList.add('on'); fn(b.dataset[attr]);
      };
    });
  }
  $('#meMastery', root).onclick = function () { go('mastery'); };
  $('#meReport', root).onclick = function () { go('report'); };
  segBind('langSeg', 'l', function (v) { st.lang = v; save(); render(); });
  segBind('modeSeg', 'm', function (v) { st.mode = v; save(); render(); });
  segBind('fontSeg', 'f', function (v) { st.font = v; save(); applyPrefs(); });
  segBind('voiceSeg', 'v', function (v) { st.voiceLang = v; save(); });
  segBind('toneSeg', 't', function (v) { st.voiceTone = +v; save(); });
  segBind('speedSeg', 's', function (v) { st.speed = +v; save(); });
  segBind('orderSeg', 'o', function (v) { st.order = v; save(); });
  segBind('dictModeSeg', 'd', function (v) { st.dictMode = v; save(); });
  $('#lowStim', root).onchange = function () { st.lowStim = this.checked; save(); applyPrefs(); };
  $('#elderMode', root).onchange = function () { st.elder = this.checked; save(); applyPrefs(); toast(st.elder ? '長者幫孫模式開咗，返首頁睇下' : '長者模式關咗'); };
  $('#voiceGuide', root).onchange = function () {
    st.voiceGuide = this.checked; save();
    if (st.voiceGuide) {
      if (!missingVoiceLangs(['yue']).length) speak('廣東話語音提示開咗。', 'yue');
      else toast('呢部裝置未偵測到廣東話聲，唔會用普通話扮；去語音檢查睇安裝步驟。');
    }
  };
  function showVoiceCheck() {
    var box = $('#voiceCheck', root);
    if (!box) return;
    box.innerHTML = '<strong style="color:var(--brown)">聲音檢查（一眼睇明）</strong>' +
      voiceReport().map(function (r) {
        if (!r.voices.length) {
          return '<div class="card warm" style="margin:8px 0;padding:10px 12px">' +
            '<strong>' + esc(r.label) + '</strong> ⚠️ 未偵測到' + esc(r.label) + '聲' +
            '<div class="small">唔會用其他語言聲扮' + esc(r.label) + '。點加返：iPhone／iPad 去「設定 → 輔助使用 → 朗讀內容 → 語音」下載' + esc(r.label) +
            '語音；Android 去「設定 → 文字轉語音」安裝／揀啱語言；電腦去系統語音設定加語言包。加完返嚟重新整理呢頁再檢查。默書開波前都會自動檢查，冇聲會先提示，唔會默到一半先知。</div></div>';
        }
        return '<div class="card" style="margin:8px 0;padding:10px 12px">' +
          '<strong>' + esc(r.label) + '</strong> ✅ 有 ' + r.voices.length + ' 把聲，實際用緊：<strong>' + esc(r.voice) + '</strong>' +
          '<div class="small muted">逐把試聽，揀啱語言先好默書：</div>' +
          r.voices.slice(0, 6).map(function (v, vi) {
            return '<div class="row" style="margin-top:6px"><span class="small">' + esc(v.name) + '（' + esc(v.lang) + '）</span>' +
              '<button class="btn ghost small noflex" data-voice-test="' + r.lang + '|' + vi + '" style="min-height:44px">▶ 試聽</button></div>';
          }).join('') + '</div>';
      }).join('');
    $$('[data-voice-test]', box).forEach(function (b) {
      b.onclick = function () {
        var parts = b.dataset.voiceTest.split('|');
        var v = voicesFor(parts[0])[+parts[1]];
        var sample = parts[0] === 'en' ? 'The cat sat on the mat.' : '今天天氣很好，我們去公園。';
        speak(sample, parts[0], { voice: v });
      };
    });
  }
  showVoiceCheck();
  if (window.speechSynthesis) speechSynthesis.onvoiceschanged = function () { refreshVoices(); showVoiceCheck(); };
  $('#testYue', root).onclick = function () { speak('今天天氣很好，我們去公園。', 'yue'); };
  $('#testPth', root).onclick = function () { speak('今天天氣很好，我們去公園。', 'putonghua'); };
  $('#testEn', root).onclick = function () { speak('The cat sat on the mat.', 'en'); };
  $('#saveSettings', root).onclick = function () {
    st.repeatGap = Math.max(1, +$('#setGap', root).value || 3);
    st.writeSecPerChar = Math.max(2, +$('#setWrite', root).value || 6);
    st.wordRepeat = Math.max(1, +$('#setWordRep', root).value || 2);
    st.sentRepeat = Math.max(1, +$('#setSentRep', root).value || 3);
    st.readPunct = $('#setPunct', root).checked;
    st.timerOn = $('#setTimer', root).checked;
    st.showPinyin = $('#setPinyin', root).checked;
    st.toneColor = $('#setToneColor', root).checked;
    flushByokInputs(root);
    save(); toast('設定已儲存（AI Key 一併儲存）');
  };
  $('#profileSel', root).onchange = function () { S.activeProfile = this.value; save(); render(); };
  $('#addProfile', root).onclick = function () {
    var m = modal('<h2>加小朋友檔案</h2><label class="flabel">暱稱（唔使真名）</label><input type="text" id="npName">' +
      '<div class="row" style="margin-top:14px"><button class="btn ghost" id="npCancel">取消</button><button class="btn" id="npSave">加入</button></div>');
    $('#npCancel', m).onclick = closeModal;
    $('#npSave', m).onclick = function () {
      var name = $('#npName', m).value.trim() || '小朋友 ' + (S.profiles.length + 1);
      var pr = { id: C.uid('p'), name: name };
      S.profiles.push(pr); S.activeProfile = pr.id; save(); closeModal(); render();
    };
  };
  renderByok(root);
  $('#addByok', root).onclick = function () {
    if ((st.byok || []).length >= 5) { toast('最多 5 個 AI Key'); return; }
    if (!st.byok) st.byok = [];
    st.byok.push({ name: BYOK_PRESETS.agnes.name, endpoint: BYOK_PRESETS.agnes.endpoint, model: BYOK_PRESETS.agnes.model, key: '' });
    save(); renderByok(root);
  };
  $('#exportBtn', root).onclick = function () { exportBackup(); render(); };
  $('#importBtn', root).onclick = function () { $('#importFile', root).click(); };
  $('#importFile', root).onchange = function (e) {
    var f = e.target.files[0]; if (!f) return;
    f.text().then(function (txt) {
      var data;
      try { data = JSON.parse(txt); } catch (err) { toast('備份檔格式唔啱'); return; }
      if (!data.tasks || !data.books) { toast('備份檔格式唔啱'); return; }
      confirmBox('還原備份？', '會覆蓋而家呢部裝置嘅資料（AI Key 會保留）。', '還原').then(function (ok) {
        if (!ok) return;
        var keepByok = S.settings.byok;
        S = data;
        S.settings = Object.assign(defaultSettings(), S.settings || {});
        S.settings.byok = keepByok;
        save(); toast('已還原備份'); go('home');
      });
    });
  };
  function importShareCode(code) {
    var payload;
    try { payload = C.decodeShare(code); } catch (e) { toast('分享碼唔啱'); return; }
    if (payload.type === 'receipt') { recordReceipt(payload); return; }
    if (payload.type !== 'task' || !payload.words) { toast('分享碼內容唔啱'); return; }
    var m = modal('<h2>匯入任務預覽</h2><p><strong>' + esc(payload.title) + '</strong> · ' +
      esc(subjectLabel(payload.subject)) + ' · ' + payload.words.length + ' 詞彙</p>' +
      '<p class="muted">' + esc(payload.words.slice(0, 20).join('、')) + (payload.words.length > 20 ? '…' : '') + '</p>' +
      '<label class="flabel">任務名稱</label><input type="text" id="impTitle" value="' + esc(payload.title) + '">' +
      '<label class="flabel">默書日期</label><input type="date" id="impDate" value="' + esc(payload.date || C.todayStr()) + '">' +
      '<div class="row" style="margin-top:14px"><button class="btn ghost" id="impCancel">取消</button>' +
      '<button class="btn" id="impSave">建立任務</button></div>');
    $('#impCancel', m).onclick = closeModal;
    $('#impSave', m).onclick = function () {
      closeModal();
      saveTask({ title: $('#impTitle', m).value.trim() || payload.title, subject: payload.subject || 'zh',
        date: $('#impDate', m).value || C.todayStr(), joinReview: true }, payload.words);
    };
  }
  function recordReceipt(payload) {
    S.receipts.push(Object.assign({ importedAt: C.todayStr() }, payload));
    save(); toast('已記錄回條：' + payload.title + ' 得分 ' + payload.score); render();
  }
  $('#shareImport', root).onclick = function () { importShareCode($('#shareIn', root).value); };
  $('#receiptImport', root).onclick = function () {
    var payload;
    try { payload = C.decodeShare($('#receiptIn', root).value); } catch (e) { toast('回條碼唔啱'); return; }
    if (payload.type !== 'receipt') { toast('呢個唔係回條碼'); return; }
    recordReceipt(payload);
  };
  $('#scanQR', root).onclick = function () { scanQRModal(importShareCode); };
  var gt = $('#goTeacher', root); if (gt) gt.onclick = function () { go('teacher'); };
  $('#checkUpdate', root).onclick = function () { window.forceUpdateApp(); };
  $('#delDemo', root).onclick = function () {
    confirmBox('刪除示範資料？', '示範任務同詞書會被刪除，你自己嘅資料唔受影響。', '刪除').then(function (ok) {
      if (!ok) return;
      S.tasks = S.tasks.filter(function (x) { return !x.demo; });
      S.books = S.books.filter(function (x) { return !x.demo; });
      S.demo = false; save(); toast('示範資料已刪除'); go('home');
    });
  };
  $('#clearAll', root).onclick = function () {
    confirmBox('清除全部資料？', '呢部裝置嘅詞書、任務、進度、錯題、設定（包 AI Key）會全部刪除，唔可以還原。建議先匯出備份。', '全部清除').then(function (ok) {
      if (!ok) return;
      localStorage.removeItem(LS_KEY);
      S = seedDemo(); S.tasks = []; S.books = []; S.demo = false; save(); go('home');
    });
  };
};
function byokSavedLabel(k) {
  if (!k || !k.key) return '⚪ 未入 Key';
  var tail = k.key.length > 4 ? k.key.slice(-4) : '••••';
  var ok = false;
  try {
    var raw = JSON.parse(localStorage.getItem(LS_KEY) || '{}');
    var saved = (raw.settings && raw.settings.byok) || [];
    ok = saved.some(function (x) { return x.key === k.key; });
  } catch (e) {}
  return ok ? '✅ 已儲存喺呢部裝置（尾四位 ••••' + tail + '），重新整理都仲喺度'
            : '⚠️ 未儲存成功，請再入一次';
}
function flushByokInputs(root) {
  var list = $('#byokList', root); if (!list) return;
  (S.settings.byok || []).forEach(function (k, i) {
    var name = $('[data-bk-name="' + i + '"]', list);
    if (!name) return;
    k.name = name.value.trim();
    k.endpoint = $('[data-bk-endpoint="' + i + '"]', list).value.trim();
    k.model = $('[data-bk-model="' + i + '"]', list).value.trim();
    k.key = $('[data-bk-key="' + i + '"]', list).value.replace(/\s+/g, '');
  });
  save();
}
function renderByok(root) {
  var list = $('#byokList', root); if (!list) return;
  if (!S.settings.byok) S.settings.byok = [];
  var byok = S.settings.byok;
  if (!byok.length) {
    list.innerHTML = '<div class="card warm" style="margin:8px 0"><strong>未設定 AI Key</strong>' +
      '<p class="small" style="margin:.4em 0">影相 OCR 要有 AI Key 先識別到。唔綁卡選擇：<br>' +
      '1\uFE0F\u20E3 Agnes AI：去 <a href="https://platform.agnes-ai.com" target="_blank" rel="noopener">platform.agnes-ai.com</a> 申請（agnes-3.0-flash 識睇相，試用期 $0，完咗可能收費）<br>' +
      '2️⃣ Google Gemini：去 <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">aistudio.google.com/apikey</a> 申請<br>' +
      '2️⃣ Groq：去 <a href="https://console.groq.com/keys" target="_blank" rel="noopener">console.groq.com/keys</a> 申請（免費額度）<br>' +
      '申請前請核實收費同免費額度。攞到 Key 之後撳下面「＋ 加 AI Key」，揀供應商、貼上 Key 就自動儲存。</p></div>';
    return;
  }
  list.innerHTML = byok.map(function (k, i) {
    var preset = presetForEndpoint(k.endpoint);
    return '<div class="card" style="margin:8px 0"><strong>Key ' + (i + 1) + '</strong> ' +
      '<span class="badge ' + (k.key ? 'teal' : '') + '" data-bk-status="' + i + '">' + esc(byokSavedLabel(k)) + '</span>' +
      '<label class="flabel">供應商</label><select data-bk-preset="' + i + '">' +
      Object.keys(BYOK_PRESETS).map(function (pk) {
        return '<option value="' + pk + '" ' + (preset === pk ? 'selected' : '') + '>' + esc(BYOK_PRESETS[pk].label) + '</option>';
      }).join('') + '</select>' +
      '<p class="muted small" data-bk-note="' + i + '">' + esc(BYOK_PRESETS[preset].note) + '</p>' +
      '<label class="flabel">名稱</label><input type="text" data-bk-name="' + i + '" value="' + esc(k.name || '') + '" placeholder="例如：我的 AI">' +
      '<label class="flabel">Endpoint 網址（揀供應商會自動填，唔使改）</label><input type="text" data-bk-endpoint="' + i + '" value="' + esc(k.endpoint || '') + '" autocapitalize="off" autocorrect="off" spellcheck="false">' +
      '<label class="flabel">模型名（要識睇相嘅 vision 模型）</label><input type="text" data-bk-model="' + i + '" value="' + esc(k.model || '') + '" autocapitalize="off" autocorrect="off" spellcheck="false">' +
      '<label class="flabel">API Key（貼上即自動儲存，只存呢部裝置）</label>' +
      '<input type="password" data-bk-key="' + i + '" value="' + esc(k.key || '') + '" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="喺呢度貼上 Key">' +
      '<div class="row" style="margin-top:10px"><button class="btn small" data-bk-save="' + i + '">💾 儲存 Key</button>' +
      '<button class="btn teal small" data-bk-test="' + i + '">🔌 測試連線</button>' +
      '<button class="btn ghost small" data-bk-clear="' + i + '">清除 Key</button>' +
      '<button class="btn danger small" data-bk-del="' + i + '">刪除</button></div>' +
      '<p class="small" data-bk-testmsg="' + i + '" style="margin:.6em 0 0"></p></div>';
  }).join('');
  function refreshStatus(i) {
    var st = $('[data-bk-status="' + i + '"]', list);
    if (st) { st.textContent = byokSavedLabel(byok[i]); st.className = 'badge ' + (byok[i].key ? 'teal' : ''); }
  }
  function autoSave(i) { flushByokInputs(root); refreshStatus(i); }
  byok.forEach(function (k, i) {
    ['name', 'endpoint', 'model', 'key'].forEach(function (field) {
      var inp = $('[data-bk-' + field + '="' + i + '"]', list);
      if (!inp) return;
      inp.addEventListener('input', function () { autoSave(i); });
      inp.addEventListener('change', function () { autoSave(i); });
    });
    var sel = $('[data-bk-preset="' + i + '"]', list);
    sel.onchange = function () {
      var pr = BYOK_PRESETS[sel.value];
      if (sel.value !== 'custom') {
        $('[data-bk-endpoint="' + i + '"]', list).value = pr.endpoint;
        $('[data-bk-model="' + i + '"]', list).value = pr.model;
        var curName = $('[data-bk-name="' + i + '"]', list).value.trim();
        var presetNames = Object.keys(BYOK_PRESETS).map(function (pk) { return BYOK_PRESETS[pk].name; });
        if (!curName || presetNames.indexOf(curName) >= 0) $('[data-bk-name="' + i + '"]', list).value = pr.name;
      }
      $('[data-bk-note="' + i + '"]', list).textContent = pr.note;
      autoSave(i);
      toast('已揀 ' + pr.label + '，貼上 Key 就自動儲存');
    };
  });
  $$('[data-bk-save]', list).forEach(function (b) {
    b.onclick = function () {
      var i = +b.dataset.bkSave;
      autoSave(i);
      if (!byok[i].key) { toast('未入 Key：請喺 API Key 欄貼上 Key'); return; }
      if (!byok[i].endpoint || !byok[i].model) { toast('請填 endpoint 同模型名，或者揀上面供應商自動填'); return; }
      toast('✅ AI Key 已儲存喺呢部裝置');
      var msg = $('[data-bk-testmsg="' + i + '"]', list);
      if (msg) msg.textContent = '✅ 已儲存。建議撳「測試連線」確認用到，先去影相 OCR。';
    };
  });
  $$('[data-bk-test]', list).forEach(function (b) {
    b.onclick = function () {
      var i = +b.dataset.bkTest;
      autoSave(i);
      var msg = $('[data-bk-testmsg="' + i + '"]', list);
      if (!byok[i].key || !byok[i].endpoint || !byok[i].model) {
        msg.textContent = '⚠️ 未填齊：要揀供應商（自動填 endpoint＋模型）同貼上 Key，先測試到。';
        return;
      }
      msg.textContent = '🔌 測試中…用你嘅 Key 發一個最細請求去供應商。';
      b.disabled = true;
      testByok(byok[i]).then(function () {
        b.disabled = false;
        msg.textContent = '✅ 連線成功！呢把 Key 同模型用到，而家可以去影相 OCR。';
      }).catch(function (err) {
        b.disabled = false;
        msg.textContent = '❌ ' + (err.message || err);
      });
    };
  });
  $$('[data-bk-clear]', list).forEach(function (b) {
    b.onclick = function () {
      var i = +b.dataset.bkClear;
      byok[i].key = ''; save(); renderByok(root); toast('Key 已清除');
    };
  });
  $$('[data-bk-del]', list).forEach(function (b) {
    b.onclick = function () { byok.splice(+b.dataset.bkDel, 1); save(); renderByok(root); };
  });
}
function scanQRModal(onCode) {
  var m = modal('<h2>掃 QR 匯入</h2><p class="muted small">俾相機權限後，對準派任務 QR。掃唔到可以貼分享碼。</p>' +
    '<video id="qrVideo" playsinline style="width:100%;border-radius:14px;background:#2b1a0e"></video>' +
    '<p id="qrScanStatus" class="muted">啟動相機中…</p><button class="btn ghost block" id="qrScanClose">關閉</button>');
  var stream = null, raf = null;
  function stop() {
    if (raf) cancelAnimationFrame(raf);
    if (stream) stream.getTracks().forEach(function (tr) { tr.stop(); });
  }
  $('#qrScanClose', m).onclick = function () { stop(); closeModal(); };
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || typeof jsQR === 'undefined') {
    $('#qrScanStatus', m).textContent = '呢部裝置／瀏覽器唔支援相機掃碼，請貼分享碼匯入。';
    return;
  }
  navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } }).then(function (s) {
    stream = s;
    var video = $('#qrVideo', m);
    video.srcObject = s; video.play();
    var canvas = document.createElement('canvas');
    function tick() {
      if (video.readyState === video.HAVE_ENOUGH_DATA) {
        canvas.width = video.videoWidth; canvas.height = video.videoHeight;
        var ctx = canvas.getContext('2d');
        ctx.drawImage(video, 0, 0);
        var img = ctx.getImageData(0, 0, canvas.width, canvas.height);
        var code = jsQR(img.data, img.width, img.height);
        if (code && code.data) { stop(); closeModal(); onCode(code.data); return; }
      }
      raf = requestAnimationFrame(tick);
    }
    tick();
  }).catch(function () {
    $('#qrScanStatus', m).textContent = '開唔到相機（可能未俾權限），請貼分享碼匯入。';
  });
}

/* ----- teacher ----- */
VIEWS.teacher = function (root) {
  var tasks = myTasks();
  var html = backBtn() + '<h2>教師區</h2>' +
    '<p class="muted small">班級資料只存呢部裝置，同個人進度分開。學生只用暱稱／學號，唔使真名。</p>' +
    '<div class="card"><h3 style="margin-top:0">班級名單</h3>' +
    '<textarea id="stuList" placeholder="逐行一個暱稱／學號，例如：01&#10;02&#10;03">' +
    esc(S.teacher.students.join('\n')) + '</textarea>' +
    '<button class="btn ghost block" id="stuSave" style="margin-top:10px">儲存名單</button></div>' +
    '<div class="card"><h3 style="margin-top:0">批量列印默書紙</h3>' +
    '<label class="flabel">揀任務</label><select id="teachTask">' +
    tasks.map(function (x) { return '<option value="' + x.id + '">' + esc(x.title) + '</option>'; }).join('') + '</select>' +
    '<label class="flabel">班別（列印喺紙面，可留空）</label>' +
    '<input type="text" id="teachClass" placeholder="例如：3A" value="' + esc(S.teacher.className || '') + '">' +
    '<label class="checkrow"><input type="checkbox" id="teachTian" ' + (S.teacher.tian !== false ? 'checked' : '') +
    ' style="width:28px;height:28px"><span>田字格（中文默書用；唔揀就用橫線）</span></label>' +
    '<p class="muted small">每位學生隨機次序版本連版本碼，紙面有班別／學號／姓名／分數格，答案紙分開列印。</p>' +
    '<div class="row"><button class="btn small" id="teachPrint">🖨️ 列印全部版本</button>' +
    '<button class="btn ghost small" id="teachKey">🖨️ 列印答案紙</button></div></div>' +
    '<div class="card"><h3 style="margin-top:0">成績表</h3><div id="scoreTable"></div>' +
    '<div class="row" style="margin-top:10px"><button class="btn ghost small" id="csvBtn">⬇ 匯出 CSV</button>' +
    '<button class="btn danger small" id="teachClear">清除班級資料</button></div></div>';
  root.innerHTML = html;
  bindBack(root, 'me');
  function renderScores() {
    var box = $('#scoreTable', root);
    if (!S.teacher.students.length) { box.innerHTML = '<p class="muted">先儲存班級名單。</p>'; return; }
    var taskId = $('#teachTask', root) ? $('#teachTask', root).value : '';
    var rows = S.teacher.students.map(function (stu) {
      var rec = S.teacher.scores.filter(function (s) { return s.student === stu && s.taskId === taskId; })[0];
      return '<tr><td>' + esc(stu) + '</td><td><input type="number" min="0" max="100" data-score="' + esc(stu) +
        '" placeholder="未入" value="' + (rec ? rec.score : '') + '" style="min-height:44px"></td></tr>';
    }).join('');
    var vals = S.teacher.scores.filter(function (s) { return s.taskId === taskId; }).map(function (s) { return s.score; });
    var avg = vals.length ? Math.round(vals.reduce(function (a, b) { return a + b; }, 0) / vals.length) : null;
    box.innerHTML = '<table class="scores"><tr><th>學生</th><th>分數</th></tr>' + rows + '</table>' +
      (avg != null ? '<p class="muted">全班平均：' + avg + '（' + vals.length + ' 人有分數）</p>' : '') +
      '<button class="btn teal block" id="scoreSave" style="margin-top:10px">儲存分數</button>';
    $('#scoreSave', box).onclick = function () {
      $$('[data-score]', box).forEach(function (inp) {
        var stu = inp.dataset.score;
        if (inp.value === '') {
          /* Blank means not entered yet, never 100: remove any old record. */
          S.teacher.scores = S.teacher.scores.filter(function (s) { return !(s.student === stu && s.taskId === taskId); });
          return;
        }
        var v = Math.max(0, Math.min(100, +inp.value));
        var rec = S.teacher.scores.filter(function (s) { return s.student === stu && s.taskId === taskId; })[0];
        if (rec) rec.score = v;
        else S.teacher.scores.push({ student: stu, taskId: taskId, score: v });
      });
      save(); toast('分數已儲存'); renderScores();
    };
  }
  renderScores();
  $('#stuSave', root).onclick = function () {
    S.teacher.students = $('#stuList', root).value.split('\n').map(function (s) { return s.trim(); }).filter(Boolean);
    save(); toast('名單已儲存'); renderScores();
  };
  var tt = $('#teachTask', root); if (tt) tt.onchange = renderScores;
  $('#teachPrint', root).onclick = function () {
    var task = taskById($('#teachTask', root).value);
    if (!task || !S.teacher.students.length) { toast('先揀任務同儲存名單'); return; }
    S.teacher.className = ($('#teachClass', root).value || '').trim();
    S.teacher.tian = $('#teachTian', root).checked;
    save();
    var w = window.open('', '_blank');
    if (!w) { toast('瀏覽器封鎖咗列印視窗'); return; }
    var tian = S.teacher.tian;
    var pages = S.teacher.students.map(function (stu, si) {
      var order = C.shuffle(task.items, 1000 + si * 131);
      var rows = order.map(function (item, qi) {
        var cells = '';
        if (tian) {
          var n = Math.max(2, item.text.length);
          for (var k = 0; k < n; k++) cells += '<span class="tian"></span>';
          return '<div class="q"><span class="qn">' + (qi + 1) + '.</span><span class="cells">' + cells + '</span></div>';
        }
        return '<div class="q"><span class="qn">' + (qi + 1) + '.</span><span class="line"></span></div>';
      }).join('');
      return '<div class="page"><h1>' + esc(task.title) + '</h1>' +
        '<div class="head"><span>班別：' + esc(S.teacher.className || '＿＿＿') + '</span>' +
        '<span>學號：' + esc(stu) + '</span><span>姓名：＿＿＿＿＿＿</span>' +
        '<span>分數：＿＿＿／100</span></div>' +
         '<div class="head sub"><span>日期：' + esc(task.date) + '</span>' +
        '<span>版本碼：V' + String(si + 1).padStart(2, '0') + '</span></div>' +
        '<div class="qs' + (tian ? ' tianqs' : '') + '">' + rows + '</div></div>';
    }).join('');
    w.document.write('<html><head><title>批量默書紙</title><style>' +
      '@page{size:A4;margin:14mm}body{font-family:sans-serif;margin:0;padding:18px;color:#222}' +
      '@media print{body{padding:0}}' +
      '.qs.tianqs{display:grid;grid-template-columns:1fr 1fr;column-gap:36px}' +
      '.page{page-break-after:always}.page:last-child{page-break-after:auto}' +
      'h1{font-size:22px;margin:0 0 10px}.head{display:flex;justify-content:space-between;gap:16px;' +
      'font-size:16px;margin:6px 0;flex-wrap:wrap}.head.sub{color:#555;font-size:14px;margin-bottom:14px}' +
      '.q{display:flex;align-items:center;gap:12px;margin:16px 0;width:100%}' +
      '.qn{font-size:18px;min-width:36px}.cells{display:flex;gap:6px;flex-wrap:wrap}' +
      '.tian{width:64px;height:64px;border:1.5px solid #888;position:relative;display:inline-block}' +
      '.tian:before{content:"";position:absolute;left:50%;top:0;bottom:0;border-left:1px dashed #bbb}' +
      '.tian:after{content:"";position:absolute;top:50%;left:0;right:0;border-top:1px dashed #bbb}' +
      '.line{flex:1;border-bottom:1.5px solid #888;height:44px}' +
      '</style></head><body>' + pages +
      '<script>window.print()<\/script></body></html>');
    w.document.close();
  };
  $('#teachKey', root).onclick = function () {
    var task = taskById($('#teachTask', root).value);
    if (!task) { toast('先揀任務'); return; }
    printTaskList(task);
  };
  $('#csvBtn', root).onclick = function () {
    var taskId = $('#teachTask', root) ? $('#teachTask', root).value : '';
    var task = taskById(taskId);
    if (!S.teacher.students.length) { toast('先儲存班級名單'); return; }
    var rows = [['班別', '學號／暱稱', '任務', '日期', '分數']].concat(
      S.teacher.students.map(function (stu) {
        var rec = S.teacher.scores.filter(function (s) { return s.student === stu && s.taskId === taskId; })[0];
        return [S.teacher.className || '', stu, task ? task.title : '', task ? task.date : '',
          rec ? rec.score : '未入'];
      }));
    downloadFile('class-scores.csv', '\ufeff' + C.toCSV(rows), 'text/csv;charset=utf-8');
    toast('CSV 已下載（未入分數嘅會寫「未入」）');
  };
  $('#teachClear', root).onclick = function () {
    confirmBox('清除班級資料？', '名單同成績會被刪除。', '清除').then(function (ok) {
      if (!ok) return;
      S.teacher = { students: [], scores: [], className: '', tian: true }; save(); render();
    });
  };
};

/* ----- init ----- */
window.addEventListener('beforeinstallprompt', function (e) {
  e.preventDefault(); window._deferredInstall = e;
});
/* ----- app update: never let a stale SW cache trap the user on an old version.
   Force update clears Cache Storage only; localStorage (records + AI keys) is untouched. ----- */
window.forceUpdateApp = function () {
  toast('更新緊，唔會刪你嘅記錄同 AI Key…');
  var jobs = [];
  if ('serviceWorker' in navigator) {
    jobs.push(navigator.serviceWorker.getRegistration().then(function (reg) {
      return reg ? reg.update().catch(function () {}) : null;
    }).catch(function () {}));
  }
  if (window.caches) {
    jobs.push(caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) { return caches.delete(k); }));
    }).catch(function () {}));
  }
  Promise.all(jobs).then(function () {
    location.replace(location.pathname + '?upd=' + Date.now());
  });
};
function versionNewer(a, b) {
  var pa = String(a).split('.'), pb = String(b).split('.');
  for (var i = 0; i < 3; i++) {
    var x = parseInt(pa[i] || '0', 10), y = parseInt(pb[i] || '0', 10);
    if (x !== y) return x > y;
  }
  return false;
}
function showUpdateBanner(latest) {
  if (document.getElementById('updBanner')) return;
  var bar = document.createElement('div');
  bar.id = 'updBanner';
  bar.setAttribute('role', 'alert');
  bar.style.cssText = 'position:fixed;left:12px;right:12px;bottom:calc(84px + env(safe-area-inset-bottom));z-index:95;' +
    'background:#4a2c17;color:#fff3d9;border-radius:16px;padding:12px 14px;display:flex;gap:10px;align-items:center;' +
    'box-shadow:0 6px 24px rgba(58,33,16,.4);font-weight:700';
  bar.innerHTML = '<span style="flex:1">有新版本 v' + latest + '（你而家 v' + VERSION + '）</span>' +
    '<button id="updNow" style="min-height:48px;padding:10px 18px;border:none;border-radius:999px;' +
    'background:linear-gradient(135deg,#f6c453,#e8a33d);color:#3a2110;font-weight:800;font-family:inherit;cursor:pointer">立即更新</button>';
  document.body.appendChild(bar);
  document.getElementById('updNow').onclick = function () { window.forceUpdateApp(); };
}
function checkLatestVersion() {
  if (location.protocol.indexOf('http') !== 0) return;
  fetch('version.json?ts=' + Date.now(), { cache: 'no-store' }).then(function (r) {
    return r.ok ? r.json() : null;
  }).then(function (d) {
    if (d && d.version && versionNewer(d.version, VERSION)) showUpdateBanner(d.version);
  }).catch(function () {});
}
if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) {
  var hadController = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', function () {
    if (!hadController) return; /* first install: no reload needed */
    try {
      if (sessionStorage.getItem('dwb-sw-reloaded')) return;
      sessionStorage.setItem('dwb-sw-reloaded', '1');
    } catch (e) {}
    location.reload();
  });
  window.addEventListener('load', function () {
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(function (reg) {
      window._swReg = reg;
      reg.update().catch(function () {});
      reg.onupdatefound = function () {
        var sw = reg.installing;
        if (!sw) return;
        sw.onstatechange = function () {
          if (sw.state === 'installed' && navigator.serviceWorker.controller) {
            showUpdateBanner('新');
          }
        };
      };
      document.addEventListener('visibilitychange', function () {
        if (document.visibilityState === 'visible') {
          reg.update().catch(function () {});
          checkLatestVersion();
        }
      });
      window.addEventListener('online', function () { reg.update().catch(function () {}); });
    }).catch(function () {});
    checkLatestVersion();
  });
}
save();
render();
})();
