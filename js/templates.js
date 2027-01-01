/* Preset dictation templates. Original word selection and example sentences,
   organised by reference to the Education Bureau primary Chinese lexical
   list stages and the primary English curriculum wordlist stages/themes.
   NOT Education Bureau official material and not a copy of those lists.
   Chinese: [word, pinyin, jyutping, example]
   English: [word, phonetic, meaning, example, exampleZh] */
window.DWB_TEMPLATES = (function () {
  function zh(id, grade, theme, level, words) {
    return { id: id, subject: 'zh', stage: grade <= 3 ? 'KS1' : 'KS2', grade: 'P' + grade,
      theme: theme, level: level, title: 'P' + grade + ' 中文・' + theme, kind: 'edb-ref',
      words: words.map(function (w) { return { text: w[0], kind: 'zh', pinyin: w[1], jyutping: w[2], example: w[3], meaning: '', phonetic: '', exampleZh: '' }; }) };
  }
  function en(id, grade, theme, level, words) {
    return { id: id, subject: 'en', stage: grade <= 3 ? 'KS1' : 'KS2', grade: 'P' + grade,
      theme: theme, level: level, title: 'P' + grade + ' English・' + theme, kind: 'edb-ref',
      words: words.map(function (w) { return { text: w[0], kind: 'en', phonetic: w[1], meaning: w[2], example: w[3], exampleZh: w[4], pinyin: '', jyutping: '' }; }) };
  }
  function py(id, grade, theme, level, words) {
    var p = zh(id, grade, theme, level, words); p.subject = 'py';
    p.title = '普通話拼音・' + theme; return p;
  }
  var ZH = [
    zh('zh-p1-school',1,'學校生活','基礎',[
      ['學校','xuéxiào','hok6 haau6','我們在學校學習。'],['老師','lǎoshī','lou5 si1','老師教我們讀書。'],
      ['同學','tóngxué','tung4 hok6','我和同學一起玩。'],['書包','shūbāo','syu1 baau1','書包裏有課本。'],
      ['鉛筆','qiānbǐ','jyun4 bat1','我用鉛筆寫字。'],['橡皮','xiàngpí','zoeng6 pei4','橡皮可以擦走錯字。'],
      ['課室','kèshì','fo3 sat1','課室很整潔。'],['操場','cāochǎng','cou1 coeng4','我們在操場跑步。'],
      ['校服','xiàofú','haau6 fuk6','我穿整齊的校服。'],['功課','gōngkè','gung1 fo3','我先做完功課。']]),
    zh('zh-p1-family',1,'我的家庭','基礎',[
      ['爸爸','bàba','baa1 baa1','爸爸陪我看書。'],['媽媽','māma','maa1 maa1','媽媽煮飯給我們吃。'],
      ['哥哥','gēge','go1 go1','哥哥教我做功課。'],['姐姐','jiějie','ze2 ze2','姐姐唱歌很好聽。'],
      ['弟弟','dìdi','dai6 dai6','弟弟喜歡玩球。'],['妹妹','mèimei','mui6 mui6','妹妹畫了一幅畫。'],
      ['爺爺','yéye','je4 je4','爺爺在公園散步。'],['奶奶','nǎinai','naai5 naai5','奶奶講故事給我聽。'],
      ['家人','jiārén','gaa1 jan4','我愛我的家人。'],['回家','huíjiā','wui4 gaa1','放學後我們回家。']]),
    zh('zh-p1-nature',1,'大自然','基礎',[
      ['太陽','tàiyáng','taai3 joeng4','太陽出來了。'],['月亮','yuèliang','jyut6 loeng6','月亮又圓又亮。'],
      ['星星','xīngxing','sing1 sing1','星星在天上閃。'],['白雲','báiyún','baak6 wan4','白雲慢慢飄過。'],
      ['雨水','yǔshuǐ','jyu5 seoi2','雨水落在地上。'],['花朵','huāduǒ','faa1 do2','花朵開得很美。'],
      ['小草','xiǎocǎo','siu2 cou2','小草是綠色的。'],['大樹','dàshù','daai6 syu6','大樹下很涼快。'],
      ['小鳥','xiǎoniǎo','siu2 niu5','小鳥在唱歌。'],['金魚','jīnyú','gam1 jyu4','金魚在水中游。']]),
    zh('zh-p2-time',2,'時間日子','基礎',[
      ['早上','zǎoshang','zou2 soeng6','早上空氣清新。'],['中午','zhōngwǔ','zung1 ng5','中午我們吃午飯。'],
      ['晚上','wǎnshang','maan5 soeng6','晚上我們看星星。'],['今天','jīntiān','gam1 tin1','今天天氣很好。'],
      ['明天','míngtiān','ming4 tin1','明天我們去公園。'],['昨天','zuótiān','zok3 tin1','昨天下了一場雨。'],
      ['星期','xīngqī','sing1 kei4','一個星期有七天。'],['生日','shēngrì','saang1 jat6','生日那天很開心。'],
      ['假期','jiàqī','gaa3 kei4','假期我們去旅行。'],['時間','shíjiān','si4 gaan1','要珍惜時間。']]),
    zh('zh-p2-weather',2,'四季天氣','基礎',[
      ['春天','chūntiān','ceon1 tin1','春天花開了。'],['夏天','xiàtiān','haa6 tin1','夏天可以游泳。'],
      ['秋天','qiūtiān','cau1 tin1','秋天天氣涼快。'],['冬天','dōngtiān','dung1 tin1','冬天要穿厚衣服。'],
      ['天氣','tiānqì','tin1 hei3','今天天氣晴朗。'],['晴朗','qínglǎng','cing4 long5','晴朗的天空很藍。'],
      ['溫暖','wēnnuǎn','wan1 nyun5','陽光很溫暖。'],['涼快','liángkuai','loeng4 faai3','樹蔭下很涼快。'],
      ['寒冷','hánlěng','hon4 laang5','寒冷的冬天來了。'],['彩虹','cǎihóng','coi2 hung4','雨後出現彩虹。']]),
    zh('zh-p2-animals',2,'可愛動物','基礎',[
      ['小狗','xiǎogǒu','siu2 gau2','小狗搖着尾巴。'],['小貓','xiǎomāo','siu2 maau1','小貓在睡覺。'],
      ['兔子','tùzi','tou3 zi2','兔子跳得很高。'],['大象','dàxiàng','daai6 zoeng6','大象的鼻子很長。'],
      ['熊貓','xióngmāo','hung4 maau1','熊貓喜歡吃竹子。'],['蝴蝶','húdié','wu4 dip6','蝴蝶在花間飛。'],
      ['蜜蜂','mìfēng','mat6 fung1','蜜蜂採花蜜。'],['螞蟻','mǎyǐ','maa5 ngai5','螞蟻一起搬食物。'],
      ['烏龜','wūguī','wu1 gwai1','烏龜走得很慢。'],['猴子','hóuzi','hau4 zi2','猴子爬上大樹。']]),
    zh('zh-p3-character',3,'良好品格','進階',[
      ['誠實','chéngshí','sing4 sat6','我們要誠實待人。'],['善良','shànliáng','sin6 loeng4','她有一顆善良的心。'],
      ['禮貌','lǐmào','lai5 maau6','見到長輩要有禮貌。'],['尊重','zūnzhòng','zyun1 zung6','我們要尊重別人。'],
      ['幫助','bāngzhù','bong1 zo6','我幫助同學溫習。'],['分享','fēnxiǎng','fan1 hoeng2','分享玩具更開心。'],
      ['合作','hézuò','hap6 zok3','合作可以完成大事。'],['勇敢','yǒnggǎn','jung5 gam2','勇敢面對困難。'],
      ['認真','rènzhēn','jing6 zan1','認真聽老師講解。'],['耐心','nàixīn','noi6 sam1','耐心等待輪到自己。']]),
    zh('zh-p3-community',3,'社區生活','進階',[
      ['街道','jiēdào','gaai1 dou6','街道兩旁有商店。'],['公園','gōngyuán','gung1 jyun4','公園裏有遊樂場。'],
      ['市場','shìchǎng','si5 coeng4','媽媽到市場買菜。'],['醫院','yīyuàn','ji1 jyun2','醫生在醫院工作。'],
      ['圖書館','túshūguǎn','tou4 syu1 gun2','我在圖書館看書。'],['車站','chēzhàn','ce1 zaam6','車站在學校附近。'],
      ['鄰居','línjū','leon4 geoi1','鄰居互相照應。'],['社區','shèqū','se5 keoi1','我們愛護社區。'],
      ['義工','yìgōng','ji6 gung1','義工幫助有需要的人。'],['安全','ānquán','on1 cyun4','過馬路要注意安全。']]),
    zh('zh-p3-activity',3,'活動興趣','進階',[
      ['運動','yùndòng','wan6 dung6','運動令身體健康。'],['跑步','pǎobù','paau2 bou6','我每天跑步。'],
      ['游泳','yóuyǒng','jau4 wing6','游泳是很好的運動。'],['唱歌','chànggē','coeng3 go1','我們一起唱歌。'],
      ['跳舞','tiàowǔ','tiu3 mou5','她跳舞跳得很好。'],['畫畫','huàhuà','waak6 waa2','我喜歡畫畫。'],
      ['讀書','dúshū','duk6 syu1','讀書增長知識。'],['音樂','yīnyuè','jam1 ngok6','音樂令人放鬆。'],
      ['故事','gùshi','gu3 si6','這個故事很有趣。'],['比賽','bǐsài','bei2 coi3','比賽要公平。']]),
    zh('zh-p4-study',4,'學習態度','進階',[
      ['學習','xuéxí','hok6 zaap6','學習要持之以恆。'],['努力','nǔlì','nou5 lik6','努力就會有進步。'],
      ['專心','zhuānxīn','zyun1 sam1','專心聽講學得快。'],['溫習','wēnxí','wan1 zaap6','考試前要溫習。'],
      ['問題','wèntí','man6 tai4','有問題要發問。'],['答案','dá’àn','daap3 on3','仔細檢查答案。'],
      ['進步','jìnbù','zeon3 bou6','他的成績進步了。'],['成功','chénggōng','sing4 gung1','成功來自努力。'],
      ['失敗','shībài','sat1 baai6','失敗是成功之母。'],['堅持','jiānchí','gin1 ci4','堅持到底不放棄。']]),
    zh('zh-p4-environment',4,'自然環境','進階',[
      ['海洋','hǎiyáng','hoi2 joeng4','海洋孕育很多生物。'],['森林','sēnlín','sam1 lam4','森林是動物的家。'],
      ['河流','héliú','ho4 lau4','河流流向大海。'],['山嶺','shānlǐng','saan1 leng5','山嶺連綿起伏。'],
      ['環境','huánjìng','waan4 ging2','保護環境人人有責。'],['保護','bǎohù','bou2 wu6','我們要保護地球。'],
      ['回收','huíshōu','wui4 sau1','回收廢紙再造。'],['節約','jiéyuē','zit3 joek3','節約用水用電。'],
      ['污染','wūrǎn','wu1 jim5','污染傷害健康。'],['清新','qīngxīn','cing1 san1','山上空氣清新。']]),
    zh('zh-p4-people',4,'人物描寫','進階',[
      ['聰明','cōngming','cung1 ming4','聰明的孩子愛思考。'],['勤勞','qínláo','kan4 lou4','勤勞的人值得敬佩。'],
      ['活潑','huópō','wut6 put3','活潑的小朋友愛笑。'],['安靜','ānjìng','on1 zing6','圖書館裏很安靜。'],
      ['快樂','kuàilè','faai3 lok6','快樂的心情最重要。'],['友誼','yǒuyì','jau5 ji6','珍貴的友誼要珍惜。'],
      ['團結','tuánjié','tyun4 git3','團結就是力量。'],['信心','xìnxīn','seon3 sam1','對自己要有信心。'],
      ['創意','chuàngyì','cong3 ji3','創意令作品更出色。'],['責任','zérèn','zaak3 jam6','每個人都有責任。']]),
    zh('zh-p5-culture',5,'文化節日','挑戰',[
      ['節日','jiérì','zit3 jat6','節日大家聚在一起。'],['慶祝','qìngzhù','hing3 zuk1','我們慶祝新年。'],
      ['傳統','chuántǒng','cyun4 tung2','傳統文化要傳承。'],['文化','wénhuà','man4 faa3','認識不同文化。'],
      ['習俗','xísú','zaap6 zuk6','各地習俗各有特色。'],['團圓','tuányuán','tyun4 jyun4','中秋家人團圓。'],
      ['燈籠','dēnglong','dang1 lung4','燈籠高高掛起。'],['月餅','yuèbǐng','jyut6 beng2','中秋吃月餅。'],
      ['舞獅','wǔshī','mou5 si1','舞獅表演很熱鬧。'],['祝福','zhùfú','zuk1 fuk1','送上真摯的祝福。']]),
    zh('zh-p5-tech',5,'科技生活','挑戰',[
      ['科技','kējì','fo1 gei6','科技改變生活。'],['電腦','diànnǎo','din6 nou5','電腦幫助我們學習。'],
      ['網絡','wǎngluò','mong5 lok3','網絡資訊要查證。'],['資訊','zīxùn','zi1 seon3','資訊傳播很快。'],
      ['發明','fāmíng','faat3 ming4','發明解決生活問題。'],['發現','fāxiàn','faat3 jin6','科學家有新發現。'],
      ['探索','tànsuǒ','taam3 sok3','探索未知的世界。'],['想像','xiǎngxiàng','soeng2 zoeng6','想像力很重要。'],
      ['未來','wèilái','mei6 loi4','未來由我們創造。'],['夢想','mèngxiǎng','mung6 soeng2','追隨自己的夢想。']]),
    zh('zh-p5-feelings',5,'情感表達','挑戰',[
      ['希望','xīwàng','hei1 mong6','心中充滿希望。'],['感恩','gǎn’ēn','gam2 jan1','感恩父母的照顧。'],
      ['珍惜','zhēnxī','zan1 sik1','珍惜相處的時光。'],['思念','sīniàn','si1 nim6','思念遠方的朋友。'],
      ['鼓勵','gǔlì','gu2 lai6','一句鼓勵勝千言。'],['支持','zhīchí','zi1 ci4','家人給我支持。'],
      ['原諒','yuánliàng','jyun4 loeng6','學會原諒別人。'],['體諒','tǐliàng','tai2 loeng6','體諒別人的難處。'],
      ['關懷','guānhuái','gwaan1 waai4','關懷身邊的人。'],['溫暖','wēnnuǎn','wan1 nyun5','一句問候很溫暖。']]),
    zh('zh-p6-ideals',6,'理想責任','挑戰',[
      ['理想','lǐxiǎng','lei5 soeng2','為理想而努力。'],['目標','mùbiāo','muk6 biu1','訂立清晰目標。'],
      ['奮鬥','fèndòu','fan5 dau3','奮鬥不懈向前。'],['毅力','yìlì','ngai6 lik6','毅力克服困難。'],
      ['自律','zìlǜ','zi6 leot6','自律是成功關鍵。'],['獨立','dúlì','duk6 laap6','學會獨立思考。'],
      ['承擔','chéngdān','sing4 daam1','勇於承擔責任。'],['貢獻','gòngxiàn','gung3 hin3','為社會作貢獻。'],
      ['服務','fúwù','fuk6 mou6','服務他人最快樂。'],['成就','chéngjiù','sing4 zau6','成就來自堅持。']]),
    zh('zh-p6-society',6,'社會公民','挑戰',[
      ['社會','shèhuì','se5 wui6','社會需要互助。'],['公民','gōngmín','gung1 man4','做個好公民。'],
      ['法律','fǎlǜ','faat3 leot6','遵守法律守秩序。'],['秩序','zhìxù','dit6 zeoi6','排隊保持秩序。'],
      ['公平','gōngpíng','gung1 ping4','比賽要公平公正。'],['正義','zhèngyì','zing3 ji6','維護社會正義。'],
      ['自由','zìyóu','zi6 jau4','自由伴隨責任。'],['平等','píngděng','ping4 dang2','人人平等受尊重。'],
      ['合作','hézuò','hap6 zok3','合作共建社區。'],['和諧','héxié','wo4 haai4','和諧的校園生活。']]),
    zh('zh-p6-literary',6,'文學詞語','挑戰',[
      ['精彩','jīngcǎi','zing1 coi2','精彩的表演贏得掌聲。'],['優秀','yōuxiù','jau1 sau3','優秀的作品值得欣賞。'],
      ['燦爛','cànlàn','caan3 laan6','燦爛的陽光照大地。'],['耀眼','yàoyǎn','jiu6 ngaan5','耀眼的星光閃爍。'],
      ['寧靜','níngjìng','ning4 zing6','寧靜的夜晚很美。'],['遼闊','liáokuò','liu4 fut3','遼闊的草原一望無際。'],
      ['壯觀','zhuàngguān','zong3 gun1','壯觀的瀑布令人驚嘆。'],['珍貴','zhēnguì','zan1 gwai3','珍貴的回憶要保存。'],
      ['深刻','shēnkè','sam1 hak1','深刻的印象難忘。'],['難忘','nánwàng','naan4 mong4','難忘的一天。']])
  ];
  var EN = [
    en('en-p1-school',1,'School 學校','基礎',[
      ['school','/skuːl/','學校','We go to school by bus.','我們乘巴士上學。'],['teacher','/ˈtiːtʃə/','老師','Our teacher is kind.','老師很友善。'],
      ['book','/bʊk/','書','I read a book.','我看一本書。'],['pencil','/ˈpensəl/','鉛筆','Write with a pencil.','用鉛筆寫字。'],
      ['bag','/bæɡ/','書包','My bag is blue.','我的書包是藍色的。'],['desk','/desk/','書桌','Keep your desk tidy.','保持書桌整潔。'],
      ['chair','/tʃeə/','椅子','Sit on the chair.','坐在椅子上。'],['class','/klɑːs/','班級','Our class is happy.','我們班很快樂。'],
      ['friend','/frend/','朋友','She is my friend.','她是我的朋友。'],['play','/pleɪ/','玩耍','We play at recess.','小息我們玩耍。']]),
    en('en-p1-family',1,'Family 家庭','基礎',[
      ['father','/ˈfɑːðə/','爸爸','Father reads to me.','爸爸讀書給我聽。'],['mother','/ˈmʌðə/','媽媽','Mother cooks dinner.','媽媽煮晚餐。'],
      ['brother','/ˈbrʌðə/','兄弟','My brother is tall.','我哥哥很高。'],['sister','/ˈsɪstə/','姐妹','My sister sings well.','我姐姐唱歌好聽。'],
      ['baby','/ˈbeɪbi/','嬰兒','The baby is sleeping.','嬰兒在睡覺。'],['family','/ˈfæməli/','家庭','I love my family.','我愛我的家庭。'],
      ['home','/həʊm/','家','We go home at five.','我們五時回家。'],['love','/lʌv/','愛','I love my parents.','我愛父母。'],
      ['happy','/ˈhæpi/','快樂的','We are happy.','我們很快樂。'],['kind','/kaɪnd/','友善的','Be kind to others.','對別人友善。']]),
    en('en-p2-food',2,'Food 食物','基礎',[
      ['apple','/ˈæpəl/','蘋果','I eat an apple.','我吃一個蘋果。'],['banana','/bəˈnɑːnə/','香蕉','The monkey likes bananas.','猴子喜歡香蕉。'],
      ['bread','/bred/','麵包','Bread for breakfast.','早餐吃麵包。'],['rice','/raɪs/','米飯','We eat rice at dinner.','晚餐吃米飯。'],
      ['milk','/mɪlk/','牛奶','Drink milk every day.','每天喝牛奶。'],['water','/ˈwɔːtə/','水','Drink more water.','多喝水。'],
      ['cake','/keɪk/','蛋糕','The cake is sweet.','蛋糕很甜。'],['egg','/eɡ/','雞蛋','I eat an egg.','我吃一隻雞蛋。'],
      ['fish','/fɪʃ/','魚','Fish is healthy.','魚有益健康。'],['fruit','/fruːt/','水果','Fruit is good for us.','水果對我們有益。']]),
    en('en-p2-animals',2,'Animals 動物','基礎',[
      ['cat','/kæt/','貓','The cat sleeps.','貓在睡覺。'],['dog','/dɒɡ/','狗','My dog runs fast.','我的狗跑得快。'],
      ['bird','/bɜːd/','鳥','The bird sings.','鳥兒唱歌。'],['rabbit','/ˈræbɪt/','兔子','The rabbit jumps.','兔子跳躍。'],
      ['elephant','/ˈelɪfənt/','大象','The elephant is big.','大象很大。'],['monkey','/ˈmʌŋki/','猴子','The monkey climbs trees.','猴子爬樹。'],
      ['panda','/ˈpændə/','熊貓','The panda eats bamboo.','熊貓吃竹子。'],['butterfly','/ˈbʌtəflaɪ/','蝴蝶','A butterfly flies.','蝴蝶飛翔。'],
      ['turtle','/ˈtɜːtəl/','烏龜','The turtle walks slowly.','烏龜走得慢。'],['animal','/ˈænɪməl/','動物','Be kind to animals.','善待動物。']]),
    en('en-p3-body',3,'Body 身體','進階',[
      ['head','/hed/','頭','Touch your head.','摸摸你的頭。'],['eye','/aɪ/','眼睛','Close your eyes.','閉上眼睛。'],
      ['ear','/ɪə/','耳朵','Listen with your ears.','用耳朵聆聽。'],['nose','/nəʊz/','鼻子','Smell with your nose.','用鼻子聞。'],
      ['mouth','/maʊθ/','口','Open your mouth.','張開口。'],['hand','/hænd/','手','Wash your hands.','洗手。'],
      ['foot','/fʊt/','腳','My foot hurts.','我的腳痛。'],['hair','/heə/','頭髮','Her hair is long.','她頭髮很長。'],
      ['tooth','/tuːθ/','牙齒','Brush your teeth.','刷牙。'],['heart','/hɑːt/','心臟','My heart beats fast.','我心跳很快。']]),
    en('en-p3-time',3,'Time 時間','進階',[
      ['morning','/ˈmɔːnɪŋ/','早上','Good morning.','早安。'],['afternoon','/ˌɑːftəˈnuːn/','下午','We play in the afternoon.','下午我們玩耍。'],
      ['evening','/ˈiːvnɪŋ/','傍晚','Dinner in the evening.','傍晚吃晚餐。'],['night','/naɪt/','夜晚','Stars shine at night.','夜晚星星閃爍。'],
      ['today','/təˈdeɪ/','今天','Today is sunny.','今天晴朗。'],['tomorrow','/təˈmɒrəʊ/','明天','See you tomorrow.','明天見。'],
      ['yesterday','/ˈjestədeɪ/','昨天','It rained yesterday.','昨天下雨。'],['weekend','/ˌwiːkˈend/','週末','Weekend is fun.','週末真好玩。'],
      ['holiday','/ˈhɒlədeɪ/','假期','We travel on holiday.','假期去旅行。'],['birthday','/ˈbɜːθdeɪ/','生日','Happy birthday.','生日快樂。']]),
    en('en-p4-weather',4,'Weather 天氣','進階',[
      ['weather','/ˈweðə/','天氣','The weather is fine.','天氣很好。'],['sunny','/ˈsʌni/','晴朗的','It is sunny today.','今天晴朗。'],
      ['rainy','/ˈreɪni/','下雨的','Rainy days are wet.','雨天很潮濕。'],['cloudy','/ˈklaʊdi/','多雲的','It is cloudy.','天陰多雲。'],
      ['windy','/ˈwɪndi/','大風的','Windy days blow leaves.','大風吹落葉。'],['cold','/kəʊld/','寒冷的','Winter is cold.','冬天寒冷。'],
      ['warm','/wɔːm/','溫暖的','Spring is warm.','春天溫暖。'],['rainbow','/ˈreɪnbəʊ/','彩虹','A rainbow after rain.','雨後彩虹。'],
      ['season','/ˈsiːzən/','季節','Four seasons a year.','一年四季。'],['storm','/stɔːm/','暴風雨','A storm is coming.','暴風雨來了。']]),
    en('en-p4-jobs',4,'Jobs 職業','進階',[
      ['doctor','/ˈdɒktə/','醫生','The doctor helps sick people.','醫生幫助病人。'],['nurse','/nɜːs/','護士','The nurse is caring.','護士很關懷。'],
      ['farmer','/ˈfɑːmə/','農夫','The farmer grows rice.','農夫種稻。'],['driver','/ˈdraɪvə/','司機','The driver drives a bus.','司機駕巴士。'],
      ['cook','/kʊk/','廚師','The cook makes soup.','廚師煮湯。'],['singer','/ˈsɪŋə/','歌手','The singer sings beautifully.','歌手唱得動聽。'],
      ['artist','/ˈɑːtɪst/','藝術家','The artist paints pictures.','藝術家畫畫。'],['firefighter','/ˈfaɪəfaɪtə/','消防員','Firefighters put out fires.','消防員滅火。'],
      ['policeman','/pəˈliːsmən/','警察','The policeman keeps us safe.','警察保護我們。'],['worker','/ˈwɜːkə/','工人','Workers build houses.','工人建屋。']]),
    en('en-p5-places',5,'Places 地方','挑戰',[
      ['library','/ˈlaɪbrəri/','圖書館','Read in the library.','在圖書館看書。'],['hospital','/ˈhɒspɪtəl/','醫院','Go to hospital when sick.','病了去醫院。'],
      ['market','/ˈmɑːkɪt/','市場','Buy food at the market.','在市場買食物。'],['station','/ˈsteɪʃən/','車站','Wait at the station.','在車站等候。'],
      ['village','/ˈvɪlɪdʒ/','鄉村','Grandma lives in a village.','祖母住鄉村。'],['mountain','/ˈmaʊntɪn/','山','Climb the mountain.','爬山。'],
      ['river','/ˈrɪvə/','河流','The river is long.','河流很長。'],['forest','/ˈfɒrɪst/','森林','Animals live in the forest.','動物住森林。'],
      ['museum','/mjuˈziːəm/','博物館','Visit the museum.','參觀博物館。'],['airport','/ˈeəpɔːt/','機場','Planes fly from the airport.','飛機由機場起飛。']]),
    en('en-p5-nature',5,'Nature 自然','挑戰',[
      ['environment','/ɪnˈvaɪrənmənt/','環境','Protect the environment.','保護環境。'],['recycle','/ˌriːˈsaɪkəl/','回收','Recycle paper.','回收紙張。'],
      ['pollution','/pəˈluːʃən/','污染','Pollution harms health.','污染傷害健康。'],['energy','/ˈenədʒi/','能源','Save energy.','節約能源。'],
      ['planet','/ˈplænɪt/','行星','Earth is our planet.','地球是我們的行星。'],['ocean','/ˈəʊʃən/','海洋','The ocean is vast.','海洋廣闊。'],
      ['climate','/ˈklaɪmət/','氣候','Climate is changing.','氣候在變化。'],['volunteer','/ˌvɒlənˈtɪə/','義工','Volunteers help others.','義工幫助別人。'],
      ['community','/kəˈmjuːnəti/','社區','Help our community.','幫助社區。'],['future','/ˈfjuːtʃə/','未來','Plan for the future.','為未來計劃。']]),
    en('en-p6-character',6,'Character 品格','挑戰',[
      ['brave','/breɪv/','勇敢的','Be brave.','要勇敢。'],['honest','/ˈɒnɪst/','誠實的','Be honest.','要誠實。'],
      ['generous','/ˈdʒenərəs/','慷慨的','Share generously.','樂於分享。'],['polite','/pəˈlaɪt/','有禮貌的','Be polite.','要有禮貌。'],
      ['patient','/ˈpeɪʃənt/','有耐心的','Be patient.','要有耐心。'],['confident','/ˈkɒnfɪdənt/','有信心的','Feel confident.','有信心。'],
      ['creative','/kriˈeɪtɪv/','有創意的','Creative ideas.','創意想法。'],['responsible','/rɪˈspɒnsəbəl/','負責任的','Be responsible.','要負責任。'],
      ['important','/ɪmˈpɔːtənt/','重要的','Sleep is important.','睡眠重要。'],['excellent','/ˈeksələnt/','優秀的','Excellent work.','做得優秀。']]),
    en('en-p6-study',6,'Study 學習','挑戰',[
      ['learn','/lɜːn/','學習','Learn every day.','每天學習。'],['practice','/ˈpræktɪs/','練習','Practice makes perfect.','熟能生巧。'],
      ['remember','/rɪˈmembə/','記得','Remember your book.','記得帶書。'],['question','/ˈkwestʃən/','問題','Ask questions.','發問。'],
      ['answer','/ˈɑːnsə/','答案','Check the answer.','檢查答案。'],['difficult','/ˈdɪfɪkəlt/','困難的','Hard but possible.','困難但做得到。'],
      ['knowledge','/ˈnɒlɪdʒ/','知識','Knowledge is power.','知識就是力量。'],['success','/səkˈses/','成功','Success needs effort.','成功需努力。'],
      ['dream','/driːm/','夢想','Follow your dream.','追隨夢想。'],['believe','/bɪˈliːv/','相信','Believe in yourself.','相信自己。']])
  ];
  var PY = [
    py('py-initials',2,'聲母練習','基礎',[
      ['爸爸','bàba','baa1 baa1','爸爸陪我看書。'],['朋友','péngyou','pang4 jau5','朋友一起玩。'],
      ['媽媽','māma','maa1 maa1','媽媽煮飯。'],['飛機','fēijī','fei1 gei1','飛機在天上飛。'],
      ['大樹','dàshù','daai6 syu6','大樹下乘涼。'],['太陽','tàiyáng','taai3 joeng4','太陽出來了。'],
      ['你好','nǐhǎo','nei5 hou2','你好嗎？'],['老師','lǎoshī','lou5 si1','老師教我們。'],
      ['哥哥','gēge','go1 go1','哥哥很高。'],['開心','kāixīn','hoi1 sam1','今天很開心。']]),
    py('py-initials2',3,'聲母進階 zh ch sh r','進階',[
      ['中國','Zhōngguó','zung1 gwok3','中國很大。'],['吃飯','chīfàn','hek3 faan6','我們吃飯。'],
      ['書包','shūbāo','syu1 baau1','書包很重。'],['熱鬧','rènao','jit6 naau6','街市很熱鬧。'],
      ['早上','zǎoshang','zou2 soeng6','早上好。'],['草地','cǎodì','cou2 dei6','草地是綠色。'],
      ['唱歌','chànggē','coeng3 go1','一起唱歌。'],['知道','zhīdào','zi1 dou6','我知道答案。'],
      ['生日','shēngrì','saang1 jat6','生日快樂。'],['認識','rènshi','jing6 sik1','認識新朋友。']]),
    py('py-finals',3,'韻母練習','進階',[
      ['花朵','huāduǒ','faa1 do2','花朵很美。'],['月亮','yuèliang','jyut6 loeng6','月亮很圓。'],
      ['學校','xuéxiào','hok6 haau6','學校很大。'],['快樂','kuàilè','faai3 lok6','快樂學習。'],
      ['溫暖','wēnnuǎn','wan1 nyun5','陽光溫暖。'],['朋友','péngyou','pang4 jau5','好朋友。'],
      ['星星','xīngxing','sing1 sing1','星星閃爍。'],['海洋','hǎiyáng','hoi2 joeng4','海洋廣闊。'],
      ['音樂','yīnyuè','jam1 ngok6','聽音樂。'],['旅遊','lǚyóu','leoi5 jau4','去旅遊。']]),
    py('py-tones12',4,'聲調一二聲','進階',[
      ['春天','chūntiān','ceon1 tin1','春天花開。'],['學習','xuéxí','hok6 zaap6','努力學習。'],
      ['星星','xīngxing','sing1 sing1','星星閃。'],['學校','xuéxiào','hok6 haau6','去學校。'],
      ['花園','huāyuán','faa1 jyun4','花園很美。'],['同學','tóngxué','tung4 hok6','同學一起。'],
      ['山峰','shānfēng','saan1 fung1','山峰高。'],['河流','héliú','ho4 lau4','河流長。'],
      ['清新','qīngxīn','cing1 san1','空氣清新。'],['團結','tuánjié','tyun4 git3','團結合作。']]),
    py('py-tones34',5,'聲調三四聲','挑戰',[
      ['努力','nǔlì','nou5 lik6','努力學習。'],['勇敢','yǒnggǎn','jung5 gam2','勇敢面對。'],
      ['美麗','měilì','mei5 lai6','美麗的花。'],['快樂','kuàilè','faai3 lok6','快樂成長。'],
      ['希望','xīwàng','hei1 mong6','充滿希望。'],['夢想','mèngxiǎng','mung6 soeng2','追隨夢想。'],
      ['禮貌','lǐmào','lai5 maau6','有禮貌。'],['尊重','zūnzhòng','zyun1 zung6','尊重別人。'],
      ['理想','lǐxiǎng','lei5 soeng2','理想目標。'],['責任','zérèn','zaak3 jam6','承擔責任。']]),
    py('py-ks2',6,'KS2 拼音默書','挑戰',[
      ['環境','huánjìng','waan4 ging2','保護環境。'],['文化','wénhuà','man4 faa3','認識文化。'],
      ['探索','tànsuǒ','taam3 sok3','探索世界。'],['創意','chuàngyì','cong3 ji3','創意無限。'],
      ['毅力','yìlì','ngai6 lik6','毅力堅持。'],['自律','zìlǜ','zi6 leot6','自律學習。'],
      ['和諧','héxié','wo4 haai4','和諧校園。'],['燦爛','cànlàn','caan3 laan6','燦爛陽光。'],
      ['遼闊','liáokuò','liu4 fut3','遼闊草原。'],['珍貴','zhēnguì','zan1 gwai3','珍貴回憶。']])
  ];
  /* v1.0.6 expansion: more lessons per grade, local themes, sentence packs.
     Original selection/examples, EDB-stage reference only. */
  var ZH2 = [
    zh('zh-p1-colours',1,'顏色形狀','基礎',[
      ['紅色','hóngsè','hung4 sik1','紅色花很美。'],['藍色','lánsè','laam4 sik1','藍色天空。'],
      ['綠色','lǜsè','luk6 sik1','綠色樹葉。'],['黃色','huángsè','wong4 sik1','黃色香蕉。'],
      ['圓形','yuánxíng','jyun4 jing4','圓形月亮。'],['方形','fāngxíng','fong1 jing4','方形盒子。'],
      ['大小','dàxiǎo','daai6 siu2','比一比大小。'],['長短','chángduǎn','coeng4 dyun2','繩子有長短。'],
      ['顏色','yánsè','ngaan4 sik1','我喜歡這顏色。'],['圖畫','túhuà','tou4 waa2','畫一幅圖畫。']]),
    zh('zh-p1-body',1,'身體動作','基礎',[
      ['眼睛','yǎnjing','ngaan5 zing1','眼睛看東西。'],['耳朵','ěrduo','ji5 do2','耳朵聽聲音。'],
      ['嘴巴','zuǐba','zeoi2 baa1','嘴巴說話。'],['雙手','shuāngshǒu','soeng1 sau2','雙手拍掌。'],
      ['走路','zǒulù','zau2 lou6','慢慢走路。'],['跑步','pǎobù','paau2 bou6','去操場跑步。'],
      ['跳繩','tiàoshéng','tiu3 sing2','一起跳繩。'],['洗手','xǐshǒu','sai2 sau2','吃飯前洗手。'],
      ['刷牙','shuāyá','caat3 ngaa4','早晚刷牙。'],['睡覺','shuìjiào','seoi6 gaau3','早點睡覺。']]),
    zh('zh-p1-festival',1,'節日快樂','基礎',[
      ['新年','xīnnián','san1 nin4','新年快樂。'],['紅包','hóngbāo','hung4 baau1','收到紅包。'],
      ['月餅','yuèbǐng','jyut6 beng2','中秋吃月餅。'],['燈籠','dēnglong','dang1 lung4','提著燈籠。'],
      ['聖誕','shèngdàn','sing3 daan3','聖誕快樂。'],['禮物','lǐwù','lai5 mat6','收到禮物。'],
      ['生日','shēngrì','saang1 jat6','生日蛋糕。'],['蛋糕','dàngāo','daan6 gou1','吃蛋糕。'],
      ['快樂','kuàilè','faai3 lok6','快樂唱歌。'],['祝福','zhùfú','zuk1 fuk1','送上祝福。']]),
    zh('zh-p2-transport',2,'交通出行','基礎',[
      ['巴士','bāshì','baa1 si6','乘巴士上學。'],['地鐵','dìtiě','dei6 tit3','坐地鐵回家。'],
      ['渡輪','dùlún','dou6 leon4','渡輪過海。'],['電車','diànchē','din6 ce1','電車慢慢行。'],
      ['馬路','mǎlù','maa5 lou6','過馬路小心。'],['紅綠燈','hónglǜdēng','hung4 luk6 dang1','看紅綠燈。'],
      ['車站','chēzhàn','ce1 zaam6','在車站等車。'],['安全','ānquán','on1 cyun4','注意安全。'],
      ['乘客','chéngkè','sing4 haak3','乘客上車。'],['司機','sījī','si1 gei1','司機開車。']]),
    zh('zh-p2-community',2,'社區人物','進階',[
      ['鄰居','línjū','leon4 geoi1','鄰居很友善。'],['街市','jiēshì','gaai1 si5','去街市買菜。'],
      ['公園','gōngyuán','gung1 jyun2','公園玩耍。'],['圖書館','túshūguǎn','tou4 syu1 gun2','去圖書館看書。'],
      ['醫院','yīyuàn','ji1 jyun2','醫院看病。'],['警察','jǐngchá','ging2 caat3','警察幫忙。'],
      ['消防員','xiāofángyuán','siu1 fong4 jyun4','消防員救火。'],['郵差','yóuchāi','jau4 caai1','郵差送信。'],
      ['清潔','qīngjié','cing1 git3','保持清潔。'],['幫助','bāngzhù','bong1 zo6','幫助別人。']]),
    zh('zh-p2-festival',2,'節日習俗','進階',[
      ['農曆','nónglì','nung4 lik6','農曆新年。'],['春聯','chūnlián','ceon1 lyun4','貼春聯。'],
      ['拜年','bàinián','baai3 nin4','去拜年。'],['團圓','tuányuán','tyun4 jyun4','一家團圓。'],
      ['賞月','shǎngyuè','soeng2 jyut6','中秋賞月。'],['龍舟','lóngzhōu','lung4 zau1','划龍舟。'],
      ['粽子','zòngzi','zung2 zi2','吃粽子。'],['清明','qīngmíng','cing1 ming4','清明掃墓。'],
      ['重陽','chóngyáng','cung4 joeng4','重陽登高。'],['習俗','xísú','zaap6 zuk6','認識習俗。']]),
    zh('zh-p3-animals',3,'動物世界','進階',[
      ['熊貓','xióngmāo','hung4 maau1','熊貓吃竹子。'],['海豚','hǎitún','hoi2 tyun4','海豚游泳。'],
      ['蝴蝶','húdié','wu4 dip6','蝴蝶飛舞。'],['蜜蜂','mìfēng','mat6 fung1','蜜蜂採蜜。'],
      ['烏龜','wūguī','wu1 gwai1','烏龜慢慢爬。'],['老虎','lǎohǔ','lou5 fu2','老虎很威風。'],
      ['大象','dàxiàng','daai6 zoeng6','大象鼻子長。'],['猴子','hóuzi','hau4 zi2','猴子爬樹。'],
      ['保護','bǎohù','bou2 wu6','保護動物。'],['棲息','qīxī','cai1 sik1','動物棲息地。']]),
    zh('zh-p3-green',3,'環保生活','進階',[
      ['回收','huíshōu','wui4 sau1','回收膠樽。'],['節約','jiéyuē','zit3 joek3','節約用水。'],
      ['垃圾','lājī','laap6 saap3','垃圾分類。'],['分類','fēnlèi','fan1 leoi6','分類回收。'],
      ['種植','zhòngzhí','zung3 zik6','種植樹苗。'],['空氣','kōngqì','hung1 hei3','空氣清新。'],
      ['海洋','hǎiyáng','hoi2 joeng4','保護海洋。'],['節能','jiénéng','zit3 nang4','節能減排。'],
      ['重用','chóngyòng','cung4 jung6','重用袋子。'],['珍惜','zhēnxī','zan1 sik1','珍惜資源。']]),
    zh('zh-p3-reading',3,'閱讀故事','進階',[
      ['故事','gùshi','gu3 si6','聽故事。'],['圖書','túshū','tou4 syu1','看圖書。'],
      ['作者','zuòzhě','zok3 ze2','作者寫書。'],['主角','zhǔjué','zyu2 gok3','故事主角。'],
      ['情節','qíngjié','cing4 zit3','情節有趣。'],['結局','jiéjú','git3 guk6','結局圓滿。'],
      ['想像','xiǎngxiàng','soeng2 zoeng6','發揮想像。'],['詞語','cíyǔ','ci4 jyu5','學習詞語。'],
      ['句子','jùzi','geoi3 zi2','寫句子。'],['段落','duànluò','dyun6 lok6','分段落。']]),
    zh('zh-p4-science',4,'科學探索','進階',[
      ['實驗','shíyàn','sat6 jim6','做實驗。'],['觀察','guānchá','gun1 caat3','仔細觀察。'],
      ['發現','fāxiàn','faat3 jin6','新發現。'],['植物','zhíwù','zik6 mat6','植物生長。'],
      ['種子','zhǒngzi','zung2 zi2','種子發芽。'],['陽光','yángguāng','joeng4 gwong1','陽光照耀。'],
      ['雨水','yǔshuǐ','jyu5 seoi2','雨水滋潤。'],['磁鐵','cítiě','ci4 tit3','磁鐵吸鐵。'],
      ['溫度','wēndù','wan1 dou6','量溫度。'],['記錄','jìlù','gei3 luk6','記錄結果。']]),
    zh('zh-p4-sport',4,'運動健康','進階',[
      ['運動','yùndòng','wan6 dung6','天天運動。'],['足球','zúqiú','zuk1 kau4','踢足球。'],
      ['游泳','yóuyǒng','jau4 wing6','學游泳。'],['比賽','bǐsài','bei2 coi3','參加比賽。'],
      ['團隊','tuánduì','tyun4 deoi2','團隊合作。'],['健康','jiànkāng','gin6 hong1','身體健康。'],
      ['休息','xiūxi','jau1 sik1','適當休息。'],['營養','yíngyǎng','jing4 joeng5','營養均衡。'],
      ['堅持','jiānchí','gin1 ci4','堅持練習。'],['勝利','shènglì','sing3 lei6','取得勝利。']]),
    zh('zh-p4-hk',4,'家鄉香港','進階',[
      ['維港','wéigǎng','wai4 gong2','維港夜景。'],['山頂','shāndǐng','saan1 deng2','去山頂。'],
      ['離島','lídǎo','lei4 dou2','遊離島。'],['漁村','yúcūn','jyu4 cyun1','大澳漁村。'],
      ['茶餐廳','chácāntīng','caa4 caan1 teng1','茶餐廳早餐。'],['夜市','yèshì','je6 si5','逛夜市。'],
      ['高樓','gāolóu','gou1 lau4','高樓林立。'],['海旁','hǎipáng','hoi2 pong4','海旁散步。'],
      ['節慶','jiéqìng','zit3 hing3','節慶活動。'],['歸屬','guīshǔ','gwai1 suk6','歸屬感。']]),
    zh('zh-p5-history',5,'歷史人物','挑戰',[
      ['歷史','lìshǐ','lik6 si2','認識歷史。'],['古代','gǔdài','gu2 doi6','古代生活。'],
      ['皇帝','huángdì','wong4 dai3','皇帝治國。'],['將軍','jiāngjūn','zoeng1 gwan1','將軍領兵。'],
      ['詩人','shīrén','si1 jan4','唐代詩人。'],['發明','fāmíng','faat3 ming4','偉大發明。'],
      ['航海','hánghǎi','hong4 hoi2','航海遠行。'],['遺產','yíchǎn','wai4 caan2','文化遺產。'],
      ['紀念','jìniàn','gei2 nim6','紀念先賢。'],['傳承','chuánchéng','cyun4 sing4','傳承文化。']]),
    zh('zh-p5-nature',5,'自然奧秘','挑戰',[
      ['宇宙','yǔzhòu','jyu5 zau6','探索宇宙。'],['星球','xīngqiú','sing1 kau4','遙遠星球。'],
      ['火山','huǒshān','fo2 saan1','火山爆發。'],['地震','dìzhèn','dei6 zan3','地震來臨。'],
      ['潮汐','cháoxī','ciu4 zik6','潮汐漲退。'],['氣候','qìhòu','hei3 hau6','氣候變化。'],
      ['生態','shēngtài','saang1 taai3','生態平衡。'],['物種','wùzhǒng','mat6 zung2','物種多樣。'],
      ['奧秘','àomì','ou3 bei3','自然奧秘。'],['敬畏','jìngwèi','ging3 wai3','敬畏自然。']]),
    zh('zh-p5-talk',5,'溝通表達','挑戰',[
      ['表達','biǎodá','biu2 daat6','清楚表達。'],['聆聽','língtīng','ling4 ting1','用心聆聽。'],
      ['討論','tǎolùn','tou2 leon6','小組討論。'],['意見','yìjiàn','ji3 gin3','發表意見。'],
      ['說服','shuōfú','syut3 fuk6','說服別人。'],['禮貌','lǐmào','lai5 maau6','有禮貌。'],
      ['尊重','zūnzhòng','zyun1 zung6','尊重差異。'],['合作','hézuò','hap6 zok3','合作完成。'],
      ['分享','fēnxiǎng','fan1 hoeng2','分享心得。'],['回應','huíyìng','wui4 jing3','適當回應。']]),
    zh('zh-p6-secondary',6,'升中準備','挑戰',[
      ['升中','shēngzhōng','sing1 zung1','升中準備。'],['面試','miànshì','min6 si3','參加面試。'],
      ['自律','zìlǜ','zi6 leot6','自律學習。'],['時間表','shíjiānbiǎo','si4 gaan3 biu2','編時間表。'],
      ['目標','mùbiāo','muk6 biu1','訂立目標。'],['壓力','yālì','aat3 lik6','面對壓力。'],
      ['適應','shìyìng','sik1 jing3','適應新校。'],['獨立','dúlì','duk6 laap6','獨立思考。'],
      ['求助','qiúzhù','kau4 zo6','懂得求助。'],['自信','zìxìn','zi6 seon3','充滿自信。']]),
    zh('zh-p6-world',6,'全球視野','挑戰',[
      ['全球','quánqiú','cyun4 kau4','全球村。'],['國家','guójiā','gwok3 gaa1','不同國家。'],
      ['語言','yǔyán','jyu5 jin4','多種語言。'],['交流','jiāoliú','gaau1 lau4','文化交流。'],
      ['和平','hépíng','wo4 ping4','世界和平。'],['貧困','pínkùn','pan4 kwan3','消除貧困。'],
      ['教育','jiàoyù','gaau3 juk6','教育機會。'],['科技','kējì','fo1 gei6','科技發展。'],
      ['責任','zérèn','zaak3 jam6','全球責任。'],['未來','wèilái','mei6 loi4','展望未來。']]),
    zh('zh-p6-virtue',6,'品德情意','挑戰',[
      ['誠信','chéngxìn','sing4 seon3','誠信待人。'],['寬容','kuānróng','fun1 jung4','寬容別人。'],
      ['感恩','gǎnēn','gam2 jan1','心懷感恩。'],['謙遜','qiānxùn','him1 seon3','謙遜學習。'],
      ['堅毅','jiānyì','gin1 ngai6','堅毅不屈。'],['同理心','tónglǐxīn','tung4 lei5 sam1','同理心。'],
      ['公義','gōngyì','gung1 ji6','追求公義。'],['珍惜','zhēnxī','zan1 sik1','珍惜友誼。'],
      ['反思','fǎnsī','faan2 si1','反思行為。'],['成長','chéngzhǎng','sing4 zoeng2','快樂成長。']])
  ];
  var EN2 = [
    en('en-p1-colours',1,'Colours & Shapes 顏色形狀','基礎',[
      ['red','/red/','紅色','The apple is red.','蘋果是紅色的。'],['blue','/bluː/','藍色','The sky is blue.','天空是藍色的。'],
      ['green','/ɡriːn/','綠色','The leaf is green.','樹葉是綠色的。'],['yellow','/ˈjeləʊ/','黃色','The banana is yellow.','香蕉是黃色的。'],
      ['circle','/ˈsɜːkəl/','圓形','Draw a circle.','畫一個圓形。'],['square','/skweə/','正方形','The box is a square.','盒子是正方形的。'],
      ['big','/bɪɡ/','大的','It is a big dog.','這是一隻大狗。'],['small','/smɔːl/','小的','It is a small cat.','這是一隻小貓。'],
      ['round','/raʊnd/','圓的','The moon is round.','月亮是圓的。'],['colour','/ˈkʌlə/','顏色','What colour is it?','它是什麼顏色？']]),
    en('en-p2-clothes',2,'Clothes 衣服','基礎',[
      ['shirt','/ʃɜːt/','恤衫','He wears a shirt.','他穿恤衫。'],['dress','/dres/','連身裙','She wears a dress.','她穿連身裙。'],
      ['shoes','/ʃuːz/','鞋','My shoes are new.','我的鞋是新的。'],['hat','/hæt/','帽','Wear a hat.','戴帽子。'],
      ['coat','/kəʊt/','外套','Put on your coat.','穿上外套。'],['skirt','/skɜːt/','裙','The skirt is pink.','裙子是粉紅色的。'],
      ['socks','/sɒks/','襪','Wear clean socks.','穿乾淨的襪。'],['gloves','/ɡlʌvz/','手套','Gloves keep hands warm.','手套保暖。'],
      ['uniform','/ˈjuːnɪfɔːm/','校服','We wear a uniform.','我們穿校服。'],['jacket','/ˈdʒækɪt/','外套','His jacket is blue.','他的外套是藍色的。']]),
    en('en-p3-transport',3,'Transport 交通','進階',[
      ['bus','/bʌs/','巴士','We take the bus.','我們乘巴士。'],['train','/treɪn/','火車','The train is fast.','火車很快。'],
      ['ferry','/ˈferi/','渡輪','The ferry crosses the harbour.','渡輪橫渡海港。'],['tram','/træm/','電車','The tram is slow.','電車很慢。'],
      ['taxi','/ˈtæksi/','的士','Call a taxi.','叫一輛的士。'],['bicycle','/ˈbaɪsɪkəl/','單車','Ride a bicycle.','騎單車。'],
      ['station','/ˈsteɪʃən/','車站','Wait at the station.','在車站等候。'],['ticket','/ˈtɪkɪt/','車票','Buy a ticket.','買車票。'],
      ['driver','/ˈdraɪvə/','司機','The driver is careful.','司機很小心。'],['journey','/ˈdʒɜːni/','旅程','Have a safe journey.','旅途平安。']]),
    en('en-p4-festivals',4,'Festivals 節日','進階',[
      ['festival','/ˈfestɪvəl/','節日','It is a happy festival.','這是快樂的節日。'],['lantern','/ˈlæntən/','燈籠','Carry a lantern.','提著燈籠。'],
      ['mooncake','/ˈmuːnkeɪk/','月餅','Eat a mooncake.','吃月餅。'],['gift','/ɡɪft/','禮物','I got a gift.','我收到禮物。'],
      ['celebrate','/ˈselɪbreɪt/','慶祝','We celebrate together.','我們一起慶祝。'],['tradition','/trəˈdɪʃən/','傳統','It is a tradition.','這是傳統。'],
      ['parade','/pəˈreɪd/','巡遊','Watch the parade.','看巡遊。'],['fireworks','/ˈfaɪəwɜːks/','煙花','Fireworks are bright.','煙花很亮。'],
      ['family','/ˈfæməli/','家庭','Family comes first.','家庭最重要。'],['wish','/wɪʃ/','祝願','Make a wish.','許個願。']]),
    en('en-p5-environment',5,'Environment 環保','挑戰',[
      ['recycle','/ˌriːˈsaɪkəl/','回收','Recycle plastic bottles.','回收膠樽。'],['pollution','/pəˈluːʃən/','污染','Stop pollution.','停止污染。'],
      ['energy','/ˈenədʒi/','能源','Save energy.','節約能源。'],['plastic','/ˈplæstɪk/','塑膠','Use less plastic.','少用塑膠。'],
      ['ocean','/ˈəʊʃən/','海洋','Protect the ocean.','保護海洋。'],['forest','/ˈfɒrɪst/','森林','Trees grow in the forest.','樹在森林生長。'],
      ['climate','/ˈklaɪmət/','氣候','The climate is changing.','氣候正在變化。'],['waste','/weɪst/','廢物','Do not waste food.','不要浪費食物。'],
      ['clean','/kliːn/','清潔','Keep the park clean.','保持公園清潔。'],['future','/ˈfjuːtʃə/','未來','Protect our future.','保護我們的未來。']]),
    en('en-p6-technology',6,'Technology 科技','挑戰',[
      ['computer','/kəmˈpjuːtə/','電腦','Use a computer.','使用電腦。'],['internet','/ˈɪntənet/','互聯網','Search on the internet.','在互聯網搜尋。'],
      ['robot','/ˈrəʊbɒt/','機械人','The robot can walk.','機械人會走路。'],['screen','/skriːn/','屏幕','Look at the screen.','看屏幕。'],
      ['password','/ˈpɑːswɜːd/','密碼','Keep your password safe.','保管好密碼。'],['online','/ˌɒnˈlaɪn/','網上','Learn online.','網上學習。'],
      ['invent','/ɪnˈvent/','發明','Invent something new.','發明新東西。'],['machine','/məˈʃiːn/','機器','The machine works well.','機器運作良好。'],
      ['digital','/ˈdɪdʒɪtəl/','數碼','Digital tools help us.','數碼工具幫助我們。'],['safe','/seɪf/','安全','Stay safe online.','網上保持安全。']])
  ];
  var PY2 = [
    py('py-finals2',3,'複韻母 ai ei ao ou','進階',[
      ['白雲','báiyún','baak6 wan4','白雲飄飄。'],['飛機','fēijī','fei1 gei1','飛機起飛。'],
      ['高山','gāoshān','gou1 saan1','高山流水。'],['口袋','kǒudài','hau2 doi2','口袋裡。'],
      ['開心','kāixīn','hoi1 sam1','開心學習。'],['妹妹','mèimei','mui6 mui6','妹妹笑了。'],
      ['老師','lǎoshī','lou5 si1','老師好。'],['朋友','péngyou','pang4 jau5','好朋友。'],
      ['海邊','hǎibiān','hoi2 bin1','去海邊。'],['回家','huíjiā','wui4 gaa1','回家去。']]),
    py('py-nasal',4,'前後鼻音 an ang en eng','進階',[
      ['安全','ānquán','on1 cyun4','注意安全。'],['陽光','yángguāng','joeng4 gwong1','陽光燦爛。'],
      ['認真','rènzhēn','jing6 zan1','認真學習。'],['聲音','shēngyīn','sing1 jam1','聲音好聽。'],
      ['藍天','lántiān','laam4 tin1','藍天白雲。'],['長江','chángjiāng','coeng4 gong1','長江流水。'],
      ['森林','sēnlín','sam1 lam4','森林茂密。'],['燈光','dēngguāng','dang1 gwong1','燈光亮。'],
      ['新年','xīnnián','san1 nin4','新年快樂。'],['星星','xīngxing','sing1 sing1','星星閃。']]),
    py('py-whole',4,'整體認讀音節','進階',[
      ['知識','zhīshi','zi1 sik1','學習知識。'],['吃飯','chīfàn','hek3 faan6','一起吃飯。'],
      ['詩歌','shīgē','si1 go1','讀詩歌。'],['日子','rìzi','jat6 zi2','好日子。'],
      ['自己','zìjǐ','zi6 gei2','靠自己。'],['詞語','cíyǔ','ci4 jyu5','學詞語。'],
      ['思想','sīxiǎng','si1 soeng2','思想進步。'],['衣服','yīfu','ji1 fuk6','穿衣服。'],
      ['烏雲','wūyún','wu1 wan4','烏雲密布。'],['魚兒','yúér','jyu4 ji4','魚兒游泳。']]),
    py('py-light',5,'輕聲同變調','挑戰',[
      ['媽媽','māma','maa1 maa1','媽媽笑了。'],['爸爸','bàba','baa4 baa1','爸爸回來。'],
      ['我們','wǒmen','ngo5 mun4','我們一起。'],['朋友','péngyou','pang4 jau5','好朋友。'],
      ['喜歡','xǐhuan','hei2 fun1','我喜歡。'],['知道','zhīdào','zi1 dou6','我知道。'],
      ['東西','dōngxi','dung1 sai1','買東西。'],['休息','xiūxi','jau1 sik1','休息一下。'],
      ['謝謝','xièxie','ze6 ze6','謝謝你。'],['再見','zàijiàn','zoi3 gin3','再見了。']])
  ];
  function sentZh(id, grade, theme, level, sents) {
    var p = zh(id, grade, theme, level, sents.map(function (s) { return [s[0], s[1], s[2], s[3]]; }));
    p.format = '句子默書'; p.title = 'P' + grade + ' 中文句子・' + theme; return p;
  }
  function sentEn(id, grade, theme, level, sents) {
    var p = en(id, grade, theme, level, sents.map(function (s) { return [s[0], '', s[1], s[0], s[1]]; }));
    p.format = '句子默書'; p.title = 'P' + grade + ' English Sentences・' + theme; return p;
  }
  var SENT = [
    sentZh('sent-zh-p1',1,'學校生活','基礎',[
      ['我去學校。','wǒ qù xuéxiào','ngo5 heoi3 hok6 haau6','句子默書'],['老師早安。','lǎoshī zǎoān','lou5 si1 zou2 on1','句子默書'],
      ['我愛爸爸媽媽。','wǒ ài bàba māma','ngo5 oi3 baa4 baa1 maa1 maa1','句子默書'],['小貓在睡覺。','xiǎomāo zài shuìjiào','siu2 maau1 zoi6 seoi6 gaau3','句子默書'],
      ['今天天氣好。','jīntiān tiānqì hǎo','gam1 tin1 tin1 hei3 hou2','句子默書'],['我們一起玩。','wǒmen yìqǐ wán','ngo5 mun4 jat1 hei2 waan2','句子默書']]),
    sentZh('sent-zh-p3',3,'社區生活','進階',[
      ['我們在公園裏玩耍。','wǒmen zài gōngyuán lǐ wánshuǎ','ngo5 mun4 zoi6 gung1 jyun2 leoi5 waan2 saa2','句子默書'],
      ['媽媽帶我去圖書館看書。','māma dài wǒ qù túshūguǎn kànshū','maa1 maa1 daai3 ngo5 heoi3 tou4 syu1 gun2 hon3 syu1','句子默書'],
      ['過馬路時要看紅綠燈。','guò mǎlù shí yào kàn hónglǜdēng','gwo3 maa5 lou6 si4 jiu3 hon3 hung4 luk6 dang1','句子默書'],
      ['中秋節我們一起賞月。','zhōngqiūjié wǒmen yìqǐ shǎngyuè','zung1 cau1 zit3 ngo5 mun4 jat1 hei2 soeng2 jyut6','句子默書'],
      ['小朋友要保護環境。','xiǎopéngyou yào bǎohù huánjìng','siu2 pang4 jau5 jiu3 bou2 wu6 waan4 ging2','句子默書'],
      ['我喜歡和同學一起學習。','wǒ xǐhuan hé tóngxué yìqǐ xuéxí','ngo5 hei2 fun1 wo4 tung4 hok6 jat1 hei2 hok6 zaap6','句子默書']]),
    sentZh('sent-zh-p5',5,'品格成長','挑戰',[
      ['遇到困難時，我們要勇敢面對。','yùdào kùnnan shí, wǒmen yào yǒnggǎn miànduì','jyu6 dou3 kwan3 naan4 si4 ngo5 mun4 jiu3 jung5 gam2 min6 deoi3','句子默書'],
      ['誠實是做人最重要的品格。','chéngshí shì zuòrén zuì zhòngyào de pǐngé','sing4 sat6 si6 zou6 jan4 zeoi3 zung6 jiu3 dik1 ban2 gaak3','句子默書'],
      ['只要堅持練習，就一定會進步。','zhǐyào jiānchí liànxí, jiù yídìng huì jìnbù','zi2 jiu3 gin1 ci4 lin6 zaap6 zau6 jat1 ding6 wui5 zeon3 bou6','句子默書'],
      ['我們應該珍惜身邊的每一個人。','wǒmen yīnggāi zhēnxī shēnbiān de měi yí gè rén','ngo5 mun4 jing1 goi1 zan1 sik1 san1 bin1 dik1 mui5 jat1 go3 jan4','句子默書'],
      ['閱讀能讓我們認識更廣闊的世界。','yuèdú néng ràng wǒmen rènshi gèng guǎngkuò de shìjiè','jyut6 duk6 nang4 joeng6 ngo5 mun4 jing6 sik1 gang3 gwong2 fut3 dik1 sai3 gaai3','句子默書'],
      ['保護環境是我們共同的責任。','bǎohù huánjìng shì wǒmen gòngtóng de zérèn','bou2 wu6 waan4 ging2 si6 ngo5 mun4 gung6 tung4 dik1 zaak3 jam6','句子默書']]),
    sentEn('sent-en-p1',1,'School Life','基礎',[
      ['I go to school.','我去學校。'],['This is my book.','這是我的書。'],
      ['I love my family.','我愛我的家庭。'],['The cat is small.','貓很小。'],
      ['We play together.','我們一起玩。'],['Good morning, teacher.','老師早安。']]),
    sentEn('sent-en-p3',3,'Daily Life','進階',[
      ['I eat breakfast at seven.','我七時吃早餐。'],['She reads a book every night.','她每晚看書。'],
      ['We take the bus to school.','我們乘巴士上學。'],['The weather is sunny today.','今天天氣晴朗。'],
      ['Please wash your hands.','請洗手。'],['My friend is kind and brave.','我的朋友友善又勇敢。']]),
    sentEn('sent-en-p5',5,'Character & Future','挑戰',[
      ['We should protect the environment together.','我們應一起保護環境。'],
      ['Reading helps us learn new things.','閱讀幫助我們學習新事物。'],
      ['Never give up when things are hard.','困難時永不放棄。'],
      ['Technology can make our life easier.','科技可令生活更方便。'],
      ['I want to be a teacher in the future.','我將來想做老師。'],
      ['Honesty is very important in life.','誠實在生活中很重要。']])
  ];

  var ALL = ZH.concat(ZH2).concat(EN).concat(EN2).concat(PY).concat(PY2).concat(SENT);
  /* Progress metadata: lesson order, term, suggested week, format tags. */
  var counters = {};
  ALL.forEach(function (p) {
    if (!p.format) p.format = p.subject === 'py' ? '拼音默書' : (p.subject === 'en' ? '英文串字＋意思' : '詞語默書');
    var key = p.subject + '|' + p.grade + '|' + (p.format === '句子默書' ? 'sent' : 'word');
    counters[key] = (counters[key] || 0) + 1;
    p.lesson = counters[key];
  });
  var totals = {};
  ALL.forEach(function (p) {
    var key = p.subject + '|' + p.grade + '|' + (p.format === '句子默書' ? 'sent' : 'word');
    totals[key] = Math.max(totals[key] || 0, p.lesson);
  });
  ALL.forEach(function (p) {
    var key = p.subject + '|' + p.grade + '|' + (p.format === '句子默書' ? 'sent' : 'word');
    var half = Math.ceil(totals[key] / 2);
    p.term = p.lesson <= half ? '上學期' : '下學期';
    p.week = ((p.lesson - 1) % half) * 2 + 2;
    p.listenOk = true;
  });
  return { ZH: ZH.concat(ZH2), EN: EN.concat(EN2), PY: PY.concat(PY2), SENT: SENT, ALL: ALL };

})();
