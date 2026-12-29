const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const context={window:{}};vm.createContext(context);vm.runInContext(fs.readFileSync('khoa_hoc_4-data.js','utf8'),context);
const qs=JSON.parse(JSON.stringify(context.window.historyQuestions));
assert.equal(qs.length,33);assert.equal(new Set(qs.map(q=>q.displayId)).size,33);
for(const [unit,count] of [[1,15],[2,9],[3,9]])assert.equal(qs.filter(q=>q.unit===unit).length,count);
const work={};for(const q of qs){assert(q.raw&&q.prompt&&q.hint);if(q.type==='essay'){assert(q.model&&q.rubric.length);continue;}assert.equal(q.answer.length,q.type==='choice'?1:q.labels.length);assert(q.answer.every(i=>Number.isInteger(i)&&i>=0&&i<q.options.length));assert(q.explanation&&!q.explanation.includes('undefined'));work[q.id]={answers:q.answer,checked:true};}
const score=require('./history-score.js').summarize(qs,work);assert.equal(score.points,10);assert.equal(score.automatic,30);assert.equal(score.manual,3);assert.equal(score.total,52);
assert.deepEqual(qs.find(q=>q.displayId==='1A.11').answer,[2,0,3,1]);assert.equal(qs.find(q=>q.displayId==='2A.8').answer[0],0);assert.deepEqual(qs.find(q=>q.displayId==='3A.3').answer,[0,0]);
assert(qs.find(q=>q.displayId==='1A.4').explanation.includes('không bảo đảm'));
console.log('PASS: all 33 source questions, unique topic labels, 52 scored parts, 3 excluded essays and reviewed answers.');
