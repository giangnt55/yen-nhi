'use strict';
const units = window.englishUnits;
const $ = id => document.getElementById(id);
const key = 'yen-nhi-english-4-semester-1';
let completed = new Set();
try { const saved = JSON.parse(localStorage.getItem(key) || '[]'); if(Array.isArray(saved)) completed = new Set(saved.filter(n => Number.isInteger(n) && n >= 1 && n <= 10)); } catch { $('save-status').textContent = 'Chưa đọc được tiến độ đã lưu. Con vẫn có thể học bình thường.'; }
let current = 0, mode = 'sentences', speechToken = 0;
const synth = window.speechSynthesis;
const supported = !!synth && 'SpeechSynthesisUtterance' in window;
let voices = [];
function loadVoices() {
 const previous = $('voice').value;
 voices = synth.getVoices().filter(v => /^en(?:-|_)/i.test(v.lang));
 $('voice').replaceChildren();
 if(!voices.length) $('voice').add(new Option('Tự động · tiếng Anh', ''));
 voices.forEach(v => $('voice').add(new Option(`${v.name} (${v.lang})`,v.voiceURI)));
 if(voices.some(v=>v.voiceURI === previous)) $('voice').value=previous;
 else { const british = voices.find(v=>v.lang === 'en-GB'); if(british) $('voice').value=british.voiceURI; }
}
function stop() {
 speechToken++;
 if(supported) synth.cancel();
 document.querySelectorAll('.speaking').forEach(el=>el.classList.remove('speaking'));
 document.querySelectorAll('.listen').forEach(el=>el.setAttribute('aria-pressed','false'));
 $('audio-status').textContent = supported ? 'Bấm Nghe mẫu, nghe xong rồi nói lại nhé.' : 'Trình duyệt này chưa hỗ trợ đọc mẫu. Hãy mở bài bằng Chrome, Edge hoặc Safari có hỗ trợ giọng tiếng Anh.';
}
function speak(text, row, button) {
 stop();
 if(!supported) return;
 const token = speechToken;
 const utterance = new SpeechSynthesisUtterance(text);
 utterance.lang = 'en-GB'; utterance.rate = Number($('speed').value);
 const voice = voices.find(v=>v.voiceURI === $('voice').value);
 if(voice) { utterance.voice=voice; utterance.lang=voice.lang; }
 row.classList.add('speaking'); button.setAttribute('aria-pressed','true');
 $('audio-status').textContent='Đang đọc mẫu… Con lắng nghe nhé!';
 const finish = message => { if(token !== speechToken) return; row.classList.remove('speaking');button.setAttribute('aria-pressed','false');$('audio-status').textContent=message; };
 utterance.onend = () => finish('Đến lượt con! Hãy nói lại câu vừa nghe nhé.');
 utterance.onerror = () => finish('Chưa phát được âm thanh. Con thử chọn giọng tiếng Anh khác, kiểm tra âm lượng rồi bấm lại nhé.');
 try { synth.speak(utterance); } catch { finish('Chưa đọc được. Hãy thử lại hoặc mở bằng trình duyệt khác nhé.'); }
}
function updateProgress() {
 $('progress').value=completed.size;
 $('progress-text').textContent=`Đã luyện ${completed.size}/10 chủ đề 🌼`;
 $('units').replaceChildren();
 units.forEach((unit,index)=>{
  const button=document.createElement('button');
  button.setAttribute('aria-current',String(index===current));
  const number=document.createElement('span');number.className='number';number.textContent=completed.has(unit.id)?'✓':String(unit.id).padStart(2,'0');
  const label=document.createElement('span');label.textContent=unit.title;
  const small=document.createElement('small');small.textContent=unit.vi;label.append(small);button.append(number,label);
  button.onclick=()=>{current=index;render();};$('units').append(button);
 });
}
function addLine(en,hint) {
 const row=document.createElement('article');row.className='line';
 const text=document.createElement('p');text.className='english';text.lang='en';text.textContent=en;
 const actions=document.createElement('div');actions.className='line-actions';
 const listen=document.createElement('button');listen.className='listen';listen.textContent='🔊 Nghe mẫu';listen.setAttribute('aria-label',`Nghe mẫu: ${en}`);listen.setAttribute('aria-pressed','false');listen.disabled=!supported;
 listen.onclick=()=>speak(en,row,listen);
 const details=document.createElement('details');const summary=document.createElement('summary');summary.textContent='💡 Gợi ý tiếng Việt';const meaning=document.createElement('p');meaning.textContent=hint;details.append(summary,meaning);
 actions.append(listen,details);row.append(text,actions);$('lesson-content').append(row);
}
function render() {
 stop();const unit=units[current];
 $('unit-number').textContent=`UNIT ${unit.id} / 10`;$('lesson-title').textContent=unit.title;$('lesson-title').lang='en';$('lesson-vi').textContent=unit.vi;
 $('complete').checked=completed.has(unit.id);
 $('lesson-mascot').src=`assets/mascot/meobeo-${completed.has(unit.id)?'excited':'point'}.png`;
 $('sentences-tab').setAttribute('aria-pressed',String(mode==='sentences'));$('words-tab').setAttribute('aria-pressed',String(mode==='words'));
 $('practice-note').textContent=mode==='sentences'?'Các câu trả lời là ví dụ. Con hãy chọn cách trả lời phù hợp với mình nhé.':'Nghe từng từ, nhắc lại rồi bấm Gợi ý để khám phá nghĩa tiếng Việt.';
 $('lesson-content').replaceChildren();
 if(mode==='words') unit.vocabulary.forEach(v=>addLine(v.en,v.hint));
 else unit.lines.forEach(line=>{
  // Expand alternatives so every spoken line is a natural English sentence.
  line.text.split(/\s*→\s*|\s+\/\s+/).forEach(part=>{
   if(/he\/she|his\/her/i.test(part)) {
    addLine(part.replace(/he\/she/gi,m=>m[0]==='H'?'He':'he').replace(/his\/her/gi,'his'),line.hint);
    addLine(part.replace(/he\/she/gi,m=>m[0]==='H'?'She':'she').replace(/his\/her/gi,'her'),line.hint);
   } else addLine(part,line.hint);
  });
 });
 $('previous').disabled=current===0;$('next').disabled=current===units.length-1;updateProgress();
}
$('sentences-tab').onclick=()=>{mode='sentences';render();};$('words-tab').onclick=()=>{mode='words';render();};
$('previous').onclick=()=>{if(current>0){current--;render();}};$('next').onclick=()=>{if(current<units.length-1){current++;render();}};
$('stop').onclick=stop;$('voice').onchange=stop;$('speed').onchange=stop;
$('complete').onchange=()=>{
 const id=units[current].id;if($('complete').checked) completed.add(id);else completed.delete(id);
 try {localStorage.setItem(key,JSON.stringify([...completed]));$('save-status').textContent='Đã lưu tiến độ của con.';} catch {$('save-status').textContent='Trình duyệt chưa cho lưu. Tiến độ chỉ được giữ trong lần mở này.';}
 updateProgress();$('lesson-mascot').src=`assets/mascot/meobeo-${completed.has(id)?'excited':'point'}.png`;
};
if(supported) {loadVoices();synth.addEventListener('voiceschanged',loadVoices);} else {$('voice').add(new Option('Chưa hỗ trợ',''));$('voice').disabled=true;$('stop').disabled=true;}
window.addEventListener('pagehide',()=>{if(supported)synth.cancel();});
render();
