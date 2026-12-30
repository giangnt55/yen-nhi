const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const context={window:{}};vm.createContext(context);vm.runInContext(fs.readFileSync('vietnamese-data.js','utf8'),context);
const sets=JSON.parse(JSON.stringify(context.window.vietnameseSets));
assert.equal(sets.length,9);assert.equal(sets.filter(s=>s.kind==='reading').length,4);
assert.equal(sets.reduce((n,s)=>n+s.questions.length,0),88);
for(const s of sets){assert(s.paragraphs.length);assert.equal(new Set(s.questions.map(q=>q.id)).size,s.questions.length);for(const q of s.questions){assert(q.prompt);if(q.type==='choice')assert(Number.isInteger(q.answer)&&q.answer>=0&&q.answer<q.options.length);else if(q.type==='boolean'){assert.equal(q.labels.length,4);assert.equal(q.answer.length,4);}else assert(q.model,`${s.id}/${q.id}`);}}
assert.deepEqual(sets.slice(0,4).map(s=>s.questions.length),[11,11,12,10]);
assert.equal(sets.flatMap(s=>s.questions).filter(q=>q.type==='review').length,3);
assert(sets[0].paragraphs[0].startsWith('Ông Một là'));
assert(sets[1].paragraphs.some(p=>p.includes('ai cũng có giá trị riêng')));
assert(sets[2].paragraphs.some(p=>p.includes('không được phá tổ')));
assert(sets[3].paragraphs.some(p=>p.includes('đầy tự hào')));
console.log('PASS: four complete readings, five grammar groups, all 88 exercises, valid keys, distinct question IDs and ambiguous items excluded from automatic scoring.');
