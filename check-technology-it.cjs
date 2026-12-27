const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const keys=[];
for(const [slug,count,manual] of [['cong_nghe_4',33,3],['tin_hoc_4',17,0]]){
 const context={window:{}};vm.createContext(context);
 vm.runInContext(fs.readFileSync(`${slug}-data.js`,'utf8'),context);
 const {historyQuestions:qs,subjectConfig:config}=context.window;
 keys.push(config.storageKey);
 assert.equal(qs.length,count);assert.equal(qs.filter(q=>q.type==='essay').length,manual);
 assert.equal(new Set(qs.map(q=>q.id)).size,count);
 qs.forEach((q,i)=>{
  assert.equal(q.id,i+1);assert(q.raw&&q.prompt&&q.hint);
  if(q.type==='essay'){assert(q.model&&q.rubric.length);return;}
  assert(q.explanation&&!q.explanation.includes('undefined'));
  assert.equal(q.answer.length,q.type==='choice'?1:q.labels.length);
  assert(q.answer.every(a=>Number.isInteger(a)&&a>=0&&a<q.options.length));
 });
 const html=fs.readFileSync(`${slug}.html`,'utf8');
 assert(html.includes(`${slug}-data.js`));assert(html.includes('id="reset-subject"'));
 assert(!html.includes('22 câu hỏi')&&!html.includes('KẾT NỐI TRI THỨC'));
 assert(fs.readFileSync('index.html','utf8').includes(`href="${slug}.html"`));
}
assert.equal(new Set(keys).size,2);
console.log('PASS: all 33 technology and 17 IT questions, valid answers, 3 manual essays, independent storage and homepage links.');
