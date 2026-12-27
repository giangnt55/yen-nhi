const assert=require('node:assert/strict');
require('./english-exam-data.js');require('./english-exam-supplements.js');
const core=require('./english-exam-core.js');
const exercises=globalThis.englishExams.flatMap(exam=>exam.questions.filter(q=>q.interaction==='reorder').map(q=>({exam,q})));
assert.equal(exercises.length,40);
for(const {exam,q} of exercises){
  assert.equal(q.type,'write');assert(q.tokens.length>1);assert(/^[.?!]$/.test(q.punctuation));
  const order=core.restoreOrder(q,q.answers[0]);assert(order);assert.equal(order.length,q.tokens.length);assert.equal(new Set(order).size,order.length);
  const text=core.composeOrder(q,order);assert(core.grade(q,text));
  for(let count=0;count<order.length;count++)assert(!core.answered(q,core.composeOrder(q,order.slice(0,count))),`${exam.id}/${q.id}: incomplete answer counted as complete`);
  const state=core.cleanState(exam,{answers:{[q.id]:q.answers[0]},checked:{[q.id]:true}});
  assert.equal(state.answers[q.id],q.answers[0]);assert.equal(state.orders[q.id].length,q.tokens.length);assert(state.checked[q.id]);
  const partial=order.slice(0,2);const value=core.composeOrder(q,partial);
  const restored=core.cleanState(exam,{answers:{[q.id]:value},orders:{[q.id]:partial}});assert.deepEqual(restored.orders[q.id],partial);assert.equal(restored.answers[q.id],value);
  const corrupt=core.cleanState(exam,{answers:{[q.id]:q.answers[0]},orders:{[q.id]:[0,0,-1,999]}});assert(core.grade(q,corrupt.answers[q.id]));assert.equal(new Set(corrupt.orders[q.id]).size,q.tokens.length);
  const legacy=core.cleanState(exam,{answers:{[q.id]:'My old typed answer.'}});assert.equal(legacy.answers[q.id],'My old typed answer.');assert.equal(legacy.orders[q.id],null);
}
const repeat=exercises.find(({q})=>q.tokens.filter(t=>t.toLowerCase()==='do').length===2);assert(repeat);
const repeatedOrder=core.restoreOrder(repeat.q,repeat.q.answers[0]);assert.equal(repeatedOrder.filter(i=>repeat.q.tokens[i].toLowerCase()==='do').length,2);
console.log('PASS: 40 word-tile exercises, all correct answers, partial completion, repeated words, order persistence, invalid indices and legacy typed answers.');
