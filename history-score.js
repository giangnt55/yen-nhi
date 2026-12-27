(function(root){
  'use strict';
  function summarize(questions,work){
    const automatic=questions.filter(q=>q.type!=='essay');
    const manual=questions.filter(q=>q.type==='essay');
    const rows=automatic.map(q=>{
      const entry=work[q.id]||{},answers=Array.isArray(entry.answers)?entry.answers:[];
      const answered=answers.length===q.answer.length&&answers.every(a=>Number.isInteger(a)&&a>=0&&a<q.options.length);
      return {id:q.id,correct:q.answer.filter((answer,i)=>answers[i]===answer).length,total:q.answer.length,answered,checked:answered&&entry.checked===true};
    });
    const correct=rows.reduce((n,row)=>n+row.correct,0),total=rows.reduce((n,row)=>n+row.total,0);
    return {correct,total,points:total?Math.round(correct/total*100)/10:0,rows,
      answered:rows.filter(row=>row.answered).length,checked:rows.filter(row=>row.checked).length,
      automatic:automatic.length,manual:manual.length,
      manualAnswered:manual.filter(q=>typeof work[q.id]?.answers?.[0]==='string'&&work[q.id].answers[0].trim().length>0).length,
      missing:rows.filter(row=>!row.answered).map(row=>row.id)};
  }
  root.HistoryScore={summarize};
  if(typeof module!=='undefined')module.exports=root.HistoryScore;
})(typeof window==='undefined'?globalThis:window);
