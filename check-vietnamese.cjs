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
const manualChecks={
 'grammar-1':{B1:['Nghệ An','ông bà','Danh từ riêng'],B3:['Trường Tiểu học Bùi Thị Xuân']},
 'grammar-2':{B1:['dậy','đánh','đến'],B2:['a) đang','b) sẽ','c) đã'],B3:['quét','khen']},
 'grammar-3':{B1:['trắng muốt','hiền','nhanh nhẹn'],B2:['Màu sắc','Hình dáng','Tính tình'],B3:['Chú mèo','hiền lành']},
 'grammar-4':{B1:['bút chì','ca hát','cao vút'],B2:['bông hoa cúc','hút','chăm chỉ']},
 'grammar-5':{B1:['Gà mái','Gà trống'],B2:['Ông mặt trời','Chị gió']},
 'reading-1':{A5:['yêu thương','bảo vệ các loài vật'],A11:['Chị mèo']},
 'reading-2':{A5:['bông hoa'],A7:['khoe sắc','bông hoa'],A10:['nàng hoa'],B1:['Dàn ý','Bài văn mẫu']},
 'reading-3':{A5:['không phá tổ'],A11:['Chú chó'],B1:['Dàn ý','Bài văn mẫu']},
 'reading-4':{A7:['không đồng ý','động viên'],A8:['không nên bỏ cuộc'],A10:['bút chì']}
};
for(const [id,checks] of Object.entries(manualChecks))for(const [qid,terms] of Object.entries(checks)){
 const q=sets.find(s=>s.id===id).questions.find(q=>q.id===qid);
 for(const term of terms)assert(q.model.includes(term),`${id}/${qid}: missing ${term}`);
}
assert(!sets.find(s=>s.id==='grammar-1').questions.find(q=>q.id==='B1').model.includes('Trường Tiểu học'));
for(const file of ['tieng_viet_4.html','vietnamese-data.js'])assert(!/\?\?|\uFFFD|Ã|á»|áº/.test(fs.readFileSync(file,'utf8')),`${file}: damaged Vietnamese text`);
console.log('PASS: four complete readings, five grammar groups, all 88 exercises, valid keys, distinct question IDs and ambiguous items excluded from automatic scoring.');
