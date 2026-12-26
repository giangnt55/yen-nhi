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
  function answered(q, value) {
    return q.type === 'choice' ? Number.isInteger(value) && value >= 0 && value < q.options.length : typeof value === 'string' && value.trim().length > 0;
  }
  function grade(q, value) {
    if (q.type === 'open') return null;
    if (!answered(q, value)) return false;
    return q.type === 'choice' ? value === q.answer : q.answers.some(answer => normalize(answer) === normalize(value));
  }
  function cleanState(exam, saved) {
    const answers = {}, checked = {}, rubric = {};
    for (const q of exam.questions) {
      const value = saved?.answers?.[q.id];
      answers[q.id] = q.type === 'choice' ? (answered(q,value) ? value : null) : typeof value === 'string' ? value.slice(0,q.type === 'open' ? 3000 : 300) : '';
      checked[q.id] = answered(q,answers[q.id]) && saved?.checked?.[q.id] === true;
      if (q.type === 'open') rubric[q.id] = q.rubric.map((_,i) => answered(q,answers[q.id]) && saved?.rubric?.[q.id]?.[i] === true);
    }
    return { answers, checked, rubric, submitted: saved?.submitted === true };
  }
  function score(exam,state) {
    const auto = exam.questions.filter(q=>q.type !== 'open');
    const open = exam.questions.filter(q=>q.type === 'open');
    return { correct: auto.filter(q=>grade(q,state.answers[q.id])).length, total: auto.length,
      answered: exam.questions.filter(q=>answered(q,state.answers[q.id])).length,
      reviewed: open.filter(q=>answered(q,state.answers[q.id]) && state.rubric[q.id]?.every(Boolean)).length,
      open: open.length };
  }
  root.EnglishExamCore = { normalize, answered, grade, cleanState, score };
  if (typeof module !== 'undefined') module.exports = root.EnglishExamCore;
})(typeof window === 'undefined' ? globalThis : window);
