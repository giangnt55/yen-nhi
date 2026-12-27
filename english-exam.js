'use strict';
const exams = window.englishExams;
const core = window.EnglishExamCore;
const el = id => document.getElementById(id);
const storageKey = 'yen-nhi-english-exams-hk1-v1';
let saved = {};
let loadWarning = '';
try { saved = JSON.parse(localStorage.getItem(storageKey) || '{}') || {}; }
catch { loadWarning = 'Chưa đọc được bài đã lưu. Con vẫn có thể làm bài bình thường.'; }
let examIndex = Math.max(0,exams.findIndex(exam=>exam.id===saved.examId));
let mode = saved.mode === 'practice' ? 'practice' : 'exam';
const states = {}, positions = {};
exams.forEach(exam => {
  states[exam.id] = core.cleanState(exam,saved.exams?.[exam.id]);
  const position = saved.positions?.[exam.id];
  positions[exam.id] = Number.isInteger(position) && position >= 0 && position < exam.questions.length ? position : 0;
});
// Coverage links open the exact exercise without replacing any saved answers.
const query = new URLSearchParams(window.location.search);
const linkedExam = exams.findIndex(item=>item.id===query.get('exam'));
if(linkedExam>=0){
  examIndex=linkedExam;
  const linkedQuestion=exams[examIndex].questions.findIndex(q=>q.id===query.get('q'));
  if(linkedQuestion>=0)positions[exams[examIndex].id]=linkedQuestion;
}
const exam = () => exams[examIndex];
const state = () => states[exam().id];
const question = () => exam().questions[positions[exam().id]];
const speech = window.speechSynthesis;
const canSpeak = !!speech && 'SpeechSynthesisUtterance' in window;
let speechToken = 0;
function node(tag,text,className) {
  const element = document.createElement(tag);
  if (text !== undefined) element.textContent = text;
  if (className) element.className = className;
  return element;
}
function persist() {
  try {
    localStorage.setItem(storageKey,JSON.stringify({examId:exam().id,mode,positions,exams:states}));
    el('save-status').textContent = 'Đã lưu bài làm trên trình duyệt này.';
  } catch { el('save-status').textContent = 'Chưa lưu được trên thiết bị. Bài làm chỉ được giữ trong lần mở này.'; }
}
function stopSpeech() {
  speechToken++;
  if (canSpeak) speech.cancel();
  el('audio-status').textContent = canSpeak ? '' : 'Thiết bị chưa hỗ trợ đọc mẫu. Con vẫn có thể làm bài.';
}
function hasFeedback(q) { return state().submitted || (mode === 'practice' && state().checked[q.id]); }
function spokenText(q) {
  const parts=[q.passage||'',...(q.table?q.table.rows.map(row=>row.join('. ')):[])];
  if(q.promptLang!=='vi')parts.push(q.prompt);
  if(q.optionsLang!=='vi')parts.push(...(q.options||[]));
  if(!parts.some(text=>text.trim())&&hasFeedback(q)&&q.answers)parts.push(q.answers[0]);
  return parts.filter(Boolean).join('. ').replace(/_+/g,'blank');
}
function updateAudioAvailability(){
  el('listen').disabled=!canSpeak||!spokenText(question());
  if(canSpeak&&!spokenText(question()))el('audio-status').textContent='Con tự viết từ tiếng Anh; có thể nghe đáp án sau khi kiểm tra.';
}
function statusFor(q) {
  const value = state().answers[q.id];
  if (!core.answered(q,value)) return {code:'empty',symbol:'○',label:'Chưa làm'};
  if (!hasFeedback(q)) return {code:'answered',symbol:'●',label:'Đã trả lời'};
  if (q.type === 'open') return state().rubric[q.id].every(Boolean) ? {code:'correct',symbol:'✓',label:'Đã đối chiếu'} : {code:'review',symbol:'↻',label:'Cần đối chiếu bài viết'};
  return core.grade(q,value) ? {code:'correct',symbol:'✓',label:'Đúng'} : {code:'review',symbol:'↻',label:q.type==='write'?'Cần đối chiếu':'Cần luyện thêm'};
}
function updateOverview() {
  const result = core.score(exam(),state());
  el('progress').value = result.answered;
  el('progress').max = exam().questions.length;
  el('progress-text').textContent = `Đã trả lời ${result.answered}/${exam().questions.length} câu`;
  for (const section of ['a','b']) el(`nav-${section}`).replaceChildren();
  exam().questions.forEach((q,index) => {
    const status = statusFor(q);
    const button = node('button',`${q.id.slice(1)} ${status.symbol}`);
    button.type = 'button'; button.dataset.state = status.code;
    button.setAttribute('aria-label',`Câu ${q.id}: ${status.label}`);
    button.setAttribute('aria-current',String(index===positions[exam().id]));
    button.onclick=()=>navigate(index);
    el(`nav-${q.section.toLowerCase()}`).append(button);
  });
  el('submit-exam').hidden = state().submitted;
  el('revise').hidden = !state().submitted;
  el('results').hidden = !state().submitted;
  const remaining=exam().questions.filter(q=>q.type!=='open'&&!core.answered(q,state().answers[q.id]));
  el('ready-to-score').hidden=state().submitted||remaining.length>0;
  if (state().submitted) {
    const points=result.total?Math.round(result.correct/result.total*100)/10:0;
    el('score-ten').textContent=`${points.toLocaleString('vi-VN',{minimumFractionDigits:1,maximumFractionDigits:1})}/10 điểm`;
    el('score-text').textContent = `${result.correct}/${result.total} câu có đáp án cố định đúng`;
    const manualAnswered=exam().questions.filter(q=>q.type==='open'&&core.answered(q,state().answers[q.id])).length;
    el('writing-status').textContent = `Tự luận: ${result.open} bài chấm tay, đã viết ${manualAnswered}/${result.open}, đã đối chiếu ${result.reviewed}/${result.open}. Không cộng hoặc trừ vào điểm tự động.`;
    el('result-links').replaceChildren();
    exam().questions.forEach((q,index)=>{
      const button = node('button',`${q.id} · ${statusFor(q).label}`);
      button.type='button';button.onclick=()=>navigate(index);el('result-links').append(button);
    });
  }
}
function showFeedback() {
  const q=question(), value=state().answers[q.id];
  updateAudioAvailability();
  el('feedback').replaceChildren();el('open-review').hidden=true;
  el('mascot').src=`assets/mascot/meobeo-${statusFor(q).code==='correct'?'excited':'point'}.png`;
  if (!hasFeedback(q)) return;
  if (q.type==='open') {
    el('feedback').append(node('p',core.answered(q,value)?'Con đã viết bài. Cùng người lớn đối chiếu các ý bên dưới nhé.':'Con chưa viết bài này. Đây là gợi ý để con luyện tiếp.'));
    el('open-review').hidden=false;
    el('model-answer').textContent=q.model;
    el('rubric').replaceChildren();
    q.rubric.forEach((text,index)=>{
      const label=node('label',undefined,'rubric-item');const input=node('input');input.type='checkbox';
      input.checked=state().rubric[q.id][index];input.disabled=!core.answered(q,value);
      input.onchange=()=>{state().rubric[q.id][index]=input.checked;persist();updateOverview();el('mascot').src=`assets/mascot/meobeo-${statusFor(q).code==='correct'?'excited':'point'}.png`;};
      label.append(input,node('span',text));el('rubric').append(label);
    });
    return;
  }
  const right=core.grade(q,value);
  el('feedback').append(node('strong',right?'🌟 Đúng rồi, Yến Nhi!':!core.answered(q,value)?'🌱 Câu này con chưa làm.':q.type==='write'?'🌱 Câu của con chưa khớp đáp án mẫu.':'🌱 Cùng xem lại câu này nhé!'));
  const answer=node('p',q.type==='choice'?`Đáp án: ${String.fromCharCode(65+q.answer)}. ${q.options[q.answer]}`:`Đáp án mẫu: ${q.answers[0]}`);
  el('feedback').append(answer,node('p',q.explanation));
  if (q.type==='write' && !right) el('feedback').append(node('p','Nếu con viết một cách khác vẫn đúng, hãy nhờ người lớn đối chiếu. Máy chỉ nhận các đáp án mẫu và những biến thể đã khai báo.','small'));
}
function changeAnswer(value) {
  if(state().submitted)return;
  const q=question();state().answers[q.id]=value;state().checked[q.id]=false;
  if(q.type==='open')state().rubric[q.id]=q.rubric.map(()=>false);
  el('submit-confirm').hidden=true;persist();showFeedback();updateOverview();
}
function contextFor(q,container) {
  if(q.passage){const passage=node('p',q.passage,'passage');passage.lang='en';container.append(passage);}
  if(q.table){
    const table=node('table',undefined,'context-table');table.lang='en';
    const caption=node('caption','Timetable');table.append(caption);
    const head=node('thead');const heading=node('tr');
    q.table.headings.forEach(text=>{const th=node('th',text);th.scope='col';heading.append(th);});head.append(heading);
    const body=node('tbody');q.table.rows.forEach(row=>{const tr=node('tr');row.forEach(text=>tr.append(node('td',text)));body.append(tr);});
    table.append(head,body);container.append(table);
  }
}
function renderWordTiles(q,fields){
  const area=node('div',undefined,'word-builder');
  area.append(node('p','Bấm các thẻ theo thứ tự để ghép câu. Bấm một thẻ trong câu để trả lại. Dấu câu sẽ được thêm khi con chọn đủ thẻ.','answer-note'));
  const chosenLabel=node('h3','Câu con đã xếp:');chosenLabel.id='chosen-words-title';
  const chosen=node('div',undefined,'word-answer-tiles');chosen.setAttribute('role','group');chosen.setAttribute('aria-labelledby',chosenLabel.id);
  const preview=node('p',undefined,'word-preview');preview.lang='en';preview.setAttribute('aria-live','polite');
  const bankLabel=node('h3','Các thẻ để chọn:');bankLabel.id='available-words-title';
  const bank=node('div',undefined,'word-bank-tiles');bank.setAttribute('role','group');bank.setAttribute('aria-labelledby',bankLabel.id);
  const actions=node('div',undefined,'word-actions');
  const undo=node('button','↶ Bỏ từ cuối'),clear=node('button','↺ Xếp lại từ đầu');undo.type=clear.type='button';undo.id='undo-word';clear.id='clear-words';actions.append(undo,clear);
  const status=node('p',undefined,'answer-note');status.id='word-count';
  const update=order=>{
    if(state().submitted)return;
    stopSpeech();state().orders[q.id]=order;
    changeAnswer(core.composeOrder(q,order));draw();
  };
  function draw(){
    const order=state().orders[q.id];
    const legacy=order===null,selected=order||[];
    chosen.replaceChildren();bank.replaceChildren();
    if(legacy)chosen.append(node('p',`Câu trả lời đã lưu: ${state().answers[q.id]}. Bấm “Xếp lại từ đầu” để ghép lại bằng các thẻ.`));
    else if(!selected.length)chosen.append(node('p','Con bấm từ đầu tiên ở bên dưới nhé.','word-placeholder'));
    selected.forEach((tokenIndex,position)=>{
      const button=node('button',q.tokens[tokenIndex],'word-tile selected-word');button.type='button';button.lang='en';button.dataset.tokenIndex=String(tokenIndex);
      button.disabled=state().submitted;button.setAttribute('aria-label',`Trả lại thẻ ${q.tokens[tokenIndex]}, vị trí ${position+1}`);
      button.onclick=()=>{update(selected.filter((_,i)=>i!==position));bank.querySelector(`[data-token-index="${tokenIndex}"]`)?.focus();};chosen.append(button);
    });
    q.tokens.forEach((text,index)=>{
      const button=node('button',text,'word-tile');button.type='button';button.lang='en';button.dataset.tokenIndex=String(index);
      button.disabled=state().submitted||legacy||selected.includes(index);
      button.setAttribute('aria-label',`Chọn thẻ ${text}`);
      button.onclick=()=>{update([...selected,index]);const next=bank.querySelector('button:not(:disabled)');(next||undo).focus();};bank.append(button);
    });
    undo.disabled=state().submitted||legacy||!selected.length;
    clear.disabled=state().submitted||(!legacy&&!selected.length);
    undo.onclick=()=>{update(selected.slice(0,-1));if(undo.disabled)bank.querySelector('button:not(:disabled)')?.focus();};
    clear.onclick=()=>{update([]);bank.querySelector('button:not(:disabled)')?.focus();};
    preview.textContent=legacy?'':core.composeOrder(q,selected);
    status.textContent=legacy?'Bài làm đã lưu vẫn được giữ nguyên.':`Đã chọn ${selected.length}/${q.tokens.length} thẻ${selected.length===q.tokens.length?' · Con có thể kiểm tra câu này.':'. Con chọn đủ các thẻ nhé.'}`;
  }
  area.append(chosenLabel,chosen,preview,bankLabel,bank,actions,status);fields.append(area);draw();
}
function render() {
  stopSpeech();
  const q=question(), value=state().answers[q.id];
  el('submit-confirm').hidden=true;
  el('exam-select').value=exam().id;
  el('mode-exam').setAttribute('aria-pressed',String(mode==='exam'));
  el('mode-practice').setAttribute('aria-pressed',String(mode==='practice'));
  el('mode-description').textContent=state().submitted?'Bài đã nộp. Con xem giải thích hoặc bấm “Tiếp tục sửa bài” để luyện lại.':mode==='exam'?`Làm đề: tự làm rồi nộp bài để xem đáp án. Gợi ý và đọc mẫu chỉ mở sau khi nộp. Thời gian gợi ý: ${exam().minutes||'40–45'} phút.`:'Luyện tập: mở gợi ý, nghe mẫu và kiểm tra từng câu. Bài làm của mỗi đề được lưu riêng.';
  const choices=exam().questions.filter(item=>item.section==='A').length;
  const writings=exam().questions.length-choices;
  el('paper-description').textContent=`${choices} câu trắc nghiệm + ${writings} bài viết. ${exam().kind==='unit'?'Câu cuối mỗi phần là bài vận dụng thêm.':'Câu 11–12 mỗi phần là bài vận dụng thêm.'}`;
  el('question-meta').textContent=`${q.section==='A'?'PHẦN A · TRẮC NGHIỆM':'PHẦN B · VIẾT'} · UNIT ${q.unit}${q.extension?' · VẬN DỤNG THÊM':''}`;
  el('question-title').textContent=`Câu ${q.id}`;
  el('question-task').textContent=q.task || 'Chọn một đáp án đúng.';
  el('question-prompt').textContent=q.prompt;
  el('question-prompt').lang=q.promptLang||'en';
  el('reading-context').replaceChildren();contextFor(q,el('reading-context'));
  el('learning-tools').hidden=mode==='exam'&&!state().submitted;
  el('hint').open=false;el('hint-text').textContent=q.hint;
  el('check-answer').hidden=mode!=='practice'||state().submitted;
  el('check-answer').textContent=q.type==='open'?'Xem bài mẫu để đối chiếu':'Kiểm tra câu này';
  const fields=el('answer-fields');fields.replaceChildren();
  if(q.type==='choice'){
    const fieldset=node('fieldset',undefined,'answer-options');fieldset.disabled=state().submitted;fieldset.append(node('legend','Con chọn đáp án:'));
    q.options.forEach((option,index)=>{
      const label=node('label',undefined,'answer-option');const input=node('input');input.type='radio';input.name='answer';input.value=String(index);input.checked=value===index;input.onchange=()=>changeAnswer(index);
      const span=node('span',`${String.fromCharCode(65+index)}. ${option}`);span.lang=q.optionsLang||'en';label.append(input,span);fieldset.append(label);
    });fields.append(fieldset);
  }else if(q.interaction==='reorder'){
    renderWordTiles(q,fields);
  }else{
    const label=node('label','Câu trả lời của con:','answer-label');const input=node(q.type==='open'?'textarea':'input');
    if(q.type==='write') input.type='text';
    input.className='written-answer';input.lang='en';input.maxLength=q.type==='open'?3000:300;input.value=value;input.disabled=state().submitted;
    input.spellcheck=false;input.autocomplete='off';input.setAttribute('autocapitalize','off');input.oninput=()=>changeAnswer(input.value);
    input.placeholder=q.type==='open'?'Con viết các câu tiếng Anh theo yêu cầu ở đây…':'Con viết bằng tiếng Anh…';label.append(input);fields.append(label);
    fields.append(node('p',q.type==='open'?'Bài viết này được người lớn đối chiếu theo từng ý, không chấm tự động.':'Chấp nhận chữ hoa/thường, dấu câu và dạng viết tắt thông dụng. Con vẫn nhớ viết hoa, chấm câu đúng khi viết vào vở nhé.','answer-note'));
  }
  el('previous').disabled=positions[exam().id]===0;el('next').disabled=positions[exam().id]===exam().questions.length-1;
  showFeedback();updateOverview();
}
function navigate(index){
  if(index<0||index>=exam().questions.length)return;
  positions[exam().id]=index;persist();render();el('question-title').focus({preventScroll:true});el('question-title').scrollIntoView({block:'nearest'});
}
function submitExam(){
  stopSpeech();state().submitted=true;persist();render();el('results-title').focus({preventScroll:true});el('results-title').scrollIntoView({block:'nearest'});
}
for(const [kind,label] of [['mixed','Đề tổng hợp · Unit 1–10'],['unit','Đề theo Unit · phủ toàn bộ đề cương']]){
  const group=node('optgroup');group.label=label;
  exams.filter(item=>(item.kind||'mixed')===kind).forEach(item=>{const option=node('option',`${item.title} (${item.questions.length} câu)`);option.value=item.id;group.append(option);});
  el('exam-select').append(group);
}
el('library-badge').textContent=`${exams.length} đề · ${exams.reduce((n,item)=>n+item.questions.length,0)} câu hỏi và bài viết`;
const coverage=window.englishExamCoverage;
el('coverage-summary').textContent=`Đã có bài hỏi trực tiếp cho ${coverage.totals.vocabulary}/${coverage.totals.vocabulary} mục từ/cụm từ và ${coverage.totals.sentences}/${coverage.totals.sentences} câu thuộc ${coverage.totals.patterns} nhóm mẫu câu. Các biến thể he/she và câu trả lời được luyện riêng.`;
coverage.units.forEach(unit=>{
  const row=node('tr');row.append(node('td',String(unit.id)),node('td',`${unit.vocabulary.length}/${unit.vocabulary.length}`),node('td',`${unit.sentences.length}/${unit.sentences.length}`));
  const cell=node('td'),button=node('button',`Mở đề ${unit.id+2}`);button.type='button';
  button.onclick=()=>{examIndex=exams.findIndex(item=>item.id===unit.examId);persist();render();el('question-title').focus({preventScroll:true});el('question-title').scrollIntoView({block:'nearest'});};cell.append(button);row.append(cell);el('coverage-rows').append(row);
});
el('exam-select').onchange=()=>{const index=exams.findIndex(item=>item.id===el('exam-select').value);if(index<0)return;examIndex=index;persist();render();};
el('mode-exam').onclick=()=>{mode='exam';persist();render();};el('mode-practice').onclick=()=>{mode='practice';persist();render();};
el('answer-form').onsubmit=event=>{
  event.preventDefault();if(mode!=='practice'||state().submitted)return;
  const q=question();if(!core.answered(q,state().answers[q.id])){el('feedback').textContent=q.interaction==='reorder'?'Con hãy chọn đủ các thẻ để ghép câu rồi kiểm tra nhé.':'Con hãy thử trả lời trước khi kiểm tra nhé.';return;}
  state().checked[q.id]=true;persist();showFeedback();updateOverview();
};
el('submit-exam').onclick=()=>{
  const missing=exam().questions.filter(q=>q.type!=='open'&&!core.answered(q,state().answers[q.id])).length;
  if(!missing){submitExam();return;}
  el('confirm-text').textContent=`Còn ${missing} câu chấm tự động chưa trả lời. Con có thể làm tiếp hoặc nộp bài hiện tại; câu bỏ trống sẽ tính 0 điểm. Bài viết mở chấm tay riêng.`;
  el('submit-confirm').hidden=false;el('continue-exam').focus();
};
el('confirm-submit').onclick=submitExam;el('continue-exam').onclick=()=>{el('submit-confirm').hidden=true;const index=exam().questions.findIndex(q=>q.type!=='open'&&!core.answered(q,state().answers[q.id]));if(index>=0)navigate(index);};
el('finish-english').onclick=()=>el('submit-exam').click();
el('revise').onclick=()=>{
  state().submitted=false;
  exam().questions.forEach(q=>{state().checked[q.id]=false;});persist();render();
};
el('previous').onclick=()=>navigate(positions[exam().id]-1);el('next').onclick=()=>navigate(positions[exam().id]+1);
el('listen').disabled=!canSpeak;el('stop').disabled=!canSpeak;
el('listen').onclick=()=>{
  if(!canSpeak||(mode==='exam'&&!state().submitted))return;
  stopSpeech();const token=speechToken,q=question();
  const text=spokenText(q);if(!text)return;
  const utterance=new SpeechSynthesisUtterance(text);
  utterance.lang='en-GB';utterance.rate=.8;
  const voices=speech.getVoices();const voice=voices.find(v=>v.lang==='en-GB')||voices.find(v=>/^en[-_]/i.test(v.lang));if(voice){utterance.voice=voice;utterance.lang=voice.lang;}
  el('audio-status').textContent='Đang đọc mẫu tiếng Anh…';
  utterance.onend=()=>{if(token===speechToken)el('audio-status').textContent='Con nghe xong rồi thử trả lời nhé.';};
  utterance.onerror=()=>{if(token===speechToken)el('audio-status').textContent='Chưa phát được. Hãy kiểm tra âm lượng và giọng tiếng Anh trên thiết bị.';};
  try{speech.speak(utterance);}catch{utterance.onerror();}
};
el('stop').onclick=stopSpeech;window.addEventListener('pagehide',stopSpeech);
function preparePrint(){
  const sheet=el('print-sheet');sheet.replaceChildren(node('h1',exam().title),node('p','Tiếng Anh lớp 4 · Học kì I · Global Success'),node('p','Họ và tên: ........................................ Lớp: ............'),node('p',`Thời gian gợi ý: ${exam().minutes||'40–45'} phút. ${el('paper-description').textContent}`));
  for(const section of ['A','B']){
    sheet.append(node('h2',section==='A'?'A. Trắc nghiệm — chọn một đáp án đúng':'B. Viết — viết bằng tiếng Anh'));
    exam().questions.filter(q=>q.section===section).forEach(q=>{
      const article=node('article');article.append(node('strong',`${q.id}. ${q.task||'Chọn một đáp án đúng.'}${q.extension?' (Vận dụng thêm)':''}`));
      contextFor(q,article);article.append(node('p',q.prompt));
      if(q.type==='choice')q.options.forEach((text,i)=>article.append(node('p',`${String.fromCharCode(65+i)}. ${text}`)));
      else article.append(node('p',Array(q.type==='open'?5:2).fill('........................................................................................').join('\n'),'print-lines'));
      sheet.append(article);
    });
  }
}
el('print-exam').onclick=()=>{stopSpeech();preparePrint();window.print();};window.addEventListener('beforeprint',preparePrint);
render();if(loadWarning)el('save-status').textContent=loadWarning;
