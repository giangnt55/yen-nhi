'use strict';
const sets=window.vietnameseSets,$=id=>document.getElementById(id),key='yen-nhi-vietnamese-4-hk1-v1';
let saved={};try{saved=JSON.parse(localStorage.getItem(key)||'{}')||{};}catch{}
let current=sets.find(s=>s.id===saved.current)||sets[0];const work={};let large=false,writingAnswerVisible=false;
const automatic=q=>q.type==='choice'||q.type==='boolean';
for(const s of sets){const old=saved.work?.[s.id]||{};const answers={},checked={};for(const q of s.questions){const a=old.answers?.[q.id];answers[q.id]=q.type==='boolean'?q.labels.map((_,i)=>[0,1].includes(a?.[i])?a[i]:null):q.type==='manual'?a===true:Number.isInteger(a)&&a>=0&&a<q.options.length?a:null;checked[q.id]=old.checked?.[q.id]===true;}work[s.id]={answers,checked,index:Number.isInteger(old.index)&&old.index>=0&&old.index<s.questions.length?old.index:0,submitted:old.submitted===true};}
const state=()=>work[current.id],question=()=>current.questions[state().index];
const ready=q=>q.type==='boolean'?state().answers[q.id].every(a=>a!==null):q.type==='manual'?state().answers[q.id]===true:state().answers[q.id]!==null;
const correct=q=>q.type==='boolean'?q.answer.every((a,i)=>state().answers[q.id][i]===a):state().answers[q.id]===q.answer;
function node(tag,text){const e=document.createElement(tag);if(text!==undefined)e.textContent=text;return e;}
function save(){try{localStorage.setItem(key,JSON.stringify({current:current.id,work}));$('save-status').textContent='Đã lưu riêng bài làm của từng bài đọc và nhóm kiến thức.';}catch{$('save-status').textContent='Chưa lưu được trên thiết bị; bài làm chỉ giữ trong lần mở này.';}}
const canSpeak='speechSynthesis'in window&&'SpeechSynthesisUtterance'in window;
const audioKey=`${key}-feedback-audio`;
let feedbackAudio=true,speechVersion=0;
try{feedbackAudio=localStorage.getItem(audioKey)!=='false';}catch{}
$('feedback-audio').checked=feedbackAudio;$('feedback-audio').disabled=!canSpeak;
if(!canSpeak)$('audio-status').textContent='Thiết bị chưa hỗ trợ đọc tiếng. Con vẫn xem kết quả bằng chữ.';
function stop(){speechVersion++;window.speechSynthesis?.cancel();if(canSpeak)$('audio-status').textContent='';}
function speak(text){
 stop();if(!canSpeak)return;
 const version=speechVersion,u=new SpeechSynthesisUtterance(text);u.lang='vi-VN';u.rate=.85;
 const voice=speechSynthesis.getVoices().find(v=>/^vi(?:-|_)/i.test(v.lang));if(voice)u.voice=voice;
 $('audio-status').textContent='Đang đọc…';
 u.onend=()=>{if(version===speechVersion)$('audio-status').textContent='';};
 u.onerror=()=>{if(version===speechVersion)$('audio-status').textContent='Chưa phát được tiếng. Con kiểm tra âm lượng và giọng đọc tiếng Việt trên thiết bị nhé.';};
 speechSynthesis.speak(u);
}
function readResult(text){if(feedbackAudio)speak(text);}
$('feedback-audio').onchange=()=>{feedbackAudio=$('feedback-audio').checked;stop();try{localStorage.setItem(audioKey,String(feedbackAudio));}catch{}$('audio-status').textContent=feedbackAudio?'Đã bật đọc kết quả.':'Đã tắt đọc kết quả.';};
function overview(){const s=state();$('progress-text').textContent=`Đã làm ${current.questions.filter(ready).length}/${current.questions.length} câu · Tự luận chấm tay`;$('question-select').replaceChildren(...current.questions.map((q,i)=>{const o=node('option',`${q.id} · ${q.type==='manual'?'Viết vào vở':q.type==='review'?'Cùng đối chiếu':'Chọn đáp án'}${s.checked[q.id]?' ✓':''}`);o.value=i;return o;}));$('question-select').value=s.index;$('previous').disabled=s.index===0;$('next').disabled=s.index===current.questions.length-1;}
function score(){if(!state().submitted){$('score').textContent='';return;}const qs=current.questions.filter(automatic),n=qs.filter(correct).length;$('score').textContent=`${(qs.length?n/qs.length*10:0).toLocaleString('vi-VN',{maximumFractionDigits:1})}/10 điểm luyện tập (${n}/${qs.length} câu).\nMỗi câu trọn vẹn đúng tính 1 điểm trước khi quy đổi. Tự luận và câu có nhiều cách hiểu không tính điểm này; đây không phải thang điểm in trên đề gốc.`;}
function feedback(){const q=question();$('feedback').textContent='';if(q.type==='manual'){
 $('check').textContent=writingAnswerVisible?'Ẩn đáp án':'Hiện đáp án gợi ý';
 $('check').setAttribute('aria-expanded',String(writingAnswerVisible));
 $('check').setAttribute('aria-controls','feedback');
 if(writingAnswerVisible)$('feedback').textContent=`Gợi ý để người lớn đối chiếu (không bắt buộc viết giống mẫu):\n${q.model}`;
 return;
 }if(!state().checked[q.id])return;if(q.type==='review')$('feedback').textContent=`Đáp án tham khảo: ${q.model}\n${q.explanation}`;else $('feedback').textContent=`${correct(q)?'🌟 Đúng rồi!':'🌱 Con xem lại nhé.'}\n${q.explanation}`;}
