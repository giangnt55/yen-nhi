const fs=require('node:fs');
const source='resource/original-outline/de_cuong_khoa_hoc_lop_4_hk1.md';
const text=fs.readFileSync(source,'utf8').replace(/\r/g,'');
const outline=text.split('# ĐÁP ÁN ĐÃ RÀ SOÁT')[0];
const questions=[];
const keys=[{1:1,2:0,4:3,6:1,7:3,9:2,10:1,12:3,14:1},{1:2,2:0,6:0,8:0},{1:1,2:2,5:1,6:0,8:0}];
const topics=['Nước và sự chuyển thể','Vai trò của không khí','Âm thanh trong cuộc sống'];
const hints=['Con nhớ nước có thể chảy, thấm, hòa tan một số chất và chuyển thể khi nóng hoặc lạnh.','Hãy nhớ không khí chiếm chỗ; ô-xi cần cho hô hấp và sự cháy.','Con nhớ vật rung động tạo ra âm thanh; âm thanh truyền qua nhiều môi trường.'];
const booleanKeys=[{5:[0,1,0],8:[0,0,1]},{3:[0,0,1],7:[0,0,1]},{3:[0,0],7:[0,0,1]}];
const matchKeys=[{3:[1,2,0],11:[2,0,3,1]},{5:[2,0,1]},{}];
const explanations=[{
1:'Nước tinh khiết không màu, không mùi, không vị; nước lỏng có hình dạng của vật chứa.',2:'Muối ăn hòa tan trong nước; cát, sỏi và dầu ăn không hòa tan như muối.',
4:'D là phương án phù hợp nhất trong đề gốc nhưng diễn đạt chưa hoàn toàn chính xác. Đun sôi giúp tiêu diệt hoặc bất hoạt phần lớn vi sinh vật gây bệnh; không bảo đảm loại bỏ chất độc hóa học, kim loại nặng hay mọi chất ô nhiễm. Không dùng nước ô nhiễm hóa chất chỉ vì đã đun sôi.',
5:'Nước cần cho sự sống. Không uống nước ao hồ chưa xử lí; cần bảo vệ nguồn nước và tiết kiệm nước.',6:'Mặt bàn nhẵn không thấm như khăn; nước loang trên bàn và thấm vào khăn.',7:'Nước tồn tại ở thể rắn, lỏng và khí, nên cả A và B đều đúng.',8:'Nước đá nóng chảy thành nước lỏng. Hơi nước ở thể khí không nhìn thấy bằng mắt thường.',9:'Rắn chuyển sang lỏng là nóng chảy.',10:'Lỏng chuyển sang khí là bay hơi.',11:'Đá tan: nóng chảy; nước thành đá: đông đặc; hơi nước gặp cốc lạnh thành giọt: ngưng tụ; sân khô: bay hơi.',12:'Nước bay hơi, ngưng tụ và trở lại mặt đất; quá trình diễn ra lặp lại.',14:'Nước lỏng không có hình dạng nhất định, nên nhận hình dạng của chiếc cốc.'
},{1:'Không khí có xung quanh chúng ta và trong nhiều khoảng rỗng.',2:'Khí ô-xi cần thiết để duy trì sự cháy.',3:'Không khí sạch không màu, không mùi, không vị; cần cho hô hấp và có chiếm chỗ.',6:'Cốc trông rỗng nhưng chứa không khí; không khí chiếm chỗ nên nước khó tràn vào ngay.',7:'Cây xanh và vệ sinh giúp không khí trong lành; khói bụi gây ô nhiễm. Đóng kín cửa lâu không luôn làm không khí sạch hơn.',8:'Nến tắt vì không còn đủ ô-xi duy trì sự cháy. Đáp án A đã được rà soát, thay cho D khoanh trong ảnh.'
},{1:'Vật rung động có thể phát ra âm thanh.',2:'Tai là bộ phận giúp chúng ta nghe.',3:'Cả hai ý đều đúng: vật rung động tạo âm thanh; âm truyền qua chất khí, lỏng và rắn.',5:'Âm thanh quá lớn và kéo dài có thể gây hại cho việc học, nghỉ ngơi và thính lực.',6:'Gõ mạnh hơn làm mặt trống rung mạnh hơn, âm thường to hơn.',7:'Đóng cửa hoặc dùng vật liệu cách âm phù hợp và nói vừa đủ nghe giúp giảm tiếng ồn. Không nên mở loa quá to nơi công cộng.',8:'Mặt bàn là chất rắn và có thể truyền âm thanh đến tai.'}];
const models=[['Không vứt rác xuống ao, hồ, sông, suối. Khóa vòi sau khi dùng. Tận dụng nước rửa rau phù hợp để tưới cây. Báo người lớn sửa vòi và đường ống rò rỉ.',['Nêu việc bảo vệ nguồn nước.','Nêu việc tiết kiệm nước phù hợp với gia đình.']],['Bỏ rác đúng nơi, không đốt rác. Trồng và chăm sóc cây xanh. Giữ vệ sinh lớp học và nơi ở.',['Nêu ba việc làm.','Các việc phù hợp với học sinh và giúp bảo vệ không khí.']],['Tác hại: gây mất tập trung, ảnh hưởng học tập và nghỉ ngơi; tiếng ồn lớn kéo dài có thể làm giảm thính lực. Biện pháp: nói vừa đủ nghe, không la hét; không mở loa quá lớn.',['Nêu hai tác hại.','Nêu hai việc hạn chế tiếng ồn ở trường.']]];
for(const [unit,part] of outline.split(/^## BÀI \d+\.[^\n]*\n/m).slice(1).entries()){
 const sections=part.split('### PHẦN B. TỰ LUẬN');
 for(const [section,body] of sections.entries()){
  for(const m of body.matchAll(/^\*\*(\d+)\. ([\s\S]*?)\*\*\n([\s\S]*?)(?=^\*\*\d+\.|$(?![\s\S]))/gm)){
   const number=+m[1],prompt=m[2].trim(),raw=`${m[1]}. ${prompt}\n\n${m[3].trim()}`;
   const q={id:questions.length+1,sourceNumber:number,unit:unit+1,section:section?'B':'A',displayId:`${unit+1}${section?'B':'A'}.${number}`,group:`Bài ${unit+1} · ${topics[unit]} · ${section?'Tự luận':'Trắc nghiệm'}`,raw,prompt,hint:hints[unit]};
   if(section){Object.assign(q,{type:'essay',answer:[],options:[],model:models[unit][0],rubric:models[unit][1],hint:'Con viết vào vở bằng lời của mình, rồi nhờ người lớn đối chiếu.'});}
   else if(booleanKeys[unit][number]){
    Object.assign(q,{type:'boolean',options:['Đúng','Sai'],labels:[...m[3].matchAll(/^- [a-z]\) (.+)$/gm)].map(x=>x[1].replace(/\s*…+\s*$/,'')),answer:booleanKeys[unit][number]});
   }else if(matchKeys[unit][number]){
    const rows=[...m[3].matchAll(/^\| (\d+\. [^|]+) \| ([a-z]\. [^|]+) \|/gm)];
    Object.assign(q,{type:'match',labels:rows.map(x=>x[1].trim()),options:rows.map(x=>x[2].trim()),answer:matchKeys[unit][number]});
   }else if(unit===0&&number===13){Object.assign(q,{type:'fill',labels:['Muối ăn có thể … trong nước.','Cát thường … trong nước.'],options:['hòa tan','không hòa tan'],answer:[0,1]});}
   else if(unit===1&&number===4){Object.assign(q,{type:'fill',labels:['Con người và động vật cần khí …','Để …','Không khí có thành phần chủ yếu là khí …'],options:['ô-xi','ni-tơ','hô hấp'],answer:[0,2,1]});}
   else if(unit===2&&number===4){Object.assign(q,{type:'fill',labels:['Âm thanh được tạo ra khi vật …','Các vật và môi trường xung quanh có thể giúp …'],options:['rung động','truyền âm','tiếng ồn'],answer:[0,1]});}
   else {Object.assign(q,{type:'choice',options:[...m[3].matchAll(/^- [A-D]\. (.+)$/gm)].map(x=>x[1]),answer:[keys[unit][number]]});}
   if(!section)q.explanation=explanations[unit][number]||(q.type==='match'?'Các cặp đúng: '+q.labels.map((label,i)=>`${label} → ${q.options[q.answer[i]]}`).join('; '):'Thứ tự điền: '+q.answer.map(a=>q.options[a]).join('; ')+'.');
   questions.push(q);
  }
 }
}
if(questions.length!==33)throw Error(`Expected 33 questions, got ${questions.length}`);
fs.writeFileSync('khoa_hoc_4-data.js',`// Generated by build-science.cjs from the supplied outline.\nwindow.subjectConfig=${JSON.stringify({storageKey:'yen-nhi-khoa-hoc-4-hk1-v1',notebook:true})};\nwindow.historyQuestions=${JSON.stringify(questions,null,2)};\n`);
let html=fs.readFileSync('cong_nghe_4.html','utf8').replaceAll('cong_nghe_4-data.js','khoa_hoc_4-data.js').replaceAll('Công nghệ','Khoa học').replace('Cùng Mèo Béo trồng và chăm sóc hoa, cây cảnh.','Khám phá nước, không khí và âm thanh cùng Mèo Béo.').replace('max="22"','max="30"').replace('Giữ đầy đủ số câu trong đề cương. Bấm chọn để làm bài.','33 câu trong 3 bài. Kí hiệu 1A.3 là Bài 1, phần A, câu 3; phần B làm vào vở.').replace('Câu 31–33 làm vào vở, chấm tay riêng.','Ba câu phần B làm vào vở, chấm tay riêng.');
html=html.replace(/<footer>[\s\S]*?<\/footer>/,`<footer><p>Đủ 30 câu chấm tự động và 3 câu tự luận theo đề cương. Dùng đáp án đã rà soát trong tài liệu.</p><a href="${source}">Mở đề cương Khoa học</a><p>Chú Ba dành tặng Yến Nhi 💛</p></footer>`).replaceAll('resource/original-outline/de_cuong_tin_hoc_va_cong_nghe_lop_4_hk1.md',source);
fs.writeFileSync('khoa_hoc_4.html',html);
console.log('Generated Science: 30 automatic questions and 3 notebook essays across 3 topics.');
