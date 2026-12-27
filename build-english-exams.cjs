const fs = require('node:fs');
const path = require('node:path');
require('./build-english-exam-supplements.cjs');
require('./english-exam-data.js');
require('./english-exam-supplements.js');
const exams = globalThis.englishExams;
const destination = path.join(__dirname,'resource/english-exams');
fs.mkdirSync(destination,{recursive:true});
const preface = '# ĐỀ ÔN TIẾNG ANH LỚP 4 – HỌC KÌ I\n\nGlobal Success · Unit 1–10. Đề luyện tập tự biên soạn, không phải đề thi chính thức.\n\nNguồn chính: [Đề cương tiếng Anh HKI](../original-outline/De_cuong_Tieng_Anh_lop_4_HKI.md). Tham khảo phần HKI của [Trọng tâm kiến thức Global Success](../original-outline/Trong_tam_kien_thuc_Tieng_Anh_4_Global_Success.md).\n\nBộ đề gồm 2 đề tổng hợp và 10 đề theo Unit. Đề tổng hợp có 12 câu trắc nghiệm + 12 bài viết, câu 11–12 mỗi phần là vận dụng thêm. Các đề theo Unit có số câu tương ứng với lượng từ vựng/mẫu câu của Unit; câu cuối mỗi phần là vận dụng thêm.\n\n[Bảng đối chiếu toàn bộ từ vựng và mẫu câu](Doi_chieu_de_cuong_Tieng_Anh_4_HKI.md).\n\n';
let paper = preface.replace('12 câu trắc nghiệm + 12 bài viết','12 câu phần A + 12 bài từ vựng và mẫu câu phần B');
paper += 'Trên máy, con chọn đáp án hoặc bấm thẻ ghép câu, không cần gõ. Bài tự luận làm vào vở và chấm tay riêng.\n\n';
let keys = '# ĐÁP ÁN VÀ HƯỚNG DẪN ĐỐI CHIẾU\n\nMỗi câu có đáp án cố định tính 1 điểm. Tổng điểm tự động phụ thuộc số câu của từng đề; không coi đây là điểm toàn bài trên thang 10. Câu cuối phần B là bài viết mở, đối chiếu riêng theo các ý gợi ý, không chấm tự động.\n\nCâu viết cố định chấp nhận chữ hoa/thường, dấu câu, khoảng trắng và dạng viết tắt tương đương. Các đáp án hợp lí khác cần người lớn đối chiếu. Vẫn nhắc trẻ viết hoa và chấm câu đúng.\n\n';
keys += 'Trên giao diện, điểm phần tự động được quy đổi về thang 10: số câu có đáp án cố định đúng / tổng số câu có đáp án cố định × 10, làm tròn 1 chữ số thập phân. Bài viết mở để chấm tay riêng; có thể để trống mà không bị trừ điểm tự động.\n\n';
for(const exam of exams){
  paper += `## ${exam.title}\n\nHọ và tên: .................................... Lớp: ..........\n\n`;
  paper += `${exam.questions.filter(q=>q.section==='A').length} câu trắc nghiệm + ${exam.questions.filter(q=>q.section==='B').length} bài viết. Thời gian gợi ý: ${exam.minutes||'40–45'} phút.\n\n`;
  keys += `## ${exam.title}\n\n`;
  keys += `Điểm tự động tối đa: ${exam.questions.filter(q=>q.type!=='open').length}. Bài viết mở: ${exam.questions.filter(q=>q.type==='open').length}.\n\n`;
  for(const section of ['A','B']){
    paper += `### ${section==='A'?'A. Trắc nghiệm':'B. Từ vựng và mẫu câu'}\n\n`;
    for(const q of exam.questions.filter(q=>q.section===section)){
      paper += `**${q.id}. ${q.task||'Chọn một đáp án đúng.'}**${q.extension?' *(Vận dụng thêm)*':''}\n\n`;
      if(q.passage)paper += `${q.passage}\n\n`;
      if(q.table){paper += `| ${q.table.headings.join(' | ')} |\n| ${q.table.headings.map(()=>'---').join(' | ')} |\n`;for(const row of q.table.rows)paper += `| ${row.join(' | ')} |\n`;paper+='\n';}
      paper += `${q.prompt.replace(/____/g,'\\_\\_\\_\\_')}\n\n`;
      if(q.options)q.options.forEach((option,index)=>{paper+=`- ${String.fromCharCode(65+index)}. ${option}\n`;});
      else paper += Array(q.type==='open'?4:1).fill('................................................................................').join('\n\n');
      paper+='\n\n';
      keys+=`### ${q.id} · Unit ${q.unit}${q.extension?' · Vận dụng thêm':''}\n\n`;
      if(q.type==='open'){
        keys+=`Ví dụ (không bắt buộc dùng đúng thông tin này):\n\n${q.model}\n\nĐối chiếu:\n\n${q.rubric.map(text=>`- [ ] ${text}`).join('\n')}\n\n`;
      }else{
        keys+=`**${q.type==='choice'?`${String.fromCharCode(65+q.answer)}. ${q.options[q.answer]}`:q.answers[0]}**\n\n${q.explanation}\n\n`;
        if(q.type==='write'&&q.answers.length>1)keys+=`Các cách khác được hệ thống nhận: ${q.answers.slice(1).join(' / ')}\n\n`;
      }
    }
  }
}
fs.writeFileSync(path.join(destination,'De_on_Tieng_Anh_4_HKI.md'),paper);
fs.writeFileSync(path.join(destination,'Dap_an_Tieng_Anh_4_HKI.md'),keys);
console.log(`Exported ${exams.length} practice papers (${exams.reduce((n,e)=>n+e.questions.length,0)} questions) and separate answer keys.`);
