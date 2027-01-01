const assert = require('assert');
const C = require('../js/core.js');
let n = 0;
function eq(a, b, msg) { assert.deepStrictEqual(a, b, msg); n++; }
function ok(v, msg) { assert.ok(v, msg); n++; }

eq(C.parseWords('1. brave\n2. generous，honest、lazy\nbrave'), ['brave', 'generous', 'honest', 'lazy'], 'parse+numbering+dedupe');
eq(C.parseWords('學習\n友誼、努力'), ['學習', '友誼', '努力'], 'parse zh');
ok(C.isEnglish('brave') && !C.isEnglish('學習'), 'isEnglish');
ok(C.checkAnswer('Brave ', 'brave'), 'checkAnswer case');
eq(C.errorCause('messy', 'mesy'), 'double-letter', 'cause double');
eq(C.errorCause('brave', 'brve'), 'vowel', 'cause vowel');
eq(C.errorCause('學習', '學'), 'missing-char', 'cause missing zh');
eq(C.reviewDates('2027-01-01'), ['2027-01-02', '2027-01-04', '2027-01-08', '2027-01-15', '2027-01-31'], 'ebbinghaus');
eq(C.nextReviewDate('2027-01-01', 0), '2027-01-02', 'next review');
let m = C.masteryAfter(null, true); eq(m.level, 2, 'mastery up');
m = C.masteryAfter(m, false); ok(m.level <= 2 && m.streak === 0, 'mastery wrong gentle');
const plan = C.countdownPlan('2027-01-04', '2027-01-01');
eq(plan.daysLeft, 3, 'countdown days'); eq(plan.plan[0].state, 'today', 'countdown today');
const code = C.encodeShare({ type: 'task', title: '週四默書', words: ['學習', 'brave'] });
eq(C.decodeShare(code), { type: 'task', title: '週四默書', words: ['學習', 'brave'] }, 'share roundtrip utf8');
assert.throws(() => C.decodeShare('nope')); n++;
eq(C.shuffle([1, 2, 3, 4, 5], 42).sort(), [1, 2, 3, 4, 5], 'shuffle keeps items');
eq(C.shuffle([1, 2, 3, 4, 5, 6, 7, 8], 7), C.shuffle([1, 2, 3, 4, 5, 6, 7, 8], 7), 'shuffle seeded stable');
eq(C.toCSV([['學生', '分數'], ['01', 90], ['a,b', 80]]), '學生,分數\r\n01,90\r\n"a,b",80', 'csv');
const blanks = C.spellingBlanks('morning');
ok(blanks.length >= 2 && blanks.indexOf(0) < 0, 'spelling blanks keep first letter');
const stripped = C.stripSecrets({ settings: { byok: [{ key: 'secret' }], lang: 'zh-Hant' }, tasks: [] });
ok(!stripped.settings.byok && stripped.settings.lang === 'zh-Hant', 'strip secrets');
eq(C.addDays('2027-01-31', 1), '2027-02-01', 'addDays month');
console.log('All ' + n + ' core tests passed.');
