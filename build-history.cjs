// Keep the supplied outline verbatim; attach practice answers separately.
const fs = require('node:fs');
const path = require('node:path');
const source = fs.readFileSync(path.join(__dirname, 'resource/original-outline/de_cuong_lich_su_dia_li_hk1.md'), 'utf8');
const metadata = {
  1: { answer: [0], hint: 'Tên của vùng đã gợi cho con một phương hướng.', explanation: 'Vùng Trung du và miền núi phía Bắc nằm ở phía bắc nước ta.' },
  2: { answer: [0], hint: 'Hãy nhớ dãy núi có đỉnh Phan-xi-păng.', explanation: 'Dãy Hoàng Liên Sơn thuộc vùng Trung du và miền núi phía Bắc.' },
  3: { answer: [2], hint: 'Hãy hình dung những ngọn núi cao và các đồi nối tiếp nhau.', explanation: 'Địa hình chủ yếu là đồi núi, xen kẽ thung lũng. Trung du chỉ là một phần của vùng.' },
  4: { answer: [0], hint: 'Khí hậu của vùng mang tính chất chung của khí hậu nước ta.', explanation: 'Vùng có khí hậu nhiệt đới ẩm gió mùa, với mùa đông lạnh nhất cả nước.' },
  5: { answer: [0, 1, 1, 1], hint: 'Biện pháp đúng cần bảo vệ cây rừng, sử dụng tài nguyên hợp lí và giúp con người tránh nơi nguy hiểm.', explanation: 'Trồng và bảo vệ rừng giúp giữ đất, giữ nước. Làm nhà ở nơi dễ có thiên tai, khai thác cạn kiệt khoáng sản và phá rừng đều không phải biện pháp bảo vệ thiên nhiên.', details: ['Đúng: rừng giúp giữ đất và hạn chế xói mòn.', 'Sai: cần tránh nơi dễ xảy ra lũ quét, sạt lở.', 'Sai: cần khai thác hợp lí, tiết kiệm tài nguyên.', 'Sai: không phá rừng để xây dựng khu du lịch.'] },
  6: { type: 'fill', options: ['mùa đông', 'nhiệt đới ẩm gió mùa', 'ảnh hưởng', 'địa hình'], labels: ['Vùng trung du miền núi phía Bắc có khí hậu …', '… với … lạnh nhất cả nước.', 'Khí hậu của vùng cũng chịu …', '… sâu sắc bởi độ cao của …'], answer: [1, 0, 2, 3], hint: 'Điền lần lượt: kiểu khí hậu → mùa lạnh → sự tác động → yếu tố có độ cao.', explanation: 'Vùng trung du miền núi phía Bắc có khí hậu nhiệt đới ẩm gió mùa với mùa đông lạnh nhất cả nước. Khí hậu của vùng cũng chịu ảnh hưởng sâu sắc bởi độ cao của địa hình.' },
  7: { answer: [2, 3, 0, 1], hint: 'Ghép đỉnh núi với độ cao; dãy núi với sự đồ sộ; sông nhiều thác ghềnh với việc tạo điện.', explanation: '1–C; 2–D; 3–A; 4–B. Số 3.143 m được giữ theo đề cương. Ý 3–A dùng cách phân vùng không giáp biển nêu trong đề và bản Kết nối tri thức được đối chiếu.', source: true },
  8: { answer: [1, 1, 0, 0], hint: 'Dùng cùng cách phân vùng như câu 7. Sông dốc, nhiều thác ghềnh thuận lợi cho thủy điện.', explanation: 'Theo cách phân vùng ở câu 7, vùng không giáp biển nên hai ý đầu sai. Vùng có nhiều sông thuận lợi phát triển thủy điện và giàu tài nguyên khoáng sản.', details: ['Sai theo cách phân vùng không giáp biển của đề cương.', 'Sai: vùng không có vùng biển rộng lớn ở phía bắc.', 'Đúng: sông nhiều thác ghềnh tạo tiềm năng thủy điện.', 'Đúng: vùng có nguồn khoáng sản phong phú.'], source: true },
  9: { answer: [1], hint: 'Địa hình và điều kiện sinh sống ở miền núi và trung du có giống nhau không?', explanation: 'Dân cư phân bố không đều giữa các tỉnh và giữa miền núi với trung du. Khu vực trung du thường đông dân hơn miền núi.' },
  10: { answer: [0], hint: 'Nhớ các dân tộc Mường, Thái, Dao, Mông, Tày, Nùng cùng người Kinh.', explanation: 'Mường, Thái, Dao, Mông, Tày, Nùng, Kinh,… là các dân tộc sinh sống ở vùng Trung du và miền núi phía Bắc.' },
  11: { answer: [1], hint: 'Những thửa ruộng như các bậc thang giúp canh tác trên phần đất dốc.', explanation: 'Ruộng bậc thang thường được làm ở sườn núi, giúp giữ nước và hạn chế đất bị rửa trôi.' },
  23: { answer: [2], hint: 'Nhà nước này gắn với thời đại các Vua Hùng.', explanation: 'Theo truyền thuyết, người con trưởng của Âu Cơ lên làm vua, lấy hiệu Hùng Vương và đặt tên nước là Văn Lang.' },
  24: { answer: [1, 0], hint: 'Nhớ câu chuyện Lang Liêu: một loại bánh vuông và một loại bánh tròn.', explanation: 'Bánh chưng hình vuông, tượng trưng cho Đất; bánh giầy hình tròn, tượng trưng cho Trời theo truyền thuyết.' },
  25: { answer: [1], hint: 'Sân đình là nơi dân làng cùng tụ họp. Đình còn là nơi thờ vị thần bảo hộ làng.', explanation: 'Đình làng là nơi thờ Thành hoàng làng và tổ chức những hoạt động sinh hoạt cộng đồng.' },
  26: { answer: [0], hint: 'Loại hình dân ca này nổi tiếng ở Bắc Ninh.', explanation: 'Hát quan họ là nét văn hóa tiêu biểu của vùng Đồng bằng Bắc Bộ, gắn với các liền anh, liền chị.' },
  27: { answer: [0], hint: 'Món ăn có bánh phở, nước dùng và thường ăn cùng thịt bò hoặc thịt gà.', explanation: 'Phở là một đặc sản nổi tiếng của vùng Đồng bằng Bắc Bộ.' },
  28: { answer: [1, 0, 2, 3], hint: 'Phân biệt đình thờ Thành hoàng, chùa thờ Phật; nhớ lễ hội gắn với quan họ.', explanation: '1–b: đình làng thờ Thành hoàng; 2–a: chùa thờ Phật; 3–c: Hội Lim gắn với dân ca quan họ; 4–d: nhà truyền thống thường có mái ngói, sân và vườn.' },
  29: { answer: [0, 1], hint: 'Nhớ hình ảnh làng quê và các lễ hội con đã học.', explanation: 'Cây đa, giếng nước, sân đình là hình ảnh quen thuộc của làng quê truyền thống. Người dân Đồng bằng Bắc Bộ có nhiều lễ hội truyền thống.', details: ['Đúng: đây là những hình ảnh quen thuộc của làng quê Bắc Bộ.', 'Sai: vùng có nhiều lễ hội như Hội Lim, hội Gióng, lễ hội chùa Hương.'] },
  30: { type: 'fill', options: ['áo tứ thân', 'lễ hội', 'quan họ'], labels: ['a. … là một loại trang phục truyền thống của phụ nữ Bắc Bộ xưa.', 'b. Hát … là loại hình dân ca nổi tiếng ở Bắc Ninh.'], answer: [0, 2], hint: 'Ô a cần tên một trang phục; ô b cần tên một loại hình dân ca. Có một từ không dùng.', explanation: 'a. Áo tứ thân. b. Quan họ. Từ “lễ hội” không dùng trong hai chỗ trống này.' },
  31: { type: 'essay', hint: 'Con có thể nhớ lễ hội gắn với quan họ, Thánh Gióng hoặc chùa Hương.', model: 'Hai lễ hội tiêu biểu là Hội Lim và hội Gióng. Con cũng có thể kể lễ hội chùa Hương.', rubric: ['Kể đúng tên hai lễ hội truyền thống.', 'Hai lễ hội đều thuộc vùng Đồng bằng Bắc Bộ.'] },
  32: { type: 'essay', hint: 'Nghĩ về đất, địa hình, nước, khí hậu và kinh nghiệm của người trồng lúa.', model: 'Đồng bằng Bắc Bộ có địa hình khá bằng phẳng, đất phù sa màu mỡ, nguồn nước dồi dào và khí hậu thuận lợi cho trồng lúa. Người dân có nhiều kinh nghiệm trồng lúa, cùng hệ thống thủy lợi phục vụ sản xuất.', rubric: ['Nêu đất phù sa màu mỡ và địa hình bằng phẳng.', 'Nêu nguồn nước, khí hậu thuận lợi.', 'Nêu kinh nghiệm trồng lúa và hệ thống thủy lợi.'] },
  33: { type: 'essay', hint: 'Vì sao nơi này thuận lợi để sinh sống, đi lại, sản xuất và tìm việc làm?', model: 'Đồng bằng Bắc Bộ có địa hình bằng phẳng, đất đai màu mỡ, nguồn nước thuận lợi và lịch sử khai thác lâu đời. Giao thông thuận tiện, nhiều đô thị và các hoạt động nông nghiệp, công nghiệp, dịch vụ phát triển tạo nhiều việc làm, nên dân cư tập trung đông đúc.', rubric: ['Nêu điều kiện tự nhiên thuận lợi cho sinh sống và sản xuất.', 'Nêu lịch sử cư trú, khai thác lâu đời.', 'Nêu giao thông, đô thị và các hoạt động kinh tế tạo việc làm.'] }
};
const questions = [...source.matchAll(/\*\*Câu (\d+):\*\*\s*([\s\S]*?)(?=\*\*Câu \d+:\*\*|$)/g)].map(match => {
  const id = Number(match[1]);
  const raw = match[2].trim();
  const meta = metadata[id];
  if (!meta) throw new Error(`Missing answer for question ${id}`);
  const options = [...raw.matchAll(/^- [A-D]\. (.+)$/gm)].map(m => m[1].trim());
  const checks = [...raw.matchAll(/^- \[ \] (.+)$/gm)].map(m => m[1].trim());
  const rows = raw.split('\n').filter(line => line.startsWith('|')).slice(2).map(line => line.split('|').slice(1,-1).map(cell => cell.trim()));
  let type = meta.type || (options.length ? 'choice' : checks.length || id === 8 ? 'boolean' : 'match');
  const question = { id, group: id <= 11 ? 'Trung du và miền núi phía Bắc' : 'Lịch sử và văn hóa Bắc Bộ', raw, prompt: raw.split(/\n\s*\n/)[0].replace(/\*/g,''), type, ...meta };
  if (type === 'choice') question.options = options;
  if (type === 'boolean') { question.labels = checks.length ? checks : rows.map(row => row[0]); question.options = ['Đúng', 'Sai']; }
  if (type === 'match') { question.labels = rows.map(row => row[0]); question.options = rows.map(row => row[1]); }
  if (id === 5) question.prompt += ' ' + raw.split(/\n\s*\n/)[1];
  if (type !== 'essay' && question.answer.length !== (type === 'choice' ? 1 : question.labels.length)) throw new Error(`Invalid answer count: ${id}`);
  return question;
});
if (questions.length !== Object.keys(metadata).length) throw new Error('Outline coverage changed. Review answer metadata.');
fs.writeFileSync(path.join(__dirname,'history-data.js'), '// Generated by build-history.cjs from the supplied outline.\nwindow.historyQuestions = ' + JSON.stringify(questions,null,2) + ';\n');
console.log(`Generated ${questions.length} history/geography questions with original numbering and source text.`);
