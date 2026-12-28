/* All the words and facts of the site. Every text is [English, Tiếng Việt]; edit here and every screen follows. */
const DATA = (() => {
  const GH = 'https://github.com/Frost1412';
  const me = {
    name: 'Kaiser Kim', handle: '@Frost1412', mail: 'Nguyenkimdinh1412@gmail.com',
    links: [
      { id: 'mail', name: ['Email', 'Email'], url: 'mailto:Nguyenkimdinh1412@gmail.com', role: ['Fastest', 'Nhanh nhất'], show: 'Nguyenkimdinh1412@gmail.com', say: ['Work, research, or a question about any project here.', 'Công việc, nghiên cứu, hay câu hỏi về bất kỳ dự án nào ở đây.'] },
      { id: 'github', name: ['GitHub', 'GitHub'], url: GH, role: ['Code', 'Mã nguồn'], show: 'github.com/Frost1412', say: ['Every quest on this site lives here, with its source.', 'Mọi nhiệm vụ trên trang này đều nằm ở đây, kèm mã nguồn.'] },
      { id: 'instagram', name: ['Instagram', 'Instagram'], url: 'https://www.instagram.com/_kdinh.qrqw_/', role: ['Life', 'Đời thường'], show: '@_kdinh.qrqw_', say: ['The days between two commits.', 'Những ngày nằm giữa hai lần commit.'] },
      { id: 'facebook', name: ['Facebook', 'Facebook'], url: 'https://www.facebook.com/CallmeKimDinh', role: ['Friends', 'Bạn bè'], show: 'CallmeKimDinh', say: ['Easiest if you are in Viet Nam.', 'Tiện nhất nếu bạn ở Việt Nam.'] },
    ],
  };

  /* the fan menu: id, hue, word, passing thought, and what the ledger says about it */
  const menu = [
    { id: 'journal', hue: '#BB66D1', word: ['Journal', 'Hành trình'], sub: ['Who is this?', 'Người này là ai'] },
    { id: 'archetypes', hue: '#DD409E', word: ['Archetypes', 'Nguyên mẫu'], sub: ['What I fight with', 'Tôi chiến đấu bằng gì'] },
    { id: 'quests', hue: '#F4224A', word: ['Quests', 'Nhiệm vụ'], sub: ['What I have built', 'Những thứ đã làm ra'] },
    { id: 'trial', hue: '#FB5500', word: ['Trial', 'Thử thách'], sub: ['Fight beside me', 'Đánh cùng tôi một trận'] },
    { id: 'calendar', hue: '#E3A900', word: ['Calendar', 'Lịch'], sub: ['Days that were worked', 'Những ngày có làm'] },
    { id: 'bonds', hue: '#37AC7B', word: ['Bonds', 'Kết nối'], sub: ['Say something', 'Nói gì đó đi'] },
  ];

  /* the talk on the Journal screen */
  const talk = {
    hello: ['Per aspera ad astra: through hardships to the stars. You found my journal. Ask me anything.', 'Per aspera ad astra: vượt gian khó để tới những vì sao. Bạn vừa mở nhật ký của tôi. Cứ hỏi đi.'],
    asks: [
      { q: ['Who are you?', 'Bạn là ai?'], a: ['I’m Kaiser Kim, a master’s student at the University of Salento in Lecce, Italy. Before that, I studied at the Faculty of IT, Hanoi University.', 'Tôi là Kaiser Kim, học viên thạc sĩ ở Đại học Salento, thành phố Lecce, nước Ý. Trước đó tôi học khoa Công nghệ Thông tin, Đại học Hà Nội.'], stop: 1 },
      { q: ['What do you make?', 'Bạn làm ra những gì?'], a: ['Study tools, a god game, a spending journal, an AI radio host. I like to carry a project the whole way: the model, the code, and the screen you touch.', 'Công cụ học tập, game đấng tạo hóa, sổ chi tiêu, đài phát thanh AI. Tôi thích đi trọn một dự án: từ mô hình, mã nguồn, tới màn hình bạn chạm vào.'], stop: 1 },
      { q: ['What did you research?', 'Bạn nghiên cứu gì?'], a: ['Speech emotion recognition. Our student team at Hanoi University fine-tuned Wav2Vec2 to tell eight emotions apart from the voice alone.', 'Nhận diện cảm xúc qua giọng nói. Nhóm sinh viên chúng tôi ở Đại học Hà Nội đã tinh chỉnh Wav2Vec2 để phân biệt tám cảm xúc chỉ từ giọng nói.'], stop: 0 },
      { q: ['Why is this a game?', 'Sao trang này lại là game?'], a: ['Because a list of links tells you what I did, and a game shows you how I work. There is a real fight in the Trial, if you want one.', 'Vì một danh sách liên kết chỉ kể tôi đã làm gì, còn một trò chơi cho bạn thấy tôi làm việc ra sao. Màn Thử thách có một trận đánh thật, nếu bạn muốn.'], stop: 1 },
    ],
    stops: [['FIT HANU', ['Hanoi, Viet Nam', 'Hà Nội, Việt Nam']], ['Università del Salento', ['Lecce, Italy', 'Lecce, nước Ý']]],
  };

  const quests = [
    {
      id: 'rinascita', kind: ['Flagship', 'Chủ lực'], name: 'Re.Rinascita', lang: 'JavaScript', img: ['q-rinascita.webp', 'q-rinascita-2.webp'], demo: 'world',
      one: ['A god game that runs in your browser.', 'Game đấng tạo hóa chạy ngay trong trình duyệt.'],
      text: ['Shape the land, plant forests, drop meteors. Four peoples do the rest: they build villages, marry, trade, betray each other and go to war. Every face, roof, hammer blow and melody is made by code.', 'Bạn nặn đất, gieo rừng, giáng thiên thạch. Bốn chủng tộc tự lo phần còn lại: dựng làng, kết duyên, buôn bán, phản bội và gây chiến. Từng gương mặt, mái ngói, tiếng búa và giai điệu đều do mã nguồn tạo ra.'],
      facts: [['4', ['civilizations that live on their own', 'nền văn minh tự sống']], ['0', ['libraries, only JavaScript and Canvas', 'thư viện, chỉ JavaScript và Canvas']], ['108 s', ['for one day in their world', 'cho một ngày trong thế giới ấy']]],
      tech: ['JavaScript', 'HTML5 Canvas', 'Web Audio', 'GitHub Pages'], links: [[['Play it now', 'Chơi ngay'], 'https://frost1412.github.io/Re.Rinascita/'], [['Source', 'Mã nguồn'], GH + '/Re.Rinascita']],
    },
    {
      id: 'codex', kind: ['Main', 'Chính'], name: 'Codex Regia', lang: 'Python', img: ['q-codex.webp', 'q-codex-2.webp'],
      one: ['The study room I built for my master’s.', 'Thư phòng tôi dựng cho kỳ học thạc sĩ.'],
      text: ['Write lessons in Markdown and LaTeX, drop in your own PDFs and slides, then get tested. Gemini turns a file into theory notes and questions with worked answers. The library stays on your computer.', 'Soạn bài bằng Markdown và LaTeX, thả PDF hay slide của mình vào rồi tự khảo. Gemini biến tài liệu thành phần ôn lý thuyết và câu hỏi có lời giải. Kho bài nằm trên máy của bạn.'],
      facts: [['1–50', ['questions in one review', 'câu hỏi cho một lần ôn']], ['PDF, DOCX', ['PPTX, XLSX and images can be read', 'PPTX, XLSX và ảnh đều đọc được']], ['Local', ['first: it runs on your machine', 'chạy ngay trên máy của bạn']]],
      tech: ['Python', 'Flask', 'JavaScript', 'MathJax', 'Gemini API'], links: [[['Source', 'Mã nguồn'], GH + '/Legacy_In_Lecce']],
    },
    {
      id: 'finance', kind: ['Main', 'Chính'], name: 'Finance__sync', lang: 'Kotlin', img: ['q-finance.webp', 'q-finance-2.webp', 'q-finance-3.webp'], tall: 1,
      one: ['Sổ Ký Sự, a spending journal for Android.', 'Sổ Ký Sự, sổ chi tiêu cho Android.'],
      text: ['One number tells you what you can still spend today. It works offline, splits bills with friends, holds several currencies, and picks up Apple Pay payments from an iPhone through a Google Sheet you own. Made with Duo.', 'Một con số cho biết hôm nay còn tiêu được bao nhiêu. App chạy ngoại tuyến, chia hóa đơn với bạn bè, giữ nhiều loại tiền, và nhận giao dịch Apple Pay từ iPhone qua Google Sheet của chính bạn. Làm cùng Duo.'],
      facts: [['Offline', ['first, no account needed', 'trước hết, không cần tài khoản']], ['0', ['servers to rent', 'máy chủ phải thuê']], ['2', ['complete interface styles', 'kiểu giao diện trọn vẹn']]],
      tech: ['Kotlin', 'Jetpack Compose', 'Material 3', 'Room', 'Apps Script'], links: [[['Download APK', 'Tải APK'], GH + '/finance__sync/releases/latest'], [['Source', 'Mã nguồn'], GH + '/finance__sync']],
    },
    {
      id: 'vox', kind: ['Research', 'Nghiên cứu'], name: 'Vox Animae', lang: 'Python', img: [], demo: 'voice',
      one: ['A model that hears emotion in a voice.', 'Mô hình nghe ra cảm xúc trong giọng nói.'],
      text: ['Wav2Vec2, fine-tuned on the RAVDESS recordings, with full evaluation scripts and a Streamlit demo that cuts long audio into overlapping chunks. Student research 2026, team No. 10, Faculty of IT, Hanoi University.', 'Wav2Vec2 tinh chỉnh trên bộ ghi âm RAVDESS, kèm bộ mã đánh giá đầy đủ và bản demo Streamlit biết cắt âm thanh dài thành các đoạn gối nhau. Nghiên cứu khoa học sinh viên 2026, nhóm 10, khoa CNTT, Đại học Hà Nội.'],
      facts: [['8', ['emotions told apart', 'cảm xúc phân biệt được']], ['1,440', ['recordings in the dataset', 'bản ghi âm trong bộ dữ liệu']], ['24', ['actors’ voices', 'giọng diễn viên']]],
      tech: ['PyTorch', 'Transformers', 'Librosa', 'scikit-learn', 'Streamlit'], links: [[['Source', 'Mã nguồn'], GH + '/NCKH_2026_FITHANU']],
    },
    {
      id: 'maestro', kind: ['Main', 'Chính'], name: 'MaestroPulse', lang: 'Python', img: ['q-maestro.webp'],
      one: ['An AI host for a radio of one.', 'Người dẫn AI cho đài phát thanh một thính giả.'],
      text: ['It learns your taste from your listening history, picks the next five songs, then speaks one or two sentences that carry you from this song to the next, in English or Vietnamese.', 'Nó học gu nhạc từ lịch sử nghe của bạn, chọn năm bài kế tiếp, rồi nói một hai câu dẫn từ bài này sang bài sau, bằng tiếng Anh hoặc tiếng Việt.'],
      facts: [['5', ['songs planned at a time', 'bài được chọn mỗi lượt']], ['2', ['languages on air', 'ngôn ngữ lên sóng']], ['30+', ['spare bridges if the AI is silent', 'câu dẫn dự phòng khi AI im tiếng']]],
      tech: ['Python', 'Flask', 'Gemini API', 'edge-tts', 'YouTube Music'], links: [[['Source', 'Mã nguồn'], GH + '/MaestroPulse']],
    },
  ];

  const side = [
    ['thiep_2026', 'CSS', ['A hand-styled invitation', 'Tấm thiệp mời tự tay tạo kiểu'], 'https://github.com/Frost1412/thiep_2026'],
    ['EBU2024', 'HTML', ['E-business final campaign', 'Bài cuối kỳ thương mại điện tử'], GH + '/EBU2024'],
    ['Starbucks clone', 'HTML', ['Layout practice', 'Bài luyện dàn trang'], GH + '/Starbucks-clone-project'],
    ['forbidden_project', 'HTML', ['Experimental web craft', 'Cấm thuật: thử nghiệm web'], GH + '/forbidden_project'],
    ['Fr0sTByte12', 'HTML', ['My first personal site', 'Trang cá nhân đầu tiên'], GH + '/Fr0sTByte12.github.io'],
  ];

  /* skills: name -> ids of the quests that used it */
  const classes = [
    { id: 'scholar', name: ['The Scholar', 'Học Giả'], role: ['Programming', 'Lập trình'], icon: 'book', say: ['Writes the program itself.', 'Tự tay viết nên chương trình.'],
      skills: [['Python', 'codex vox maestro'], ['Java', ''], ['JavaScript', 'rinascita codex maestro'], ['Kotlin', 'finance'], ['HTML5, CSS3', 'rinascita codex maestro']], note: ['Coursework: programming, data structures', 'Môn lập trình, cấu trúc dữ liệu'] },
    { id: 'mage', name: ['The Mage', 'Pháp Sư'], role: ['Machine learning', 'Học máy'], icon: 'star', say: ['Teaches machines to listen.', 'Dạy cho máy biết lắng nghe.'],
      skills: [['PyTorch', 'vox'], ['Hugging Face', 'vox'], ['Librosa', 'vox'], ['scikit-learn', 'vox'], ['Pandas, NumPy', 'vox']] },
    { id: 'artificer', name: ['The Artificer', 'Thợ Máy'], role: ['Apps and tools', 'Ứng dụng, công cụ'], icon: 'gear', say: ['Turns the idea into something you can open.', 'Biến ý tưởng thành thứ bạn mở ra dùng được.'],
      skills: [['Flask', 'codex maestro'], ['Streamlit', 'vox'], ['Gemini API', 'codex maestro'], ['MathJax', 'codex'], ['Jetpack Compose', 'finance'], ['Git, GitHub', 'rinascita codex finance vox maestro']] },
  ];
  const virtues = [[['Wisdom', 'Trí tuệ'], 'AI / ML', 5], [['Imagination', 'Tưởng tượng'], 'Game', 5], [['Courage', 'Can đảm'], 'Web', 4], [['Eloquence', 'Biểu đạt'], 'UI', 5], [['Tolerance', 'Bền bỉ'], 'DSA', 4]];

  const foes = [
    { id: 'bug', name: ['The Bug', 'Con Bọ'], hp: 60, weak: 'scholar', hit: 13, line: ['It worked yesterday. Nobody touched anything.', 'Hôm qua vẫn chạy. Không ai đụng gì cả.'] },
    { id: 'noise', name: ['The Noise', 'Tạp Âm'], hp: 80, weak: 'mage', hit: 16, line: ['A thousand voices, and not one of them clear.', 'Ngàn giọng nói, không giọng nào rõ lời.'] },
    { id: 'deadline', name: ['The Deadline', 'Hạn Chót'], hp: 100, weak: 'artificer', hit: 20, line: ['It has been getting closer this whole time.', 'Nãy giờ nó vẫn đang tới gần.'] },
  ];
  const moves = {
    scholar: { word: ['Scholar', 'Học Giả'], act: ['Refactor', 'Viết lại mã'], did: ['Clean code, one function at a time.', 'Mã sạch, từng hàm một.'] },
    mage: { word: ['Mage', 'Pháp Sư'], act: ['Fine-tune', 'Tinh chỉnh mô hình'], did: ['The model finds the signal.', 'Mô hình tìm ra tín hiệu.'] },
    artificer: { word: ['Artificer', 'Thợ Máy'], act: ['Automate', 'Tự động hóa'], did: ['The tool does the rest overnight.', 'Công cụ lo nốt phần còn lại qua đêm.'] },
    observe: { word: ['Observe', 'Quan sát'], act: ['Read the logs', 'Đọc log'], did: ['', ''] },
  };

  /* small interface words */
  const ui = {
    start: ['Begin', 'Bắt đầu'], resume: ['Continue', 'Chơi tiếp'], sheet: ['One-page résumé', 'Lý lịch một trang'], press: ['Press Enter, or tap', 'Nhấn Enter hoặc chạm'],
    role: ['Master’s student, builder of study tools, games and models', 'Học viên thạc sĩ, làm công cụ học tập, trò chơi và mô hình AI'],
    back: ['Back', 'Trở về'], open: ['Open', 'Mở'], enter: ['Enter', 'Vào màn'], config: ['Settings', 'Cài đặt'], choose: ['Choose', 'Chọn'], source: ['Source', 'Mã nguồn'], next: ['Next quest', 'Nhiệm vụ kế'], copy: ['Copy address', 'Chép địa chỉ'], copied: ['Address copied', 'Đã chép địa chỉ'],
    bond: ['Bond', 'Gắn kết'], bondUp: ['Our bond has grown: {n} of {all}', 'Mối gắn kết sâu thêm: {n} trên {all}'],
    main: ['Main quests', 'Nhiệm vụ chính'], sideq: ['Side quests', 'Nhiệm vụ phụ'], used: ['Used in', 'Đã dùng trong'], virtues: ['Virtues, out of 5', 'Phẩm chất, thang 5'],
    askQuests: ['Which one do you want to open?', 'Bạn muốn mở dự án nào?'], askArch: ['Which role do you need?', 'Bạn cần vai nào?'], askCal: ['When did I last sit down to code?', 'Lần gần nhất tôi ngồi viết mã là khi nào?'], askBonds: ['Where should we talk?', 'Mình nói chuyện ở đâu?'], askJournal: ['What would you like to know?', 'Bạn muốn biết điều gì?'], askTrial: ['Who should step forward?', 'Ai sẽ bước lên?'],
    demoWorld: ['Click the land to drop a meteor', 'Bấm lên mặt đất để giáng thiên thạch'], newWorld: ['New world', 'Thế giới mới'], shots: ['Pictures', 'Hình ảnh'], shot: ['Picture', 'Ảnh'], tryIt: ['Try it', 'Chơi thử'], demoVoice: ['Pick an emotion. This wave is drawn, not measured.', 'Chọn một cảm xúc. Sóng này là hình vẽ, không phải số đo.'],
    emotions: [['Neutral', 'Bình thường'], ['Calm', 'Điềm tĩnh'], ['Happy', 'Vui'], ['Sad', 'Buồn'], ['Angry', 'Giận'], ['Fearful', 'Sợ'], ['Disgust', 'Ghê'], ['Surprised', 'Bất ngờ']],
    contributions: ['contributions', 'đóng góp'], quiet: ['A quiet day.', 'Một ngày yên tĩnh.'], worked: ['A day with work in it.', 'Một ngày có làm việc.'], bestDay: ['The busiest day of the year.', 'Ngày bận nhất trong năm.'], todayIs: ['Not here yet.', 'Ngày này chưa tới.'],
    year: ['Past year', 'Một năm qua'], streak: ['Longest streak', 'Chuỗi dài nhất'], repos: ['Repositories', 'Kho mã'], tongues: ['Languages', 'Ngôn ngữ'], days: ['days', 'ngày'], prevM: ['Earlier month', 'Tháng trước'], nextM: ['Later month', 'Tháng sau'], updated: ['GitHub data as of {d}', 'Số liệu GitHub ngày {d}'],
    resolve: ['Resolve', 'Ý chí'], weakTo: ['Weak point', 'Điểm yếu'], unknown: ['unknown', 'chưa rõ'], aim: ['Press when the rings meet', 'Bấm khi hai vòng chạm nhau'], perfect: ['Perfect', 'Hoàn hảo'], good: ['Good', 'Tốt'], miss: ['Late', 'Lệch nhịp'], weak: ['Weak point!', 'Trúng điểm yếu!'],
    stunned: ['{foe} loses its turn.', '{foe} mất lượt.'], hits: ['{foe} strikes back: −{n} resolve.', '{foe} đánh trả: −{n} ý chí.'], sees: ['{foe} is weak to the {who}.', '{foe} sợ {who}.'], falls: ['{foe} falls. You catch your breath: +{n} resolve.', '{foe} gục ngã. Bạn lấy lại hơi: +{n} ý chí.'], appears: ['{foe} appears.', '{foe} xuất hiện.'],
    won: ['The road is clear', 'Đường đã thông'], wonText: ['Three problems, three ways to solve them. The next one could be yours.', 'Ba vấn đề, ba cách giải. Vấn đề tiếp theo có thể là của bạn.'], turns: ['turns', 'lượt'], best: ['Best', 'Kỷ lục'], again: ['Fight again', 'Đánh lại'], write: ['Write to me', 'Viết cho tôi'], lost: ['Out of resolve', 'Cạn ý chí'], lostText: ['It happens before every release. Try once more?', 'Trước mỗi lần ra mắt đều thế cả. Thử lại nhé?'], leave: ['Leave', 'Rời trận'],
    end1: ['Finis', 'Finis'], end2: ['coronat opus', 'coronat opus'], endText: ['“The end crowns the work.” You have seen every corner of this place. Thank you for walking it with me.', '“Kết thúc là vương miện của công việc.” Bạn đã đi qua mọi góc của nơi này. Cảm ơn vì đã đi cùng tôi.'], endBack: ['Return to the menu', 'Về lại menu'],
    lang: ['Language', 'Ngôn ngữ'], sound: ['Sound effects', 'Tiếng động'], music: ['Music', 'Nhạc nền'], still: ['Less motion', 'Giảm chuyển động'], forget: ['Erase my progress', 'Xóa tiến trình'], done: ['Done', 'Xong'], erased: ['Progress erased', 'Đã xóa tiến trình'], keys: ['Arrow keys move, Enter chooses, Esc goes back. A gamepad works too.', 'Phím mũi tên để dời, Enter để chọn, Esc để trở về. Tay cầm cũng dùng được.'],
    print: ['Print or save as PDF', 'In hoặc lưu PDF'], play: ['Play the game version', 'Chơi bản trò chơi'], about: ['About', 'Giới thiệu'], projects: ['Projects', 'Dự án'], skills: ['Skills', 'Kỹ năng'], study: ['Education and research', 'Học vấn và nghiên cứu'], contact: ['Contact', 'Liên hệ'],
    study1: ['Master’s student, University of Salento, Lecce, Italy', 'Học viên thạc sĩ, Đại học Salento, Lecce, nước Ý'], study2: ['Faculty of Information Technology, Hanoi University (FIT HANU), Viet Nam', 'Khoa Công nghệ Thông tin, Đại học Hà Nội (FIT HANU), Việt Nam'], study3: ['Student research 2026: speech emotion recognition, team No. 10', 'Nghiên cứu khoa học sinh viên 2026: nhận diện cảm xúc giọng nói, nhóm 10'],
    bio: ['I’m a master’s student at the University of Salento. I build study tools, experiment with speech emotion recognition, and design things from models and games to a whole project.', 'Tôi là học viên thạc sĩ ở Đại học Salento. Tôi làm công cụ học tập, thử nghiệm nhận diện cảm xúc qua giọng nói, và thiết kế đủ thứ, từ mô hình, trò chơi đến trọn một dự án.'],
    credit: ['Interface inspired by role-playing game menus. A personal work, not affiliated with any game company.', 'Giao diện lấy cảm hứng từ menu game nhập vai. Tác phẩm cá nhân, không liên quan tới hãng game nào.'],
    ledger: { journal: [['Now in', 'Đang ở'], 'Lecce'], archetypes: [['Skills', 'Kỹ năng'], '16'], quests: [['Projects', 'Dự án'], '10'], trial: [['Foes', 'Đối thủ'], '3'], calendar: [['This year', 'Năm nay'], '?'], bonds: [['Ways to reach me', 'Cách liên lạc'], '4'] },
  };

  /* a snapshot, shown until the live numbers arrive */
  const live = { today: '2026-12-28', repositories: 17, stars: 27, followers: 6, contributions: 413, streak: 18, longest_streak: 18, languages: [['JavaScript', 49.9], ['Kotlin', 25.9], ['CSS', 7.1], ['Python', 7.0]],
    days: { '2026-04-06': 2, '2026-05-12': 1, '2026-05-24': 6, '2026-06-08': 2, '2026-06-22': 3, '2026-06-24': 2, '2026-06-29': 1, '2026-12-10': 27, '2026-12-11': 39, '2026-12-12': 72, '2026-12-13': 32, '2026-12-14': 7, '2026-12-15': 4, '2026-12-16': 19, '2026-12-17': 12, '2026-12-18': 10, '2026-12-19': 2, '2026-12-20': 8, '2026-12-21': 17, '2026-12-22': 7, '2026-12-23': 37, '2026-12-24': 12, '2026-12-25': 41, '2026-12-26': 39, '2026-12-27': 11 } };
  const liveURL = 'https://raw.githubusercontent.com/Frost1412/Frost1412/main/preview/source/mf/live.json';
  return { me, menu, talk, quests, side, classes, virtues, foes, moves, ui, live, liveURL };
})();
