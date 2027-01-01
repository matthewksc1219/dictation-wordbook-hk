/* Dictation Wordbook HK - pure logic (browser + Node tests). MIT. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DWBCore = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  function uid(p) { return (p || 'id') + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }
  function todayStr(d) { d = d || new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function addDays(dateStr, n) { var d = new Date(dateStr + 'T12:00:00'); d.setDate(d.getDate() + n); return todayStr(d); }
  function diffDays(a, b) { return Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / 86400000); }
  var EBBINGHAUS = [1, 3, 7, 14, 30];
  function reviewDates(fromStr) { return EBBINGHAUS.map(function (n) { return addDays(fromStr, n); }); }
  function nextReviewDate(fromStr, streak) {
    var idx = Math.min(Math.max(streak || 0, 0), EBBINGHAUS.length - 1);
    return addDays(fromStr, EBBINGHAUS[idx]);
  }
  /* Parse pasted text into items: lines / commas / enumeration commas. Strips numbering. */
  function parseWords(text) {
    if (!text) return [];
    var raw = String(text).replace(/\r/g, '\n').split(/[\n,，、;；]+/);
    var out = [], seen = {};
    raw.forEach(function (s) {
      s = s.trim().replace(/^\d+\s*[.、)）:：]\s*/, '').replace(/^[（(]\d+[)）]\s*/, '').trim();
      if (!s) return;
      var key = s.toLowerCase();
      if (seen[key]) return; seen[key] = 1; out.push(s);
    });
    return out;
  }
  function isEnglish(s) { return /^[A-Za-z][A-Za-z '\-]*$/.test(String(s).trim()); }
  function normAnswer(s) { return String(s || '').trim().toLowerCase().replace(/\s+/g, ' ').replace(/[。.!！?？,，]$/g, ''); }
  function checkAnswer(target, given) { return normAnswer(target) === normAnswer(given); }
  /* Error-cause diagnosis. Returns a code string. */
  function errorCause(target, given) {
    target = String(target || ''); given = String(given || '');
    if (checkAnswer(target, given)) return 'correct';
    if (isEnglish(target)) {
      var t = normAnswer(target), g = normAnswer(given);
      if (!g) return 'blank';
      if (t.replace(/(.)\1+/g, '$1') === g.replace(/(.)\1+/g, '$1')) return 'double-letter';
      if (t.replace(/[aeiou]/g, '') === g.replace(/[aeiou]/g, '')) return 'vowel';
      if (g.length < t.length && t.indexOf(g) >= 0) return 'missing-letter';
      if (g.length > t.length && g.indexOf(t) >= 0) return 'extra-letter';
      var ts = t.split('').sort().join(''), gs = g.split('').sort().join('');
      if (ts === gs) return 'letter-order';
      if (Math.abs(t.length - g.length) === 1) return 'missing-or-extra';
      return 'spelling';
    }
    if (!given.trim()) return 'blank';
    if (given.trim().length < target.trim().length) return 'missing-char';
    if (given.trim().length > target.trim().length) return 'extra-char';
    return 'similar-char';
  }
  /* Mastery: 0 new, 1 learning, 2 consolidating, 3 mastered. Stars only go up. */
  function masteryAfter(current, correct) {
    current = current || { level: 0, streak: 0, wrong: 0, right: 0 };
    var m = { level: current.level || 0, streak: current.streak || 0, wrong: current.wrong || 0, right: current.right || 0 };
    if (correct) { m.right++; m.streak++; if (m.streak >= 3) m.level = 3; else if (m.streak >= 1) m.level = Math.max(m.level, 2); }
    else { m.wrong++; m.streak = 0; m.level = Math.min(Math.max(m.level, 1), 2); if (m.level === 3) m.level = 2; }
    return m;
  }
  /* Countdown plan D-3..D-0 */
  function countdownPlan(taskDate, today) {
    var d = diffDays(today, taskDate);
    var plan = [];
    var labels = { 3: '認字＋四步學習新詞', 2: '練習＋錯詞加密', 1: '全範圍模擬默書', 0: '今日默書，加油' };
    [3, 2, 1, 0].forEach(function (n) {
      plan.push({ offset: n, date: addDays(taskDate, -n), label: labels[n], state: d > n ? 'upcoming' : (d === n ? 'today' : 'past') });
    });
    return { daysLeft: d, plan: plan };
  }
  /* Share code: base64url of UTF-8 JSON with prefix. No personal data by design. */
  function encodeShare(obj) {
    var json = JSON.stringify(obj);
    var b64;
    if (typeof Buffer !== 'undefined') b64 = Buffer.from(json, 'utf8').toString('base64');
    else b64 = btoa(unescape(encodeURIComponent(json)));
    return 'DWB1.' + b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function decodeShare(code) {
    code = String(code || '').trim();
    if (code.indexOf('DWB1.') !== 0) throw new Error('bad-code');
    var b64 = code.slice(5).replace(/-/g, '+').replace(/_/g, '/');
    while (b64.length % 4) b64 += '=';
    var json;
    if (typeof Buffer !== 'undefined') json = Buffer.from(b64, 'base64').toString('utf8');
    else json = decodeURIComponent(escape(atob(b64)));
    return JSON.parse(json);
  }
  function shuffle(arr, seed) {
    var a = arr.slice(); var s = seed || Math.floor(Math.random() * 1e9);
    function rnd() { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; }
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function toCSV(rows) {
    return rows.map(function (r) {
      return r.map(function (c) {
        c = String(c == null ? '' : c);
        return /[",\n]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c;
      }).join(',');
    }).join('\r\n');
  }
  function spellingBlanks(word) {
    /* Choose ~40% letters to blank, keep first letter visible. */
    var w = String(word); var idx = [];
    for (var i = 1; i < w.length; i++) if (/[A-Za-z]/.test(w[i])) idx.push(i);
    var n = Math.max(1, Math.round(idx.length * 0.45));
    var chosen = shuffle(idx, w.length * 7919 + w.charCodeAt(0)).slice(0, n).sort(function (a, b) { return a - b; });
    return chosen;
  }
  function stripSecrets(state) {
    var copy = JSON.parse(JSON.stringify(state));
    if (copy.settings) { delete copy.settings.byok; }
    return copy;
  }
  return {
    uid: uid, todayStr: todayStr, addDays: addDays, diffDays: diffDays,
    EBBINGHAUS: EBBINGHAUS, reviewDates: reviewDates, nextReviewDate: nextReviewDate,
    parseWords: parseWords, isEnglish: isEnglish, normAnswer: normAnswer, checkAnswer: checkAnswer,
    errorCause: errorCause, masteryAfter: masteryAfter, countdownPlan: countdownPlan,
    encodeShare: encodeShare, decodeShare: decodeShare, shuffle: shuffle, toCSV: toCSV,
    spellingBlanks: spellingBlanks, stripSecrets: stripSecrets
  };
});
