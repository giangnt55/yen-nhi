const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const {summarize}=require('./history-score.js');
const ctx={window:{}};
vm.runInNewContext(fs.readFileSync(path.join(__dirname,'history-data.js'),'utf8'),ctx);
const questions=JSON.parse(JSON.stringify(ctx.window.historyQuestions));
const empty=Object.fromEntries(questions.map(q=>[q.id,{answers:q.type==='essay'?['']:q.answer.map(()=>null),checked:false}]));
let result=summarize(questions,empty);
assert.equal(result.automatic,19);assert.equal(result.manual,3);assert.equal(result.total,37);assert.equal(result.points,0);assert.equal(result.missing.length,19);
const full=structuredClone(empty);
for(const q of questions.filter(q=>q.type!=='essay')){full[q.id].answers=q.answer.slice();full[q.id].checked=true;}
result=summarize(questions,full);assert.equal(result.points,10);assert.equal(result.correct,37);assert.equal(result.checked,19);assert.equal(result.manualAnswered,0);
full[5].answers[0]=1;result=summarize(questions,full);assert.equal(result.correct,36);assert.equal(result.points,9.7);assert.equal(result.checked,19);
full[31].answers=['Nội dung tự luận không chấm tự động.'];full[31].checked=true;
result=summarize(questions,full);assert.equal(result.points,9.7);assert.equal(result.manualAnswered,1);
full[5].answers[1]=null;full[5].checked=false;result=summarize(questions,full);assert.equal(result.checked,18);assert.deepEqual(result.missing,[5]);
for(const q of questions.filter(q=>q.type!=='essay'))full[q.id]={answers:q.answer.map(a=>(a+1)%q.options.length),checked:true};
assert.equal(summarize(questions,full).points,0);assert.equal(summarize(questions,full).checked,19);
require('./english-exam-data.js');require('./english-exam-supplements.js');
const core=require('./english-exam-core.js');
for(const exam of globalThis.englishExams){
  const state=core.cleanState(exam,null);
  for(const q of exam.questions.filter(q=>q.type!=='open'))state.answers[q.id]=q.type==='choice'?q.answer:q.answers[0];
  const before=core.score(exam,state);assert.equal(before.correct,before.total);assert.equal(before.answered,exam.questions.length-1);
  const open=exam.questions.find(q=>q.type==='open');state.answers[open.id]='Any essay, including an incorrect one.';state.rubric[open.id]=open.rubric.map(()=>true);
  const after=core.score(exam,state);assert.equal(after.correct,before.correct);assert.equal(after.total,before.total);
}
console.log('PASS: 19 history questions / 37 scored parts, 3 excluded essays; partial credit, zero/full score, rounding, incomplete work; open writing excluded in all 12 English papers.');
