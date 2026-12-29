'use strict';
const historyQuestions = window.historyQuestions;
const byId = id => document.getElementById(id);
const subjectConfig = window.subjectConfig || {};
const storageKey = subjectConfig.storageKey || 'yen-nhi-history-4-hk1-v1';
const names = { choice: 'Chọn một đáp án', boolean: 'Đúng hay sai?', match: 'Nối ý bằng cách chọn đáp án', fill: 'Chọn từ điền vào chỗ trống', essay: 'Tập viết câu trả lời' };
let currentQuestion = 0;
let work = {};
let speechVersion = 0;
const speech = window.speechSynthesis;
const canRead = !!speech && 'SpeechSynthesisUtterance' in window;
const feedbackAudioKey = subjectConfig.storageKey ? `${storageKey}-feedback-audio` : 'yen-nhi-history-4-feedback-audio';
let feedbackAudio = true;
try { feedbackAudio = localStorage.getItem(feedbackAudioKey) !== 'false'; } catch { /* Keep the in-session default when storage is unavailable. */ }
byId('feedback-audio').checked = feedbackAudio;
byId('feedback-audio').disabled = !canRead;

function fieldCount(q) { return q.type === 'choice' || q.type === 'essay' ? 1 : q.labels.length; }
function newEntry(q) { return { answers: Array(fieldCount(q)).fill(q.type === 'essay' ? '' : null), checked: false, reviewed: false }; }
function validEntry(q, value) {
  if (!value || !Array.isArray(value.answers) || value.answers.length !== fieldCount(q)) return newEntry(q);
  const answers = value.answers.map(a => q.type === 'essay' ? (typeof a === 'string' ? a.slice(0,5000) : '') : (Number.isInteger(a) && a >= 0 && a < q.options.length ? a : null));
  const ready = q.type === 'essay' ? answers[0].trim().length > 0 : answers.every(a => a !== null);
  return { answers, checked: ready && value.checked === true, reviewed: ready && value.checked === true && value.reviewed === true };
}
try {
  const stored = JSON.parse(localStorage.getItem(storageKey) || '{}');
  historyQuestions.forEach(q => { work[q.id] = validEntry(q, stored?.[q.id]); });
} catch {
  byId('save-status').textContent = 'Chưa đọc được bài đã lưu. Con vẫn có thể làm bài bình thường.';
}
historyQuestions.forEach(q => { if (!work[q.id]) work[q.id] = newEntry(q); });