function changed(value){stop();state().answers[question().id]=value;state().checked[question().id]=false;state().submitted=false;save();overview();feedback();score();}
function renderQuestion(){writingAnswerVisible=false;$('check').removeAttribute('aria-expanded');$('check').removeAttribute('aria-controls');const q=question();$('question-title').textContent=`Câu ${q.id}`;$('question-prompt').textContent=q.prompt;$('answer-fields').replaceChildren();$('source-notes').hidden=!(current.notes&&q.type==='review');$('notes-text').textContent=current.notes||'';$('source-notes').open=false;
 if(q.type==='manual'){const p=node('p','Con làm vào vở, rồi nhờ người lớn chấm tay. Không cần gõ bàn phím.');const label=node('label');label.className='answer-option';const input=node('input');input.type='checkbox';input.checked=ready(q);input.onchange=()=>changed(input.checked);label.append(input,node('span','Con đã làm bài vào vở'));$('answer-fields').append(p,label);}
 else{const labels=q.type==='boolean'?q.labels:['Con chọn đáp án:'];labels.forEach((text,i)=>{const group=node('fieldset');group.append(node('legend',text));q.options.forEach((option,a)=>{const label=node('label');label.className='answer-option';const input=node('input');input.type='radio';input.name=`answer-${i}`;input.value=a;input.checked=(q.type==='boolean'?state().answers[q.id][i]:state().answers[q.id])===a;input.onchange=()=>{if(q.type==='boolean'){const values=state().answers[q.id].slice();values[i]=a;changed(values);}else changed(a);};label.append(input,node('span',q.type==='boolean'?option:`${String.fromCharCode(65+a)}. ${option}`));group.append(label);});$('answer-fields').append(group);});}
 $('check').textContent=q.type==='manual'||q.type==='review'?'Xem gợi ý đối chiếu':'Kiểm tra câu này';overview();feedback();score();$('question-scroll').scrollTop=0;
}
function renderSet(){stop();$('reset-confirm').hidden=true;$('set-select').value=current.id;$('passage-title').textContent=current.title;$('passage').replaceChildren(...current.paragraphs.map((text,i)=>{const p=node('p');const marker=node('span',`${i+1}`);marker.className='paragraph-number';p.append(marker,document.createTextNode(text));return p;}));$('passage').scrollTop=0;renderQuestion();}
for(const [kind,title] of [['reading','Đọc hiểu · 4 bài'],['grammar','Ôn kiến thức · 5 nhóm']]){const group=node('optgroup');group.label=title;sets.filter(s=>s.kind===kind).forEach(s=>{const o=node('option',s.title);o.value=s.id;group.append(o);});$('set-select').append(group);}
$('set-select').onchange=()=>{current=sets.find(s=>s.id===$('set-select').value);save();renderSet();};
function go(i){stop();state().index=i;save();renderQuestion();$('question-title').focus({preventScroll:true});}
$('previous').onclick=()=>go(Math.max(0,state().index-1));$('next').onclick=()=>go(Math.min(current.questions.length-1,state().index+1));$('question-select').onchange=()=>go(Number($('question-select').value));
$('answer-form').onsubmit=e=>{
 e.preventDefault();stop();const q=question();
 if(q.type==='manual'){writingAnswerVisible=!writingAnswerVisible;feedback();return;}
 if(!ready(q)){const message='Con chọn đủ các ý rồi bấm kiểm tra nhé.';$('feedback').textContent=message;readResult(message);return;}
 state().checked[q.id]=true;save();feedback();overview();
 if(q.type==='review')readResult('Câu này có nhiều cách hiểu. Con cùng người lớn xem đáp án tham khảo nhé.');
 else if(correct(q))readResult('Đúng rồi! Con làm tốt lắm!');
 else if(q.type==='boolean'){const count=q.answer.filter((a,i)=>state().answers[q.id][i]===a).length;readResult(count?`Con đúng ${count} trên ${q.answer.length} ý. Con xem lại những ý chưa đúng nhé!`:'Chưa đúng rồi. Con xem lại và thử lại nhé!');}
 else readResult('Chưa đúng rồi. Con xem lại và thử lại nhé!');
};
$('finish').onclick=()=>{const missing=current.questions.find(q=>automatic(q)&&!ready(q));if(missing){go(current.questions.indexOf(missing));$('feedback').textContent='Con làm tiếp câu này để hoàn thành phần chấm tự động nhé.';return;}state().submitted=true;save();score();$('score').scrollIntoView({block:'nearest'});};
$('reset').onclick=()=>{$('reset-confirm').hidden=false;};$('cancel-reset').onclick=()=>{$('reset-confirm').hidden=true;};$('confirm-reset').onclick=()=>{for(const q of current.questions){state().answers[q.id]=q.type==='boolean'?q.labels.map(()=>null):q.type==='manual'?false:null;state().checked[q.id]=false;}state().index=0;state().submitted=false;save();renderSet();};
$('expand-reading').onclick=()=>{const expanded=document.body.classList.toggle('reading-expanded');$('expand-reading').setAttribute('aria-expanded',String(expanded));$('expand-reading').textContent=expanded?'Quay lại câu hỏi':'Mở rộng bài đọc';};
$('larger-text').onclick=()=>{large=!large;document.querySelector('.passage-panel').classList.toggle('large',large);$('larger-text').setAttribute('aria-pressed',String(large));};
$('read-passage').disabled=!canSpeak;$('read-passage').onclick=()=>speak(current.paragraphs.join('\n'));$('stop-reading').onclick=()=>{stop();if(canSpeak)$('audio-status').textContent='Đã dừng đọc.';};window.addEventListener('pagehide',stop);renderSet();
