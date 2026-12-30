const fs=require('node:fs');
const source='resource/original-outline/de_cuong_tieng_viet_lop_4_hk1.md';
const text=fs.readFileSync(source,'utf8').replace(/\r/g,'');
const clean=s=>s.replace(/\*\*|\*/g,'').replace(/^> ?/gm,'').trim();
const answerText=text.split('## PHẦN III.')[1].split('## PHẦN IV.')[0];
const sets=[];
function parse(body,manual=false){return [...body.matchAll(/^\*\*Câu (\d+)([^\n]*?)\.\*\* ([\s\S]*?)(?=^\*\*Câu |^#### |$(?![\s\S]))/gm)].map(m=>{
 const raw=m[3].trim(),options=[...raw.matchAll(/^- [A-D]\. (.+)$/gm)].map(x=>x[1]);
 return {id:`${manual?'B':'A'}${m[1]}`,number:+m[1],prompt:clean(raw.split(/\n- A\.|\n\|/)[0].split('\n*')[0]),raw,type:options.length?'choice':'manual',options};
});}
function rows(body){return new Map([...body.matchAll(/^\| (\d+) \| ([^|]+) \|(?: ([^|]+) \|)?/gm)].map(m=>[+m[1],{answer:clean(m[2]),explanation:clean(m[3]||m[2])}]));}
const reading=text.split('## PHẦN II.')[1].split('## PHẦN III.')[0];
for(const m of reading.matchAll(/^### Đề số (\d+) – ([^\n]+)\n([\s\S]*?)(?=^### Đề số |$(?![\s\S]))/gm)){
 const n=+m[1],body=m[3],title=m[2];
 const passage=body.split(/^##### [^\n]+\n/m)[1].split(/\n(?:Khoanh vào|Dựa vào)/)[0].trim();
 const solution=answerText.split(new RegExp(`### ${n+1}\\. Đề số ${n}[^\\n]*\\n`))[1].split(/^### /m)[0];
 const answers=rows(solution),qs=parse(body.split('#### B.')[0]);
 for(const q of qs){const a=answers.get(q.number);if(!a)throw Error(`Missing answer ${n}/${q.number}`);q.model=a.answer;q.explanation=a.explanation;
 if(q.type==='choice')q.answer=a.answer.charCodeAt(0)-65;
 if(q.number===2&&n<4||q.number===9&&n===4){q.type='boolean';q.labels=[...q.raw.matchAll(/^\| [a-d][.)] ([^|]+) \|/gm)].map(x=>x[1].trim());q.options=['Đúng','Sai'];q.answer=n===4?[0,0,1,1]:[0,1,0,1];if(n===2)q.prompt+=' Con chọn Đúng cho ý cần đánh dấu, Sai cho ý không đánh dấu.';}
 }
 const set={id:`reading-${n}`,title,kind:'reading',paragraphs:passage.split(/\n\n+/).map(clean),questions:qs,notes:clean(solution.split('**Lưu ý:**')[1]||'')};
 const writing=body.split('#### B. Kiểm tra viết (10 điểm)')[1];
 if(writing)qs.push({id:'B1',number:1,type:'manual',prompt:clean(writing.replace(/\n---[\s\S]*/,'')),model:clean(answerText.split('### 6. Kiểm tra viết')[1].replace(/^ –[^\n]*\n/,'').replace(/\n---\s*$/,'')),explanation:'Con tự viết vào vở, nhờ người lớn đối chiếu theo dàn ý.'});
 sets.push(set);
}
// Turn short, fixed reading responses into click choices; retain the original prompt.
const converted={
 'reading-1':{8:['buồn bã, trầm lặng','chú voi, người quản tượng','trở nên, gặp','khi, và'],10:['Trống trường','Học sinh','Lớp học','Tiếng gọi']},
 'reading-2':{3:['Vì nước rò rỉ làm bình nghĩ mình phụ công người gùi nước.','Vì bình không thích những bông hoa.','Vì bình muốn được bỏ đi.','Vì người gùi nước không làm việc.'],8:['Tư, Đông Sơn, Mơ','Bác, làng, suối','Bác Tư, ngày nào, nhà','Gánh nước, về nhà']},
 'reading-3':{8:['đen láy, tròn xoe','đôi mắt, chú chim','chú chim, và','đôi, và'],10:['Mặt trời','Rặng tre','Ông','Buổi sáng']}
};
for(const s of sets)for(const q of s.questions){const options=converted[s.id]?.[q.number];if(options&&q.id.startsWith('A')){q.originalPrompt=q.prompt;q.prompt+=' Chọn đáp án phù hợp.';q.type='choice';const offset=q.number%4;q.options=options.slice(offset).concat(options.slice(0,offset));q.answer=(4-offset)%4;}}
// Ambiguous original items are reviewed by an adult rather than marked wrong automatically.
for(const [id,nums] of [['reading-1',[9]],['reading-3',[7,9]]])for(const q of sets.find(s=>s.id===id).questions.filter(q=>nums.includes(q.number)&&q.id.startsWith('A'))){q.type='review';q.explanation+=' Câu này có nhiều cách hiểu hợp lí, nên không tính điểm tự động. Xem lưu ý của bài đọc.';}
const grammar=text.split('## PHẦN I.')[1].split('## PHẦN II.')[0];
const solutions=answerText.split('### 1. Hệ thống kiến thức')[1].split('### 2.')[0];
// Explicit per-question mappings avoid dropping the first answer or showing a neighbour's answer.
const grammarModels={
 1:{1:'Danh từ chung: quê, dòng sông, dịp hè, bố mẹ, ông bà.\nDanh từ riêng: Nghệ An, Lam (trong tên sông Lam).\nCó thể tách dòng/sông, dịp/hè, bố/mẹ, ông/bà. “Em” là đại từ xưng hô trong đoạn này.',3:'Trường Tiểu học Bùi Thị Xuân.'},
 2:{1:'Các động từ: dậy, đánh (răng), rửa (mặt), ăn (sáng), đeo, đến.\nCon gạch chân những từ đó trong đoạn văn.',2:'a) đang\nb) sẽ\nc) đã (theo ngữ cảnh bài tập).',3:'Ví dụ: Cuối tuần, em giúp mẹ dọn dẹp nhà cửa. Em quét nhà và lau bàn ghế. Sau đó, em cất đồ chơi vào hộp. Mẹ khen em chăm chỉ.\nCác động từ để gạch dưới: giúp, dọn dẹp, quét, lau, cất, khen.'},
 3:{1:'Các tính từ: trắng muốt, tròn xoe, dài, mềm mại, hiền, nhanh nhẹn.\n“Rất” là từ chỉ mức độ, không phải tính từ.',2:'Ví dụ:\na) Màu sắc: đỏ thắm, tím biếc.\nb) Hình dáng: cao, gầy.\nc) Tính tình: hiền lành, vui vẻ.',3:'Ví dụ: Chú mèo nhà em có bộ lông trắng muốt. Chú rất hiền lành và nhanh nhẹn.\nTính từ: trắng muốt, hiền lành, nhanh nhẹn.'},
 4:{1:'Danh từ / cụm danh từ: bút chì, cánh diều, bác nông dân.\nĐộng từ: viết, bay, ca hát.\nTính từ: đỏ thắm, cao vút, vui vẻ.',2:'Danh từ / cụm danh từ: bông hoa cúc, vườn, đàn ong, mật.\nĐộng từ / cụm động từ: nở rộ, hút.\nTính từ: vàng tươi, chăm chỉ.'},
 5:{1:'Gà mái: gọi là “chị”, “dẫn đàn con đi kiếm mồi” gợi hình ảnh người mẹ.\nGà trống: gọi là “anh”, “gọi mọi người thức dậy”.',2:'Ví dụ:\na) Ông mặt trời thức dậy sau rặng tre.\nb) Chị gió dịu dàng vuốt ve những tán lá trong vườn.'}
};
for(const m of grammar.matchAll(/^### Nội dung (\d+)\. ([^\n]+)\n([\s\S]*?)(?=^### Nội dung |$(?![\s\S]))/gm)){
 const n=+m[1],body=m[3],solution=solutions.split(new RegExp(`#### Nội dung ${n}[^\\n]*\\n`))[1].split(/^#### Nội dung/m)[0],answers=rows(solution);
 const qs=parse(body.split('#### II.')[0]);for(const q of qs){const a=answers.get(q.number);q.answer=a.answer.charCodeAt(0)-65;q.explanation=a.explanation;}
 const manual=parse(body.split('#### II.')[1],true);for(const q of manual){q.model=grammarModels[n]?.[q.number];if(!q.model)throw Error(`Missing manual answer ${n}/${q.number}`);q.explanation='Gợi ý riêng cho câu này, đối chiếu theo đề cương.';}
 sets.push({id:`grammar-${n}`,title:m[2],kind:'grammar',paragraphs:[clean(body.split('#### I.')[0])||'Ôn cách phân biệt danh từ, động từ và tính từ trong câu.'],questions:[...qs,...manual]});
}
fs.writeFileSync('vietnamese-data.js',`// Generated from the user-provided outline by build-vietnamese.cjs.\nwindow.vietnameseSets=${JSON.stringify(sets,null,2)};\n`);
console.log(`${sets.length} sections; ${sets.reduce((n,s)=>n+s.questions.length,0)} exercises.`);
