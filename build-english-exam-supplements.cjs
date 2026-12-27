const fs = require('node:fs');
const path = require('node:path');
const translations = require('./english-outline-sentences.cjs');
const extensions = require('./english-unit-extensions.cjs');
const sourcePath = path.join(__dirname,'resource/original-outline/De_cuong_Tieng_Anh_lop_4_HKI.md');
const source = fs.readFileSync(sourcePath,'utf8');
const viTitles = ['Bạn bè','Giờ giấc và thói quen','Tuần của em','Tiệc sinh nhật','Khả năng của em','Trường học','Thời khóa biểu','Môn học yêu thích','Ngày hội thể thao','Những chuyến đi'];
function expand(text) {
  return text.split(/\s*→\s*|\s+\/\s+/).flatMap(part => /he\/she|his\/her/i.test(part)
    ? [part.replace(/he\/she/gi,m=>m[0]==='H'?'He':'he').replace(/his\/her/gi,'his'),part.replace(/he\/she/gi,m=>m[0]==='H'?'She':'she').replace(/his\/her/gi,'her')]
    : [part]);
}
const units = source.split(/### UNIT /).slice(1).map((block,index)=>{
  const id=index+1, vocabulary=[], sentences=[], patterns=[];
  const meanings=new Map(translations[index]);
  for(const line of block.split('\n').filter(line=>line.startsWith('|')).slice(2)){
    const cells=line.split('|').slice(1,-1).map(cell=>cell.replace(/\*\*/g,'').trim());
    for(const cell of cells.slice(0,2)){
      const match=cell.match(/^(.+?)\s*\((.+)\)$/);
      if(match&&!vocabulary.some(item=>item.en===match[1]))vocabulary.push({id:`u${id}-v${vocabulary.length+1}`,en:match[1],vi:match[2]});
    }
    if(cells[2]){
      const pattern={id:`u${id}-p${patterns.length+1}`,text:cells[2],sentences:[]};
      for(const en of expand(cells[2])){
        if(!meanings.has(en))throw Error(`Review translation for Unit ${id}: ${en}`);
        const sentence={id:`u${id}-s${sentences.length+1}`,en,vi:meanings.get(en),pattern:pattern.id};
        sentences.push(sentence);pattern.sentences.push(sentence.id);
      }
      patterns.push(pattern);
    }
  }
  if(meanings.size!==sentences.length)throw Error(`Review sentence list for Unit ${id}`);
  return {id,title:block.split('\n')[0].replace(/^\d+: /,'').trim(),vi:viTitles[index],vocabulary,sentences,patterns};
});
if(units.length!==10)throw Error('Expected the ten HKI units.');
function choices(correct,pool,seed) {
  const distractors=[...new Set(pool)].filter(value=>value!==correct);
  if(distractors.length<3)throw Error('Not enough distinct distractors.');
  const offset=seed%distractors.length;
  const options=Array.from({length:3},(_,i)=>distractors[(offset+i)%distractors.length]);
  const answer=seed%4;options.splice(answer,0,correct);return {options,answer};
}
const vocabularyAliases={
  'Maths':['Math','Mathematics'], 'IT':['Information Technology'], 'PE':['Physical Education'],
  'watch TV':['watch television'], 'on the beach':['at the beach']
};
const sentenceAliases={
  'I get up at six o’clock.':['At six o’clock, I get up.'],
  'She goes to school at seven.':['At seven, she goes to school.'],
  'There is a big playground at my school.':['At my school, there is a big playground.'],
  'I have English and Maths.':['I have Maths and English.'],
  'I have it on Mondays and Fridays.':['On Mondays and Fridays, I have it.','I have it on Fridays and Mondays.','On Fridays and Mondays, I have it.'],
  'He has Maths and PE.':['He has PE and Maths.'], 'She has Maths and PE.':['She has PE and Maths.'],
  'What does he do on Tuesdays?':['On Tuesdays, what does he do?'],
  'What does she do on Tuesdays?':['On Tuesdays, what does she do?'],
  'What do you do on Sports Day?':['On Sports Day, what do you do?'],
  'Where were you last summer?':['Last summer, where were you?'],
  'Where was she yesterday?':['Yesterday, where was she?']
};
const papers=units.map(unit=>{
  const a=[],b=[];
  for(const [index,item] of unit.vocabulary.entries()){
    const common={unit:unit.id,coverage:[item.id],target:item.en,targetKind:'vocabulary',explanation:`${item.en} = ${item.vi}.`};
    if(index%3===0){
      a.push({...common,type:'choice',task:'Chọn nghĩa tiếng Việt đúng của từ/cụm từ.',prompt:item.en,optionsLang:'vi',hint:'Nhớ chủ đề của Unit và chọn đúng nghĩa của từ, không chọn chỉ vì thấy quen.',...choices(item.vi,unit.vocabulary.map(v=>v.vi),unit.id+index)});
    }else if(index%3===1){
      a.push({...common,type:'choice',task:'Chọn từ/cụm từ tiếng Anh phù hợp.',prompt:item.vi,promptLang:'vi',hint:'Đọc nghĩa tiếng Việt rồi chọn đúng từ tiếng Anh đã học.',...choices(item.en,unit.vocabulary.map(v=>v.en),unit.id+index)});
    }else{
      b.push({...common,type:'write',interaction:'select',task:'Chọn từ/cụm từ tiếng Anh đúng với nghĩa cho sẵn.',prompt:item.vi,promptLang:'vi',answers:[item.en,...(vocabularyAliases[item.en]||[])],hint:`Từ/cụm từ bắt đầu bằng “${item.en[0]}” và có ${item.en.split(' ').length} từ (tính theo khoảng trắng).`,...choices(item.en,unit.vocabulary.map(v=>v.en),unit.id+index)});
    }
  }
  for(const [index,item] of unit.sentences.entries()){
    const common={unit:unit.id,coverage:[item.id],target:item.en,targetKind:'sentence',explanation:`${item.en} = ${item.vi}`};
    if(index%2===0){
      a.push({...common,type:'choice',task:'Chọn nghĩa đúng của câu tiếng Anh.',prompt:item.en,optionsLang:'vi',hint:'Chú ý người được nói đến (I/he/she/we), từ hỏi và thời gian trong câu.',...choices(item.vi,unit.sentences.map(s=>s.vi),unit.id+index)});
    }else if(item.en==='B-E-N.'){
      b.push({...common,type:'write',interaction:'select',task:'Chọn cách đánh vần đúng tên dưới đây.',prompt:'Ben',answers:['B-E-N.'],options:['B-N-E.', 'B-E-N.', 'D-E-N.', 'B-E-M.'],answer:1,hint:'Tên này gồm ba chữ cái. Đọc từng chữ theo thứ tự.'});
    }else{
      const words=item.en.replace(/[.?!]$/,'').split(' ');
      const shuffled=words.slice(1).concat(words[0]);
      b.push({...common,type:'write',interaction:'reorder',tokens:shuffled,punctuation:item.en.slice(-1),task:`Sắp xếp các từ thành câu. Nghĩa: ${item.vi}`,prompt:`${shuffled.join(' / ')} / ${item.en.slice(-1)}`,answers:[item.en,...(sentenceAliases[item.en]||[])],hint:`Bắt đầu câu bằng “${words[0]}”. Dùng đủ các từ và chú ý trật tự câu.`});
    }
  }
  const extra=extensions[unit.id-1];
  a.push({unit:unit.id,type:'choice',extension:true,task:'Đọc đoạn văn và chọn đáp án.',passage:extra.passage,prompt:extra.prompt,options:extra.options,answer:extra.answer,hint:extra.hint,explanation:extra.explanation});
  b.push({unit:unit.id,type:'open',extension:true,task:'Viết 3 câu tiếng Anh. Con có thể dùng thông tin tưởng tượng.',prompt:extra.writing,hint:extra.writingHint,model:extra.model,rubric:extra.rubric});
  a.forEach((q,i)=>{q.id=`A${i+1}`;q.section='A';});b.forEach((q,i)=>{q.id=`B${i+1}`;q.section='B';});
  return {id:`unit-${unit.id}`,kind:'unit',unit:unit.id,title:`Đề ${unit.id+2} · Unit ${unit.id}: ${unit.vi}`,minutes:Math.max(20,Math.ceil((a.length+b.length)*1.5/5)*5),questions:[...a,...b]};
});
const references=new Map();
for(const paper of papers)for(const q of paper.questions)for(const id of q.coverage||[]){
  if(references.has(id))throw Error(`Repeated coverage id ${id}`);
  references.set(id,{examId:paper.id,examTitle:paper.title,questionId:q.id});
}
const coverage={source:'De_cuong_Tieng_Anh_lop_4_HKI.md',units:units.map(unit=>({
  ...unit,examId:`unit-${unit.id}`,
  vocabulary:unit.vocabulary.map(item=>({...item,...references.get(item.id)})),
  sentences:unit.sentences.map(item=>({...item,...references.get(item.id)}))
}))};
coverage.totals={vocabulary:units.reduce((n,u)=>n+u.vocabulary.length,0),sentences:units.reduce((n,u)=>n+u.sentences.length,0),patterns:units.reduce((n,u)=>n+u.patterns.length,0)};
fs.writeFileSync(path.join(__dirname,'english-exam-supplements.js'),'/* Generated by build-english-exam-supplements.cjs; do not edit by hand. */\n(function(root){\nroot.englishExams.push(...'+JSON.stringify(papers,null,2)+');\nroot.englishExamCoverage = '+JSON.stringify(coverage,null,2)+';\n})(typeof window === "undefined" ? globalThis : window);\n');
const folder=path.join(__dirname,'resource/english-exams');fs.mkdirSync(folder,{recursive:true});
let report='# BẢNG ĐỐI CHIẾU ĐỘ PHỦ ĐỀ CƯƠNG TIẾNG ANH HKI\n\n';
report+=`Đã tạo bài hỏi trực tiếp cho **${coverage.totals.vocabulary}/${coverage.totals.vocabulary} mục từ/cụm từ theo Unit** và **${coverage.totals.sentences}/${coverage.totals.sentences} câu**, thuộc **${coverage.totals.patterns} nhóm mẫu câu** của đề cương.\n\n`;
report+='Đây là độ phủ nội dung đã biên soạn, không phải tiến độ làm bài của cháu. Chỉ tính mục được hỏi trực tiếp hoặc là đáp án đúng; không tính việc chỉ xuất hiện trong đáp án nhiễu, lời giải hoặc bài mẫu. Từ lặp giữa các Unit được luyện riêng; “building” lặp hai lần trong Unit 6 được gộp thành một mục. Biến thể he/she, his/her và các câu trả lời được tách riêng.\n\n';
for(const unit of coverage.units){
  report+=`## Unit ${unit.id}: ${unit.title}\n\n### Từ vựng (${unit.vocabulary.length})\n\n| Từ/cụm từ | Nghĩa | Bài hỏi trực tiếp |\n|---|---|---|\n`;
  const link=item=>`[Đề ${unit.id+2} – ${item.questionId}](../../de_thi_tieng_anh_4.html?exam=${item.examId}&q=${item.questionId})`;
  for(const item of unit.vocabulary)report+=`| ${item.en} | ${item.vi} | ${link(item)} |\n`;
  report+=`\n### Câu (${unit.sentences.length}, thuộc ${unit.patterns.length} nhóm mẫu)\n\n| Câu trong đề cương | Nghĩa | Bài hỏi trực tiếp |\n|---|---|---|\n`;
  for(const item of unit.sentences)report+=`| ${item.en} | ${item.vi} | ${link(item)} |\n`;
}
fs.writeFileSync(path.join(folder,'Doi_chieu_de_cuong_Tieng_Anh_4_HKI.md'),report);
console.log(`Generated ${papers.length} unit papers / ${papers.reduce((n,p)=>n+p.questions.length,0)} questions. Direct coverage: ${coverage.totals.vocabulary} vocabulary, ${coverage.totals.sentences} sentences, ${coverage.totals.patterns} structure groups.`);
