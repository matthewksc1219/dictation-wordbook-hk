/* Whole-sentence / whole-passage dictation （全句／全篇默書）.
   Original short passages by grade (not official teaching material).
   Pure helpers: split, character diff, cloze. No DOM here. */
window.DWB_PASSAGE = (function () {
  var PASSAGES = [
    { id:'ps-zh-p1', subject:'zh', grade:'P1', title:'P1 短文・我的學校', level:'基礎',
      text:'我愛我的學校。\n老師教我們讀書寫字。同學們一起玩耍，很開心。',
      pinyin:'Wǒ ài wǒ de xuéxiào. Lǎoshī jiāo wǒmen dúshū xiězì. Tóngxuémen yìqǐ wánshuǎ, hěn kāixīn.',
      keywords:['學校','老師','讀書','同學','開心'] },
    { id:'ps-zh-p2', subject:'zh', grade:'P2', title:'P2 短文・春天的公園', level:'基礎',
      text:'春天來了，公園裏的花開了。\n小鳥在樹上唱歌，蝴蝶在花間飛舞。我和妹妹在草地上放風箏，玩得真開心。',
      pinyin:'Chūntiān lái le, gōngyuán lǐ de huā kāi le. Xiǎoniǎo zài shù shang chànggē, húdié zài huā jiān fēiwǔ. Wǒ hé mèimei zài cǎodì shang fàng fēngzheng, wán de zhēn kāixīn.',
      keywords:['春天','公園','小鳥','蝴蝶','風箏'] },
    { id:'ps-zh-p3', subject:'zh', grade:'P3', title:'P3 短文・誠實的孩子', level:'進階',
      text:'小明在操場拾到一個錢包，裏面有許多錢。他沒有拿走，反而立刻交給老師。\n老師稱讚他誠實，同學們也向他學習。誠實是做人最重要的品格，我們都要做誠實的孩子。',
      pinyin:'Xiǎomíng zài cāochǎng shí dào yí gè qiánbāo, lǐmiàn yǒu xǔduō qián. Tā méiyǒu názǒu, fǎnér lìkè jiāo gěi lǎoshī. Lǎoshī chēngzàn tā chéngshí, tóngxuémen yě xiàng tā xuéxí. Chéngshí shì zuòrén zuì zhòngyào de pǐngé, wǒmen dōu yào zuò chéngshí de háizi.',
      keywords:['錢包','誠實','稱讚','品格','學習'] },
    { id:'ps-zh-p4', subject:'zh', grade:'P4', title:'P4 短文・保護濕地', level:'進階',
      text:'香港的濕地是候鳥的家。每年冬天，許多候鳥從北方飛來，在這裏休息和覓食。\n可是，污染和發展令濕地愈來愈少。我們應該保護濕地，不亂拋垃圾，讓候鳥有一個安全的家。',
      pinyin:'Xiānggǎng de shīdì shì hòuniǎo de jiā. Měinián dōngtiān, xǔduō hòuniǎo cóng běifāng fēi lái, zài zhèlǐ xiūxi hé mìshí. Kěshì, wūrǎn hé fāzhǎn lìng shīdì yù lái yù shǎo. Wǒmen yīnggāi bǎohù shīdì, bú luàn pāo lājī, ràng hòuniǎo yǒu yí gè ānquán de jiā.',
      keywords:['濕地','候鳥','污染','保護','安全'] },
    { id:'ps-zh-p5', subject:'zh', grade:'P5', title:'P5 短文・堅持的力量', level:'挑戰',
      text:'小華學習鋼琴已經三年了。起初，她覺得練習很沉悶，常常想放棄。媽媽鼓勵她：「只要每天堅持練習一點點，就會慢慢進步。」\n小華聽從媽媽的話，每天練習半小時。半年後，她在學校音樂會上表演，贏得熱烈的掌聲。她明白到，成功不是靠天分，而是靠堅持。\n從此，小華做任何事都不輕言放棄，因為她知道堅持就是力量。',
      pinyin:'Xiǎohuá xuéxí gāngqín yǐjīng sān nián le. Qǐchū, tā juéde liànxí hěn chénmèn, chángcháng xiǎng fàngqì. Māma gǔlì tā: zhǐyào měitiān jiānchí liànxí yìdiǎndiǎn, jiù huì mànman jìnbù. Xiǎohuá tīngcóng māma de huà, měitiān liànxí bàn xiǎoshí. Bàn nián hòu, tā zài xuéxiào yīnyuèhuì shang biǎoyǎn, yíngdé rèliè de zhǎngshēng. Tā míngbai dào, chénggōng bú shì kào tiānfèn, ér shì kào jiānchí. Cóngcǐ, Xiǎohuá zuò rènhé shì dōu bù qīngyán fàngqì, yīnwèi tā zhīdào jiānchí jiùshì lìliàng.',
      keywords:['堅持','練習','放棄','進步','成功','力量'] },
    { id:'ps-zh-p6', subject:'zh', grade:'P6', title:'P6 短文・珍惜水資源', level:'挑戰',
      text:'水是生命之源。地球上雖然有很多水，但可以飲用的淡水卻很少。隨著人口增加和氣候變化，許多地方都面對缺水的問題。\n在香港，我們打開水龍頭就有清潔的水，很容易忘記珍惜。其實，每一滴水都來得不易。我們應該養成節約用水的習慣，例如洗澡時縮短時間、刷牙時關上水龍頭。\n珍惜水資源，不只是為了自己，也是為了下一代。讓我們從今天開始，做一個愛護地球的人。',
      pinyin:'Shuǐ shì shēngmìng zhī yuán. Dìqiú shang suīrán yǒu hěn duō shuǐ, dàn kěyǐ yǐnyòng de dànshuǐ què hěn shǎo. Suízhe rénkǒu zēngjiā hé qìhòu biànhuà, xǔduō dìfang dōu miànduì quēshuǐ de wèntí. Zài Xiānggǎng, wǒmen dǎkāi shuǐlóngtóu jiù yǒu qīngjié de shuǐ, hěn róngyì wàngjì zhēnxī. Qíshí, měi yì dī shuǐ dōu lái de bùyì. Wǒmen yīnggāi yǎngchéng jiéyuē yòngshuǐ de xíguàn, lìrú xǐzǎo shí suōduǎn shíjiān, shuāyá shí guān shang shuǐlóngtóu. Zhēnxī shuǐ zīyuán, bù zhǐshì wèile zìjǐ, yě shì wèile xià yí dài. Ràng wǒmen cóng jīntiān kāishǐ, zuò yí gè àihù dìqiú de rén.',
      keywords:['水資源','珍惜','節約','習慣','地球','下一代'] },
    { id:'ps-en-p2', subject:'en', grade:'P2', title:'P2 Passage · My Family', level:'基礎',
      text:'I love my family.\nMy father is kind. My mother cooks good food. We play together on Sunday.',
      pinyin:'', keywords:['family','father','mother','together','Sunday'] },
    { id:'ps-en-p4', subject:'en', grade:'P4', title:'P4 Passage · Protect Nature', level:'進階',
      text:'Nature gives us clean air and water. Trees are homes for birds and animals.\nWe should protect nature. Do not throw rubbish in the park. Plant more trees and keep the earth green.',
      pinyin:'', keywords:['nature','protect','rubbish','trees','earth'] },
    { id:'ps-en-p6', subject:'en', grade:'P6', title:'P6 Passage · Never Give Up', level:'挑戰',
      text:'Tom wanted to join the school running team, but he was slow at first. His teacher told him to practise every morning.\nTom ran a little more each day. After three months, he became much faster and won a place on the team.\nHe learned that success comes from hard work and perseverance, not from giving up.',
      pinyin:'', keywords:['practise','success','perseverance','giving up','hard work'] },
    {"id": "cl-jingyesi", "subject": "zh", "category": "詩", "grade": "P2", "title": "靜夜思", "level": "基礎", "author": "李白", "dynasty": "唐", "text": "牀前明月光，疑是地上霜。\n舉頭望明月，低頭思故鄉。", "pinyin": "chuáng qián míng yuè guāng， yí shì de shàng shuāng。 \n jǔ tóu wàng míng yuè， dī tóu sī gù xiāng。", "jyutping": "cong4 cin4 ming4 jyut6 gwong1， ji4 si6 dei6 soeng6 soeng1。 \n geoi2 tau4 mong6 ming4 jyut6， dai1 tau4 si1 gu3 hoeng1。", "gloss": "月光照在牀前，好像地上結了霜。抬頭望着明月，低頭想起家鄉。（通行版；古本有「看月光」「望山月」異文。）", "keywords": ["明月", "故鄉"]},
    {"id": "cl-chunxiao", "subject": "zh", "category": "詩", "grade": "P2", "title": "春曉", "level": "基礎", "author": "孟浩然", "dynasty": "唐", "text": "春眠不覺曉，處處聞啼鳥。\n夜來風雨聲，花落知多少。", "pinyin": "chūn mián bù jué xiǎo， chù chù wén tí niǎo。 \n yè lái fēng yǔ shēng， huā luò zhī duō shǎo。", "jyutping": "ceon1 min4 bat1 gok3 hiu2， cyu3 cyu3 man4 tai4 niu5。 \n je6 loi4 fung1 jyu5 sing1， faa1 lok6 zi1 do1 siu2。", "gloss": "春天睡得香，不知不覺天亮了，到處聽到鳥叫。昨夜風雨聲，不知吹落多少花。", "keywords": ["春眠", "啼鳥", "風雨"]},
    {"id": "cl-dengguanque", "subject": "zh", "category": "詩", "grade": "P3", "title": "登鸛雀樓", "level": "進階", "author": "王之渙", "dynasty": "唐", "text": "白日依山盡，黃河入海流。\n欲窮千里目，更上一層樓。", "pinyin": "bái rì yī shān jǐn， huáng hé rù hǎi liú。 \n yù qióng qiān lǐ mù， gèng shàng yī céng lóu。", "jyutping": "baak6 jat6 ji1 saan1 zeon6， wong4 ho4 jap6 hoi2 lau4。 \n juk6 kung4 cin1 lei5 muk6， gang1 soeng6 jat1 cang4 lau4。", "gloss": "夕陽依着山落下，黃河向大海流去。想看得更遠，就要再登上一層樓。", "keywords": ["黃河", "千里目", "一層樓"]},
    {"id": "cl-wanglushan", "subject": "zh", "category": "詩", "grade": "P3", "title": "望廬山瀑布", "level": "進階", "author": "李白", "dynasty": "唐", "text": "日照香爐生紫煙，遙看瀑布掛前川。\n飛流直下三千尺，疑是銀河落九天。", "pinyin": "rì zhào xiāng lú shēng zǐ yān， yáo kàn pù bù guà qián chuān。 \n fēi liú zhí xià sān qiān chǐ， yí shì yín hé luò jiǔ tiān。", "jyutping": "jat6 ziu3 hoeng1 lou4 sang1 zi2 jin1， jiu4 hon1 buk6 bou3 gwaa3 cin4 cyun1。 \n fei1 lau4 zik6 haa6 saam1 cin1 cek3， ji4 si6 ngan4 ho4 lok6 gau2 tin1。", "gloss": "陽光照着香爐峯，升起紫色煙霞，遠望瀑布像掛在山前。飛瀑直落三千尺，好像銀河從天上落下。", "keywords": ["瀑布", "飛流", "銀河"]},
    {"id": "cl-zaofa", "subject": "zh", "category": "詩", "grade": "P4", "title": "早發白帝城", "level": "進階", "author": "李白", "dynasty": "唐", "text": "朝辭白帝彩雲間，千里江陵一日還。\n兩岸猿聲啼不住，輕舟已過萬重山。", "pinyin": "cháo cí bái dì cǎi yún jiān， qiān lǐ jiāng líng yī rì hái。 \n liǎng àn yuán shēng tí bù zhù， qīng zhōu yǐ guò wàn zhòng shān。", "jyutping": "ciu4 ci4 baak6 dai3 coi2 wan4 gaan1， cin1 lei5 gong1 ling4 jat1 jat6 waan4。 \n loeng5 ngon6 jyun4 sing1 tai4 bat1 zyu6， hing1 zau1 ji5 gwo3 maan6 cung5 saan1。", "gloss": "早上告別彩雲間的白帝城，千里外的江陵一天就到。兩岸猿啼聲未停，輕快的小船已穿過萬重山。（「啼不住」一作「啼不盡」。）", "keywords": ["白帝", "江陵", "輕舟"]},
    {"id": "cl-zengwanglun", "subject": "zh", "category": "詩", "grade": "P4", "title": "贈汪倫", "level": "進階", "author": "李白", "dynasty": "唐", "text": "李白乘舟將欲行，忽聞岸上踏歌聲。\n桃花潭水深千尺，不及汪倫送我情。", "pinyin": "lǐ bái chéng zhōu jiāng yù xíng， hū wén àn shàng tà gē shēng。 \n táo huā tán shuǐ shēn qiān chǐ， bù jí wāng lún sòng wǒ qíng。", "jyutping": "lei5 baak6 sing4 zau1 zoeng1 juk6 hang4， fat1 man4 ngon6 soeng6 daap6 go1 sing1。 \n tou4 faa1 taam4 seoi2 sam1 cin1 cek3， bat1 kap6 wong1 leon4 sung3 ngo5 cing4。", "gloss": "李白坐船將要出發，忽然聽到岸上踏歌送別的聲音。桃花潭水深千尺，也比不上汪倫送我的情意。", "keywords": ["乘舟", "桃花潭", "送我情"]},
    {"id": "cl-youziyin", "subject": "zh", "category": "詩", "grade": "P5", "title": "遊子吟", "level": "挑戰", "author": "孟郊", "dynasty": "唐", "text": "慈母手中線，遊子身上衣。\n臨行密密縫，意恐遲遲歸。\n誰言寸草心，報得三春暉。", "pinyin": "cí mǔ shǒu zhōng xiàn， yóu zi shēn shàng yī。 \n lín xíng mì mì fèng， yì kǒng chí chí guī。 \n shuí yán cùn cǎo xīn， bào dé sān chūn huī。", "jyutping": "ci4 mou5 sau2 zung1 sin3， jau4 zi2 san1 soeng6 ji1。 \n lam4 hang4 mat6 mat6 fung4， ji3 hung2 ci4 ci4 gwai1。 \n seoi4 jin4 cyun3 cou2 sam1， bou3 dak1 saam1 ceon1 fai1。", "gloss": "慈母用手中的線，為遠行兒子縫衣。臨行前一針一針密密縫，怕兒子遲遲不回。誰說小草的心，能報答春天陽光的恩情呢？", "keywords": ["慈母", "遊子", "寸草心", "三春暉"]},
    {"id": "cl-shuidiao", "subject": "zh", "category": "詞", "grade": "P6", "title": "水調歌頭（節錄）", "level": "挑戰", "author": "蘇軾", "dynasty": "北宋", "text": "明月幾時有？把酒問青天。\n不知天上宮闕，今夕是何年。\n人有悲歡離合，月有陰晴圓缺，此事古難全。\n但願人長久，千里共嬋娟。", "pinyin": "míng yuè jǐ shí yǒu？ bǎ jiǔ wèn qīng tiān。 \n bù zhī tiān shàng gōng quē， jīn xī shì hé nián。 \n rén yǒu bēi huān lí hé， yuè yǒu yīn qíng yuán quē， cǐ shì gǔ nán quán。 \n dàn yuàn rén zhǎng jiǔ， qiān lǐ gòng chán juān。", "jyutping": "ming4 jyut6 gei2 si4 jau5？ baa2 zau2 man6 cing1 tin1。 \n bat1 zi1 tin1 soeng6 gung1 kyut3， gam1 zik6 si6 ho4 nin4。 \n jan4 jau5 bei1 fun1 lei4 hap6， jyut6 jau5 jam1 cing4 jyun4 kyut3， ci2 si6 gu2 naan4 cyun4。 \n daan6 jyun6 jan4 coeng4 gau2， cin1 lei5 gung6 sim4 gyun1。", "gloss": "明月幾時出現？舉酒問青天。不知天上宮殿，今晚是何年。人有悲歡離合，月有陰晴圓缺，自古難以圓滿。只希望親人長久平安，相隔千里也能共賞明月。", "keywords": ["明月", "悲歡離合", "人長久", "嬋娟"]},
    {"id": "cl-mulan", "subject": "zh", "category": "古文", "grade": "P6", "title": "木蘭辭（木蘭詩）全篇", "level": "挑戰", "author": "佚名", "dynasty": "南北朝", "text": "唧唧復唧唧，木蘭當戶織。不聞機杼聲，惟聞女嘆息。\n問女何所思？問女何所憶？女亦無所思，女亦無所憶。昨夜見軍帖，可汗大點兵。軍書十二卷，卷卷有爺名。阿爺無大兒，木蘭無長兄。願為市鞍馬，從此替爺征。\n東市買駿馬，西市買鞍韉。南市買轡頭，北市買長鞭。朝辭爺孃去，暮宿黃河邊。不聞爺孃喚女聲，但聞黃河流水鳴濺濺。旦辭黃河去，暮至黑山頭。不聞爺孃喚女聲，但聞燕山胡騎聲啾啾。\n萬里赴戎機，關山度若飛。朔氣傳金柝，寒光照鐵衣。將軍百戰死，壯士十年歸。\n歸來見天子，天子坐明堂。策勳十二轉，賞賜百千強。可汗問所欲，木蘭不用尚書郎。願借明駝千里足，送兒還故鄉。\n爺孃聞女來，出郭相扶將。阿姊聞妹來，當戶理紅妝。小弟聞姊來，磨刀霍霍向豬羊。開我東閣門，坐我西閣牀。脫我戰時袍，著我舊時裳。當窗理雲鬢，對鏡貼花黃。出門看伙伴，伙伴皆驚惶：同行十二年，不知木蘭是女郎。\n雄兔腳撲朔，雌兔眼迷離。兩兔傍地走，安能辨我是雄雌？", "pinyin": "jī jī fù jī jī， mù lán dāng hù zhī。 bù wén jī zhù shēng， wéi wén nǚ tàn xī。 \n wèn nǚ hé suǒ sī？ wèn nǚ hé suǒ yì？ nǚ yì wú suǒ sī， nǚ yì wú suǒ yì。 zuó yè jiàn jūn tiē， kě hàn dà diǎn bīng。 jūn shū shí èr juǎn， juǎn juǎn yǒu yé míng。 ā yé wú dà ér， mù lán wú zhǎng xiōng。 yuàn wèi shì ān mǎ， cóng cǐ tì yé zhēng。 \n dōng shì mǎi jùn mǎ， xī shì mǎi ān jiān。 nán shì mǎi pèi tóu， běi shì mǎi zhǎng biān。 cháo cí yé niáng qù， mù sù huáng hé biān。 bù wén yé niáng huàn nǚ shēng， dàn wén huáng hé liú shuǐ míng jiàn jiàn。 dàn cí huáng hé qù， mù zhì hēi shān tóu。 bù wén yé niáng huàn nǚ shēng， dàn wén yàn shān hú qí shēng jiū jiū。 \n wàn lǐ fù róng jī， guān shān dù ruò fēi。 shuò qì chuán jīn tuò， hán guāng zhào tiě yī。 jiāng jūn bǎi zhàn sǐ， zhuàng shì shí nián guī。 \n guī lái jiàn tiān zi， tiān zi zuò míng táng。 cè xūn shí èr zhuǎn， shǎng cì bǎi qiān qiáng。 kě hàn wèn suǒ yù， mù lán bù yòng shàng shū láng。 yuàn jiè míng tuó qiān lǐ zú， sòng ér hái gù xiāng。 \n yé niáng wén nǚ lái， chū guō xiāng fú jiāng。 ā zǐ wén mèi lái， dāng hù lǐ hóng zhuāng。 xiǎo dì wén zǐ lái， mó dāo huò huò xiàng zhū yáng。 kāi wǒ dōng gé mén， zuò wǒ xī gé chuáng。 tuō wǒ zhàn shí páo， zhe wǒ jiù shí shang。 dāng chuāng lǐ yún bìn， duì jìng tiē huā huáng。 chū mén kàn huǒ bàn， huǒ bàn jiē jīng huáng： tóng xíng shí èr nián， bù zhī mù lán shì nǚ láng。 \n xióng tù jiǎo pū shuò， cí tù yǎn mí lí。 liǎng tù bàng de zǒu， ān néng biàn wǒ shì xióng cí？", "jyutping": "zik1 zik1 fuk6 zik1 zik1， muk6 laan4 dong1 wu6 zik1。 bat1 man4 gei1 cyu5 sing1， wai4 man4 neoi5 taan3 sik1。 \n man6 neoi5 ho4 so2 si1？ man6 neoi5 ho4 so2 jik1？ neoi5 jik6 mou4 so2 si1， neoi5 jik6 mou4 so2 jik1。 zok6 je6 gin3 gwan1 tip3， ho2 hon6 daai6 dim2 bing1。 gwan1 syu1 sap6 ji6 gyun2， gyun2 gyun2 jau5 je4 ming4。 aa3 je4 mou4 daai6 ji4， muk6 laan4 mou4 coeng4 hing1。 jyun6 wai4 si5 on1 maa5， cung4 ci2 tai3 je4 zing1。 \n dung1 si5 maai5 zeon3 maa5， sai1 si5 maai5 on1 zin1。 naam4 si5 maai5 bei3 tau4， bak1 si5 maai5 coeng4 bin1。 ciu4 ci4 je4 noeng4 heoi3， mou6 suk1 wong4 ho4 bin1。 bat1 man4 je4 noeng4 wun6 neoi5 sing1， daan6 man4 wong4 ho4 lau4 seoi2 ming4 zin3 zin3。 daan3 ci4 wong4 ho4 heoi3， mou6 zi3 hak1 saan1 tau4。 bat1 man4 je4 noeng4 wun6 neoi5 sing1， daan6 man4 jin3 saan1 wu4 ke4 sing1 zau1 zau1。 \n maan6 lei5 fu6 jung4 gei1， gwaan1 saan1 dou6 joek6 fei1。 sok3 hei3 cyun4 gam1 tok3， hon4 gwong1 ziu3 tit3 ji1。 zoeng1 gwan1 baak3 zin3 sei2， zong3 si6 sap6 nin4 gwai1。 \n gwai1 loi4 gin3 tin1 zi2， tin1 zi2 zo6 ming4 tong4。 caak3 fan1 sap6 ji6 zyun2， soeng2 ci3 baak3 cin1 koeng4。 ho2 hon6 man6 so2 juk6， muk6 laan4 bat1 jung6 soeng6 syu1 long4。 jyun6 ze3 ming4 to4 cin1 lei5 zuk1， sung3 ji4 waan4 gu3 hoeng1。 \n je4 noeng4 man4 neoi5 loi4， ceot1 gwok3 soeng1 fu4 zoeng1。 aa3 zi2 man4 mui6 loi4， dong1 wu6 lei5 hung4 zong1。 siu2 dai6 man4 zi2 loi4， mo4 dou1 fok3 fok3 hoeng3 zyu1 joeng4。 hoi1 ngo5 dung1 gok3 mun4， zo6 ngo5 sai1 gok3 cong4。 tyut3 ngo5 zin3 si4 pou4， zyu3 ngo5 gau6 si4 soeng4。 dong1 coeng1 lei5 wan4 ban3， deoi3 geng3 tip3 faa1 wong4。 ceot1 mun4 hon1 fo2 bun6， fo2 bun6 gaai1 ging1 wong4 ： tung4 hang4 sap6 ji6 nin4， bat1 zi1 muk6 laan4 si6 neoi5 long4。 \n hung4 tou3 goek3 pok3 sok3， ci1 tou3 ngaan5 mai4 lei4。 loeng5 tou3 bong6 dei6 zau2， on1 nang4 bin6 ngo5 si6 hung4 ci1？", "gloss": "木蘭替父從軍，十二年後凱旋回家，換回女裝，伙伴才知她是女子。長篇分段解鎖，逐段背默。（通行版；「嘆」一作「歎」、「孃」一作「娘」、「伙伴」一作「火伴」等異文。）", "keywords": ["木蘭", "替爺征", "黃河", "十年歸", "女郎"]},
    {"id": "cl-lunyu", "subject": "zh", "category": "名句", "grade": "P5", "title": "論語名句", "level": "挑戰", "author": "孔子弟子等", "dynasty": "春秋戰國", "text": "學而時習之，不亦說乎？有朋自遠方來，不亦樂乎？\n三人行，必有我師焉。\n知之為知之，不知為不知，是知也。\n溫故而知新，可以為師矣。", "pinyin": "xué ér shí xí zhī， bù yì shuō hū？ yǒu péng zì yuǎn fāng lái， bù yì lè hū？ \n sān rén xíng， bì yǒu wǒ shī yān。 \n zhī zhī wèi zhī zhī， bù zhī wèi bù zhī， shì zhī yě。 \n wēn gù ér zhī xīn， kě yǐ wèi shī yǐ。", "jyutping": "hok6 ji4 si4 zaap6 zi1， bat1 jik6 syut3 fu4？ jau5 pang4 zi6 jyun5 fong1 loi4， bat1 jik6 lok6 fu4？ \n saam1 jan4 hang4， bit1 jau5 ngo5 si1 jin1。 \n zi1 zi1 wai4 zi1 zi1， bat1 zi1 wai4 bat1 zi1， si6 zi1 jaa5。 \n wan1 gu3 ji4 zi1 san1， ho2 ji5 wai4 si1 ji5。", "gloss": "學習後時常溫習，不是很愉快嗎？有朋友從遠方來，不是很開心嗎？幾個人一起，其中必有可以做我老師的人。知道就是知道，不知道就是不知道，這才是智慧。溫習舊知識而有新體會，就可以做老師了。", "keywords": ["時習", "我師", "溫故知新"]},
    {"id": "cl-sanzijing", "subject": "zh", "category": "古文", "grade": "P3", "title": "三字經（節錄）", "level": "進階", "author": "傳王應麟", "dynasty": "宋", "text": "人之初，性本善。性相近，習相遠。\n苟不教，性乃遷。教之道，貴以專。\n昔孟母，擇鄰處。子不學，斷機杼。", "pinyin": "rén zhī chū， xìng běn shàn。 xìng xiāng jìn， xí xiāng yuǎn。 \n gǒu bù jiào， xìng nǎi qiān。 jiào zhī dào， guì yǐ zhuān。 \n xī mèng mǔ， zé lín chù。 zi bù xué， duàn jī zhù。", "jyutping": "jan4 zi1 co1， sing3 bun2 sin6。 sing3 soeng1 gan6， zaap6 soeng1 jyun5。 \n gau2 bat1 gaau3， sing3 naai5 cin1。 gaau3 zi1 dou6， gwai3 ji5 zyun1。 \n sik1 maang6 mou5， zaak6 leon4 cyu3。 zi2 bat1 hok6， dyun6 gei1 cyu5。", "gloss": "人出生時本性善良，性情相近，因習慣不同而相差很遠。如果不好好教育，本性會改變；教育的方法貴在專心。從前孟子的母親選擇鄰居而居，孟子不肯學習，母親剪斷織布機上的線來教導他。", "keywords": ["性本善", "孟母", "專"]},
    {"id": "cl-chengyu", "subject": "zh", "category": "古文", "grade": "P4", "title": "成語短文・守株待兔（原創短文）", "level": "進階", "author": "原創", "dynasty": "現代原創", "text": "從前有個農夫，看見一隻兔子撞在樹樁上死了。他高興極了，從此每天守在樹樁旁邊，等兔子再來。\n可是兔子再也沒有來，田裏的莊稼也荒廢了。這告訴我們：不要心存僥倖，守株待兔是不會有收穫的。", "pinyin": "cóng qián yǒu gè nóng fū， kàn jiàn yī zhī tù zi zhuàng zài shù zhuāng shàng sǐ le。 tā gāo xìng jí le， cóng cǐ měi tiān shǒu zài shù zhuāng páng biān， děng tù zi zài lái。 \n kě shì tù zi zài yě méi yǒu lái， tián lǐ de zhuāng jià yě huāng fèi le。 zhè gào sù wǒ men： bù yào xīn cún jiǎo xìng， shǒu zhū dài tù shì bù huì yǒu shōu huò de。", "jyutping": "cung4 cin4 jau5 go3 nung4 fu1， hon1 gin3 jat1 zek3 tou3 zi2 zong6 zoi6 syu6 zong1 soeng6 sei2 liu5。 taa1 gou1 hing1 gik6 liu5， cung4 ci2 mui5 tin1 sau2 zoi6 syu6 zong1 pong4 bin1， dang2 tou3 zi2 zoi3 loi4。 \n ho2 si6 tou3 zi2 zoi3 jaa5 mut6 jau5 loi4， tin4 leoi5 dik1 zong1 gaa3 jaa5 fong1 fai3 liu5。 ze5 gou3 sou3 ngo5 mun4 ： bat1 jiu3 sam1 cyun4 hiu1 hang6， sau2 zyu1 doi6 tou3 si6 bat1 wui6 jau5 sau1 wok6 dik1。", "gloss": "原創短文，借成語「守株待兔」講道理：不要靠僥倖，要靠自己努力。", "keywords": ["守株待兔", "僥倖", "收穫"]},
    {"id": "cl-twinkle", "subject": "en", "category": "英文詩", "grade": "P1", "title": "Twinkle Twinkle Little Star", "level": "基礎", "author": "Jane Taylor", "dynasty": "1806", "text": "Twinkle, twinkle, little star,\nHow I wonder what you are!\nUp above the world so high,\nLike a diamond in the sky.", "pinyin": "", "jyutping": "", "gloss": "一閃一閃小星星，我想知道你是甚麼！高高掛在天空上，像一顆鑽石。", "keywords": ["twinkle", "star", "diamond"]},
    {"id": "cl-mary", "subject": "en", "category": "英文詩", "grade": "P2", "title": "Mary Had a Little Lamb", "level": "基礎", "author": "Sarah Josepha Hale", "dynasty": "1830", "text": "Mary had a little lamb,\nIts fleece was white as snow;\nAnd everywhere that Mary went,\nThe lamb was sure to go.", "pinyin": "", "jyutping": "", "gloss": "瑪麗有一隻小羊，羊毛白得像雪；瑪麗去到哪裏，小羊總是跟着去。", "keywords": ["lamb", "fleece", "snow"]},
    {"id": "cl-baa", "subject": "en", "category": "英文詩", "grade": "P2", "title": "Baa Baa Black Sheep", "level": "基礎", "author": "傳統童謠", "dynasty": "1744", "text": "Baa, baa, black sheep,\nHave you any wool?\nYes sir, yes sir,\nThree bags full.", "pinyin": "", "jyutping": "", "gloss": "咩咩黑羊，你有羊毛嗎？有啊先生，有三大袋。", "keywords": ["sheep", "wool", "bags"]}
  ];
  function splitPassage(text) {
    var paras = String(text || '').split(/\n+/).map(function (p) { return p.trim(); }).filter(Boolean);
    var out = [];
    paras.forEach(function (para, pi) {
      var parts = para.match(/[^。！？.!?…]+[。！？.!?…]+[」』"']?|[^。！？.!?…]+$/g) || [para];
      parts.forEach(function (s) {
        s = s.trim();
        if (s) out.push({ para: pi, text: s });
      });
    });
    return out;
  }
  function normalize(s, keepPunct) {
    s = String(s || '').replace(/\s+/g, keepPunct ? ' ' : '');
    if (!keepPunct) s = s.replace(/[，。！？、；：「」『』（）,.!?;:"'()]/g, '');
    return s.trim();
  }
  /* Character-level diff via LCS. Returns ops + counts. */
  function diffText(expected, actual) {
    var a = String(expected || '').split(''), b = String(actual || '').split('');
    var n = a.length, m = b.length;
    if (n > 3000 || m > 3000) { /* fall back to simple compare for very long text */
      return { ops: [], right: a.join('') === b.join('') ? n : 0, wrong: 0, missing: 0, extra: 0, total: n, tooLong: true };
    }
    var dp = [];
    for (var i = 0; i <= n; i++) { dp.push(new Array(m + 1).fill(0)); }
    for (i = n - 1; i >= 0; i--) for (var j = m - 1; j >= 0; j--)
      dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
    var ops = [], x = 0, y = 0;
    while (x < n && y < m) {
      if (a[x] === b[y]) { ops.push({ type: 'ok', exp: a[x], act: b[y] }); x++; y++; }
      else if (dp[x + 1][y] >= dp[x][y + 1]) { ops.push({ type: 'missing', exp: a[x], act: '' }); x++; }
      else { ops.push({ type: 'extra', exp: '', act: b[y] }); y++; }
    }
    while (x < n) { ops.push({ type: 'missing', exp: a[x], act: '' }); x++; }
    while (y < m) { ops.push({ type: 'extra', exp: '', act: b[y] }); y++; }
    /* merge adjacent missing+extra into wrong (substitution) for display */
    var merged = [];
    for (var k = 0; k < ops.length; k++) {
      if (ops[k].type === 'missing' && ops[k + 1] && ops[k + 1].type === 'extra') {
        merged.push({ type: 'wrong', exp: ops[k].exp, act: ops[k + 1].act }); k++;
      } else merged.push(ops[k]);
    }
    var counts = { right: 0, wrong: 0, missing: 0, extra: 0, total: n };
    merged.forEach(function (o) {
      if (o.type === 'ok') counts.right++;
      else if (o.type === 'wrong') counts.wrong++;
      else if (o.type === 'missing') counts.missing++;
      else counts.extra++;
    });
    return { ops: merged, right: counts.right, wrong: counts.wrong,
      missing: counts.missing, extra: counts.extra, total: counts.total };
  }
  function checkPassage(expectedText, actualText, keepPunct) {
    var expSents = splitPassage(expectedText);
    var actSents = splitPassage(actualText);
    var rows = expSents.map(function (s, i) {
      var act = actSents[i] ? actSents[i].text : '';
      var d = diffText(normalize(s.text, keepPunct), normalize(act, keepPunct));
      return { para: s.para, expected: s.text, actual: act, diff: d,
        perfect: d.wrong === 0 && d.missing === 0 && d.extra === 0 };
    });
    var totals = { sentences: rows.length, perfectSentences: 0, right: 0, wrong: 0, missing: 0, extra: 0, total: 0 };
    rows.forEach(function (r) {
      if (r.perfect) totals.perfectSentences++;
      totals.right += r.diff.right; totals.wrong += r.diff.wrong;
      totals.missing += r.diff.missing; totals.extra += r.diff.extra; totals.total += r.diff.total;
    });
    /* wrong characters for wrong-book */
    var wrongChars = [];
    rows.forEach(function (r) {
      r.diff.ops.forEach(function (o) {
        if ((o.type === 'wrong' || o.type === 'missing') && /[\u4e00-\u9fffA-Za-z]/.test(o.exp))
          wrongChars.push(o.exp);
      });
    });
    return { rows: rows, totals: totals, wrongChars: wrongChars };
  }
  /* Cloze: blank out keywords first, then evenly spaced chunks to reach ratio */
  function cloze(text, ratio, keywords) {
    ratio = Math.max(0.05, Math.min(0.6, ratio || 0.2));
    var answers = [], display = String(text || '');
    var kw = (keywords || []).slice().sort(function (a, b) { return b.length - a.length; });
    kw.forEach(function (k) {
      var idx = display.indexOf(k);
      while (idx >= 0) {
        answers.push({ answer: k, pos: idx });
        display = display.slice(0, idx) + '＿＿' + display.slice(idx + k.length);
        idx = display.indexOf(k, idx + 2);
      }
    });
    var totalChars = display.replace(/[，。！？、；：「」\s＿＿]/g, '').length;
    var target = Math.round(totalChars * ratio);
    var blanked = answers.reduce(function (s, a) { return s + a.answer.length; }, 0);
    if (blanked < target) {
      /* blank evenly spaced 2-char chunks (zh) or words (en) */
      var isEn = /[A-Za-z]/.test(display) && !/[\u4e00-\u9fff]/.test(display);
      if (isEn) {
        var words = display.split(/(\s+)/), wi = words.map(function (w, i) { return /[A-Za-z]{3,}/.test(w) ? i : -1; }).filter(function (i) { return i >= 0; });
        var step = Math.max(2, Math.round(wi.length / Math.max(1, (target - blanked) / 5)));
        for (var t = 0; t < wi.length && blanked < target; t += step) {
          answers.push({ answer: words[wi[t]], pos: wi[t] });
          blanked += words[wi[t]].length; words[wi[t]] = '＿＿';
        }
        display = words.join('');
      } else {
        var chars = display.split('');
        var cand = chars.map(function (c, i) { return /[\u4e00-\u9fff]/.test(c) ? i : -1; }).filter(function (i) { return i >= 0; });
        var step2 = Math.max(3, Math.round(cand.length / Math.max(1, (target - blanked) / 2)));
        for (var u = 2; u + 1 < cand.length && blanked < target; u += step2) {
          var i1 = cand[u], i2 = cand[u + 1];
          if (i2 === i1 + 1) {
            answers.push({ answer: chars[i1] + chars[i2], pos: i1 });
            chars[i1] = '＿'; chars[i2] = '＿'; blanked += 2;
          }
        }
        display = chars.join('');
      }
    }
    answers.sort(function (a, b) { return a.pos - b.pos; });
    return { display: display, answers: answers.map(function (a) { return a.answer; }) };
  }
  function firstCharHints(text) {
    return splitPassage(text).map(function (s) {
      var chars = s.text.split('');
      return chars.map(function (c, i) {
        if (/[，。！？、；：「」,.!?;:"'\s]/.test(c)) return c;
        return i === 0 || /[，。！？、；：]/.test(chars[i - 1]) ? c : '＿';
      }).join('');
    });
  }
  return { PASSAGES: PASSAGES, splitPassage: splitPassage, diffText: diffText,
    checkPassage: checkPassage, cloze: cloze, firstCharHints: firstCharHints, normalize: normalize };
})();
