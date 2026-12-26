// One reading task and one guided writing task per unit, within the supplied HKI scope.
module.exports = [
  {
    passage: 'My name is Ben. I am from Britain. Mai is my friend. She is from Viet Nam. We are in the same class.',
    prompt: 'Where is Ben from?', options: ['Britain.', 'Viet Nam.', 'Japan.', 'France.'], answer: 0,
    hint: 'Tìm câu ngay sau phần Ben tự giới thiệu tên.', explanation: 'Ben nói I am from Britain. Mai mới là người đến từ Việt Nam.',
    writing: 'Write three sentences about a friend: name, country and your greeting.',
    writingHint: 'Có thể dùng This is… / He hoặc She is from… / Nice to meet you.',
    model: 'This is Ben. He is from Britain. Nice to meet you, Ben.',
    rubric: ['Giới thiệu tên một người bạn.', 'Nói bạn ấy đến từ nước nào bằng from.', 'Viết lời chào làm quen phù hợp.']
  },
  {
    passage: 'I get up at six o’clock. I have breakfast at six thirty. I go to school at seven. I go to bed at nine o’clock.',
    prompt: 'What time do I have breakfast?', options: ['At six o’clock.', 'At seven.', 'At six thirty.', 'At nine o’clock.'], answer: 2,
    hint: 'Tìm hoạt động have breakfast, đừng nhầm với get up.', explanation: 'Bữa sáng diễn ra lúc sáu giờ ba mươi, theo câu thứ hai.',
    writing: 'Write three sentences about your day: when you get up, have breakfast and go to bed.',
    writingHint: 'Dùng I + hoạt động + at + giờ. Con có thể chọn giờ phù hợp với mình.',
    model: 'I get up at six o’clock. I have breakfast at six thirty. I go to bed at nine o’clock.',
    rubric: ['Viết giờ thức dậy.', 'Viết giờ ăn sáng.', 'Viết giờ đi ngủ; dùng at trước giờ.']
  },
  {
    passage: 'On Mondays, I do homework. On Thursdays, I listen to music. On Saturdays, I ride a bike. On Sundays, I go to the park.',
    prompt: 'What do I do on Thursdays?', options: ['I ride a bike.', 'I listen to music.', 'I do homework.', 'I go to the park.'], answer: 1,
    hint: 'Thursday là thứ Năm. Tìm đúng ngày trong đoạn văn.', explanation: 'Vào thứ Năm, người kể nghe nhạc: I listen to music.',
    writing: 'Write three sentences about what you do on three different days of the week.',
    writingHint: 'Dùng I + hoạt động + on + ngày. Có thể chọn Monday, Saturday và Sunday.',
    model: 'I read books on Mondays. I play football on Saturdays. I do housework on Sundays.',
    rubric: ['Viết hoạt động của một ngày.', 'Viết hoạt động của ngày thứ hai.', 'Viết hoạt động của ngày thứ ba; dùng on với ngày.']
  },
  {
    passage: 'My birthday is in December. At my party, I want some sandwiches and grapes. I want some juice. My friend wants some lemonade.',
    prompt: 'What do I want to drink?', options: ['Water.', 'Lemonade.', 'Milk.', 'Juice.'], answer: 3,
    hint: 'Tìm đồ uống của người kể, không phải của my friend.', explanation: 'Người kể muốn juice; người bạn muốn lemonade.',
    writing: 'Write three sentences: your birthday month, a food you want and a drink you want.',
    writingHint: 'Dùng My birthday is in… / I want some… cho đồ ăn và thức uống.',
    model: 'My birthday is in January. I want some pizza. I want some lemonade.',
    rubric: ['Nêu tháng sinh nhật với in.', 'Nêu một món muốn ăn.', 'Nêu một đồ uống muốn uống.']
  },
  {
    passage: 'Nam can ride a horse and fly a kite. He can’t roller skate. Lan can roller skate, but she can’t ride a horse.',
    prompt: 'What can Nam NOT do?', options: ['Fly a kite.', 'Ride a horse.', 'Roller skate.', 'Fly a kite and ride a horse.'], answer: 2,
    hint: 'NOT hỏi điều không làm được. Tìm he can’t.', explanation: 'Nam không biết trượt patin: He can’t roller skate.',
    writing: 'Write three sentences: two things you can do and one thing you cannot do.',
    writingHint: 'Dùng I can… và I can’t…; sau can/can’t là động từ nguyên mẫu.',
    model: 'I can skip. I can play badminton. I can’t ride a horse.',
    rubric: ['Nêu một việc có thể làm.', 'Nêu thêm một việc có thể làm.', 'Nêu một việc không thể làm; dùng can’t.']
  },
  {
    passage: 'My school is in a town. There is one computer room and a big playground. There are two buildings at my school.',
    prompt: 'How many buildings are there at my school?', options: ['One.', 'Two.', 'Three.', 'Four.'], answer: 1,
    hint: 'Đề hỏi buildings, không hỏi computer rooms.', explanation: 'Có hai tòa nhà: There are two buildings.',
    writing: 'Write three sentences about your school: its location and two things at the school.',
    writingHint: 'Dùng My school is in… / There is… / There are…',
    model: 'My school is in the city. There is a big playground. There are two computer rooms.',
    rubric: ['Nêu vị trí trường.', 'Giới thiệu một cơ sở vật chất.', 'Giới thiệu thêm một cơ sở vật chất; dùng is/are đúng số lượng.']
  },
  {
    passage: 'Today is Tuesday. I have Vietnamese, History and Geography, and Science. I have English on Mondays and Fridays.',
    prompt: 'Which subject do I NOT have today?', options: ['English.', 'Science.', 'Vietnamese.', 'History and Geography.'], answer: 0,
    hint: 'Today là Tuesday; English học vào những ngày nào?', explanation: 'Đoạn văn cho biết hôm nay có ba môn khác, còn English học thứ Hai và thứ Sáu.',
    writing: 'Write three sentences about your timetable: two subjects today and when you have English.',
    writingHint: 'Có thể viết I have Maths today. I have PE today. I have English on…',
    model: 'I have Maths today. I have Music today. I have English on Fridays.',
    rubric: ['Nêu một môn học hôm nay.', 'Nêu thêm một môn học hôm nay.', 'Nêu ngày có môn Tiếng Anh bằng on + ngày.']
  },
  {
    passage: 'My favourite subject is PE. I like PE because I want to be a PE teacher. My friend likes Art because she wants to be a painter.',
    prompt: 'Why do I like PE?', options: ['Because I want to be a painter.', 'Because I want to be a singer.', 'Because I want to be an IT teacher.', 'Because I want to be a PE teacher.'], answer: 3,
    hint: 'Tìm lí do của người kể, không phải của my friend.', explanation: 'Người kể muốn trở thành giáo viên Thể dục.',
    writing: 'Write three sentences: your favourite subject, why you like it and your friend’s favourite subject.',
    writingHint: 'Dùng My favourite subject is… / I like… because… / His hoặc Her favourite subject is…',
    model: 'My favourite subject is IT. I like IT because I want to be an IT teacher. Her favourite subject is Art.',
    rubric: ['Nêu môn yêu thích của mình.', 'Giải thích lí do bằng because.', 'Nêu môn yêu thích của một người bạn.']
  },
  {
    passage: 'Our Sports Day is in September. We play basketball and badminton in the playground. Our friends play volleyball.',
    prompt: 'When is our Sports Day?', options: ['In July.', 'In October.', 'In September.', 'In May.'], answer: 2,
    hint: 'When hỏi thời gian. Tìm tháng ở câu đầu.', explanation: 'Ngày hội thể thao diễn ra vào tháng Chín.',
    writing: 'Write three sentences: your Sports Day month and two activities on Sports Day.',
    writingHint: 'Dùng Our Sports Day is in… và We play…',
    model: 'Our Sports Day is in May. We play football. We play badminton.',
    rubric: ['Nêu tháng của ngày hội thể thao.', 'Nêu một hoạt động thể thao.', 'Nêu thêm một hoạt động thể thao.']
  },
  {
    passage: 'Last summer, I was in Sydney. Last weekend, I was at the campsite. My friend was on the beach yesterday.',
    prompt: 'Where was I last weekend?', options: ['In Sydney.', 'At the campsite.', 'On the beach.', 'In Tokyo.'], answer: 1,
    hint: 'Chọn đúng mốc last weekend, không phải last summer.', explanation: 'Cuối tuần trước, người kể ở khu cắm trại.',
    writing: 'Write three sentences: where you were yesterday, last weekend and last summer.',
    writingHint: 'Dùng I was + địa điểm. Con có thể dùng thông tin tưởng tượng.',
    model: 'I was at the zoo yesterday. I was in the countryside last weekend. I was in Tokyo last summer.',
    rubric: ['Nói nơi đã ở hôm qua.', 'Nói nơi đã ở cuối tuần trước.', 'Nói nơi đã ở mùa hè trước; dùng was.']
  }
];