function save() {
  try { localStorage.setItem(storageKey, JSON.stringify(work)); byId('save-status').textContent = 'Đã lưu bài làm trên trình duyệt này.'; }
  catch { byId('save-status').textContent = 'Trình duyệt chưa cho lưu. Bài làm chỉ được giữ trong lần mở này.'; }
}
function isDone(q) {
  const entry = work[q.id];
  return entry.checked && (q.type === 'essay' ? entry.reviewed : entry.answers.every((a,i) => a === q.answer[i]));
}
function make(tag, text, className) {
  const element = document.createElement(tag);
  if (text !== undefined) element.textContent = text;
  if (className) element.className = className;
  return element;
}
function stopReading() {
  speechVersion++;
  if (canRead) speech.cancel();
  byId('audio-status').textContent = canRead ? '' : 'Thiết bị này chưa hỗ trợ đọc đề. Con vẫn có thể đọc và làm bài nhé.';
}
function speakVietnamese(text, status, finished) {
  stopReading();
  if (!canRead) return;
  const token = speechVersion;
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'vi-VN'; utterance.rate = 0.85;
  const voice = speech.getVoices().find(v => /^vi(?:-|_)/i.test(v.lang));
  if (voice) utterance.voice = voice;
  byId('audio-status').textContent = status;
  utterance.onend = () => { if (token === speechVersion) byId('audio-status').textContent = finished; };
  utterance.onerror = () => { if (token === speechVersion) byId('audio-status').textContent = 'Chưa đọc được. Hãy kiểm tra âm lượng và giọng tiếng Việt trên thiết bị.'; };
  try { speech.speak(utterance); } catch { utterance.onerror(); }
}
function readFeedback(text) {
  if (feedbackAudio && canRead) speakVietnamese(text, 'Mèo Béo đang đọc kết quả…', 'Con xem phần giải thích để hiểu bài hơn nhé.');
}
function updateNavigation() {
  const result = window.HistoryScore.summarize(historyQuestions,work);
  byId('progress').max = result.automatic;
  byId('progress').value = result.checked;
  byId('progress-text').textContent = `Đã kiểm tra ${result.checked}/${result.automatic} câu chấm tự động · ${result.manual} câu tự luận chấm tay`;
  byId('celebration').hidden = result.checked !== result.automatic;
  byId('question-nav').replaceChildren();
  historyQuestions.forEach((q,index) => {
    const entry = work[q.id];
    const status = isDone(q) ? 'done' : entry.checked ? 'retry' : 'new';
    const symbol = status === 'done' ? '✓' : status === 'retry' ? '↻' : '○';
    const button = make('button', `${q.displayId || q.id} ${symbol}`);
    button.type = 'button';
    button.dataset.state = status;
    button.setAttribute('aria-current', String(index === currentQuestion));
    button.setAttribute('aria-label', `Câu ${q.displayId || q.id}: ${status === 'done' ? 'đã hoàn thành' : status === 'retry' ? 'cần luyện thêm' : 'chưa kiểm tra'}`);
    button.onclick = () => goTo(index);
    byId('question-nav').append(button);
  });
  updateFinalScore(result);
}
function updateFinalScore(result) {
  const finished=result.automatic>0&&result.checked===result.automatic;
  byId('history-results').hidden=!finished;
  if(!finished)return;
  byId('history-score').textContent=`${result.points.toLocaleString('vi-VN',{minimumFractionDigits:1,maximumFractionDigits:1})}/10 điểm`;
  byId('history-score-detail').textContent=`Đúng ${result.correct}/${result.total} ý trong ${result.automatic} câu chấm tự động.`;
  byId('history-manual-status').textContent=`Tự luận: ${result.manual} câu chấm tay, đã viết ${result.manualAnswered}/${result.manual} câu. Không cộng hoặc trừ vào điểm tự động.`;
  byId('history-score-links').replaceChildren();
  result.rows.forEach(row=>{
    const label=historyQuestions.find(q=>q.id===row.id)?.displayId || row.id;
    const button=make('button',`Câu ${label}: ${row.correct}/${row.total} ý đúng`);button.type='button';
    button.onclick=()=>goTo(historyQuestions.findIndex(q=>q.id===row.id));byId('history-score-links').append(button);
  });
}
function focusFinalScore(){
  byId('history-results-title').focus({preventScroll:true});
  byId('history-results-title').scrollIntoView({block:'nearest'});
}
function finishHistory(){
  const result=window.HistoryScore.summarize(historyQuestions,work);
  stopReading();
  if(result.missing.length){
    goTo(historyQuestions.findIndex(q=>q.id===result.missing[0]));
    const label=historyQuestions.find(q=>q.id===result.missing[0])?.displayId || result.missing[0];
    byId('finish-status').textContent=`Còn ${result.missing.length} câu chấm tự động chưa trả lời đủ. Con làm tiếp từ câu ${label} nhé. Tự luận có thể để chấm tay.`;
    return;
  }
  historyQuestions.filter(q=>q.type!=='essay').forEach(q=>{work[q.id].checked=true;});
  byId('finish-status').textContent='Đã chấm xong phần tự động.';
  save();renderFeedback();updateNavigation();focusFinalScore();
}
function changed(index,value) {
  stopReading();
  const q = historyQuestions[currentQuestion];
  const entry = work[q.id];
  entry.answers[index] = value;
  entry.checked = false;
  entry.reviewed = false;
  byId('feedback').replaceChildren();
  byId('essay-review').hidden = true;
  byId('mascot').src = 'assets/mascot/meobeo-point.png';
  byId('finish-status').textContent='';
  save(); updateNavigation();
}
function renderFeedback() {
  const q = historyQuestions[currentQuestion], entry = work[q.id];
  const feedback = byId('feedback');
  feedback.replaceChildren();
  byId('essay-review').hidden = true;
  byId('mascot').src = `assets/mascot/meobeo-${isDone(q) ? 'excited' : 'point'}.png`;
  if (!entry.checked) return;
  if (q.type === 'essay') {
    feedback.append(make('p', 'Con đã viết xong! Đọc gợi ý và đối chiếu các ý chính bên dưới nhé.'));
    byId('essay-review').hidden = false;
    byId('model-answer').textContent = q.model;
    byId('rubric').replaceChildren(...q.rubric.map(item => make('li', item)));
    byId('reviewed').checked = entry.reviewed;
    return;
  }
  const correct = entry.answers.filter((a,i) => a === q.answer[i]).length;
  feedback.append(make('strong', correct === q.answer.length ? '🌟 Chính xác! Con làm tốt lắm!' : `🌱 Con đúng ${correct}/${q.answer.length} ý. Cùng xem lại nhé!`));
  const results = make('ul', undefined, 'result-list');
  q.answer.forEach((answer,index) => {
    const prefix = q.type === 'choice' ? 'Đáp án' : `Ý ${index + 1}`;
    const right = entry.answers[index] === answer;
    const detail = q.details ? ` ${q.details[index]}` : '';
    results.append(make('li', `${right ? '✓' : '↻'} ${prefix}: ${q.options[answer]}.${detail}`));
  });
  feedback.append(results, make('p', q.explanation));
  if (q.source) {
    const source = make('a', 'Đối chiếu bản sách Kết nối tri thức');
    source.href = 'https://olm.vn/thu-vien-so/doc-sach/shs-lich-su-va-dia-li-4.4502889829';
    source.target = '_blank'; source.rel = 'noopener noreferrer'; feedback.append(source);
  }
}
function render() {
  stopReading();
  const q = historyQuestions[currentQuestion], entry = work[q.id];
  byId('question-topic').textContent = q.group;
  byId('question-title').textContent = `Câu ${q.displayId || q.id}`;
  byId('question-type').textContent = names[q.type];
  byId('prompt').textContent = q.prompt;
  byId('hint').open = false;
  byId('hint-text').textContent = q.hint;
  byId('original-text').textContent = `Câu ${q.displayId || q.id}: ${q.raw}`;
  byId('original-text').parentElement.open = false;
  byId('check').textContent = q.type === 'essay' ? 'Xem gợi ý để tự đối chiếu →' : 'Kiểm tra bài làm →';
  const fields = byId('answer-fields'); fields.replaceChildren();
  if (q.type === 'choice' || q.type === 'boolean') {
    const labels = q.type === 'choice' ? ['Con chọn một đáp án:'] : q.labels;
    labels.forEach((label,index) => {
      const group = make('fieldset'); group.append(make('legend',label));
      q.options.forEach((option,value) => {
        const wrapper = make('label', undefined, 'option');
        const input = make('input'); input.type = 'radio'; input.name = `answer-${index}`; input.value = String(value); input.checked = entry.answers[index] === value;
        input.onchange = () => changed(index,value);
        const caption = q.type === 'choice' ? `${String.fromCharCode(65 + value)}. ${option}` : option;
        wrapper.append(input,make('span',caption)); group.append(wrapper);
      });
      fields.append(group);
    });
  } else if (q.type === 'match' || q.type === 'fill') {
    if (q.type === 'fill') fields.append(make('p', `Từ cho sẵn: ${q.options.join(' · ')}`, 'word-bank'));
    else {
      const bank = make('div', undefined, 'word-bank');
      bank.append(make('strong', 'Các ý ở cột B:'));
      const list = make('ul');
      q.options.forEach(option => list.append(make('li', option)));
      bank.append(list); fields.append(bank);
    }
    q.labels.forEach((label,index) => {
      const wrapper = make('label',undefined,'pair'); wrapper.append(make('span',label));
      const select = make('select'); const empty = make('option','— Con chọn nhé —'); empty.value = ''; select.append(empty);
      q.options.forEach((option,value) => { const item = make('option',q.type === 'match' ? `Ý ${option[0]}` : option); item.value = String(value); select.append(item); });
      select.value = entry.answers[index] === null ? '' : String(entry.answers[index]);
      const selected = make('span', entry.answers[index] === null ? '' : q.options[entry.answers[index]], 'selected-meaning');
      selected.hidden = q.type !== 'match';
      select.onchange = () => {
        selected.textContent = select.value === '' ? '' : q.options[Number(select.value)];
        changed(index, select.value === '' ? null : Number(select.value));
      };
      wrapper.append(select, selected); fields.append(wrapper);
    });
  } else if (subjectConfig.notebook) {
    fields.append(make('p','Con làm bài vào vở và nhờ người lớn chấm tay. Không cần gõ trên máy.'));
    const label=make('label','Con đã làm bài vào vở', 'review-label');
    const input=make('input');input.type='checkbox';input.checked=!!entry.answers[0];
    input.onchange=()=>changed(0,input.checked?'Đã làm bài vào vở':'');
    label.prepend(input);fields.append(label);
  } else {
    const label = make('label','Câu trả lời của con:'); const textarea = make('textarea'); textarea.maxLength = 5000; textarea.value = entry.answers[0]; textarea.placeholder = 'Con thử viết bằng lời của mình nhé…';
    textarea.oninput = () => changed(0,textarea.value); label.append(textarea); fields.append(label);
  }
  byId('previous').disabled = currentQuestion === 0;
  byId('next').disabled = currentQuestion === historyQuestions.length - 1;
  renderFeedback(); updateNavigation();
}
function goTo(index) {
  if (index < 0 || index >= historyQuestions.length) return;
  currentQuestion = index; render(); byId('question-title').focus({preventScroll:true});
  byId('question-title').scrollIntoView({block:'nearest'});
}
byId('answer-form').onsubmit = event => {
  event.preventDefault();
  stopReading();
  const q = historyQuestions[currentQuestion], entry = work[q.id];
  const ready = q.type === 'essay' ? entry.answers[0].trim().length > 0 : entry.answers.every(a => a !== null);
  if (!ready) {
    const message = q.type === 'essay' ? 'Con thử viết câu trả lời trước khi xem gợi ý nhé.' : 'Con hãy trả lời đủ các ý rồi bấm kiểm tra nhé.';
    byId('feedback').textContent = message; readFeedback(message); return;
  }
  const scoreWasVisible=!byId('history-results').hidden;
  entry.checked = true; save(); renderFeedback(); updateNavigation();
  if(!scoreWasVisible&&!byId('history-results').hidden)focusFinalScore();
  if (q.type === 'essay') {
    readFeedback('Con đã viết xong! Hãy đọc gợi ý và nhờ người lớn cùng đối chiếu bài nhé.');
  } else {
    const correct = entry.answers.filter((answer,index) => answer === q.answer[index]).length;
    readFeedback(correct === q.answer.length
      ? 'Đúng rồi! Con làm tốt lắm!'
      : correct === 0 ? 'Chưa đúng rồi. Con xem giải thích và thử lại nhé!'
      : `Con đúng ${correct} trên ${q.answer.length} ý. Hãy xem lại những ý chưa đúng nhé!`);
  }
};
byId('reviewed').onchange = () => { work[historyQuestions[currentQuestion].id].reviewed = byId('reviewed').checked; save(); renderFeedback(); updateNavigation(); };
byId('previous').onclick = () => goTo(currentQuestion - 1);
byId('next').onclick = () => goTo(currentQuestion + 1);
byId('retry').onclick = () => {
  const next = historyQuestions.map((_,i) => (currentQuestion + 1 + i) % historyQuestions.length).find(i => !isDone(historyQuestions[i]));
  if (next === undefined) { byId('feedback').textContent = '🌻 Con đã hoàn thành tất cả! Con có thể chọn bất kì câu nào để ôn lại.'; return; }
  goTo(next);
};
byId('read').onclick = () => {
  const q = historyQuestions[currentQuestion];
  const text = [q.prompt, ...(q.labels || []), ...(q.options || [])].join('. ');
  speakVietnamese(text, 'Mèo Béo đang đọc đề…', 'Đến lượt con trả lời nhé!');
};
byId('feedback-audio').onchange = () => {
  feedbackAudio = byId('feedback-audio').checked;
  stopReading();
  try {
    localStorage.setItem(feedbackAudioKey,String(feedbackAudio));
    byId('audio-preference-status').textContent = feedbackAudio ? 'Đã bật đọc kết quả.' : 'Đã tắt tự đọc kết quả. Con vẫn có thể bấm Nghe đề bài.';
  } catch {
    byId('audio-preference-status').textContent = `Đã ${feedbackAudio ? 'bật' : 'tắt'} đọc kết quả trong lần mở này; trình duyệt chưa cho lưu lựa chọn.`;
  }
};
byId('stop').onclick = stopReading;
if(byId('reset-subject')){
  byId('reset-subject').onclick=()=>{byId('reset-confirm').hidden=false;};
  byId('cancel-reset').onclick=()=>{byId('reset-confirm').hidden=true;};
  byId('confirm-reset').onclick=()=>{
    historyQuestions.forEach(q=>{work[q.id]=newEntry(q);});
    byId('reset-confirm').hidden=true;byId('finish-status').textContent='';save();goTo(0);
  };
}
byId('finish-history').onclick=finishHistory;
byId('finish-history-bottom').onclick=finishHistory;
byId('read').disabled = !canRead; byId('stop').disabled = !canRead;
window.addEventListener('pagehide',stopReading);
render();
