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
    var cleaned = String(text).replace(/\r/g, '\n').replace(/\u3000/g, ' ');
    /* Inline numbered lists on one line: "1. 學習 2. 友誼" -> separate items. */
    cleaned = cleaned.replace(/\s+(?=\d+\s*[.、)）:：]\s*[^\s])/g, '\n');
    /* Space-separated Chinese words on one line: "學習 友誼 努力" -> separate.
       Only split when every chunk is CJK (sentences with punctuation stay whole). */
    cleaned = cleaned.split('\n').map(function (line) {
      var parts = line.trim().split(/\s+/);
      if (parts.length > 1 && parts.every(function (p) {
        return /^[\u3400-\u9fff]{1,6}$/.test(p.replace(/^\d+\s*[.、)）:：]\s*/, ''));
      })) return parts.join('\n');
      return line;
    }).join('\n');
    var raw = cleaned.split(/[\n,，、;；\t]+/);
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
  /* Backup reminder: due when never exported or >=14 days, unless snoozed. */
  function backupStatus(lastBackupAt, snoozeUntil, today) {
    var days = lastBackupAt ? diffDays(lastBackupAt, today) : null;
    var snoozed = !!(snoozeUntil && snoozeUntil > today);
    var due = !snoozed && (days == null || days >= 14);
    return { due: due, days: days, snoozed: snoozed };
  }
  /* Local photo quality verdict from on-device stats (nothing uploaded). */
  function imageQualityVerdict(stats) {
    var issues = [];
    if (!stats) return { ok: true, issues: issues };
    /* White paper is naturally bright, so judge by dark-text presence and
       washed-out shadows rather than raw brightness alone. */
    if (stats.mean < 80) issues.push('相片太暗，開燈或者去光啲嘅地方重影會清楚啲');
    if (stats.darkPct != null && stats.darkPct < 0.3 && stats.mean > 235 && stats.blurVar >= 25) issues.push('相片太光／過曝，字可能俾光洗走，避開直射光再影');
    if (stats.clippedPct > 18) issues.push('有反光／過曝白位，可能洗走啲字，轉少少角度避開反光');
    if (stats.p95 - stats.p1 < 60 && stats.mean >= 80) issues.push('對比太低，字同紙唔夠分明');
    if (stats.blurVar < 25) issues.push('相片可能矇咗，拎穩部機、撳一下對焦再影');
    return { ok: !issues.length, issues: issues };
  }
  /* Estimate text-line skew (degrees, clockwise positive) from dark-pixel
     points by maximising row-projection variance. Estimate only. */
  function estimateSkewAngle(points) {
    if (!points || points.length < 80) return null;
    var best = null, bestScore = -1;
    for (var a = -10; a <= 10; a += 1) {
      var rad = a * Math.PI / 180, sin = Math.sin(rad), cos = Math.cos(rad);
      var rows = {};
      for (var i = 0; i < points.length; i++) {
        var y = Math.round(-sin * points[i][0] + cos * points[i][1]);
        rows[y] = (rows[y] || 0) + 1;
      }
      var score = 0;
      Object.keys(rows).forEach(function (k) { score += rows[k] * rows[k]; });
      if (score > bestScore) { bestScore = score; best = a; }
    }
    return best;
  }
  /* Merge OCR items from several photos: dedupe case-insensitively,
     keep the higher-confidence copy and its source photo. */
  function mergeProofItems(items) {
    var out = [], seen = {};
    (items || []).forEach(function (it) {
      var text = String(it.text || '').trim();
      if (!text) return;
      var key = text.toLowerCase();
      if (seen[key] != null) {
        var prev = out[seen[key]];
        if ((it.confidence || 0) > (prev.confidence || 0)) out[seen[key]] = it;
        return;
      }
      seen[key] = out.length;
      out.push(it);
    });
    return out;
  }

  /* Familiarity 0-100 from right/wrong/streak. Stars/mastery never punish. */
  /* Familiarity 0-100, weighted by attempt count so one lucky answer
     cannot look mastered: accuracy counts more as attempts grow
     (confidence = total/(total+2)); streak adds a small capped bonus.
     1 correct = 33%, 3 correct in a row = 60%, 5 = 71%, 10 = 83%, wrong answers
     pull it down. Never used to deduct stars. */
  function familiarity(m) {
    if (!m) return 0;
    var total = (m.right || 0) + (m.wrong || 0);
    if (!total) return 0;
    var accuracy = (m.right || 0) / total;
    var confidence = total / (total + 2);
    return Math.round(Math.min(100, accuracy * 100 * confidence));
  }
  function masteryAfterCause(current, correct, cause) {
    var m = masteryAfter(current, correct);
    m.causes = (current && current.causes) ? Object.assign({}, current.causes) : {};
    if (!correct && cause && cause !== 'correct') {
      m.causes[cause] = (m.causes[cause] || 0) + 1;
      m.lastCause = cause;
    }
    if (current && current.nextReview) m.nextReview = current.nextReview;
    if (current && current.last) m.last = current.last;
    return m;
  }
  /* Aggregate error causes from wrong-book entries (weighted by count). */
  function causeStats(wrongList) {
    var out = {};
    (wrongList || []).forEach(function (w) {
      if (!w.cause) return;
      out[w.cause] = (out[w.cause] || 0) + (w.count || 1);
    });
    return Object.keys(out).map(function (k) { return { cause: k, count: out[k] }; })
      .sort(function (a, b) { return b.count - a.count; });
  }
  /* Targeted practice order: due first, then most-wrong, then lowest familiarity. */
  function targetedWords(mastery, wrongList, profile, today, limit) {
    var seen = {}, rows = [];
    (wrongList || []).forEach(function (w) {
      if (profile && w.profile !== profile) return;
      var key = String(w.text).toLowerCase();
      if (seen[key]) return; seen[key] = 1;
      var m = mastery ? mastery[profile + '|' + key] : null;
      rows.push({ text: w.text, due: !!(w.nextReview && w.nextReview <= today),
        wrongCount: w.count || 1, cause: w.cause || '', fam: familiarity(m) });
    });
    Object.keys(mastery || {}).forEach(function (k) {
      if (profile && k.indexOf(profile + '|') !== 0) return;
      var text = k.split('|')[1];
      if (seen[text]) return;
      var m = mastery[k];
      if (m.level >= 3) return;
      if (!(m.nextReview && m.nextReview <= today) && !(m.wrong > 0)) return;
      seen[text] = 1;
      rows.push({ text: text, due: !!(m.nextReview && m.nextReview <= today),
        wrongCount: m.wrong || 0, cause: m.lastCause || '', fam: familiarity(m) });
    });
    rows.sort(function (a, b) {
      if (a.due !== b.due) return a.due ? -1 : 1;
      if (b.wrongCount !== a.wrongCount) return b.wrongCount - a.wrongCount;
      return a.fam - b.fam;
    });
    return limit ? rows.slice(0, limit) : rows;
  }
  /* Parent weekly report figures (pure; rendering/PDF in app). */
  function weeklyReport(state, profile, today) {
    var from = addDays(today, -6);
    var acts = (state.activity || []).filter(function (a) {
      return a.profile === profile && a.date >= from && a.date <= today;
    });
    var days = {};
    acts.forEach(function (a) { days[a.date] = 1; });
    var keys = Object.keys(state.mastery || {}).filter(function (k) {
      return k.indexOf(profile + '|') === 0;
    });
    var mastered = keys.filter(function (k) { return state.mastery[k].level >= 3; }).length;
    var learning = keys.filter(function (k) { return state.mastery[k].level < 3; }).length;
    var wrongMine = (state.wrong || []).filter(function (w) { return w.profile === profile; });
    var weekWrong = wrongMine.filter(function (w) {
      var d = w.lastWrongAt || w.addedAt;
      return !d || (d >= from && d <= today);
    }).slice().sort(function (a, b) { return (b.count || 1) - (a.count || 1); })
      .map(function (w) { return { text: w.text, count: w.count || 1, cause: w.cause || '',
        date: w.lastWrongAt || w.addedAt || '', fromTask: w.fromTask || '' }; });
    var topWrong = wrongMine.slice().sort(function (a, b) { return (b.count || 1) - (a.count || 1); })
      .slice(0, 8).map(function (w) { return { text: w.text, count: w.count || 1, cause: w.cause || '' }; });
    var due = targetedWords(state.mastery, state.wrong, profile, today)
      .filter(function (r) { return r.due; }).length;
    return {
      from: from, to: today, practiceDays: Object.keys(days).length,
      activities: acts.length,
      dictations: acts.filter(function (a) { return a.kind === 'dictation'; }).length,
      practices: acts.filter(function (a) { return a.kind === 'practice'; }).length,
      learned: keys.length, mastered: mastered, learning: learning,
      stars: state.stars || 0, topWrong: topWrong, weekWrong: weekWrong,
      causes: causeStats(wrongMine), dueCount: due
    };
  }
  /* Sentence answer check: punctuation optional unless strict. */
  function checkSentence(target, given, strictPunct) {
    if (strictPunct) return String(target||'').trim().toLowerCase().replace(/\s+/g,' ') === String(given||'').trim().toLowerCase().replace(/\s+/g,' ');
    var strip = function (s) { return normAnswer(s).replace(/[。！？.!?,，、；;：:「」『』"']/g, '').replace(/\s+/g, ''); };
    return strip(target) === strip(given);
  }
  return {
    familiarity: familiarity, masteryAfterCause: masteryAfterCause,
    causeStats: causeStats, targetedWords: targetedWords,
    weeklyReport: weeklyReport, checkSentence: checkSentence,
    uid: uid, todayStr: todayStr, addDays: addDays, diffDays: diffDays,
    backupStatus: backupStatus, imageQualityVerdict: imageQualityVerdict,
    estimateSkewAngle: estimateSkewAngle, mergeProofItems: mergeProofItems,
    EBBINGHAUS: EBBINGHAUS, reviewDates: reviewDates, nextReviewDate: nextReviewDate,
    parseWords: parseWords, isEnglish: isEnglish, normAnswer: normAnswer, checkAnswer: checkAnswer,
    errorCause: errorCause, masteryAfter: masteryAfter, countdownPlan: countdownPlan,
    encodeShare: encodeShare, decodeShare: decodeShare, shuffle: shuffle, toCSV: toCSV,
    spellingBlanks: spellingBlanks, stripSecrets: stripSecrets
  };
});
