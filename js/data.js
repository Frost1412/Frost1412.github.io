/* All the words and facts of the site. Every text is [English, Tiếng Việt]; edit here and every screen follows. */
const DATA = (() => {
  const GH = 'https://github.com/Frost1412';
  const me = {
    name: 'Kaiser Kim', handle: '@Frost1412', mail: 'Nguyenkimdinh1412@gmail.com',
    links: [
      { id: 'mail', name: ['Email', 'Email'], url: 'mailto:Nguyenkimdinh1412@gmail.com', role: ['Fastest', 'Nhanh nhất'], show: 'Nguyenkimdinh1412@gmail.com', say: ['Work, research, or a question about any project here.', 'Công việc, nghiên cứu, hay câu hỏi về bất kỳ dự án nào ở đây.'] },
      { id: 'github', name: ['GitHub', 'GitHub'], url: GH, role: ['Code', 'Mã nguồn'], show: 'github.com/Frost1412', say: ['The source of nearly everything on this site lives here.', 'Mã nguồn của gần như mọi thứ trên trang này đều nằm ở đây.'] },
      { id: 'instagram', name: ['Instagram', 'Instagram'], url: 'https://www.instagram.com/_kdinh.qrqw_/', role: ['Life', 'Đời thường'], show: '@_kdinh.qrqw_', say: ['The days between two commits.', 'Những ngày nằm giữa hai lần commit.'] },
      { id: 'facebook', name: ['Facebook', 'Facebook'], url: 'https://www.facebook.com/CallmeKimDinh', role: ['Friends', 'Bạn bè'], show: 'CallmeKimDinh', say: ['Easiest if you are in Viet Nam.', 'Tiện nhất nếu bạn ở Việt Nam.'] },
    ],
  };

  /* the fan menu: id, hue, word, passing thought, and what the ledger says about it */
  const menu = [
    { id: 'journal', hue: '#BB66D1', word: ['Journal', 'Hành trình'], sub: ['Who is this?', 'Người này là ai'] },
    { id: 'quests', hue: '#F4224A', word: ['Quests', 'Nhiệm vụ'], sub: ['What I have built', 'Những thứ đã làm ra'] },
    { id: 'archetypes', hue: '#DD409E', word: ['Archetypes', 'Nguyên mẫu'], sub: ['What I fight with', 'Tôi chiến đấu bằng gì'] },
    { id: 'trial', hue: '#FB5500', word: ['Trial', 'Thử thách'], sub: ['Fight beside me', 'Đánh cùng tôi một trận'] },
    { id: 'bonds', hue: '#37AC7B', word: ['Bonds', 'Kết nối'], sub: ['Say something', 'Nói gì đó đi'] },
  ];

  /* the narration, scene by scene. *Words between stars* take the accent colour */
  const film = {
    role: ['I raise worlds out of code, and teach machines to listen to people.', 'Tôi dựng những thế giới bằng mã nguồn, và dạy cho cỗ máy biết lắng nghe con người.'],
    awake: ['You looked long enough to see me.', 'Ngươi đã nhìn đủ lâu để thấy ta.'], press: ['Portrait of Kaiser Kim', 'Chân dung Kaiser Kim'],
    begin: ['Raise the curtain', 'Kéo màn lên'], hint: ['Scroll to begin', 'Cuộn để bắt đầu'],
    vow: ['A résumé can only tell you *what I did.* So I raised a *whole world* instead, for you to walk through and see *how I work.*', 'Một bản lý lịch chỉ kể được rằng tôi *đã làm gì.* Vậy nên tôi dựng hẳn *một thế giới,* để bạn tự mình bước vào, và thấy tôi *làm việc ra sao.*'],
    km: ['kilometres, as the crow flies', 'cây số, tính theo đường chim bay'],
    road: [
      { big: ['Hanoi', 'Hà Nội'], head: ['Where the fire was lit', 'Nơi ngọn lửa được nhóm lên'], text: ['Faculty of Information Technology, Hanoi University. Programming, data structures, and a long war against bugs that refused to die.', 'Khoa Công nghệ Thông tin, Đại học Hà Nội. Những môn lập trình, cấu trúc dữ liệu, và cuộc chiến dài hơi với đám bọ không chịu chết.'], at: '21.03° N  105.85° E' },
      { big: ['Eight voices', 'Tám sắc giọng'], head: ['Teaching a machine to hear sorrow', 'Dạy cho cỗ máy nghe ra nỗi buồn'], text: ['With research team No. 10, in 2026, we fine-tuned Wav2Vec2 until it could tell eight emotions apart from nothing but the sound of a voice.', 'Cùng nhóm nghiên cứu số 10, năm 2026, chúng tôi tinh chỉnh Wav2Vec2 cho tới khi nó phân biệt được tám cảm xúc mà chỉ cần nghe một giọng nói.'], at: 'Wav2Vec2 · RAVDESS' },
      { big: ['Lecce', 'Lecce'], head: ['Under golden baroque stone', 'Dưới những phiến đá baroque vàng óng'], text: ['University of Salento, in the far south of Italy. Here I read for my master’s, and go on building: study tools, games, models, each one carried from the first idea to the screen under your hand.', 'Đại học Salento, tận cùng miền nam nước Ý. Ở đây tôi học thạc sĩ và vẫn không ngừng dựng xây: công cụ học tập, trò chơi, mô hình, món nào cũng đi trọn từ ý tưởng đầu tiên tới màn hình dưới tay bạn.'], at: '40.35° N  18.17° E' },
    ],
    five: ['Six works, six worlds with laws of their own. Behind every door, something has already begun to move.', 'Sáu công trình, sáu thế giới mang luật lệ riêng. Sau mỗi cánh cửa, có thứ gì đó đã bắt đầu cựa mình.'],
    isle: [
      ['In the beginning there was sea, there was land, and *four small fires.*', 'Thuở đầu chỉ có biển, có đất, và *bốn đốm lửa nhỏ.*'],
      ['Then they raised villages, married, traded, betrayed one another and *marched to war.* Nobody gave the order.', 'Rồi họ dựng làng, kết duyên, buôn bán, phản bội nhau và *kéo quân ra trận.* Chẳng cần ai ra lệnh.'],
      ['Every face, every roof, every hammer blow and melody is *born from code.* Not one library was called.', 'Từng gương mặt, từng mái ngói, từng tiếng búa và giai điệu đều *sinh ra từ mã nguồn.* Không mượn một thư viện nào.'],
      ['A day there lasts *108 seconds.* Night has fallen, and the village is still awake. It is waiting for its god.', 'Một ngày ở đó dài *108 giây.* Đêm đã xuống, mà ngôi làng vẫn thức. Nó đang đợi vị thần của mình.'],
    ],
    tale: {
      codex: { one: ['A royal study, built for one master’s degree', 'Thư phòng hoàng gia, dựng riêng cho một kỳ học thạc sĩ'], text: ['Cast in a PDF, a stack of slides, a page of formulas. Gemini reads them all and distils the theory worth keeping, then sets up to fifty questions, each with its worked answer. The library itself rests on your own machine.', 'Thả vào đó một tập PDF, một chồng slide, một trang chi chít công thức. Gemini đọc hết, chắt ra phần lý thuyết đáng nhớ, rồi đặt tới năm mươi câu hỏi, câu nào cũng kèm lời giải. Còn kho sách thì nằm yên trên chính máy của bạn.'], num: ['questions, drawn from your own pages', 'câu hỏi, rút ra từ chính trang sách của bạn'] },
      finance: { one: ['Sổ Ký Sự: a whole purse held by a single number', 'Sổ Ký Sự: giữ cả túi tiền bằng một con số'], text: ['Open it and see one number: what you can still spend today. The ledger minds the rest. It splits bills among friends, keeps several currencies, and catches Apple Pay payments from an iPhone through a Google Sheet you own. No signal? It keeps on writing. Made with Duo.', 'Mở ra là thấy ngay một con số: hôm nay còn tiêu được bao nhiêu. Phần còn lại cứ để cuốn sổ lo. Nó chia hóa đơn với bạn bè, giữ nhiều loại tiền, và đón giao dịch Apple Pay từ iPhone qua Google Sheet của chính bạn. Mất mạng ư? Nó vẫn chép tiếp. Làm cùng Duo.'], num: ['left to spend today (sample data)', 'còn được tiêu hôm nay (số liệu mẫu)'] },
      vox: { one: ['The machine that hears what the words leave out', 'Cỗ máy nghe được điều mà câu chữ bỏ quên'], text: ['Wav2Vec2, tempered on 1,440 recordings by 24 actors, learned to part eight emotions by sound alone. Student research, 2026, Hanoi University.', 'Wav2Vec2, tôi luyện qua 1.440 bản ghi của 24 diễn viên, học cách tách bạch tám cảm xúc chỉ bằng âm thanh. Nghiên cứu khoa học sinh viên 2026, Đại học Hà Nội.'], num: ['The wave is an illustration, not a measurement', 'Sóng này là hình minh họa, không phải số đo'] },
      masterpets: { one: ['A museum where the masterpieces still breathe', 'Viện bảo tàng nơi kiệt tác vẫn còn thở'], text: ['The works of art in here are cracked, ill-tempered and very much alive. Take up a brush, mend them beside your friends and your pets, and watch them open their eyes. Deeper in, five giants wait to be set free. A co-op game on Roblox, in English and Vietnamese.', 'Những tác phẩm trong này nứt vỡ, cáu kỉnh, và vẫn đang sống. Hãy cầm cọ lên, cùng bạn bè và bầy thú chữa lành cho chúng, rồi nhìn chúng mở mắt. Sâu bên trong, năm người khổng lồ đang đợi được giải thoát. Game chơi chung trên Roblox, bằng tiếng Anh và tiếng Việt.'], num: [[15, ['artworks', 'tác phẩm']], [140, ['pets', 'thú cưng']], [5, ['halls', 'gian sảnh']], [5, ['giants', 'người khổng lồ']]] },
      maestro: { one: ['A radio station with an audience of one: you', 'Đài phát thanh chỉ có một thính giả: bạn'], text: ['It reads your listening history to learn your taste, lays out five songs, then lifts its voice to carry you from one to the next, in English or Vietnamese. Should the AI fall silent, more than thirty spare lines stand ready to hold the air.', 'Nó đọc lịch sử nghe để hiểu gu của bạn, xếp sẵn năm bài, rồi cất giọng dẫn bạn từ bài này sang bài kế, bằng tiếng Anh hoặc tiếng Việt. Lỡ khi AI im tiếng, hơn ba mươi câu dẫn dự phòng vẫn đứng chờ để giữ sóng.'], num: ['On air', 'Đang phát sóng'] },
    },
    lanes: ['The smaller paths', 'Những lối rẽ nhỏ'], lanesText: ['Where the hand was trained and the blade was tested.', 'Nơi luyện tay nghề và thử lửa lưỡi kiếm.'],
    hearts: [
      ['Writes the program itself, one function after another, until it can stand on its own feet.', 'Tự tay viết nên chương trình, từng hàm một, cho tới khi nó đứng vững trên đôi chân mình.'],
      ['Teaches the machine to listen, and calls the signal out of a raw and restless wave.', 'Dạy cho cỗ máy biết lắng nghe, gọi tín hiệu hiện ra từ làn sóng thô còn đang cuộn xiết.'],
      ['Takes an idea that lives only in the head, and forges it into something you can open.', 'Lấy một ý tưởng còn nằm trong đầu, rèn nó thành thứ bạn cầm lên và mở ra được.'],
    ],
    five5: ['Five virtues, scored by my own hand', 'Năm phẩm chất, tự tay chấm điểm'],
    last: ['The road stops here. *The story does not.*', 'Con đường dừng lại ở đây. *Câu chuyện thì chưa.*'], lastText: ['An offer, a line of research, or one question about something you just saw: write, and I will answer.', 'Một công việc, một đề tài nghiên cứu, hay chỉ một câu hỏi về thứ bạn vừa thấy: cứ viết, tôi sẽ trả lời.'],
  };

  const quests = [
    {
      id: 'rinascita', kind: ['Flagship', 'Chủ lực'], name: 'Re.Rinascita', lang: 'JavaScript', img: ['q-rinascita.webp', 'q-rinascita-2.webp'],
      one: ['A god game that runs in your browser.', 'Game đấng tạo hóa chạy ngay trong trình duyệt.'],
      text: ['Shape the land, plant forests, drop meteors. Four peoples do the rest: they build villages, marry, trade, betray each other and go to war. Every face, roof, hammer blow and melody is made by code.', 'Bạn nặn đất, gieo rừng, giáng thiên thạch. Bốn chủng tộc tự lo phần còn lại: dựng làng, kết duyên, buôn bán, phản bội và gây chiến. Từng gương mặt, mái ngói, tiếng búa và giai điệu đều do mã nguồn tạo ra.'],
      tech: ['JavaScript', 'HTML5 Canvas', 'Web Audio', 'GitHub Pages'], links: [[['Play it now', 'Chơi ngay'], 'https://frost1412.github.io/Re.Rinascita/'], [['Source', 'Mã nguồn'], GH + '/Re.Rinascita']],
    },
    {
      id: 'codex', kind: ['Main', 'Chính'], name: 'Codex Regia', lang: 'Python', img: ['q-codex.webp'],
      one: ['The study room I built for my master’s.', 'Thư phòng tôi dựng cho kỳ học thạc sĩ.'],
      text: ['Write lessons in Markdown and LaTeX, drop in your own PDFs and slides, then get tested. Gemini turns a file into theory notes and questions with worked answers. The library stays on your computer.', 'Soạn bài bằng Markdown và LaTeX, thả PDF hay slide của mình vào rồi tự khảo. Gemini biến tài liệu thành phần ôn lý thuyết và câu hỏi có lời giải. Kho bài nằm trên máy của bạn.'],
      tech: ['Python', 'Flask', 'JavaScript', 'MathJax', 'Gemini API'], links: [[['Source', 'Mã nguồn'], GH + '/Legacy_In_Lecce']],
    },
    {
      id: 'finance', kind: ['Main', 'Chính'], name: 'Finance__sync', lang: 'Kotlin', img: ['q-finance.webp', 'q-finance-2.webp', 'q-finance-3.webp'],
      one: ['Sổ Ký Sự, a spending journal for Android.', 'Sổ Ký Sự, sổ chi tiêu cho Android.'],
      text: ['One number tells you what you can still spend today. It works offline, splits bills with friends, holds several currencies, and picks up Apple Pay payments from an iPhone through a Google Sheet you own. Made with Duo.', 'Một con số cho biết hôm nay còn tiêu được bao nhiêu. App chạy ngoại tuyến, chia hóa đơn với bạn bè, giữ nhiều loại tiền, và nhận giao dịch Apple Pay từ iPhone qua Google Sheet của chính bạn. Làm cùng Duo.'],
      tech: ['Kotlin', 'Jetpack Compose', 'Material 3', 'Room', 'Apps Script'], links: [[['Download APK', 'Tải APK'], GH + '/finance__sync/releases/latest'], [['Source', 'Mã nguồn'], GH + '/finance__sync']],
    },
    {
      id: 'vox', kind: ['Research', 'Nghiên cứu'], name: 'Vox Animae', lang: 'Python', img: [],
      one: ['A model that hears emotion in a voice.', 'Mô hình nghe ra cảm xúc trong giọng nói.'],
      text: ['Wav2Vec2, fine-tuned on the RAVDESS recordings, with full evaluation scripts and a Streamlit demo that cuts long audio into overlapping chunks. Student research 2026, team No. 10, Faculty of IT, Hanoi University.', 'Wav2Vec2 tinh chỉnh trên bộ ghi âm RAVDESS, kèm bộ mã đánh giá đầy đủ và bản demo Streamlit biết cắt âm thanh dài thành các đoạn gối nhau. Nghiên cứu khoa học sinh viên 2026, nhóm 10, khoa CNTT, Đại học Hà Nội.'],
      tech: ['PyTorch', 'Transformers', 'Librosa', 'scikit-learn', 'Streamlit'], links: [[['Source', 'Mã nguồn'], GH + '/NCKH_2026_FITHANU']],
    },
    {
      id: 'masterpets', kind: ['Game', 'Trò chơi'], name: 'Masterpets', lang: 'Luau', img: ['q-masterpets.webp'],
      one: ['Hatch & Restore: a co-op game on Roblox.', 'Hatch & Restore: game chơi chung trên Roblox.'],
      text: ['Repair broken art with your pets, free giant bosses and wake up a living museum: 15 artworks, 140 pets, 5 halls, 5 giants, up to 16 players on one server. Playable in English and Vietnamese, on phone, tablet and computer.', 'Cùng bầy thú chữa lành tác phẩm vỡ, giải thoát trùm khổng lồ và đánh thức một bảo tàng sống: 15 tác phẩm, 140 thú cưng, 5 gian sảnh, 5 người khổng lồ, tối đa 16 người một máy chủ. Chơi bằng tiếng Anh và tiếng Việt, trên điện thoại, máy tính bảng và máy tính.'],
      tech: ['Luau', 'Roblox Studio', 'Game design'], links: [[['Play on Roblox', 'Chơi trên Roblox'], 'https://www.roblox.com/games/131104003978193/Masterpets-Hatch-Restore']],
    },
    {
      id: 'maestro', kind: ['Main', 'Chính'], name: 'MaestroPulse', lang: 'Python', img: ['q-maestro.webp'],
      one: ['An AI host for a radio of one.', 'Người dẫn AI cho đài phát thanh một thính giả.'],
      text: ['It learns your taste from your listening history, picks the next five songs, then speaks one or two sentences that carry you from this song to the next, in English or Vietnamese.', 'Nó học gu nhạc từ lịch sử nghe của bạn, chọn năm bài kế tiếp, rồi nói một hai câu dẫn từ bài này sang bài sau, bằng tiếng Anh hoặc tiếng Việt.'],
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
      skills: [['Python', 'codex vox maestro'], ['Java', ''], ['JavaScript', 'rinascita codex maestro'], ['Kotlin', 'finance'], ['HTML5, CSS3', 'rinascita codex maestro'], ['Luau (Roblox)', 'masterpets']], note: ['Coursework: programming, data structures', 'Môn lập trình, cấu trúc dữ liệu'] },
    { id: 'mage', name: ['The Mage', 'Pháp Sư'], role: ['Machine learning', 'Học máy'], icon: 'star', say: ['Teaches machines to listen.', 'Dạy cho máy biết lắng nghe.'],
      skills: [['PyTorch', 'vox'], ['Hugging Face', 'vox'], ['Librosa', 'vox'], ['scikit-learn', 'vox'], ['Pandas, NumPy', 'vox']] },
    { id: 'artificer', name: ['The Artificer', 'Thợ Máy'], role: ['Apps and tools', 'Ứng dụng, công cụ'], icon: 'gear', say: ['Turns the idea into something you can open.', 'Biến ý tưởng thành thứ bạn mở ra dùng được.'],
      skills: [['Flask', 'codex maestro'], ['Streamlit', 'vox'], ['Gemini API', 'codex maestro'], ['MathJax', 'codex'], ['Jetpack Compose', 'finance'], ['Git, GitHub', 'rinascita codex finance vox maestro']] },
  ];
  const virtues = [[['Wisdom', 'Trí tuệ'], 'AI / ML', 5], [['Imagination', 'Tưởng tượng'], 'Game', 5], [['Courage', 'Can đảm'], 'Web', 4], [['Eloquence', 'Biểu đạt'], 'UI', 5], [['Tolerance', 'Bền bỉ'], 'DSA', 4]];

  const foes = [
    { id: 'bug', name: ['The Bug', 'Con Bọ'], hp: 90, weak: 'scholar', hit: 18, line: ['It worked yesterday. Nobody touched anything.', 'Hôm qua vẫn chạy. Không ai đụng gì cả.'] },
    { id: 'noise', name: ['The Noise', 'Tạp Âm'], hp: 120, weak: 'mage', hit: 23, line: ['A thousand voices, and not one of them clear.', 'Ngàn giọng nói, không giọng nào rõ lời.'] },
    { id: 'deadline', name: ['The Deadline', 'Hạn Chót'], hp: 150, weak: 'artificer', hit: 28, line: ['It has been getting closer this whole time.', 'Nãy giờ nó vẫn đang tới gần.'] },
  ];
  const moves = {
    scholar: { word: ['Scholar', 'Học Giả'], act: ['Refactor', 'Viết lại mã'], did: ['Clean code, one function at a time.', 'Mã sạch, từng hàm một.'] },
    mage: { word: ['Mage', 'Pháp Sư'], act: ['Fine-tune', 'Tinh chỉnh mô hình'], did: ['The model finds the signal.', 'Mô hình tìm ra tín hiệu.'] },
    artificer: { word: ['Artificer', 'Thợ Máy'], act: ['Automate', 'Tự động hóa'], did: ['The tool does the rest overnight.', 'Công cụ lo nốt phần còn lại qua đêm.'] },
    observe: { word: ['Observe', 'Quan sát'], act: ['Read the logs', 'Đọc log'], did: ['', ''] },
  };

  /* small interface words */
  const ui = {
    go: [['vi', 'Nhấp để tiếp tục', 'Chạm để tiếp tục'], ['en', 'Click to continue', 'Tap to continue'], ['it', 'Clicca per continuare', 'Tocca per continuare']],
    sheet: ['One-page résumé', 'Lý lịch một trang'], menu: ['Menu', 'Menu'], chapters: ['Chapters', 'Các chương'], on: ['on', 'bật'], off: ['off', 'tắt'],
    role: ['Master’s student, builder of study tools, games and models', 'Học viên thạc sĩ, làm công cụ học tập, trò chơi và mô hình AI'],
    back: ['Back', 'Trở về'], config: ['Settings', 'Cài đặt'], copy: ['Copy address', 'Chép địa chỉ'], copied: ['Address copied', 'Đã chép địa chỉ'],
    bond: ['Seen', 'Đã xem'],
    
    gate: ['Three wardens hold this gate: a bug, a storm of noise and a deadline. Each one falls to a single way of working. Choose your role, strike the moment the two rings meet, and guard on the same beat.', 'Ba kẻ canh giữ cánh cổng này: con bọ, cơn bão tạp âm và hạn chót. Mỗi kẻ chỉ gục ngã trước đúng một cách làm việc. Hãy chọn vai, ra đòn đúng lúc hai vòng tròn chạm nhau, rồi đỡ đòn cũng theo nhịp ấy.'], fight: ['Draw your blade', 'Rút kiếm'],
    askTrial: ['Who should step forward?', 'Ai sẽ bước lên?'], settled: ['settlements', 'nơi định cư'],
    demoWorld: ['Click the land to drop a meteor', 'Bấm lên mặt đất để giáng thiên thạch'], newWorld: ['New world', 'Thế giới mới'],
    emotions: [['Neutral', 'Bình thường'], ['Calm', 'Điềm tĩnh'], ['Happy', 'Vui'], ['Sad', 'Buồn'], ['Angry', 'Giận'], ['Fearful', 'Sợ'], ['Disgust', 'Ghê'], ['Surprised', 'Bất ngờ']],
    resolve: ['Resolve', 'Ý chí'], weakTo: ['Weak point', 'Điểm yếu'], unknown: ['unknown', 'chưa rõ'], aim: ['Press when the rings meet', 'Bấm khi hai vòng chạm nhau'], perfect: ['Perfect', 'Hoàn hảo'], good: ['Good', 'Tốt'], miss: ['Late', 'Lệch nhịp'], weak: ['Weak point!', 'Trúng điểm yếu!'],
    focus: ['Focus', 'Dồn lực'], fuse: ['Three as one', 'Ba vai hợp nhất'], tell: ['{foe} gathers its strength. Press when the rings meet to guard.', '{foe} đang lấy đà. Bấm khi hai vòng chạm nhau để đỡ.'], half: ['You guarded half of it.', 'Bạn đã đỡ được một nửa.'], parry: ['Parried!', 'Đỡ trọn!'], parried: ['Not a scratch. Your focus rises.', 'Không một vết xước. Bạn dồn thêm một nấc lực.'], fell: ['{foe} falls.', '{foe} gục ngã.'], rank: ['Rank', 'Hạng'],
    stunned: ['{foe} loses its turn.', '{foe} mất lượt.'], hits: ['{foe} strikes back: −{n} resolve.', '{foe} đánh trả: −{n} ý chí.'], sees: ['{foe} is weak to the {who}.', '{foe} sợ {who}.'], falls: ['{foe} falls. You catch your breath: +{n} resolve.', '{foe} gục ngã. Bạn lấy lại hơi: +{n} ý chí.'], appears: ['{foe} appears.', '{foe} xuất hiện.'],
    won: ['The road is clear', 'Đường đã thông'], wonText: ['Three problems, three ways to solve them. The next one could be yours.', 'Ba vấn đề, ba cách giải. Vấn đề tiếp theo có thể là của bạn.'], turns: ['turns', 'lượt'], best: ['Best', 'Kỷ lục'], again: ['Fight again', 'Đánh lại'], write: ['Write to me', 'Viết cho tôi'], lost: ['Out of resolve', 'Cạn ý chí'], lostText: ['It happens before every release. Try once more?', 'Trước mỗi lần ra mắt đều thế cả. Thử lại nhé?'], leave: ['Leave', 'Rời trận'],
    endText: ['“The end crowns the work.” Thank you for walking the whole road with me.', '“Kết thúc là vương miện của công việc.” Cảm ơn bạn đã đi cùng tôi hết chặng đường.'], endBack: ['Back to the start', 'Về lại đầu trang'],
    music: ['Music', 'Nhạc nền'], noSong: ['The music could not be loaded', 'Không tải được nhạc'],
    lang: ['Language', 'Ngôn ngữ'], sound: ['Sound effects', 'Tiếng động'], still: ['Less motion', 'Giảm chuyển động'], forget: ['Erase my progress', 'Xóa tiến trình'], done: ['Done', 'Xong'], erased: ['Progress erased', 'Đã xóa tiến trình'], keys: ['Esc opens and closes the menu, M plays and pauses the music. A gamepad works too.', 'Esc để mở và đóng menu, M để bật tắt nhạc nền. Tay cầm cũng dùng được.'],
    print: ['Print or save as PDF', 'In hoặc lưu PDF'], play: ['Back to the portfolio', 'Về trang portfolio'], about: ['About', 'Giới thiệu'], projects: ['Projects', 'Dự án'], skills: ['Skills', 'Kỹ năng'], study: ['Education and research', 'Học vấn và nghiên cứu'], 
    study1: ['Master’s student, University of Salento, Lecce, Italy', 'Học viên thạc sĩ, Đại học Salento, Lecce, nước Ý'], study2: ['Faculty of Information Technology, Hanoi University (FIT HANU), Viet Nam', 'Khoa Công nghệ Thông tin, Đại học Hà Nội (FIT HANU), Việt Nam'], study3: ['Student research 2026: speech emotion recognition, team No. 10', 'Nghiên cứu khoa học sinh viên 2026: nhận diện cảm xúc giọng nói, nhóm 10'],
    bio: ['I’m a master’s student at the University of Salento. I build study tools, experiment with speech emotion recognition, and design things from models and games to a whole project.', 'Tôi là học viên thạc sĩ ở Đại học Salento. Tôi làm công cụ học tập, thử nghiệm nhận diện cảm xúc qua giọng nói, và thiết kế đủ thứ, từ mô hình, trò chơi đến trọn một dự án.'],
    credit: ['Interface inspired by role-playing game menus. A personal work, not affiliated with any game company. The music, “Per aspera”, was written for this site.', 'Giao diện lấy cảm hứng từ menu game nhập vai. Tác phẩm cá nhân, không liên quan tới hãng game nào. Bản nhạc “Per aspera” được viết riêng cho trang này.'],
    ledger: { journal: [['Now in', 'Đang ở'], 'Lecce'], archetypes: [['Skills', 'Kỹ năng'], '16'], quests: [['Projects', 'Dự án'], '10'], trial: [['Foes', 'Đối thủ'], '3'], bonds: [['Ways to reach me', 'Cách liên lạc'], '4'] },
  };

  return { me, menu, film, quests, side, classes, virtues, foes, moves, ui };
})();
