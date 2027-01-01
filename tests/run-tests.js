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
// v1.0.6 learning depth
ok(C.familiarity(null) === 0, 'fam none');
ok(C.familiarity({right:3,wrong:0,streak:3}) === 60, 'fam weighted 3 correct not mastered');
ok(C.familiarity({right:1,wrong:0,streak:1}) === 33, 'fam single correct capped');
ok(C.familiarity({right:10,wrong:0,streak:10}) === 83, 'fam grows with attempts');
ok(C.familiarity({right:1,wrong:1,streak:0}) === 25, 'fam half weighted');
let mc = C.masteryAfterCause(null, false, 'double-letter');
eq(mc.causes, {'double-letter':1}, 'cause recorded');
mc = C.masteryAfterCause(mc, false, 'double-letter');
eq(mc.causes['double-letter'], 2, 'cause accumulates');
eq(C.causeStats([{cause:'vowel',count:2},{cause:'double-letter',count:3},{cause:'vowel',count:1}]),
   [{cause:'vowel',count:3},{cause:'double-letter',count:3}], 'cause stats weighted');
const tw = C.targetedWords(
  {'p1|brave':{level:1,streak:0,right:0,wrong:2,nextReview:'2027-01-01',lastCause:'vowel'},
   'p1|happy':{level:3,streak:3,right:3,wrong:0,nextReview:'2027-01-01'}},
  [{profile:'p1',text:'messy',count:3,cause:'double-letter',nextReview:'2027-01-02'}],
  'p1','2027-01-01');
eq(tw.map(r=>r.text), ['brave','messy'], 'targeted due first, mastered excluded');
const wr = C.weeklyReport({
  activity:[{profile:'p1',date:'2027-01-01',kind:'dictation'},{profile:'p1',date:'2027-01-01',kind:'practice'},{profile:'p1',date:'2026-12-20',kind:'practice'}],
  mastery:{'p1|brave':{level:3},'p1|messy':{level:1}},
  wrong:[{profile:'p1',text:'messy',count:2,cause:'double-letter',nextReview:'2027-01-01'}],
  stars:42}, 'p1', '2027-01-01');
eq([wr.practiceDays,wr.dictations,wr.practices,wr.learned,wr.mastered,wr.dueCount],[1,1,1,2,1,1],'weekly report figures');
ok(C.checkSentence('我去學校。','我去學校',false), 'sentence punct optional');
ok(!C.checkSentence('我去學校。','我去學校',true), 'sentence punct strict');
ok(C.checkSentence('I go to school.','i go to school',false), 'sentence en case');
console.log('v1.0.6 learning-depth tests passed.');

// v1.0.12 teacher retest fixes (core-level)
eq(C.toCSV([['班別','學號／暱稱','任務','日期','分數'],['3A','01','週四默書','2027-01-01',90],['3A','02','週四默書','2027-01-01','未入']]),
   '班別,學號／暱稱,任務,日期,分數\r\n3A,01,週四默書,2027-01-01,90\r\n3A,02,週四默書,2027-01-01,未入', 'teacher csv blank is 未入 not 100');
eq(C.errorCause('學習',''), 'blank', 'blank answer cause 未作答');
console.log('v1.0.12 teacher-fix tests passed.');
