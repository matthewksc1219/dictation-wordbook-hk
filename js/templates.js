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
  return { ZH: ZH, EN: EN, PY: PY, ALL: ZH.concat(EN).concat(PY) };
})();
