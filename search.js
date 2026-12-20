/* =========================================================
   Rinascimento · 站内搜索
   关键词 → 艺术家 / 名画 / 年表，一键跳到对应介绍
   依赖：data.js（ARTISTS / PERIODS / TIMELINE）
   ========================================================= */
(function () {
  'use strict';

  const $  = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) => String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

  /* =========================================================
     一、词表
     每位艺术家手工扩充的检索词：别名 / 外号 / 拼音 / 英文异写 /
     代表作 / 常用技法术语 / 城市 / 轶事关键词。
     读不到的词也能靠正文兜底，这里只负责"命中率与排序"。
     ========================================================= */
  const ARTIST_TERMS = {
    giotto: ['乔托', '乔托迪邦多内', '邦多内', 'qiaotuo', 'giottodibondone', '欧洲绘画之父', '文艺复兴之父', '绘画之父',
      '牧童', '牧羊少年', '放羊', '手画的圆', '乔托的圆', 'odiciotto', '斯克罗维尼', '斯克罗维尼礼拜堂', '帕多瓦',
      '湿壁画', '壁画', 'fresco', '钟楼', '乔托钟楼', '大教堂工程总监', '犹大之吻', '庄严圣母', '圣方济各', '向鸟布道',
      '哀悼基督', '契马布埃', '但丁', '丑孩子', '1305'],

    masaccio: ['马萨乔', '托马索迪乔瓦尼', 'masaccio', 'masaqiao', '圣三位一体', '三位一体', '逐出乐园', '纳税银',
      '布兰卡契礼拜堂', '布兰卡奇', '卡尔米内圣母堂', '线性透视', '焦点透视', '透视法', '透视学', '单点透视', 'perspective',
      '体积感', '第一位现代画家', '早逝', '27岁', '1427', '1428'],

    donatello: ['多那太罗', '多纳泰罗', '多纳太罗', 'donatello', 'duonaduoluo', '雕塑家', '雕塑', 'sculpture', '青铜',
      'bronze', '青铜大卫', '圣乔治', '加塔梅拉塔', '骑马像', '朱迪斯', '荷罗孚尼', '抹大拉的马利亚', '祖科内', '哈巴谷',
      '先知像', '对偶', 'contrapposto', '对立式平衡', '浮雕', '浅浮雕', '美第奇', '帕多瓦'],

    angelico: ['安吉利科', '安杰利科', '弗拉安吉利科', '贝亚托安吉利科', '圭多迪彼得罗', 'fraangelico', 'angelico',
      '修士画家', '多明我会', '圣马可修道院', '祭坛画', '金底', '金色背景', '虔诚', '受胎告知', '圣母加冕', '卸下圣体',
      '不要触碰我', '三博士朝拜', '湿壁画', '修士'],

    botticelli: ['波提切利', '桑德罗波提切利', 'botticelli', 'sandro', 'botiqieli', '维纳斯的诞生', '维纳斯', '春',
      '诽谤', '维纳斯与马尔斯', '帕拉斯与半人马', '卡斯泰洛的圣母领报', '神秘的诞生', '青年肖像', '美第奇', '洛伦佐',
      '新柏拉图主义', '线条', '线性美', '蛋彩', '蛋彩画', 'tempera', '金发', '忧郁', '萨佛纳罗拉', '虚荣之火',
      '神曲', '乌菲齐'],

    leonardo: ['达芬奇', '达·芬奇', '列奥纳多', '列奥纳多达芬奇', 'leonardo', 'leonardodavinci', 'davinci', 'dafenqi',
      '芬奇', '芬奇镇', '天才', '全才', '万能人', '文艺复兴人', '蒙娜丽莎', '蒙娜丽莎的微笑', 'monalisa', 'lagiaconda',
      '乔孔达', '最后的晚餐', 'lastsupper', '维特鲁威人', '维特鲁威', '人体比例', '抱银貂的女子', '岩间圣母', '救世主',
      '施洗者圣约翰', '圣哲罗姆', '晕涂法', '渐隐法', 'sfumato', '空气透视', '明暗对照', '明暗法', 'chiaroscuro',
      '金字塔构图', '解剖', '解剖学', 'anatomy', '左撇子', '私生子', '镜像书写', '飞行器', '米兰', '卢浮宫', '昂布瓦兹'],

    michelangelo: ['米开朗基罗', '米开朗琪罗', '米开朗基罗博那罗蒂', 'michelangelo', 'mikelangjiluo', 'buonarroti',
      '大卫', 'david', '创造亚当', '西斯廷', '西斯廷礼拜堂', '天顶画', '圣殇', 'pieta', '最后的审判', '摩西像',
      '叛逆的奴隶', '酒神巴克斯', '德尔菲女先知', '雕塑', '大理石', '卡拉拉', '解剖', '左撇子', '脾气', '湿壁画',
      '罗马', '圣彼得大教堂', '穹顶', '十四行诗', '但丁'],

    raphael: ['拉斐尔', '拉斐尔桑齐奥', '拉斐尔桑西', 'raphael', 'raffaello', 'lafeier', 'sanzio', '雅典学院',
      'schoolofathens', '西斯廷圣母', '椅中圣母', '披纱的女子', '基督显圣容', '伽拉忒亚', '巴尔达萨雷卡斯蒂利奥内',
      '文艺复兴三杰', '三杰', '和谐', '对称', '圣母', '圣母子', '梵蒂冈', '签字厅', '罗马', '早逝', '37岁'],

    giorgione: ['乔尔乔内', '乔尔乔涅', 'giorgione', 'qiaoerqiaonei', '暴风雨', 'thetempest', '沉睡的维纳斯', '劳拉肖像',
      '三哲人', '老妇人', '牧人朝拜', '威尼斯画派', '色彩', '油画', '神秘', '神秘感', '早逝', '33岁', '瘟疫'],

    titian: ['提香', '提香韦切利奥', '提齐亚诺', 'titian', 'tiziano', 'tixiang', '色彩之王', '乌尔比诺的维纳斯',
      '圣母升天', '神圣与世俗之爱', '花神', '戴安娜与阿克泰翁', '圣母哀悼基督', '巴克斯与阿里阿德涅', '劫掠欧罗巴',
      '威尼斯画派', '油画', '色彩', '厚涂', '笔触', '长寿', '88岁', '瘟疫'],

    veyck: ['扬凡艾克', '凡艾克', '凡·艾克', '扬·凡·艾克', 'vaneyck', 'janvaneyck', 'fanyangaike', '阿尔诺芬尼夫妇像',
      '阿尔诺芬尼', '根特祭坛画', '根特', '罗林大臣的圣母', '红衣主教阿尔贝加蒂', '受胎告知', '卢卡圣母', '油画发明',
      '油性颜料', '油彩', 'oil', '北方文艺复兴', '尼德兰', '布鲁日', '镜子', '签名', '细节'],

    bosch: ['博斯', '希罗尼穆斯博斯', 'bosch', 'hieronymusbosch', '人间乐园', 'gardenofearthlydelights', '愚人船',
      '圣安东尼的诱惑', '死亡与守财奴', '取出愚痴之石', '浪子', '超现实', '超现实主义', '怪物', '怪诞', '恶魔', '地狱',
      '三联画', '尼德兰', '北方文艺复兴'],

    bruegel: ['勃鲁盖尔', '老彼得勃鲁盖尔', '老勃鲁盖尔', '农民勃鲁盖尔', 'bruegel', 'brueghel', 'pieterbruegel',
      'bulugai er', '巴别塔', 'towerofbabel', '雪中猎人', '叛逆天使的堕落', '死亡的胜利', '农民的婚宴', '盲人的寓言',
      '农民的舞蹈', '农民', '农村', '风俗画', '冬景', '雪景', '尼德兰', '北方文艺复兴'],

    durer: ['丢勒', '阿尔布雷希特丢勒', 'durer', 'dürer', 'albrechtdurer', 'diule', '四骑士', '启示录', '野兔',
      '忧郁', '忧郁i', '亚当与夏娃', '骑士死神与恶魔', '犀牛', '大草皮', '二十八岁自画像', '自画像', '版画', '木刻',
      '铜版画', 'engraving', 'woodcut', '德国文艺复兴', '纽伦堡', '透视学', '人体比例', '意大利'],

    holbein: ['荷尔拜因', '小汉斯荷尔拜因', '汉斯荷尔拜因', 'holbein', 'hansholbein', '大使', 'theambassadors',
      '亨利八世', '丹麦的克里斯蒂娜', '墓中的基督', '商人乔治吉斯', '肖像', '肖像画', 'portrait', '都铎', '英国宫廷',
      '巴塞尔', '宗教改革', '变形骷髅', '双人肖像'],

    piero: ['皮耶罗', '皮耶罗德拉弗朗切斯卡', '弗朗切斯卡', 'pierodellafrancesca', 'piero', '鞭笞基督', 'flagellation',
      '复活', 'resurrection', '基督受洗', '乌尔比诺公爵夫妇像', '透视', '几何', '数学', '比例', '阿雷佐', '壁画',
      '宁静', '单纯', '蒙特费尔特罗'],

    mantegna: ['曼特尼亚', '安德烈亚曼特尼亚', 'mantegna', 'andreamantegna', '死去的基督', '哀悼基督', '婚礼房',
      '婚礼房天顶', '圣塞巴斯蒂安', '凯撒的凯旋', '仰视透视', '缩短透视', 'foreshortening', '考古', '古罗马', '帕多瓦',
      '曼图亚', '贡扎加', '蛋彩', '青铜感'],

    ghirlandaio: ['吉兰达约', '多梅尼科吉兰达约', 'ghirlandaio', 'domenicoghirlandaio', '乔瓦娜托纳博尼', '圣母的诞生',
      '最后的晚餐', '牧人朝拜', '佛罗伦萨', '湿壁画', '作坊', '米开朗基罗的老师', '新圣母大殿', '托纳博尼'],

    veronese: ['委罗内塞', '保罗委罗内塞', '卡利亚里', 'veronese', 'paoloveronese', 'caliari', '加纳的婚礼',
      '利未家的宴会', '玛尔斯与维纳斯', '大流士的家族', '威尼斯画派', '宴会', '宏大', '银灰色', '色彩', '宗教裁判所',
      '装饰'],

    tintoretto: ['丁托列托', '雅各布罗布斯蒂', 'tintoretto', 'jacoporobusti', '最后的晚餐', '圣马可解救奴隶',
      '苏珊娜与长老', '天堂', '威尼斯画派', '运动', '透视', '戏剧性', '光影', '快速作画', '染工之子', '圣洛可大会堂'],

    pontormo: ['彭托尔莫', '蓬托尔莫', '雅各布卡鲁奇', 'pontormo', 'jacopocarpucci', '卸下圣体', '访亲', '戟兵肖像',
      '两个朋友的肖像', '样式主义', '手法主义', '变形', '扭曲', '拉长', '神经质', '佛罗伦萨'],

    bronzino: ['布龙齐诺', '布隆齐诺', '阿尼奥洛布龙齐诺', 'bronzino', 'agnolobronzino', '维纳斯丘比特愚行与时间',
      '埃莱奥诺拉', '卢克雷齐娅潘恰蒂基', '持书的青年', '肖像', '冷峻', '宫廷', '美第奇', '样式主义', '瓷釉'],

    cranach: ['克拉纳赫', '老卢卡斯克拉纳赫', 'cranach', 'lucascranach', '亚当与夏娃', '朱迪斯', '青春之泉',
      '马丁路德肖像', '马丁路德', '宗教改革', '德国文艺复兴', '维滕贝格', '宫廷画家', '裸体', '蛇', '签名飞龙'],

    grunewald: ['格吕内瓦尔德', '格鲁内瓦尔德', 'grunewald', 'grünewald', 'mathisgrunewald', '伊森海姆祭坛画',
      '伊森海姆', '基督受难', '天使的合奏', '圣安东尼的诱惑', '受胎告知', '祭坛画', '德国文艺复兴', '病态', '痛苦',
      '色彩', '恐怖'],

    greco: ['埃尔格列柯', '格列柯', '埃尔·格列柯', 'elgreco', 'greco', 'theotokopoulos', '托莱多', '托莱多风景',
      '奥尔加斯伯爵的葬礼', '揭开第五印', '受胎告知', '西班牙', '变形', '拉长', '火焰', '冷蓝', '神秘主义', '样式主义',
      '晚年']
  };

  /* 流派 / 时期：用户常直接拿它当检索词 */
  const PERIOD_TERMS = {
    proto: ['前奏', '黎明', '乔托时代', '13世纪', '14世纪', '1300', '1300s', '中世纪晚期', '四百年代前'],
    early: ['早期文艺复兴', '文艺复兴早期', '早期', '15世纪', '1400', '1400s', 'quattrocento', '佛罗伦萨画派', '四百年代'],
    high: ['盛期文艺复兴', '文艺复兴盛期', '盛期', '16世纪', '1500', '1500s', 'cinquecento', '古典主义', '三杰'],
    venetian: ['威尼斯画派', '威尼斯', '色彩派', 'colorito', '威尼斯文艺复兴', '油画色彩', '水城'],
    northern: ['北方文艺复兴', '尼德兰', '佛兰德斯', '佛莱芒', '荷兰', '比利时', '德国文艺复兴', '北方', '低地国家'],
    mannerism: ['样式主义', '手法主义', '风格主义', '矫饰主义', 'maniera', '晚期文艺复兴', '风格化']
  };

  /* 名画的俗称 / 外文异写（标题本身已自动入索引，这里补常用别名） */
  const WORK_ALIASES = {
    '蒙娜丽莎': ['蒙娜丽莎的微笑', '乔孔达', 'la gioconda', 'mona lisa', 'mengnalisha', '丽莎'],
    '最后的晚餐': ['最后的晚餐厅', 'last supper', 'zuihoude wancan'],
    '维特鲁威人': ['维特鲁威人比例图', '人体比例图', 'vitruvian man', 'weitelu Weiren'],
    '维纳斯的诞生': ['维纳斯诞生', 'birth of venus'],
    '春': ['春 Allegory', 'primavera', 'primavera'],
    '雅典学院': ['雅典学派', 'school of athens', 'yadian xueyuan'],
    '大卫': ['大卫像', 'david', 'dawei'],
    '创造亚当': ['creation of adam', 'chuangzao yadan'],
    '圣殇': ['哀悼基督', 'pieta', '圣母子哀悼'],
    '人间乐园': ['garden of earthly delights', 'renjian leyuan'],
    '巴别塔': ['通天塔', 'tower of babel', 'babel'],
    '雪中猎人': ['猎人雪景', 'hunters in the snow'],
    '阿尔诺芬尼夫妇像': ['阿尔诺芬尼婚礼', 'arnolfini portrait'],
    '根特祭坛画': ['神秘的羔羊', 'ghent altarpiece'],
    '大使': ['大使们', 'the ambassadors'],
    '野兔': ['小野兔', 'hare', 'young hare'],
    '暴风雨': ['the tempest', '暴风雨 giorgione'],
    '沉睡的维纳斯': ['sleeping venus'],
    '乌尔比诺的维纳斯': ['venus of urbino'],
    '西斯廷圣母': ['sistine madonna'],
    '椅中圣母': ['madonna della sedia'],
    '死去的基督': ['哀悼基督 mantegna', 'lamentation of christ'],
    '鞭笞基督': ['flagellation of christ'],
    '加纳的婚礼': ['wedding at cana'],
    '圣马可解救奴隶': ['miracle of the slave'],
    '卸下圣体': ['deposition', '基督下十字架'],
    '天使的合奏': ['concert of angels'],
    '托莱多风景': ['view of toledo'],
    '奥尔加斯伯爵的葬礼': ['burial of count orgaz'],
    '忧郁 I': ['忧郁', 'melencolia'],
    '四骑士': ['启示录四骑士', 'four horsemen']
  };

  const HOT = ['蒙娜丽莎', '晕涂法', '威尼斯画派', '线性透视', '大卫', '湿壁画', '样式主义', '农民勃鲁盖尔',
    '明暗对照', '根特祭坛画', '西班牙', '达芬奇'];

  /* 跨艺术家的概念词：一个词可以同时命中数位画家 */
  const CONCEPT_TERMS = [
    { t: ['文艺复兴三杰', '三杰', '三大师', '文艺复兴三大师'], ids: ['leonardo', 'michelangelo', 'raphael'] },
    { t: ['美第奇', '美第奇家族', '赞助人', 'patron', '洛伦佐'], ids: ['donatello', 'botticelli', 'leonardo', 'michelangelo', 'raphael', 'bronzino'] },
    { t: ['教皇', '教廷', '梵蒂冈'], ids: ['raphael', 'michelangelo', 'giotto'] },
    { t: ['圣母', '圣母子', 'madonna', '圣母子像'], ids: ['raphael', 'botticelli', 'angelico', 'leonardo', 'piero', 'mantegna', 'grunewald'] },
    { t: ['祭坛画', 'altarpiece', '多联画', '三联画'], ids: ['veyck', 'grunewald', 'angelico', 'piero', 'bosch'] },
    { t: ['裸体', 'nude', '人体'], ids: ['michelangelo', 'botticelli', 'titian', 'giorgione', 'cranach', 'durer'] },
    { t: ['神话', '神话画', '异教', 'mythology'], ids: ['botticelli', 'titian', 'giorgione', 'mantegna', 'veronese'] },
    { t: ['雕塑', '雕刻', 'sculpture', '大理石'], ids: ['michelangelo', 'donatello'] },
    { t: ['版画', '木刻', '铜版画', 'engraving', 'woodcut'], ids: ['durer', 'holbein', 'cranach', 'bruegel'] },
    { t: ['农民', '农村', '风俗画', '乡村', '乡村生活'], ids: ['bruegel'] },
    { t: ['超现实', '怪诞', '幻想', '怪物', '恶魔'], ids: ['bosch', 'bruegel'] },
    { t: ['色彩', '颜色', 'colorito', '色彩派'], ids: ['titian', 'veronese', 'tintoretto', 'giorgione'] },
    { t: ['线条', '线描', '素描', 'disegno'], ids: ['botticelli', 'michelangelo', 'raphael', 'pontormo'] },
    { t: ['透视', '透视法', '线性透视', '焦点透视', '透视学'], ids: ['masaccio', 'piero', 'mantegna', 'leonardo', 'tintoretto'] },
    { t: ['解剖', '解剖学', 'anatomy'], ids: ['leonardo', 'michelangelo', 'durer'] },
    { t: ['油画', 'oil painting', '油彩', '油性颜料'], ids: ['veyck', 'titian', 'giorgione', 'veronese', 'tintoretto'] },
    { t: ['蛋彩', 'tempera', '蛋彩画'], ids: ['botticelli', 'mantegna', 'angelico', 'piero'] },
    { t: ['湿壁画', 'fresco', '壁画'], ids: ['giotto', 'masaccio', 'angelico', 'michelangelo', 'raphael', 'ghirlandaio'] },
    { t: ['肖像', '肖像画', 'portrait'], ids: ['holbein', 'bronzino', 'titian', 'leonardo', 'raphael', 'durer', 'pontormo', 'giorgione'] },
    { t: ['天才', '全才', '博学', '通才'], ids: ['leonardo', 'michelangelo', 'durer'] },
    { t: ['早逝', '英年早逝'], ids: ['masaccio', 'raphael', 'giorgione'] },
    { t: ['宗教改革', '路德', '新教'], ids: ['cranach', 'holbein', 'durer'] },
    { t: ['宫廷', '宫廷画家'], ids: ['holbein', 'bronzino', 'cranach', 'veronese'] },
    { t: ['金底', '金色背景', '拜占庭'], ids: ['angelico', 'giotto', 'grunewald'] },
    { t: ['镜子', '镜像'], ids: ['veyck', 'bosch'] },
    { t: ['自画像', 'self-portrait'], ids: ['durer'] },
    { t: ['神秘主义', '灵性'], ids: ['greco', 'grunewald', 'angelico'] },
    { t: ['变形', '拉长', '扭曲', '扭动'], ids: ['greco', 'pontormo', 'bronzino', 'grunewald'] },
    { t: ['左撇子'], ids: ['leonardo', 'michelangelo'] },
    { t: ['私生子'], ids: ['leonardo'] },
    { t: ['色彩之王'], ids: ['titian'] },
    { t: ['农民画家'], ids: ['bruegel'] },
    { t: ['修士', '修士画家', '多明我会'], ids: ['angelico'] },
    { t: ['染工之子'], ids: ['tintoretto'] },
    { t: ['飞行器', '镜像书写', '手稿'], ids: ['leonardo'] }
  ];

  /* =========================================================
     二、索引
     ========================================================= */
  const norm = (s) => String(s == null ? '' : s)
    .toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[·・,，。、；;:：!！?？'"“”‘’()（）\[\]【】《》<>\/\\\-—_+~`*|]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const compact = (s) => norm(s).replace(/\s+/g, '');

  let INDEX = null;

  function buildIndex() {
    const docs = [];

    /* --- 艺术家 --- */
    ARTISTS.forEach(a => {
      const p = PERIODS[a.period] || { name: a.period, span: '', color: '#8a6d3b' };
      const keys = [];
      const push = (t, w) => {
        const n = norm(t);
        if (n) keys.push({ t: n, tc: compact(n), w: w });
      };

      push(a.name, 130);
      push(a.full, 120);
      push(a.en, 105);
      push(a.years, 34);

      (ARTIST_TERMS[a.id] || []).forEach(t => push(t, t.length <= 6 ? 80 : 64));
      CONCEPT_TERMS.forEach(c => {
        if (c.ids.indexOf(a.id) === -1) return;
        c.t.forEach(t => push(t, t.length <= 6 ? 74 : 62));
      });
      (PERIOD_TERMS[a.period] || []).forEach(t => push(t, 46));
      push(p.name, 52);
      (a.city || '').split('·').forEach(c => push(c, 44));

      const hay = norm([
        a.name, a.full, a.en, a.years, a.city, a.tagline, a.intro, a.quote,
        (a.style || []).join(' '),
        (a.life || []).join(' '),
        (a.anecdotes || []).map(x => x.title + ' ' + x.text).join(' '),
        (a.works || []).map(w => [w.title, w.en, w.year, w.medium, w.size, w.museum, w.desc].join(' ')).join(' ')
      ].join(' '));

      docs.push({
        type: 'artist', id: a.id,
        title: a.name, sub: a.en, meta: (p.name || '') + '　' + a.years,
        thumb: a.portrait, href: 'artist.html?id=' + encodeURIComponent(a.id),
        keys, hay, art: a
      });
    });

    /* --- 名画 --- */
    ARTISTS.forEach(a => {
      const p = PERIODS[a.period] || { name: '' };
      (a.works || []).forEach((w, i) => {
        const keys = [];
        const push = (t, wt) => {
          const n = norm(t);
          if (n) keys.push({ t: n, tc: compact(n), w: wt });
        };
        push(w.title, 135);
        push(w.en, 110);
        (WORK_ALIASES[w.title] || []).forEach(t => push(t, 100));
        push(a.name, 58);
        push(a.en, 42);
        (PERIOD_TERMS[a.period] || []).forEach(t => push(t, 34));
        push(p.name, 40);
        push(w.medium, 26);
        push(w.museum, 26);
        push(String(w.num || ''), 38);
        push(String(w.year || ''), 30);

        const hay = norm([w.title, w.en, w.year, w.medium, w.size, w.museum, w.desc, a.name].join(' '));
        docs.push({
          type: 'work', id: a.id + '--' + i,
          title: w.title, sub: w.en || '', meta: (w.year || '') + '　·　' + a.name,
          thumb: w.img, href: 'gallery.html?w=' + encodeURIComponent(a.id + '--' + i),
          keys, hay, work: w, artist: a
        });
      });
    });

    /* --- 年表 --- */
    (typeof TIMELINE !== 'undefined' ? TIMELINE : []).forEach(t => {
      const keys = [];
      const push = (s, wt) => {
        const n = norm(s);
        if (n) keys.push({ t: n, tc: compact(n), w: wt });
      };
      push(String(t.year), 70);
      push(t.title, 95);
      const p = PERIODS[t.tag] || { short: '' };
      push(p.short, 30);
      const hay = norm([t.title, t.desc, String(t.year)].join(' '));
      docs.push({
        type: 'event', id: 'y' + t.year,
        title: t.title, sub: String(t.year), meta: (p.name || '') + '　' + t.year,
        thumb: '', href: 'timeline.html?y=' + t.year,
        keys, hay, event: t
      });
    });

    INDEX = docs;
    return docs;
  }

  /* ---------- 简易编辑距离（容错拼写） ---------- */
  function lev(a, b) {
    if (Math.abs(a.length - b.length) > 2) return 99;
    const m = a.length, n = b.length;
    let prev = new Array(n + 1).fill(0).map((_, i) => i);
    for (let i = 1; i <= m; i++) {
      const cur = [i];
      for (let j = 1; j <= n; j++) {
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      }
      prev = cur;
    }
    return prev[n];
  }

  function isLatin(s) { return /^[a-z0-9\s.'-]+$/.test(s); }

  /* ---------- 打分 ---------- */
  function scoreDoc(doc, tokens) {
    let total = 0, why = '';

    for (let i = 0; i < tokens.length; i++) {
      const tk = tokens[i], tc = tk.replace(/\s+/g, '');
      let best = 0, bestTerm = '';

      for (let k = 0; k < doc.keys.length; k++) {
        const key = doc.keys[k];
        let s = 0;

        if (key.t === tk || key.tc === tc) s = key.w * 1.45;
        else if (tk.length >= 2 && (key.t.startsWith(tk) || key.tc.startsWith(tc))) s = key.w * 0.92;
        else if (tk.length >= 2 && (key.t.includes(tk) || key.tc.includes(tc))) s = key.w * 0.62;
        else if (tk.length >= 5 && isLatin(tk) && lev(tk, key.t) <= 2) s = key.w * 0.42;

        if (s > best) { best = s; bestTerm = key.t; }
      }

      /* 正文兜底 */
      if (!best && tk.length >= 2 && doc.hay.includes(tk)) { best = 13; bestTerm = tk; }
      if (!best) return null;  // 多词查询要求同时命中

      total += best;
      if (!why && bestTerm) why = bestTerm;
    }

    total *= doc.type === 'artist' ? 1.18 : doc.type === 'work' ? 1 : 0.9;
    return { score: total, why };
  }

  function search(q) {
    if (!INDEX) buildIndex();
    const raw = String(q || '').trim();
    if (!raw) return null;

    const tokens = norm(raw).split(/\s+/).filter(Boolean);
    if (!tokens.length) return null;

    /* 查询变体：中文名里的间隔号（达·芬奇）、空格（达 芬奇）会切碎词，
       这里再补一个"去掉所有分隔符"的整串变体，保证原名能精确命中。 */
    const variants = [tokens];
    const merged = compact(raw);
    if (tokens.length > 1 && merged.length >= 2) variants.push([merged]);

    const hits = [];
    INDEX.forEach(d => {
      let best = null;
      for (let i = 0; i < variants.length; i++) {
        const r = scoreDoc(d, variants[i]);
        if (r && (!best || r.score > best.score)) best = r;
      }
      if (best) hits.push({ doc: d, score: best.score, why: best.why });
    });
    hits.sort((a, b) => b.score - a.score);

    return {
      artists: hits.filter(h => h.doc.type === 'artist').slice(0, 6),
      works: hits.filter(h => h.doc.type === 'work').slice(0, 6),
      events: hits.filter(h => h.doc.type === 'event').slice(0, 4),
      total: hits.length
    };
  }

  /* =========================================================
     三、界面
     ========================================================= */
  let layer, input, resultsEl, tipsEl, items = [], sel = -1, lastQ = '';

  function ensureUI() {
    if (layer) return layer;

    layer = document.createElement('div');
    layer.className = 'search-layer';
    layer.id = 'searchLayer';
    layer.setAttribute('hidden', '');
    layer.innerHTML = `
      <div class="search-panel" role="dialog" aria-modal="true" aria-label="站内搜索">
        <div class="search-field">
          <svg class="sicon" width="18" height="18" viewBox="0 0 24 24" fill="none"
               stroke="currentColor" stroke-width="1.7"><circle cx="11" cy="11" r="7"/><path d="M16.4 16.4 21 21"/></svg>
          <input id="searchInput" type="search" autocomplete="off" spellcheck="false"
                 placeholder="搜画家、画作、流派、技法……  例如：晕涂法 / 威尼斯 / 湿壁画"
                 aria-label="搜索关键词">
          <button class="search-close" type="button" aria-label="关闭搜索">Esc</button>
        </div>
        <div class="search-tips" id="searchTips"></div>
        <div class="search-results" id="searchResults" role="listbox" aria-label="搜索结果"></div>
        <div class="search-foot">
          <span><kbd>↑</kbd><kbd>↓</kbd> 选择</span>
          <span><kbd>Enter</kbd> 打开</span>
          <span><kbd>Esc</kbd> 关闭</span>
          <span class="sf-hint">支持中文名 / 英文名 / 拼音 / 技法术语 / 流派</span>
        </div>
      </div>`;
    document.body.appendChild(layer);

    input = $('#searchInput', layer);
    resultsEl = $('#searchResults', layer);
    tipsEl = $('#searchTips', layer);

    tipsEl.innerHTML = '';
    const tipLabel = document.createElement('span');
    tipLabel.className = 'st-label';
    tipLabel.textContent = '热门：';
    tipsEl.appendChild(tipLabel);
    HOT.forEach(t => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'st-chip'; b.textContent = t;
      b.addEventListener('click', () => { input.value = t; run(t); input.focus(); });
      tipsEl.appendChild(b);
    });

    layer.addEventListener('mousedown', e => { if (e.target === layer) close(); });
    $('.search-close', layer).addEventListener('click', close);

    input.addEventListener('input', () => run(input.value));
    input.addEventListener('keydown', onKey);

    return layer;
  }

  function open(prefill) {
    ensureUI();
    layer.removeAttribute('hidden');
    document.body.classList.add('search-open');
    input.value = prefill || '';
    run(input.value);
    setTimeout(() => input.focus(), 30);
  }

  function close() {
    if (!layer) return;
    layer.setAttribute('hidden', '');
    document.body.classList.remove('search-open');
    sel = -1;
  }

  function isOpen() { return layer && !layer.hasAttribute('hidden'); }

  function groupHTML(title, count, rows) {
    if (!rows.length) return '';
    return `<div class="sr-group">
      <div class="sr-head"><span>${title}</span><em>${count}</em></div>
      ${rows.join('')}
    </div>`;
  }

  function itemHTML(h, i) {
    const d = h.doc;
    const thumb = d.thumb
      ? `<span class="sr-thumb"><img src="${esc(d.thumb)}" alt="" loading="lazy"></span>`
      : `<span class="sr-thumb sr-thumb--text">${esc(String(d.sub).slice(0, 4))}</span>`;
    const badge = d.type === 'artist' ? '艺术家' : d.type === 'work' ? '名画' : '年表';
    return `<a class="sr-item" href="${esc(d.href)}" data-i="${i}" role="option">
      ${thumb}
      <span class="sr-body">
        <span class="sr-line"><b>${esc(d.title)}</b><i class="sr-badge">${badge}</i></span>
        <span class="sr-sub">${esc(d.sub)}</span>
        <span class="sr-meta">${esc(d.meta)}</span>
      </span>
      <span class="sr-go">进入 →</span>
    </a>`;
  }

  function run(q) {
    const query = String(q || '').trim();
    lastQ = query;
    sel = -1;

    if (!query) {
      resultsEl.innerHTML = `<div class="sr-empty">
        <p class="sr-empty-t">想找谁？</p>
        <p class="sr-empty-d">输入画家名字（乔托 / 达芬奇 / Dürer）、画作（蒙娜丽莎 / 人间乐园）、
        流派（威尼斯画派 / 北方文艺复兴）或技法（晕涂法 / 线性透视 / 湿壁画），
        也可以直接打拼音。</p>
      </div>`;
      items = [];
      return;
    }

    const r = search(query);
    const all = r ? [].concat(r.artists, r.works, r.events) : [];

    if (!all.length) {
      resultsEl.innerHTML = `<div class="sr-empty">
        <p class="sr-empty-t">没有找到「${esc(query)}」</p>
        <p class="sr-empty-d">试试更短的关键词，或者从上面的热门词开始。</p>
      </div>`;
      items = [];
      return;
    }

    let html = '', idx = 0;
    const aRows = r.artists.map(h => { const s = itemHTML(h, idx); idx++; return s; });
    const wRows = r.works.map(h => { const s = itemHTML(h, idx); idx++; return s; });
    const eRows = r.events.map(h => { const s = itemHTML(h, idx); idx++; return s; });

    html += groupHTML('艺术家', r.artists.length, aRows);
    html += groupHTML('名画', r.works.length, wRows);
    html += groupHTML('年表', r.events.length, eRows);

    resultsEl.innerHTML = html;
    items = $$('.sr-item', resultsEl);
    items.forEach(el => {
      el.addEventListener('mouseenter', () => setSel(+el.dataset.i));
    });
  }

  function setSel(i) {
    sel = i;
    items.forEach((el, k) => el.classList.toggle('sel', k === i));
    if (items[i]) items[i].scrollIntoView({ block: 'nearest' });
  }

  function onKey(e) {
    if (e.key === 'Escape') { e.preventDefault(); close(); return; }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!items.length) return;
      setSel((sel + 1) % items.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (!items.length) return;
      setSel((sel - 1 + items.length) % items.length);
    } else if (e.key === 'Enter') {
      const target = items[sel] || items[0];
      if (target) { e.preventDefault(); location.href = target.getAttribute('href'); }
    }
  }

  /* ---------- 页头入口 ---------- */
  function mountButton() {
    const bar = $('.site-header .bar');
    if (!bar || $('#searchBtn')) return;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'search-btn';
    btn.id = 'searchBtn';
    btn.setAttribute('aria-label', '搜索站内内容');
    btn.innerHTML = `
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
        <circle cx="11" cy="11" r="7"/><path d="M16.4 16.4 21 21"/>
      </svg>
      <span>搜索</span><kbd>/</kbd>`;
    btn.addEventListener('click', () => open(''));

    const nav = $('#nav', bar);
    if (nav) bar.insertBefore(btn, nav); else bar.appendChild(btn);
  }

  function bindGlobalKeys() {
    document.addEventListener('keydown', e => {
      const tag = (e.target.tagName || '').toLowerCase();
      const typing = tag === 'input' || tag === 'textarea' || e.target.isContentEditable;

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault(); open(''); return;
      }
      if (e.key === '/' && !typing && !isOpen()) {
        e.preventDefault(); open(''); return;
      }
      if (e.key === 'Escape' && isOpen()) close();
    });
  }

  function boot() {
    if (typeof ARTISTS === 'undefined') return;
    buildIndex();
    mountButton();
    bindGlobalKeys();

    /* 允许 ?q=关键词 直接打开搜索 */
    const q = new URLSearchParams(location.search).get('q');
    if (q) open(q);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

  window.Rinascimento = window.Rinascimento || {};
  window.Rinascimento.search = search;
})();
