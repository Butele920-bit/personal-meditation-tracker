// Language support: English / 中文. Loaded before app.js.
(() => {
  const saved = localStorage.getItem('dailyPath.lang');
  const LANG = saved || ((navigator.language || '').toLowerCase().startsWith('zh') ? 'zh' : 'en');
  const LOC = LANG === 'zh' ? 'zh-CN' : undefined;

  const ZH = {
    // header & tabs
    'My Daily Path': '我的每日之路', 'day streak': '天连续', 'Days in a row with a diary, mood or meditation': '连续记录日记、心情或冥想的天数',
    'Today': '今天', 'Diary': '日记', 'Mood': '心情', 'Meditate': '冥想', 'History': '历史',
    // today
    'Another one': '换一句', '＋ My own words': '＋ 我自己的话', 'Words that push me to work hard…': '激励我努力的话…',
    'Who said it (optional)': '是谁说的（可选）', 'Save': '保存', 'Me': '我',
    "Today's check-in": '今日打卡', "Write today's diary": '写今天的日记', 'Record how I feel': '记录我的心情', 'Meditate a little': '冥想一会儿', 'Open': '打开',
    '📖 Memories': '📖 回忆', "Today's one goal": '今天最重要的一件事', 'The most important thing I will do today…': '今天我一定要完成的事…', 'Done!': '完成！',
    'Daily habits': '每日习惯', 'Edit': '编辑', 'Done': '完成', 'New habit, e.g. 🏃 Exercise': '新习惯，例如 🏃 运动', 'Add': '添加',
    'Tap ✕ to remove a habit. Past records are kept.': '点 ✕ 删除习惯，以前的记录会保留。', 'Add a habit you want to build.': '添加一个你想养成的习惯。',
    '💧 Drink water': '💧 喝水', '🏃 Exercise': '🏃 运动', '📖 Read': '📖 阅读', '😴 Sleep early': '😴 早睡',
    'diary days': '天写了日记', 'minutes meditated': '分钟冥想', 'mood this week': '本周心情',
    // diary
    'What did I do today?': '今天我做了什么？', 'Work, study, people I met, small wins…': '工作、学习、见到的人、小小的成就…',
    'Write about this': '就写这个', 'Another idea': '换一个', 'What do I want to say?': '我想说什么？',
    'Thoughts, worries, hopes, lessons, gratitude…': '想法、担心、希望、收获、感恩…', "One thing I'm grateful for": '今天感恩的一件事',
    'Saves automatically as you type.': '输入时自动保存。', 'Saved ✓': '已保存 ✓', 'Saves automatically': '自动保存', 'words': '字',
    '🎤 Speak': '🎤 说话', '■ Stop': '■ 停止', 'Please allow the microphone to use voice input.': '请允许使用麦克风才能语音输入。',
    // mood
    'How do I feel?': '我感觉怎么样？', "What's behind it? (pick any)": '为什么会这样？（可多选）', 'A note about my feeling': '关于心情的小记录',
    'Why do I feel this way?': '我为什么会有这种感觉？', 'Energy:': '精力：', 'Energy': '精力',
    'Mood & energy trend': '心情和精力趋势', 'Most common feelings (30 days)': '最常见的感受（30 天）', 'Last 30 days': '最近 30 天', 'Tap a day to open it.': '点某一天可以打开。',
    'Record your mood for a few days and your trend will appear here.': '记录几天心情后，趋势图会出现在这里。', 'No feelings picked yet.': '还没有选择感受。',
    'Awful': '很糟', 'Low': '低落', 'Okay': '一般', 'Good': '不错', 'Great': '很棒',
    'Calm': '平静', 'Happy': '开心', 'Grateful': '感恩', 'Motivated': '有干劲', 'Proud': '自豪', 'Loved': '被爱', 'Tired': '疲惫',
    'Stressed': '有压力', 'Anxious': '焦虑', 'Sad': '难过', 'Angry': '生气', 'Lonely': '孤独', 'Bored': '无聊', 'Confused': '迷茫',
    // meditate
    'Meditation timer': '冥想计时器', 'min': '分钟', 'Set': '设定', 'Start': '开始', 'Reset': '重置', 'Pause': '暂停', 'Resume': '继续',
    'Background sound:': '背景声音：', 'Gentle bell every 5 minutes': '每 5 分钟轻轻响一次铃', 'Breathing guide (in 4s · out 6s)': '呼吸引导（吸气 4 秒 · 呼气 6 秒）',
    'Bell at start & end': '开始和结束时响铃', 'Recent sessions': '最近的冥想', 'Breathe in…': '吸气…', 'Breathe out…': '呼气…', 'Well done 🙏': '做得好 🙏',
    'No sessions yet — try 3 minutes today.': '还没有冥想记录——今天试试 3 分钟吧。',
    'Silence': '安静', '🌧 Rain': '🌧 雨声', '🌊 Ocean': '🌊 海浪', '🌫 Soft noise': '🌫 柔和白噪音', '🔔 Singing bowl': '🔔 颂钵',
    'How do you feel now?': '现在感觉怎么样？', 'A few words about this meditation (optional)': '写几句这次冥想的感受（可选）', 'Skip': '跳过',
    '🧘 Meditation stats': '🧘 冥想统计', 'sessions': '次冥想', 'total minutes': '总分钟', 'days in a row': '天连续冥想', 'Last 14 days (minutes)': '最近 14 天（分钟）',
    // history
    '📊 Weekly report': '📊 每周报告', 'Previous week': '上一周', 'Next week': '下一周', 'This week': '本周',
    'days with diary': '天写了日记', 'average mood': '平均心情', 'habits completed': '个习惯完成', 'daily goals done': '个目标完成', 'words written': '字',
    'Most common feeling:': '最常见的感受：',
    '🔥 Amazing week — you showed up almost every day!': '🔥 太棒了——这周你几乎每天都坚持了！',
    '💪 Strong week. Keep the rhythm going!': '💪 很不错的一周，保持这个节奏！',
    '🌱 Every day you show up counts. Try one more day next week.': '🌱 每一天的坚持都算数。下周再多坚持一天吧。',
    '✨ A fresh week — start with one small step today.': '✨ 新的一周——今天就迈出一小步。', 'No records this week.': '这周没有记录。',
    '📅 Calendar': '📅 月历', 'Previous month': '上个月', 'Next month': '下个月', 'Tap a day to read or write that day.': '点某一天可以查看或补写那天的日记。',
    'Past days': '过去的日子', 'Search diary…': '搜索日记…', 'Did:': '做了：', 'Thoughts:': '想法：', 'Grateful for:': '感恩：', 'Feeling:': '感受：',
    'Nothing here yet. Your story starts today.': '这里还没有内容。你的故事从今天开始。',
    'Backup': '备份', 'Your records are saved only in this browser on this device. Download a backup now and then so you never lose it.': '你的记录只保存在这台设备的浏览器里。记得时常下载备份，这样就不会丢失。',
    'Download backup': '下载备份', 'Restore backup': '恢复备份', 'Merge this backup into your current records?': '把这个备份合并到现在的记录里吗？',
    'Backup restored ✓': '备份已恢复 ✓', 'Sorry, that file could not be read.': '抱歉，无法读取这个文件。',
    // settings
    '⚙️ Settings': '⚙️ 设置', 'Language': '语言', 'Light or dark': '浅色或深色', 'Colour': '颜色', '🌗 Auto': '🌗 自动', '☀️ Light': '☀️ 浅色', '🌙 Dark': '🌙 深色',
    'PIN lock': '密码锁', 'New PIN (4–8 digits)': '新密码（4–8 位数字）', 'Set PIN': '设置密码', 'Change PIN': '修改密码', 'Remove PIN': '取消密码', 'Lock now': '立即锁定',
    '🔒 PIN is on. The site asks for it each time you open it.': '🔒 密码锁已开启，每次打开都需要输入密码。',
    'Add a PIN so others using this device can’t read your diary.': '设置密码，别人用这台设备时就看不到你的日记。',
    'Please use 4 to 8 digits.': '请输入 4 到 8 位数字。', 'Type the new PIN again to confirm:': '请再输入一次新密码：',
    'The PINs did not match. Try again.': '两次密码不一样，请重试。', 'PIN set ✓ Don’t forget it!': '密码已设置 ✓ 别忘了哦！', 'Remove the PIN lock?': '取消密码锁吗？',
    'Welcome back': '欢迎回来', 'Enter your PIN to open your diary': '输入密码打开你的日记', 'Unlock': '解锁', 'Forgot PIN?': '忘记密码？', 'Wrong PIN, try again': '密码错误，请再试一次',
    'Forgot your PIN?\n\nYou can remove the PIN, but for your privacy this also ERASES all records on this device. You can restore them afterwards from a backup file.\n\nErase everything and remove the PIN?':
      '忘记密码了？\n\n可以取消密码，但为了保护隐私，这会同时【删除】这台设备上的所有记录。之后可以用备份文件恢复。\n\n确定删除所有记录并取消密码吗？',
    // memories
    'One week ago': '一周前', 'One month ago': '一个月前', 'Three months ago': '三个月前', 'One year ago': '一年前', 'Read that day': '看那天的日记',
    // English check
    "📝 English check (IELTS)": "📝 英语批改（雅思标准）",
    "AI marks this day's diary with the IELTS writing criteria and lists what to improve, with Chinese explanations.": "AI 按雅思写作标准给这天的日记打分，并列出可以改进的地方，附中文解释。",
    "Check my writing": "批改我的日记",
    "Check again": "重新批改",
    "Checking… this can take up to a minute or two.": "正在批改…可能需要一两分钟。",
    "Free way: use any AI chat": "免费方式：用任何 AI 聊天工具",
    "Copy your diary with the marking instructions.": "复制日记和批改要求。",
    "Copy": "复制",
    "Copied ✓": "已复制 ✓",
    "Paste it into any AI chat, such as Claude, and send it.": "粘贴到任何 AI 聊天工具（例如 Claude）并发送。",
    "Copy the whole answer, paste it here, then tap Show my result.": "复制 AI 的完整回答，粘贴到下面，再点“显示结果”。",
    "Paste the AI's answer here…": "把 AI 的回答粘贴到这里…",
    "Show my result": "显示结果",
    "Automatic way: Claude API key": "自动方式：Claude API 密钥",
    "With a key, one tap does everything. You need an account with credit at platform.claude.com, and each check costs you a few US cents. The key is kept only in this browser and is not in your backup file.": "有了密钥，点一下就能自动批改。你需要在 platform.claude.com 有账户并充值，每次批改大约花费几美分。密钥只保存在这个浏览器里，不会放进备份文件。",
    "Save key": "保存密钥",
    "Remove key": "删除密钥",
    "🔑 Key saved in this browser.": "🔑 密钥已保存在这个浏览器里。",
    "No key saved.": "还没有保存密钥。",
    "That does not look like a Claude API key. It should start with sk-ant-": "这不像是 Claude API 密钥，应该以 sk-ant- 开头。",
    "Your diary is sent to an AI only when you ask for a check. The bands are an AI estimate, not an official IELTS score.": "只有在你要求批改时，日记才会发送给 AI。分数是 AI 的估计，不是雅思官方成绩。",
    "Write at least 20 English words first, then check.": "请先写至少 20 个英文单词，再批改。",
    "Choose a way below. The free way needs no key.": "请在下面选一种方式。免费方式不需要密钥。",
    "This key was not accepted. Please check it and save it again.": "这个密钥无效，请检查后重新保存。",
    "This key cannot be used here. Your account or region may not have access.": "这个密钥无法使用，你的账户或所在地区可能没有权限。",
    "Your Claude API account has no credit left.": "你的 Claude API 账户余额不足。",
    "The AI is busy. Please try again in a minute.": "AI 现在比较忙，请过一分钟再试。",
    "Could not connect. Check your internet and try again.": "无法连接，请检查网络后重试。",
    "The AI declined to mark this entry.": "AI 拒绝批改这篇日记。",
    "Could not read the AI's answer. Please try again, and copy the whole answer if you are pasting it.": "无法读取 AI 的回答，请重试。如果是粘贴的，请复制完整的回答。",
    "The check did not work:": "批改失败：",
    "Could not copy. Please allow clipboard access and try again.": "无法复制，请允许使用剪贴板后重试。",
    "Estimated band": "估计分数",
    "Ideas & development": "内容展开",
    "Coherence & cohesion": "连贯与衔接",
    "Vocabulary": "词汇",
    "Grammar": "语法",
    "My improvements": "我的改进清单",
    "fixed": "已改",
    "Use this fix": "采用修改",
    "Mark as done": "标记完成",
    "✓ Done": "✓ 已完成",
    "No mistakes found. Great writing!": "没有发现错误，写得很好！",
    "This text is no longer in your diary. You may have changed it already.": "日记里已经找不到这段文字，可能你已经改过了。",
    "You have changed the diary since this check. Check again for a new band.": "批改后你又修改了日记，可以重新批改看看新分数。",
    "grammar": "语法",
    "vocabulary": "词汇",
    "spelling": "拼写",
    "punctuation": "标点",
    "style": "表达",
    // footer
    'Install as app': '安装为应用', 'Day by day, a little better. 🌱': '每天进步一点点。🌱',
  };

  const ZH_QUOTES = [
    ['千里之行，始于足下。', '老子'],
    ['不积跬步，无以至千里；不积小流，无以成江海。', '荀子'],
    ['业精于勤，荒于嬉；行成于思，毁于随。', '韩愈'],
    ['天行健，君子以自强不息。', '《周易》'],
    ['锲而不舍，金石可镂。', '荀子'],
    ['宝剑锋从磨砺出，梅花香自苦寒来。', '古训'],
    ['少壮不努力，老大徒伤悲。', '《长歌行》'],
    ['路漫漫其修远兮，吾将上下而求索。', '屈原'],
    ['有志者，事竟成。', '《后汉书》'],
    ['一寸光阴一寸金，寸金难买寸光阴。', '谚语'],
    ['非淡泊无以明志，非宁静无以致远。', '诸葛亮'],
    ['知人者智，自知者明；胜人者有力，自胜者强。', '老子'],
    ['学而不思则罔，思而不学则殆。', '孔子'],
    ['吾日三省吾身。', '曾子'],
    ['博观而约取，厚积而薄发。', '苏轼'],
    ['合抱之木，生于毫末；九层之台，起于累土。', '老子'],
    ['绳锯木断，水滴石穿。', '罗大经'],
    ['知之者不如好之者，好之者不如乐之者。', '孔子'],
    ['种一棵树最好的时间是十年前，其次是现在。', '谚语'],
    ['你唯一的对手，是昨天的自己。', '佚名'],
    ['坚持不一定成功，但放弃一定失败。', '佚名'],
    ['慢慢来，比较快。', '佚名'],
    ['累了就学会休息，而不是放弃。', '佚名'],
    ['每天进步一点点，就是成功的开始。', '佚名'],
    ['行动是治愈焦虑最好的良药。', '佚名'],
    ['静下心来，答案自然会出现。', '佚名'],
    ['深呼吸。此刻的你，正在你该在的地方。', '佚名'],
    ['今天的努力，是明天的底气。', '佚名'],
    ['不要等待机会，而要创造机会。', '佚名'],
    ['心若安宁，处处皆是风景。', '佚名'],
    ['日日行，不怕千万里；常常做，不怕千万事。', '《格言联璧》'],
  ];

  const ZH_PROMPTS = [
    '今天什么事让我笑了？', '今天我学到了什么？', '今天什么事比较难？我是怎么面对的？',
    '今天谁帮助了我？或者我帮助了谁？', '这周我为什么感到自豪？', '我在担心什么？我能迈出哪一小步？',
    '如果明天是很棒的一天，我会做了什么？', '今天有什么想记住的事？',
    '今天什么让我累？什么让我充满能量？', '如果朋友过了我今天这样的一天，我会对他说什么？',
    '我想改进哪个习惯？为什么？', '今天哪里浪费了时间？明天怎么用得更好？',
    '我正在努力的目标是什么？离它还有多远？', '写下今天让我感到平静的一刻。',
    '我在期待什么？', '今天我做了什么，未来的自己会感谢我？',
    '有什么事我需要原谅自己？', '我想和谁多待一些时间？为什么？',
    '怎样让明天比今天好 1%？', '今天有什么让我惊讶的事？',
  ];

  const T = (s) => (LANG === 'zh' && ZH[s]) || s;
  // count Chinese characters one by one, other languages by words
  const countWords = (s) => {
    s = String(s || '');
    const cjk = (s.match(/[㐀-鿿]/g) || []).length;
    return cjk + s.replace(/[㐀-鿿]/g, ' ').split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
  };
  // translate the fixed text that is written in index.html
  const translatePage = () => {
    if (LANG !== 'zh') return;
    document.documentElement.lang = 'zh-CN';
    const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walk.nextNode()) nodes.push(walk.currentNode);
    nodes.forEach((n) => { const t = n.nodeValue.trim(); if (t && ZH[t]) n.nodeValue = n.nodeValue.replace(t, ZH[t]); });
    document.querySelectorAll('[placeholder],[title],[aria-label]').forEach((el) => {
      ['placeholder', 'title', 'aria-label'].forEach((a) => { const v = el.getAttribute(a); if (v && ZH[v]) el.setAttribute(a, ZH[v]); });
    });
    document.title = ZH['My Daily Path'];
  };
  const setLang = (l) => { localStorage.setItem('dailyPath.lang', l); location.reload(); };

  window.I18N = { LANG, LOC, T, countWords, translatePage, setLang, ZH_QUOTES, ZH_PROMPTS };
})();
