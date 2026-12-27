/* Original practice questions based on the user's English HKI outline.
 * Core: Units 1–10 of De_cuong_Tieng_Anh_lop_4_HKI.md.
 * Extension format: HKI only of Trong_tam_kien_thuc_Tieng_Anh_4_Global_Success.md.
 * Each section has ten core items and two extension items. */
(function (root) {
  const choice = (id, unit, prompt, options, answer, hint, explanation, extra = {}) =>
    ({ id, unit, section: 'A', type: 'choice', prompt, options, answer, hint, explanation, ...extra });
  const write = (id, unit, task, prompt, answers, hint, explanation, extra = {}) =>
    ({ id, unit, section: 'B', type: 'write', task, prompt, answers, hint, explanation,
      ...(task.startsWith('Sắp xếp') ? {interaction:'reorder',tokens:prompt.split('/').map(s=>s.trim()).filter(s=>s&&!/^[.?!]$/.test(s)),punctuation:prompt.slice(-1)} : {}), ...extra });
  root.englishExams = [
    {
      id: 'garden-1', title: 'Đề 1 · Một ngày ở khu vườn',
      questions: [
        choice('A1', 1, 'Where are you from? — I’m from ____.', ['Monday', 'Viet Nam', 'English', 'March'], 1, 'Câu hỏi hỏi con đến từ quốc gia nào.', '“From + tên nước”: I’m from Viet Nam.'),
        choice('A2', 2, 'It is 7:30. What time is it?', ['It’s seven fifteen.', 'It’s seven forty-five.', 'It’s seven thirty.', 'It’s seven o’clock.'], 2, '30 phút là “thirty”.', '7:30 đọc là seven thirty. “Half past seven” cũng là cách nói giờ này.'),
        choice('A3', 3, 'What does she do on Tuesdays? — She ____ housework.', ['do', 'doing', 'are', 'does'], 3, 'Với she, động từ do thay đổi thế nào?', 'Dùng “She does housework.” khi nói thói quen của bạn ấy.'),
        choice('A4', 4, 'When’s your birthday? — It’s ____ March.', ['in', 'on', 'at', 'from'], 0, 'Tháng đi với giới từ nào?', 'Dùng in trước tháng: in March.'),
        choice('A5', 5, 'Can you swim? — Yes, I ____.', ['am', 'do', 'can', 'was'], 2, 'Câu hỏi Can you…? có câu trả lời ngắn với can.', 'Can you swim? — Yes, I can.'),
        choice('A6', 6, 'How many computer rooms are there? — There ____ two.', ['is', 'are', 'am', 'was'], 1, 'Two là số nhiều.', 'Dùng There are với số nhiều: There are two.'),
        choice('A7', 7, 'When do you have English? — I have it ____ Mondays and Fridays.', ['in', 'at', 'from', 'on'], 3, 'Thứ trong tuần dùng giới từ khác với tháng.', 'Dùng on trước thứ: on Mondays and Fridays.'),
        choice('A8', 8, 'Why do you like English?', ['Because I want to be an English teacher.', 'It’s in March.', 'I’m from Japan.', 'It’s seven thirty.'], 0, 'Why hỏi lí do; because nghĩa là bởi vì.', 'Câu trả lời nêu lí do: Vì mình muốn trở thành giáo viên tiếng Anh.'),
        choice('A9', 9, 'When’s your Sports Day?', ['We play football.', 'It’s in July.', 'I can draw.', 'There are two.'], 1, 'When hỏi thời gian, không hỏi hoạt động.', 'It’s in July trả lời ngày hội thể thao diễn ra vào tháng Bảy.'),
        choice('A10', 10, 'Where were you last summer? — I ____ in London.', ['am', 'are', 'were', 'was'], 3, 'Last summer nói về quá khứ; chủ ngữ là I.', 'Dùng I was khi nói nơi mình đã ở trong quá khứ.'),
        choice('A11', 7, 'What subjects does Mai have on Friday?', ['English and Art.', 'Maths and PE.', 'Science and IT.', 'Music and Vietnamese.'], 2, 'Tìm dòng Friday trong thời khóa biểu.', 'Dòng Friday có Science và IT.', { extension: true, task: 'Đọc thời khóa biểu và chọn đáp án.', table: { headings: ['Day', 'Subjects'], rows: [['Monday', 'English, Art'], ['Wednesday', 'Maths, PE'], ['Friday', 'Science, IT']] } }),
        choice('A12', 5, 'What can Ben NOT do?', ['Swim.', 'Play the piano.', 'Ride a bike.', 'Draw.'], 1, 'NOT hỏi điều Ben không làm được; tìm can’t.', 'Đoạn văn cho biết Ben không biết chơi piano.', { extension: true, task: 'Đọc đoạn văn và chọn đáp án.', passage: 'Ben is my friend. He is from Japan. He can swim, draw and ride a bike. He can’t play the piano.' }),
        write('B1', 1, 'Sắp xếp các từ thành câu hỏi.', 'you / from / are / Where / ?', ['Where are you from?'], 'Bắt đầu với Where, rồi are + you.', 'Where are you from? = Bạn đến từ đâu?'),
        write('B2', 2, 'Điền một từ vào chỗ trống.', 'I get up ____ six o’clock.', ['at'], 'Con cần giới từ đứng trước giờ.', 'Dùng at trước giờ: at six o’clock.'),
        write('B3', 3, 'Viết từ tiếng Anh phù hợp.', 'What day is it today? — It’s ____. (thứ Tư)', ['Wednesday'], 'Tên thứ này bắt đầu bằng W.', 'Wednesday nghĩa là thứ Tư. Chú ý cách viết đầy đủ.'),
        write('B4', 4, 'Điền tên tháng bằng tiếng Anh.', 'My birthday is in ____. (tháng Ba)', ['March'], 'Tháng Ba bắt đầu bằng M.', 'March là tháng Ba; tên tháng viết hoa chữ đầu.'),
        write('B5', 5, 'Sắp xếp các từ thành câu khẳng định.', 'the piano / can / I / play / .', ['I can play the piano.'], 'I + can + hoạt động. Chơi nhạc cụ dùng the.', 'I can play the piano. = Mình biết chơi đàn piano.'),
        write('B6', 6, 'Trả lời bằng một câu đầy đủ theo từ cho sẵn.', 'Where is your school? (in the village)', ['It is in the village.', 'My school is in the village.', 'The school is in the village.'], 'Có thể bắt đầu bằng It’s… hoặc My school is…', 'It’s in the village. = Trường mình ở làng quê.'),
        write('B7', 7, 'Điền dạng đúng của từ trong ngoặc.', 'She ____ Maths and PE today. (have)', ['has'], 'Với she, have biến đổi thành một từ có ba chữ cái.', 'Dùng She has, không dùng She have.'),
        write('B8', 8, 'Sắp xếp các từ thành câu trả lời cho “Why do you like Art?”.', 'a painter / I / Because / to be / want / .', ['Because I want to be a painter.'], 'Because + I want to be + nghề nghiệp.', 'Because I want to be a painter. = Vì mình muốn trở thành họa sĩ.'),
        write('B9', 9, 'Điền từ tiếng Anh theo nghĩa cho sẵn.', 'We play ____ on Sports Day. (bóng chuyền)', ['volleyball'], 'Tên môn thể thao bắt đầu bằng volley…', 'Play volleyball nghĩa là chơi bóng chuyền.'),
        write('B10', 10, 'Trả lời bằng một câu đầy đủ theo từ cho sẵn.', 'Where were you last summer? (in London)', ['I was in London.', 'I was in London last summer.', 'Last summer, I was in London.'], 'Dùng I was + địa điểm.', 'I was in London. = Mùa hè trước mình ở Luân Đôn.'),
        write('B11', 6, 'Tìm một lỗi và viết lại cả câu cho đúng.', 'There is two playgrounds at my school.', ['There are two playgrounds at my school.', 'At my school, there are two playgrounds.'], 'Two playgrounds là số nhiều. Hãy kiểm tra is/are.', 'Đổi is thành are: There are two playgrounds at my school.', { extension: true }),
        {
          id: 'B12', unit: 1, section: 'B', type: 'open', extension: true,
          task: 'Viết 4 câu giới thiệu bản thân. Dùng thông tin thật hoặc tưởng tượng.',
          prompt: 'Write about yourself: your name, your country, your birthday and one thing you can do.',
          hint: 'Có thể dùng My name is… / I’m from… / My birthday is in… / I can…',
          model: 'My name is Mai. I’m from Viet Nam. My birthday is in March. I can ride a bike.',
          rubric: ['Có một câu giới thiệu tên.', 'Có một câu nói quốc gia.', 'Có một câu nói tháng sinh nhật với in.', 'Có một câu nói khả năng với can + động từ.']
        }
      ]
    },
    {
      id: 'garden-2', title: 'Đề 2 · Những người bạn của Mèo Béo',
      questions: [
        choice('A1', 1, 'Where is she from? — ____ from Britain.', ['He’s', 'I’m', 'They’re', 'She’s'], 3, 'Câu hỏi dùng she; câu trả lời cũng nói về bạn nữ ấy.', 'She’s là dạng viết tắt của She is.'),
        choice('A2', 2, 'It is 6:45. What time is it?', ['It’s six forty-five.', 'It’s six fifteen.', 'It’s six thirty.', 'It’s six o’clock.'], 0, '45 phút là forty-five.', '6:45 đọc là six forty-five.'),
        choice('A3', 3, 'What do you do on Sundays?', ['It’s Sunday.', 'It’s in June.', 'I go swimming.', 'I’m from France.'], 2, 'Câu hỏi muốn biết hoạt động của con vào Chủ nhật.', 'I go swimming. = Mình đi bơi.'),
        choice('A4', 4, 'What do you want to drink?', ['I want some pizza.', 'I want some lemonade.', 'I want some grapes.', 'I want some chips.'], 1, 'Drink là uống. Hãy tìm đồ uống.', 'Lemonade là nước chanh; các lựa chọn còn lại là đồ ăn.'),
        choice('A5', 5, 'Can he play the guitar? — No, he ____.', ['isn’t', 'doesn’t', 'wasn’t', 'can’t'], 3, 'Trả lời phủ định cho câu hỏi Can he…?', 'No, he can’t. = Không, bạn ấy không biết chơi.'),
        choice('A6', 6, 'There ____ a big playground at my school.', ['is', 'are', 'am', 'were'], 0, 'A big playground là một sân chơi.', 'Dùng There is với một sự vật.'),
        choice('A7', 7, 'What subjects do you have today?', ['It’s in the city.', 'I have English and Maths.', 'I can swim.', 'It’s in May.'], 1, 'Subjects nghĩa là các môn học.', 'English và Maths là tên hai môn học.'),
        choice('A8', 8, 'What’s her favourite subject? — ____ Art.', ['They’re', 'He’s', 'It’s', 'I’m'], 2, 'It thay cho môn học được hỏi.', 'It’s Art. = Môn yêu thích của bạn ấy là Mĩ thuật.'),
        choice('A9', 9, 'Our Sports Day is in June. Is our Sports Day in May?', ['Yes, it is.', 'Yes, I can.', 'No, I wasn’t.', 'No, it isn’t.'], 3, 'Đề nói tháng Sáu, câu hỏi hỏi tháng Năm.', 'Ngày hội vào tháng Sáu nên trả lời No, it isn’t.'),
        choice('A10', 10, 'Where was she yesterday? — She was ____ the zoo.', ['at', 'on', 'from', 'to'], 0, 'Cụm địa điểm trong đề cương là at the zoo.', 'She was at the zoo. = Hôm qua bạn ấy ở sở thú.'),
        choice('A11', 8, 'Why does Lan like English?', ['Because she can swim.', 'Because she likes to read and write.', 'Because her birthday is in May.', 'Because she is from Japan.'], 1, 'Tìm câu có because trong đoạn văn.', 'Lan thích tiếng Anh vì bạn ấy thích đọc và viết.', { extension: true, task: 'Đọc đoạn văn và chọn đáp án.', passage: 'My name is Lan. I have English on Mondays and Fridays. I like English because I like to read and write. My favourite subject is English.' }),
        choice('A12', 2, 'Nam has breakfast at half past six. What time is that?', ['6:15', '6:45', '6:30', '7:30'], 2, 'Half past là hơn nửa giờ, tức 30 phút.', 'Half past six = six thirty = 6:30.', { extension: true, task: 'Chọn giờ phù hợp với cách nói trong tài liệu tham khảo.' }),
        write('B1', 1, 'Sắp xếp các từ thành câu khẳng định.', 'from / is / She / Thailand / .', ['She is from Thailand.'], 'She + is + from + tên nước.', 'She is from Thailand. = Bạn ấy đến từ Thái Lan.'),
        write('B2', 2, 'Viết giờ bằng chữ tiếng Anh, không dùng chữ số.', 'It’s ____. (8:15)', ['eight fifteen', 'a quarter past eight', 'quarter past eight'], 'Viết giờ trước, rồi đến fifteen.', '8:15 đọc là eight fifteen. Cách nói a quarter past eight cũng được chấp nhận.'),
        write('B3', 3, 'Điền dạng đúng của từ trong ngoặc.', 'He ____ books on Saturdays. (read)', ['reads'], 'Với he, động từ read cần thêm một chữ cái.', 'He reads books on Saturdays. = Bạn ấy đọc sách vào các ngày thứ Bảy.'),
        write('B4', 4, 'Sắp xếp các từ thành câu khẳng định.', 'some / want / I / juice / .', ['I want some juice.'], 'I want some + đồ uống.', 'I want some juice. = Mình muốn một ít nước ép.'),
        write('B5', 5, 'Trả lời bằng một câu đầy đủ theo từ cho sẵn.', 'What can you do? (draw)', ['I can draw.'], 'Bắt đầu bằng I can…', 'I can draw. = Mình có thể vẽ.'),
        write('B6', 6, 'Trả lời bằng một câu đầy đủ theo số cho sẵn.', 'How many computer rooms are there at your school? (one)', ['There is one.', 'There is one computer room.', 'There is one computer room at my school.', 'There is one computer room at our school.'], 'One là số ít nên dùng There is…', 'There is one. = Có một phòng máy tính.'),
        write('B7', 7, 'Sắp xếp các từ thành câu khẳng định.', 'English / on Mondays / I / have / .', ['I have English on Mondays.', 'On Mondays, I have English.'], 'Có thể đặt On Mondays ở đầu hoặc cuối câu.', 'I have English on Mondays. = Mình có môn tiếng Anh vào các ngày thứ Hai.'),
        write('B8', 8, 'Điền tên nghề bằng tiếng Anh.', 'I like Music because I want to be a ____. (ca sĩ)', ['singer'], 'Sing là hát; người hát là…', 'Singer nghĩa là ca sĩ.'),
        write('B9', 9, 'Điền tên tháng bằng tiếng Anh.', 'Our Sports Day is in ____. (tháng Mười một)', ['November'], 'Tháng này đứng sau October, trước December.', 'November là tháng Mười một.'),
        write('B10', 10, 'Viết câu trả lời ngắn phủ định đầy đủ.', 'Were you at the zoo last weekend? (No)', ['No, I was not.'], 'Câu hỏi Were you…? trả lời bằng I was / I wasn’t.', 'No, I wasn’t. = Không, cuối tuần trước mình không ở sở thú.'),
        write('B11', 5, 'Tìm một lỗi và viết lại cả câu cho đúng.', 'She can plays the guitar.', ['She can play the guitar.'], 'Sau can dùng động từ nguyên mẫu, không thêm s.', 'Đổi plays thành play: She can play the guitar.', { extension: true }),
        {
          id: 'B12', unit: 6, section: 'B', type: 'open', extension: true,
          task: 'Viết 4 câu về trường và môn học của con. Có thể dùng thông tin tưởng tượng.',
          prompt: 'Write about your school: where it is, one school facility, your favourite subject and why you like it.',
          hint: 'Có thể dùng My school is… / There is… / My favourite subject is… / I like… because…',
          model: 'My school is in the city. There is a big playground at my school. My favourite subject is English. I like English because I want to be an English teacher.',
          rubric: ['Có một câu nói trường ở đâu.', 'Có một câu về cơ sở vật chất với There is/There are.', 'Có một câu nêu môn học yêu thích.', 'Có một câu nêu lí do với because.']
        }
      ]
    }
  ];
  // Keep question IDs and accepted legacy text answers; provide click-only choices.
  const selections = {
    'garden-1': {
      B2: ['Chọn từ điền vào chỗ trống.', ['in', 'at', 'on', 'from']],
      B3: ['Chọn từ tiếng Anh phù hợp.', ['Tuesday', 'Thursday', 'Wednesday', 'Saturday']],
      B4: ['Chọn tên tháng bằng tiếng Anh.', ['May', 'March', 'April', 'June']],
      B6: ['Chọn câu trả lời đúng theo địa điểm cho sẵn.', ['It is in the city.', 'I am from the village.', 'It is in the village.', 'It is on the village.']],
      B7: ['Chọn dạng đúng của từ trong ngoặc.', ['have', 'has', 'haves', 'having']],
      B9: ['Chọn từ tiếng Anh theo nghĩa cho sẵn.', ['basketball', 'badminton', 'football', 'volleyball']],
      B10: ['Chọn câu trả lời đúng theo địa điểm và thời gian cho sẵn.', ['I am in London.', 'I was in London.', 'I were in London.', 'She was in London.']],
      B11: ['Câu dưới có một lỗi. Chọn câu đã sửa đúng.', ['There are two playgrounds at my school.', 'There is two playgrounds at my school.', 'There am two playgrounds at my school.', 'There are two playground at my school.']]
    },
    'garden-2': {
      B2: ['Chọn cách viết giờ bằng chữ tiếng Anh.', ['eight thirty', 'eight forty-five', 'eight fifteen', 'eight o’clock']],
      B3: ['Chọn dạng đúng của từ trong ngoặc.', ['read', 'reading', 'reades', 'reads']],
      B5: ['Chọn câu trả lời đúng theo hoạt động cho sẵn.', ['I can draw.', 'I am draw.', 'I can drawing.', 'I draw can.']],
      B6: ['Chọn câu trả lời đúng theo số lượng cho sẵn.', ['There are one.', 'There is two.', 'There is one.', 'There are three.']],
      B8: ['Chọn tên nghề bằng tiếng Anh.', ['painter', 'singer', 'English teacher', 'PE teacher']],
      B9: ['Chọn tên tháng bằng tiếng Anh.', ['October', 'December', 'September', 'November']],
      B10: ['Chọn câu trả lời ngắn phủ định đúng.', ['No, I were not.', 'No, I was not.', 'No, she was not.', 'Yes, I was.']],
      B11: ['Câu dưới có một lỗi. Chọn câu đã sửa đúng.', ['She can plays the guitar.', 'She can playing the guitar.', 'She can play the guitar.', 'She can to play the guitar.']]
    }
  };
  for (const exam of root.englishExams) {
    for (const q of exam.questions) {
      const selection = selections[exam.id]?.[q.id];
      if (selection) {
        q.interaction = 'select'; q.task = selection[0]; q.options = selection[1];
        q.answer = q.options.indexOf(q.answers[0]);
        if (q.answer < 0) throw new Error(`Missing choice answer for ${exam.id}/${q.id}`);
      }
    }
  }
})(typeof window === 'undefined' ? globalThis : window);
