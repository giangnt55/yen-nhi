const assert = require('node:assert/strict');
require('./english-exam-data.js');
require('./english-exam-supplements.js');
const core = require('./english-exam-core.js');
let selections = 0, tiles = 0, essays = 0;
for (const exam of globalThis.englishExams) {
  const state = core.cleanState(exam, {});
  for (const q of exam.questions) {
    if (q.type === 'open') {
      essays++;
      assert.equal(core.grade(q, '[Bài tự luận đã làm vào vở]'), null);
      continue;
    }
    assert(q.type === 'choice' || ['select','reorder'].includes(q.interaction), `${exam.id}/${q.id} requires typing`);
    if (q.interaction === 'reorder') { tiles++; continue; }
    if (q.interaction !== 'select') continue;
    selections++;
    assert.equal(q.options.length, 4);
    assert.equal(new Set(q.options.map(core.normalize)).size, 4);
    assert.deepEqual(q.options.map(option => core.grade(q,option)), q.options.map((_,i) => i === q.answer), `${exam.id}/${q.id}`);
    for (const answer of q.answers) assert.equal(core.selectionIndex(q,answer),q.answer);
    state.answers[q.id] = q.options[q.answer];
    assert.equal(core.cleanState(exam,state).answers[q.id],q.options[q.answer]);
    state.answers[q.id] = 'Legacy unmatched text';
    assert.equal(core.cleanState(exam,state).answers[q.id],'Legacy unmatched text');
    assert.equal(core.selectionIndex(q,state.answers[q.id]),-1);
  }
  assert.equal(core.score(exam,state).total,exam.questions.filter(q=>q.type!=='open').length);
}
assert.deepEqual([selections,tiles,essays],[54,40,12]);
console.log('PASS: 54 four-option conversions, 40 tile exercises, 12 manually graded essays; accepted answers, legacy progress and score denominator preserved.');
