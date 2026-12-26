const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
require('./english-exam-data.js');
require('./english-exam-supplements.js');
const {normalize,grade,answered,cleanState,score} = require('./english-exam-core.js');
const exams = globalThis.englishExams;
assert.equal(exams.length,12);
assert.equal(exams.reduce((n,e)=>n+e.questions.length,0),268);
const expectedChoices = [[1,2,3,0,2,1,3,0,1,3,2,1],[3,0,2,1,3,0,1,2,3,0,1,2]];
for(const [examIndex,exam] of exams.entries()){
  const total=exam.questions.length;
  const auto=exam.questions.filter(q=>q.type!=='open').length;
  const open=exam.questions.find(q=>q.type==='open');
  assert.equal(new Set(exam.questions.map(q=>q.id)).size,total);
  assert.equal(exam.questions.filter(q=>q.type==='open').length,1);
  for(const section of ['A','B']){
    const rows=exam.questions.filter(q=>q.section===section);
    assert.deepEqual(rows.map(q=>q.id),rows.map((_,i)=>`${section}${i+1}`));
    if(exam.kind==='unit'){
      assert.equal(rows.filter(q=>q.extension).length,1);
      assert(rows.every(q=>q.unit===exam.unit));
    }else{
      assert.equal(rows.length,12);assert.equal(rows.filter(q=>q.extension).length,2);
      assert.deepEqual(rows.filter(q=>!q.extension).map(q=>q.unit),[1,2,3,4,5,6,7,8,9,10]);
    }
  }
  if(examIndex<2)assert.deepEqual(exam.questions.filter(q=>q.type==='choice').map(q=>q.answer),expectedChoices[examIndex]);
  let state=cleanState(exam,null);
  assert.deepEqual(score(exam,state),{correct:0,total:auto,answered:0,reviewed:0,open:1});
  for(const q of exam.questions){
    assert(q.hint.length>10);assert(q.unit>=1&&q.unit<=10);
    if(q.type==='choice'){
      assert.equal(new Set(q.options).size,4);
      q.options.forEach((_,i)=>assert.equal(grade(q,i),i===q.answer));
      assert(!answered(q,-1));assert(!answered(q,'0'));
      state.answers[q.id]=q.answer;
    }else if(q.type==='write'){
      for(const answer of q.answers){assert(grade(q,answer));assert(grade(q,`  ${answer.toUpperCase()}  `));}
      assert(!grade(q,''));assert(!grade(q,'This is unrelated.'));
      state.answers[q.id]=q.answers[0];
    }else{
      assert.equal(grade(q,q.model),null);assert(q.rubric.length>=3);state.answers[q.id]=q.model;
    }
  }
  assert.deepEqual(score(exam,state),{correct:auto,total:auto,answered:total,reviewed:0,open:1});
  state.rubric[open.id]=open.rubric.map(()=>true);assert.equal(score(exam,state).reviewed,1);
  const restored=cleanState(exam,JSON.parse(JSON.stringify({...state,submitted:true})));
  assert.equal(score(exam,restored).correct,auto);assert(restored.submitted);
  const corrupt=cleanState(exam,{answers:{A1:99,B1:{},[open.id]:''},checked:{A1:true},rubric:{[open.id]:open.rubric.map(()=>true)}});
  assert.equal(corrupt.answers.A1,null);assert.equal(corrupt.answers.B1,'');assert.equal(corrupt.checked.A1,false);assert.equal(score(exam,corrupt).reviewed,0);
}
assert.equal(normalize('It’s in Viet Nam!'),normalize('It is in Vietnam.'));
assert.equal(normalize('No, I wasn’t.'),normalize('No, I was not.'));
assert.equal(normalize('I CAN’T swim.'),normalize('I cannot swim'));
assert.equal(normalize('six forty-five'),normalize('six forty five'));
assert.notEqual(normalize('There is two rooms.'),normalize('There are two rooms.'));
assert.notEqual(normalize('She can plays.'),normalize('She can play.'));
assert(grade(exams[0].questions.find(q=>q.id==='B6'),"It's in the village."));
assert(grade(exams[1].questions.find(q=>q.id==='B10'),"No, I wasn't."));
assert(!grade(exams[1].questions.find(q=>q.id==='B10'),"No, I weren't."));
for(const file of ['index.html','tieng_anh_4.html','de_thi_tieng_anh_4.html']){
  const text=fs.readFileSync(path.join(__dirname,file),'utf8');
  for(const match of text.matchAll(/(?:href|src)="([^"#]+)"/g))if(!/^https?:/.test(match[1]))assert(fs.existsSync(path.join(__dirname,match[1])),`Missing ${match[1]}`);
}
// Independent audit against the original markdown, not the generated manifest.
const raw=fs.readFileSync(path.join(__dirname,'resource/original-outline/De_cuong_Tieng_Anh_lop_4_HKI.md'),'utf8');
const expectedVocabulary=[],expectedSentences=[];let unit=0,patternCount=0;
for(const line of raw.split(/\r?\n/)){
  const heading=line.match(/^### UNIT (\d+):/);if(heading){unit=Number(heading[1]);continue;}
  if(!line.startsWith('|')||!line.includes('**'))continue;
  const cells=line.split('|').slice(1,-1).map(s=>s.replaceAll('**','').trim());
  for(const cell of cells.slice(0,2)){
    const word=cell.match(/^(.+?)\s*\((.+)\)$/);
    if(word&&!expectedVocabulary.some(item=>item.unit===unit&&item.en===word[1]))expectedVocabulary.push({unit,en:word[1]});
  }
  if(cells[2]){
    patternCount++;
    for(const sentence of cells[2].split(/\s*→\s*|\s+\/\s+/)){
      const expanded=/he\/she|his\/her/i.test(sentence)?[
        sentence.replaceAll('he/she','he').replaceAll('He/She','He').replaceAll('his/her','his'),
        sentence.replaceAll('he/she','she').replaceAll('He/She','She').replaceAll('his/her','her')
      ]:[sentence];
      expectedSentences.push(...expanded.map(en=>({unit,en})));
    }
  }
}
assert.equal(expectedVocabulary.length,125);assert.equal(expectedSentences.length,75);assert.equal(patternCount,32);
const coverage=globalThis.englishExamCoverage;
assert.deepEqual(coverage.totals,{vocabulary:125,sentences:75,patterns:32});
const records=coverage.units.flatMap(u=>[...u.vocabulary,...u.sentences].map(item=>({...item,unit:u.id})));
assert.equal(new Set(records.map(r=>r.id)).size,200);
for(const [kind,expected] of [['vocabulary',expectedVocabulary],['sentence',expectedSentences]]){
  const targeted=exams.flatMap(e=>e.questions.filter(q=>q.targetKind===kind).map(q=>({exam:e,q})));
  assert.equal(targeted.length,expected.length);
  for(const item of expected){
    const matches=targeted.filter(({q})=>q.unit===item.unit&&q.target===item.en);
    assert.equal(matches.length,1,`Missing or duplicate direct exercise: U${item.unit} ${item.en}`);
    const {exam,q}=matches[0];
    assert(q.type==='write'?q.answers.includes(item.en):(q.prompt===item.en||q.options[q.answer]===item.en),'Target must be tested, not just a distractor');
    const record=records.find(r=>r.id===q.coverage[0]);
    assert(record);assert.equal(record.examId,exam.id);assert.equal(record.questionId,q.id);assert.equal(record.en,item.en);
  }
}
console.log('PASS: 12 papers / 268 questions; direct coverage of all 125 vocabulary items and 75 sentences from 32 source groups; unique mappings, scoring, contractions, state restoration and links.');
