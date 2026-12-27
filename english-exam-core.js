(function (root) {
  'use strict';
  // Tolerate typography and standard contractions, not missing grammatical words.
  function normalize(text) {
    return String(text).normalize('NFKC').toLowerCase().trim()
      .replace(/[‘’]/g, "'")
      .replace(/\bi'm\b/g, 'i am').replace(/\b(it|he|she|there|what|where|when)'s\b/g, '$1 is')
      .replace(/\b(you|we|they)'re\b/g, '$1 are')
      .replace(/\bcan't\b/g, 'cannot').replace(/\bcan not\b/g, 'cannot')
      .replace(/\b(is|are|was|were|do|does)n't\b/g, '$1 not')
      .replace(/\bo[' ]?clock\b/g, 'oclock').replace(/\bviet\s*nam\b/g, 'vietnam')
      .replace(/[.!?,;:“”"()]/g, ' ').replace(/[-–—]/g, ' ').replace(/\s+/g, ' ').trim();
  }
  function composeOrder(q,order){
    return order.map(index=>q.tokens[index]).join(' ')+(order.length===q.tokens.length?q.punctuation:'');
  }
  function restoreOrder(q,value){
    // Keep Viet / Nam as two selectable tiles even though grading accepts Vietnam.
    const tokenText=text=>normalize(text).replace(/\bvietnam\b/g,'viet nam');
    const remaining=tokenText(value);
    const tokens=q.tokens.map(tokenText);
    function match(text,used){
      if(!text)return used;
      for(let i=0;i<tokens.length;i++){
        if(used.includes(i))continue;
        const token=tokens[i];
        if(text===token||text.startsWith(token+' ')){
          const result=match(text.slice(token.length).trim(),[...used,i]);
          if(result)return result;
        }
      }
      return null;
    }
    return match(remaining,[]);
  }
  function answered(q, value) {
    if(q.type==='choice')return Number.isInteger(value)&&value>=0&&value<q.options.length;
    if(typeof value!=='string'||!value.trim())return false;
    if(q.interaction==='reorder'){
      const order=restoreOrder(q,value);
      // Preserve previously typed answers that cannot be represented by the tiles.
      return order===null||order.length===q.tokens.length;
    }
    return true;
  }
  function grade(q, value) {
    if (q.type === 'open') return null;
    if (!answered(q, value)) return false;
    return q.type === 'choice' ? value === q.answer : q.answers.some(answer => normalize(answer) === normalize(value));
  }
  function cleanState(exam, saved) {
    const answers = {}, checked = {}, rubric = {}, orders = {};
    for (const q of exam.questions) {
      const value = saved?.answers?.[q.id];
      answers[q.id] = q.type === 'choice' ? (answered(q,value) ? value : null) : typeof value === 'string' ? value.slice(0,q.type === 'open' ? 3000 : 300) : '';
      if(q.interaction==='reorder'){
        const order=saved?.orders?.[q.id];
        const valid=Array.isArray(order)&&new Set(order).size===order.length&&order.every(i=>Number.isInteger(i)&&i>=0&&i<q.tokens.length);
        orders[q.id]=valid&&normalize(composeOrder(q,order))===normalize(answers[q.id])?order.slice():restoreOrder(q,answers[q.id]);
      }
      checked[q.id] = answered(q,answers[q.id]) && saved?.checked?.[q.id] === true;
      if (q.type === 'open') rubric[q.id] = q.rubric.map((_,i) => answered(q,answers[q.id]) && saved?.rubric?.[q.id]?.[i] === true);
    }
    return { answers, checked, rubric, orders, submitted: saved?.submitted === true };
  }
  function selectionIndex(q,value){
    if(q.type==='choice')return answered(q,value)?value:-1;
    if(typeof value!=='string'||!value.trim())return -1;
    const exact=q.options.findIndex(option=>normalize(option)===normalize(value));
    if(exact>=0)return exact;
    return grade(q,value)?q.answer:-1;
  }
  function score(exam,state) {
    const auto = exam.questions.filter(q=>q.type !== 'open');
    const open = exam.questions.filter(q=>q.type === 'open');
    return { correct: auto.filter(q=>grade(q,state.answers[q.id])).length, total: auto.length,
      answered: exam.questions.filter(q=>answered(q,state.answers[q.id])).length,
      reviewed: open.filter(q=>answered(q,state.answers[q.id]) && state.rubric[q.id]?.every(Boolean)).length,
      open: open.length };
  }
  root.EnglishExamCore = { normalize, answered, grade, cleanState, score, composeOrder, restoreOrder, selectionIndex };
  if (typeof module !== 'undefined') module.exports = root.EnglishExamCore;
})(typeof window === 'undefined' ? globalThis : window);
