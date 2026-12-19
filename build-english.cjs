const fs = require('node:fs');
const path = require('node:path');
const source = fs.readFileSync(path.join(__dirname, 'resource/original-outline/De_cuong_Tieng_Anh_lop_4_HKI.md'), 'utf8');
const titles = ['Bạn bè của em','Giờ giấc và thói quen','Tuần của em','Tiệc sinh nhật','Những việc em có thể làm','Trường của chúng em','Thời khóa biểu','Môn học yêu thích','Ngày hội thể thao','Những chuyến đi'];
const tips = [
 ['Bạn đến từ đâu? → Mình đến từ Việt Nam. Dùng “I’m from + tên nước” để nói quê hương.', 'Bạn ấy (nam) đến từ đâu? → Bạn ấy đến từ nước Anh. “He” là bạn ấy (nam).', 'Bạn đánh vần tên mình thế nào? → B-E-N. Hãy đọc lần lượt từng chữ cái trong tên của con.', 'Rất vui được gặp bạn. Dùng khi làm quen với một người bạn mới.'],
 ['Mấy giờ rồi? → Bảy giờ ba mươi. Nói giờ trước, phút sau.', 'Bạn thức dậy lúc mấy giờ? → Mình thức dậy lúc sáu giờ đúng. “At” đứng trước giờ.', 'Bạn ấy (nữ) đi học lúc mấy giờ? → Bạn ấy đi học lúc bảy giờ. Với “she”, dùng “goes”.'],
 ['Hôm nay là thứ mấy? → Hôm nay là thứ Hai.', 'Bạn làm gì vào các ngày thứ Hai? → Mình chơi bóng đá. “On” đứng trước thứ trong tuần.', 'Bạn ấy làm gì vào các ngày thứ Ba? → Bạn ấy (nữ) làm việc nhà. → Bạn ấy (nam) đọc sách. Với he/she, chú ý “does”, “reads”.'],
 ['Sinh nhật bạn khi nào? → Vào tháng Ba. Dùng “in + tháng”.', 'Sinh nhật bạn ấy khi nào? → Vào tháng Tư. “His” là của bạn nam, “her” là của bạn nữ.', 'Bạn muốn ăn gì? → Mình muốn một ít pizza. “I want some…” dùng để nói món con muốn.', 'Bạn muốn uống gì? → Mình muốn một ít nước chanh. “Drink” là uống.'],
 ['Bạn có thể làm gì? → Mình có thể nấu ăn. Dùng “I can + hoạt động”.', 'Bạn có biết bơi không? → Có, mình biết. → Không, mình không biết. Chọn một câu trả lời đúng với con.', 'Bạn ấy có biết chơi piano không? → Có, bạn ấy biết. → Không, bạn ấy không biết. Chọn he cho bạn nam, she cho bạn nữ.'],
 ['Trường bạn ở đâu? → Ở thành phố. “In” dùng với city, town hoặc village.', 'Trường bạn có bao nhiêu phòng máy tính? → Có một phòng. → Có hai phòng. Dùng “There is” cho một, “There are” cho nhiều.', 'Có một sân chơi lớn ở trường mình. “There is a…” dùng để giới thiệu một sự vật.'],
 ['Hôm nay bạn có những môn nào? → Mình có tiếng Anh và Toán. Nối hai môn bằng “and”.', 'Khi nào bạn có môn tiếng Anh? → Vào các ngày thứ Hai và thứ Sáu. “It” thay cho môn tiếng Anh.', 'Hôm nay bạn ấy có những môn nào? → Bạn ấy có Toán và Thể dục. Với he/she, dùng “has”.'],
 ['Môn học yêu thích của bạn là gì? → Là tiếng Anh.', 'Vì sao bạn thích tiếng Anh? → Vì mình muốn trở thành giáo viên tiếng Anh. “Because” mở đầu lý do; “want to be” là muốn trở thành.', 'Môn học yêu thích của bạn ấy (nữ) là gì? → Là Mĩ thuật. “Her” nghĩa là của bạn ấy (nữ).'],
 ['Ngày hội thể thao của bạn vào tháng Năm phải không? → Đúng vậy. / Không phải. Chọn một câu phù hợp.', 'Ngày hội thể thao của bạn khi nào? → Vào tháng Bảy. Dùng “in + tháng”.', 'Các bạn làm gì trong ngày hội thể thao? → Chúng mình chơi bóng đá. “We” là chúng mình.'],
 ['Cuối tuần trước bạn có ở sở thú không? → Có. / Không. “Were you…?” hỏi về nơi bạn đã ở trong quá khứ.', 'Mùa hè trước bạn ở đâu? → Mình ở Luân Đôn. “I was…” nói về nơi mình đã ở.', 'Hôm qua bạn ấy (nữ) ở đâu? → Bạn ấy ở sở thú. Dùng “was” với she khi nói về quá khứ.']
];
const units = source.split(/### UNIT /).slice(1).map((section, i) => {
 const rows = section.split('\n').filter(line => line.startsWith('|')) .slice(2);
 const vocabulary = [], lines = [];
 rows.forEach(row => {
  const cells = row.split('|').slice(1,-1).map(cell => cell.replace(/\*\*/g,'').trim());
  cells.slice(0,2).forEach(cell => { const match = cell.match(/^(.+?)\s*\((.+)\)$/); if(match && !vocabulary.some(v=>v.en===match[1])) vocabulary.push({en:match[1],hint:match[2]}); });
  if(cells[2]) {
   const hint = tips[i][lines.length];
   lines.push({text:cells[2], hint});
  }
 });
 return {id:i+1,title:section.split('\n')[0].replace(/^\d+: /,'').trim(),vi:titles[i], vocabulary,lines};
});
fs.writeFileSync(path.join(__dirname,'english-data.js'), '/* Generated from the semester outline by build-english.cjs. */\nwindow.englishUnits = '+JSON.stringify(units,null,2)+';\n');
console.log(`Generated ${units.length} units, ${units.reduce((n,u)=>n+u.vocabulary.length,0)} words and ${units.reduce((n,u)=>n+u.lines.length,0)} structures.`);
