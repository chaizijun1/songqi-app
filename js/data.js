export const TONE_NAMES = { 1: '一声', 2: '二声', 3: '三声', 4: '四声' };

export const SOUNDS = {
  b: {
    initial: 'b', type: 'stop', aspirated: false, pair: 'p', place: '双唇',
    label: 'b（不送气）', short: 'b',
    tip: '双唇轻轻一碰就放开，像说“爸”的开头。手放到嘴前，几乎感觉不到风。',
    cue: '轻轻一碰，不拖气',
  },
  p: {
    initial: 'p', type: 'stop', aspirated: true, pair: 'b', place: '双唇',
    label: 'p（送气）', short: 'p',
    tip: '双唇闭紧，突然放开，像吹灭生日蜡烛一样送出一股气。手背放在嘴前，要能感到风。',
    cue: '双唇一开，送出一口气',
  },
  d: {
    initial: 'd', type: 'stop', aspirated: false, pair: 't', place: '舌尖上齿龈',
    label: 'd（不送气）', short: 'd',
    tip: '舌尖抵住上齿背，轻轻弹开，声音短，不要拖出一口气。',
    cue: '舌尖一弹，短短的',
  },
  t: {
    initial: 't', type: 'stop', aspirated: true, pair: 'd', place: '舌尖上齿龈',
    label: 't（送气）', short: 't',
    tip: '舌尖抵住上齿背，弹开时“噗”地送出一口气。可以对着纸条练，让纸条飘起来。',
    cue: '舌尖弹开，气冲出来',
  },
  g: {
    initial: 'g', type: 'stop', aspirated: false, pair: 'k', place: '舌根软腭',
    label: 'g（不送气）', short: 'g',
    tip: '舌根抵住软腭，轻轻放开。喉咙不要用力挤，气流短短的。',
    cue: '舌根一松，不拖气',
  },
  k: {
    initial: 'k', type: 'stop', aspirated: true, pair: 'g', place: '舌根软腭',
    label: 'k（送气）', short: 'k',
    tip: '舌根抵住软腭，放开时像轻轻咳一下那样送气，但不要真的咳。手背要感到一股风。',
    cue: '舌根放开，气冲出来',
  },
  z: {
    initial: 'z', type: 'affricate', aspirated: false, pair: 'c', place: '舌尖前',
    label: 'z（不送气）', short: 'z',
    tip: '舌尖抵住下齿背，先把气堵住，再轻轻擦开。擦音短短的，不要拉长。',
    cue: '先堵后擦，短一点',
  },
  c: {
    initial: 'c', type: 'affricate', aspirated: true, pair: 'z', place: '舌尖前',
    label: 'c（送气）', short: 'c',
    tip: '先像 z 一样堵住，再用力擦开，把气送长一点，像小蛇“呲——”。',
    cue: '先堵后擦，气送长',
  },
  zh: {
    initial: 'zh', type: 'affricate', aspirated: false, pair: 'ch', place: '舌尖后',
    label: 'zh（不送气）', short: 'zh',
    tip: '舌尖往上翘，抵住硬腭前部，短促放开。舌头不要碰牙齿。',
    cue: '舌尖上翘，短短的',
  },
  ch: {
    initial: 'ch', type: 'affricate', aspirated: true, pair: 'zh', place: '舌尖后',
    label: 'ch（送气）', short: 'ch',
    tip: '舌尖上翘抵住硬腭，放开时送出一口气，像火车“吃——”。',
    cue: '舌尖上翘，气送出去',
  },
  j: {
    initial: 'j', type: 'affricate', aspirated: false, pair: 'q', place: '舌面前',
    label: 'j（不送气）', short: 'j',
    tip: '舌面前部抵住硬腭，轻轻放开，气流短。嘴角不要咧得太开。',
    cue: '舌面一松，不拖气',
  },
  q: {
    initial: 'q', type: 'affricate', aspirated: true, pair: 'j', place: '舌面前',
    label: 'q（送气）', short: 'q',
    tip: '舌面前部抵住硬腭，放开时送出细长的一口气，像“七——”开头的那股风。',
    cue: '舌面放开，细长送气',
  },
};

export const ASPIRATED = ['p', 't', 'k', 'c', 'ch', 'q'];
export const CONTROLS = ['b', 'd', 'g', 'z', 'zh', 'j'];

export const PAIRS = [
  {
    id: 'bp', initials: ['b', 'p'], control: 'b', aspirated: 'p', final: 'a', tone: 1,
    items: {
      b: { char: '八', pinyin: 'bā', audio: 'ba', tone: 1 },
      p: { char: '趴', pinyin: 'pā', audio: 'pa', tone: 1 },
    },
  },
  {
    id: 'dt', initials: ['d', 't'], control: 'd', aspirated: 't', final: 'a', tone: 4,
    items: {
      d: { char: '大', pinyin: 'dà', audio: 'da', tone: 4 },
      t: { char: '踏', pinyin: 'tà', audio: 'ta', tone: 4 },
    },
  },
  {
    id: 'gk', initials: ['g', 'k'], control: 'g', aspirated: 'k', final: 'ou', tone: 3,
    items: {
      g: { char: '狗', pinyin: 'gǒu', audio: 'gou', tone: 3 },
      k: { char: '口', pinyin: 'kǒu', audio: 'kou', tone: 3 },
    },
  },
  {
    id: 'zc', initials: ['z', 'c'], control: 'z', aspirated: 'c', final: 'i', tone: 4,
    items: {
      z: { char: '字', pinyin: 'zì', audio: 'zi', tone: 4 },
      c: { char: '刺', pinyin: 'cì', audio: 'ci', tone: 4 },
    },
  },
  {
    id: 'zhch', initials: ['zh', 'ch'], control: 'zh', aspirated: 'ch', final: 'i', tone: 3,
    items: {
      zh: { char: '纸', pinyin: 'zhǐ', audio: 'zhi', tone: 3 },
      ch: { char: '尺', pinyin: 'chǐ', audio: 'chi', tone: 3 },
    },
  },
  {
    id: 'jq', initials: ['j', 'q'], control: 'j', aspirated: 'q', final: 'i', tone: 1,
    items: {
      j: { char: '鸡', pinyin: 'jī', audio: 'ji', tone: 1 },
      q: { char: '七', pinyin: 'qī', audio: 'qi', tone: 1 },
    },
  },
];

const EXTRA_PAIRS = [
  {
    id: 'bp1', initials: ['b', 'p'], control: 'b', aspirated: 'p', final: '', tone: 1,
    items: {
      b: { char: '包', pinyin: 'bāo', audio: 'bp_bao_c', tone: 1 },
      p: { char: '抛', pinyin: 'pāo', audio: 'bp_bao_a', tone: 1 },
    },
  },
  {
    id: 'bp2', initials: ['b', 'p'], control: 'b', aspirated: 'p', final: '', tone: 1,
    items: {
      b: { char: '帮', pinyin: 'bāng', audio: 'bp_bang_c', tone: 1 },
      p: { char: '乓', pinyin: 'pāng', audio: 'bp_bang_a', tone: 1 },
    },
  },
  {
    id: 'bp3', initials: ['b', 'p'], control: 'b', aspirated: 'p', final: '', tone: 1,
    items: {
      b: { char: '杯', pinyin: 'bēi', audio: 'bp_bei_c', tone: 1 },
      p: { char: '胚', pinyin: 'pēi', audio: 'bp_bei_a', tone: 1 },
    },
  },
  {
    id: 'bp4', initials: ['b', 'p'], control: 'b', aspirated: 'p', final: '', tone: 1,
    items: {
      b: { char: '奔', pinyin: 'bēn', audio: 'bp_ben_c', tone: 1 },
      p: { char: '喷', pinyin: 'pēn', audio: 'bp_ben_a', tone: 1 },
    },
  },
  {
    id: 'bp5', initials: ['b', 'p'], control: 'b', aspirated: 'p', final: '', tone: 1,
    items: {
      b: { char: '逼', pinyin: 'bī', audio: 'bp_bi_c', tone: 1 },
      p: { char: '批', pinyin: 'pī', audio: 'bp_bi_a', tone: 1 },
    },
  },
  {
    id: 'bp6', initials: ['b', 'p'], control: 'b', aspirated: 'p', final: '', tone: 1,
    items: {
      b: { char: '边', pinyin: 'biān', audio: 'bp_bian_c', tone: 1 },
      p: { char: '偏', pinyin: 'piān', audio: 'bp_bian_a', tone: 1 },
    },
  },
  {
    id: 'bp7', initials: ['b', 'p'], control: 'b', aspirated: 'p', final: '', tone: 1,
    items: {
      b: { char: '标', pinyin: 'biāo', audio: 'bp_biao_c', tone: 1 },
      p: { char: '飘', pinyin: 'piāo', audio: 'bp_biao_a', tone: 1 },
    },
  },
  {
    id: 'bp8', initials: ['b', 'p'], control: 'b', aspirated: 'p', final: '', tone: 1,
    items: {
      b: { char: '宾', pinyin: 'bīn', audio: 'bp_bin_c', tone: 1 },
      p: { char: '拼', pinyin: 'pīn', audio: 'bp_bin_a', tone: 1 },
    },
  },
  {
    id: 'bp9', initials: ['b', 'p'], control: 'b', aspirated: 'p', final: '', tone: 1,
    items: {
      b: { char: '冰', pinyin: 'bīng', audio: 'bp_bing_c', tone: 1 },
      p: { char: '乒', pinyin: 'pīng', audio: 'bp_bing_a', tone: 1 },
    },
  },
  {
    id: 'bp10', initials: ['b', 'p'], control: 'b', aspirated: 'p', final: '', tone: 1,
    items: {
      b: { char: '波', pinyin: 'bō', audio: 'bp_bo_c', tone: 1 },
      p: { char: '坡', pinyin: 'pō', audio: 'bp_bo_a', tone: 1 },
    },
  },
  {
    id: 'bp11', initials: ['b', 'p'], control: 'b', aspirated: 'p', final: '', tone: 3,
    items: {
      b: { char: '补', pinyin: 'bǔ', audio: 'bp_bu_c', tone: 3 },
      p: { char: '普', pinyin: 'pǔ', audio: 'bp_bu_a', tone: 3 },
    },
  },
  {
    id: 'bp12', initials: ['b', 'p'], control: 'b', aspirated: 'p', final: '', tone: 4,
    items: {
      b: { char: '半', pinyin: 'bàn', audio: 'bp_ban_c', tone: 4 },
      p: { char: '判', pinyin: 'pàn', audio: 'bp_ban_a', tone: 4 },
    },
  },
  {
    id: 'bp13', initials: ['b', 'p'], control: 'b', aspirated: 'p', final: '', tone: 4,
    items: {
      b: { char: '被', pinyin: 'bèi', audio: 'bp_bei4_c', tone: 4 },
      p: { char: '配', pinyin: 'pèi', audio: 'bp_bei4_a', tone: 4 },
    },
  },
  {
    id: 'bp14', initials: ['b', 'p'], control: 'b', aspirated: 'p', final: '', tone: 4,
    items: {
      b: { char: '变', pinyin: 'biàn', audio: 'bp_bian4_c', tone: 4 },
      p: { char: '骗', pinyin: 'piàn', audio: 'bp_bian4_a', tone: 4 },
    },
  },
  {
    id: 'dt1', initials: ['d', 't'], control: 'd', aspirated: 't', final: '', tone: 1,
    items: {
      d: { char: '刀', pinyin: 'dāo', audio: 'dt_dao_c', tone: 1 },
      t: { char: '掏', pinyin: 'tāo', audio: 'dt_dao_a', tone: 1 },
    },
  },
  {
    id: 'dt2', initials: ['d', 't'], control: 'd', aspirated: 't', final: '', tone: 1,
    items: {
      d: { char: '冬', pinyin: 'dōng', audio: 'dt_dong_c', tone: 1 },
      t: { char: '通', pinyin: 'tōng', audio: 'dt_dong_a', tone: 1 },
    },
  },
  {
    id: 'dt3', initials: ['d', 't'], control: 'd', aspirated: 't', final: '', tone: 1,
    items: {
      d: { char: '灯', pinyin: 'dēng', audio: 'dt_deng_c', tone: 1 },
      t: { char: '疼', pinyin: 'téng', audio: 'dt_deng_a', tone: 1 },
    },
  },
  {
    id: 'dt4', initials: ['d', 't'], control: 'd', aspirated: 't', final: '', tone: 1,
    items: {
      d: { char: '低', pinyin: 'dī', audio: 'dt_di_c', tone: 1 },
      t: { char: '踢', pinyin: 'tī', audio: 'dt_di_a', tone: 1 },
    },
  },
  {
    id: 'dt5', initials: ['d', 't'], control: 'd', aspirated: 't', final: '', tone: 1,
    items: {
      d: { char: '多', pinyin: 'duō', audio: 'dt_duo_c', tone: 1 },
      t: { char: '拖', pinyin: 'tuō', audio: 'dt_duo_a', tone: 1 },
    },
  },
  {
    id: 'dt6', initials: ['d', 't'], control: 'd', aspirated: 't', final: '', tone: 1,
    items: {
      d: { char: '都', pinyin: 'dōu', audio: 'dt_dou_c', tone: 1 },
      t: { char: '偷', pinyin: 'tōu', audio: 'dt_dou_a', tone: 1 },
    },
  },
  {
    id: 'dt7', initials: ['d', 't'], control: 'd', aspirated: 't', final: '', tone: 3,
    items: {
      d: { char: '顶', pinyin: 'dǐng', audio: 'dt_ding_c', tone: 3 },
      t: { char: '挺', pinyin: 'tǐng', audio: 'dt_ding_a', tone: 3 },
    },
  },
  {
    id: 'dt8', initials: ['d', 't'], control: 'd', aspirated: 't', final: '', tone: 3,
    items: {
      d: { char: '短', pinyin: 'duǎn', audio: 'dt_duan_c', tone: 3 },
      t: { char: '团', pinyin: 'tuán', audio: 'dt_duan_a', tone: 3 },
    },
  },
  {
    id: 'dt9', initials: ['d', 't'], control: 'd', aspirated: 't', final: '', tone: 4,
    items: {
      d: { char: '对', pinyin: 'duì', audio: 'dt_dui_c', tone: 4 },
      t: { char: '退', pinyin: 'tuì', audio: 'dt_dui_a', tone: 4 },
    },
  },
  {
    id: 'dt10', initials: ['d', 't'], control: 'd', aspirated: 't', final: '', tone: 4,
    items: {
      d: { char: '带', pinyin: 'dài', audio: 'dt_dai_c', tone: 4 },
      t: { char: '太', pinyin: 'tài', audio: 'dt_dai_a', tone: 4 },
    },
  },
  {
    id: 'dt11', initials: ['d', 't'], control: 'd', aspirated: 't', final: '', tone: 4,
    items: {
      d: { char: '到', pinyin: 'dào', audio: 'dt_dao4_c', tone: 4 },
      t: { char: '套', pinyin: 'tào', audio: 'dt_dao4_a', tone: 4 },
    },
  },
  {
    id: 'dt12', initials: ['d', 't'], control: 'd', aspirated: 't', final: '', tone: 4,
    items: {
      d: { char: '斗', pinyin: 'dòu', audio: 'dt_dou4_c', tone: 4 },
      t: { char: '透', pinyin: 'tòu', audio: 'dt_dou4_a', tone: 4 },
    },
  },
  {
    id: 'dt13', initials: ['d', 't'], control: 'd', aspirated: 't', final: '', tone: 2,
    items: {
      d: { char: '读', pinyin: 'dú', audio: 'dt_du_c', tone: 2 },
      t: { char: '图', pinyin: 'tú', audio: 'dt_du_a', tone: 2 },
    },
  },
  {
    id: 'dt14', initials: ['d', 't'], control: 'd', aspirated: 't', final: '', tone: 3,
    items: {
      d: { char: '打', pinyin: 'dǎ', audio: 'dt_da_c', tone: 3 },
      t: { char: '塔', pinyin: 'tǎ', audio: 'dt_da_a', tone: 3 },
    },
  },
  {
    id: 'gk1', initials: ['g', 'k'], control: 'g', aspirated: 'k', final: '', tone: 1,
    items: {
      g: { char: '该', pinyin: 'gāi', audio: 'gk_gai_c', tone: 1 },
      k: { char: '开', pinyin: 'kāi', audio: 'gk_gai_a', tone: 1 },
    },
  },
  {
    id: 'gk2', initials: ['g', 'k'], control: 'g', aspirated: 'k', final: '', tone: 1,
    items: {
      g: { char: '工', pinyin: 'gōng', audio: 'gk_gong_c', tone: 1 },
      k: { char: '空', pinyin: 'kōng', audio: 'gk_gong_a', tone: 1 },
    },
  },
  {
    id: 'gk3', initials: ['g', 'k'], control: 'g', aspirated: 'k', final: '', tone: 1,
    items: {
      g: { char: '高', pinyin: 'gāo', audio: 'gk_gao_c', tone: 1 },
      k: { char: '考', pinyin: 'kǎo', audio: 'gk_gao_a', tone: 1 },
    },
  },
  {
    id: 'gk4', initials: ['g', 'k'], control: 'g', aspirated: 'k', final: '', tone: 3,
    items: {
      g: { char: '给', pinyin: 'gěi', audio: 'gk_gei_c', tone: 3 },
      k: { char: '可', pinyin: 'kě', audio: 'gk_gei_a', tone: 3 },
    },
  },
  {
    id: 'gk5', initials: ['g', 'k'], control: 'g', aspirated: 'k', final: '', tone: 4,
    items: {
      g: { char: '干', pinyin: 'gàn', audio: 'gk_gan_c', tone: 4 },
      k: { char: '看', pinyin: 'kàn', audio: 'gk_gan_a', tone: 4 },
    },
  },
  {
    id: 'gk6', initials: ['g', 'k'], control: 'g', aspirated: 'k', final: '', tone: 1,
    items: {
      g: { char: '刚', pinyin: 'gāng', audio: 'gk_gang_c', tone: 1 },
      k: { char: '康', pinyin: 'kāng', audio: 'gk_gang_a', tone: 1 },
    },
  },
  {
    id: 'gk7', initials: ['g', 'k'], control: 'g', aspirated: 'k', final: '', tone: 4,
    items: {
      g: { char: '更', pinyin: 'gèng', audio: 'gk_geng_c', tone: 4 },
      k: { char: '坑', pinyin: 'kēng', audio: 'gk_geng_a', tone: 4 },
    },
  },
  {
    id: 'gk8', initials: ['g', 'k'], control: 'g', aspirated: 'k', final: '', tone: 3,
    items: {
      g: { char: '古', pinyin: 'gǔ', audio: 'gk_gu_c', tone: 3 },
      k: { char: '苦', pinyin: 'kǔ', audio: 'gk_gu_a', tone: 3 },
    },
  },
  {
    id: 'gk9', initials: ['g', 'k'], control: 'g', aspirated: 'k', final: '', tone: 1,
    items: {
      g: { char: '瓜', pinyin: 'guā', audio: 'gk_gua_c', tone: 1 },
      k: { char: '夸', pinyin: 'kuā', audio: 'gk_gua_a', tone: 1 },
    },
  },
  {
    id: 'gk10', initials: ['g', 'k'], control: 'g', aspirated: 'k', final: '', tone: 1,
    items: {
      g: { char: '关', pinyin: 'guān', audio: 'gk_guan_c', tone: 1 },
      k: { char: '宽', pinyin: 'kuān', audio: 'gk_guan_a', tone: 1 },
    },
  },
  {
    id: 'gk11', initials: ['g', 'k'], control: 'g', aspirated: 'k', final: '', tone: 1,
    items: {
      g: { char: '光', pinyin: 'guāng', audio: 'gk_guang_c', tone: 1 },
      k: { char: '筐', pinyin: 'kuāng', audio: 'gk_guang_a', tone: 1 },
    },
  },
  {
    id: 'gk12', initials: ['g', 'k'], control: 'g', aspirated: 'k', final: '', tone: 4,
    items: {
      g: { char: '贵', pinyin: 'guì', audio: 'gk_gui_c', tone: 4 },
      k: { char: '愧', pinyin: 'kuì', audio: 'gk_gui_a', tone: 4 },
    },
  },
  {
    id: 'gk13', initials: ['g', 'k'], control: 'g', aspirated: 'k', final: '', tone: 3,
    items: {
      g: { char: '滚', pinyin: 'gǔn', audio: 'gk_gun_c', tone: 3 },
      k: { char: '捆', pinyin: 'kǔn', audio: 'gk_gun_a', tone: 3 },
    },
  },
  {
    id: 'gk14', initials: ['g', 'k'], control: 'g', aspirated: 'k', final: '', tone: 4,
    items: {
      g: { char: '过', pinyin: 'guò', audio: 'gk_guo_c', tone: 4 },
      k: { char: '阔', pinyin: 'kuò', audio: 'gk_guo_a', tone: 4 },
    },
  },
  {
    id: 'zc1', initials: ['z', 'c'], control: 'z', aspirated: 'c', final: '', tone: 3,
    items: {
      z: { char: '早', pinyin: 'zǎo', audio: 'zc_zao_c', tone: 3 },
      c: { char: '草', pinyin: 'cǎo', audio: 'zc_zao_a', tone: 3 },
    },
  },
  {
    id: 'zc2', initials: ['z', 'c'], control: 'z', aspirated: 'c', final: '', tone: 1,
    items: {
      z: { char: '脏', pinyin: 'zāng', audio: 'zc_zang_c', tone: 1 },
      c: { char: '仓', pinyin: 'cāng', audio: 'zc_zang_a', tone: 1 },
    },
  },
  {
    id: 'zc3', initials: ['z', 'c'], control: 'z', aspirated: 'c', final: '', tone: 2,
    items: {
      z: { char: '才', pinyin: 'cái', audio: 'zc_cai_c', tone: 2 },
      c: { char: '灾', pinyin: 'zāi', audio: 'zc_cai_a', tone: 2 },
    },
  },
  {
    id: 'zc4', initials: ['z', 'c'], control: 'z', aspirated: 'c', final: '', tone: 1,
    items: {
      z: { char: '参', pinyin: 'cān', audio: 'zc_can_c', tone: 1 },
      c: { char: '簪', pinyin: 'zān', audio: 'zc_can_a', tone: 1 },
    },
  },
  {
    id: 'zc5', initials: ['z', 'c'], control: 'z', aspirated: 'c', final: '', tone: 2,
    items: {
      z: { char: '层', pinyin: 'céng', audio: 'zc_ceng_c', tone: 2 },
      c: { char: '增', pinyin: 'zēng', audio: 'zc_ceng_a', tone: 2 },
    },
  },
  {
    id: 'zc6', initials: ['z', 'c'], control: 'z', aspirated: 'c', final: '', tone: 2,
    items: {
      z: { char: '从', pinyin: 'cóng', audio: 'zc_cong_c', tone: 2 },
      c: { char: '宗', pinyin: 'zōng', audio: 'zc_cong_a', tone: 2 },
    },
  },
  {
    id: 'zc7', initials: ['z', 'c'], control: 'z', aspirated: 'c', final: '', tone: 1,
    items: {
      z: { char: '粗', pinyin: 'cū', audio: 'zc_cu_c', tone: 1 },
      c: { char: '租', pinyin: 'zū', audio: 'zc_cu_a', tone: 1 },
    },
  },
  {
    id: 'zc8', initials: ['z', 'c'], control: 'z', aspirated: 'c', final: '', tone: 1,
    items: {
      z: { char: '村', pinyin: 'cūn', audio: 'zc_cun_c', tone: 1 },
      c: { char: '尊', pinyin: 'zūn', audio: 'zc_cun_a', tone: 1 },
    },
  },
  {
    id: 'zc9', initials: ['z', 'c'], control: 'z', aspirated: 'c', final: '', tone: 3,
    items: {
      z: { char: '错', pinyin: 'cuò', audio: 'zc_cuo_c', tone: 3 },
      c: { char: '作', pinyin: 'zuò', audio: 'zc_cuo_a', tone: 3 },
    },
  },
  {
    id: 'zc10', initials: ['z', 'c'], control: 'z', aspirated: 'c', final: '', tone: 4,
    items: {
      z: { char: '菜', pinyin: 'cài', audio: 'zc_cai4_c', tone: 4 },
      c: { char: '在', pinyin: 'zài', audio: 'zc_cai4_a', tone: 4 },
    },
  },
  {
    id: 'zc11', initials: ['z', 'c'], control: 'z', aspirated: 'c', final: '', tone: 2,
    items: {
      z: { char: '曹', pinyin: 'cáo', audio: 'zc_cao_c', tone: 2 },
      c: { char: '遭', pinyin: 'zāo', audio: 'zc_cao_a', tone: 2 },
    },
  },
  {
    id: 'zc12', initials: ['z', 'c'], control: 'z', aspirated: 'c', final: '', tone: 4,
    items: {
      z: { char: '次', pinyin: 'cì', audio: 'zc_ci_c', tone: 4 },
      c: { char: '自', pinyin: 'zì', audio: 'zc_ci_a', tone: 4 },
    },
  },
  {
    id: 'zc13', initials: ['z', 'c'], control: 'z', aspirated: 'c', final: '', tone: 4,
    items: {
      z: { char: '凑', pinyin: 'còu', audio: 'zc_cou_c', tone: 4 },
      c: { char: '走', pinyin: 'zǒu', audio: 'zc_cou_a', tone: 4 },
    },
  },
  {
    id: 'zc14', initials: ['z', 'c'], control: 'z', aspirated: 'c', final: '', tone: 1,
    items: {
      z: { char: '擦', pinyin: 'cā', audio: 'zc_ca_c', tone: 1 },
      c: { char: '匝', pinyin: 'zā', audio: 'zc_ca_a', tone: 1 },
    },
  },
  {
    id: 'zhch1', initials: ['zh', 'ch'], control: 'zh', aspirated: 'ch', final: '', tone: 3,
    items: {
      zh: { char: '找', pinyin: 'zhǎo', audio: 'zhch_zhao_c', tone: 3 },
      ch: { char: '吵', pinyin: 'chǎo', audio: 'zhch_zhao_a', tone: 3 },
    },
  },
  {
    id: 'zhch2', initials: ['zh', 'ch'], control: 'zh', aspirated: 'ch', final: '', tone: 1,
    items: {
      zh: { char: '中', pinyin: 'zhōng', audio: 'zhch_zhong_c', tone: 1 },
      ch: { char: '冲', pinyin: 'chōng', audio: 'zhch_zhong_a', tone: 1 },
    },
  },
  {
    id: 'zhch3', initials: ['zh', 'ch'], control: 'zh', aspirated: 'ch', final: '', tone: 1,
    items: {
      zh: { char: '车', pinyin: 'chē', audio: 'zhch_che_c', tone: 1 },
      ch: { char: '遮', pinyin: 'zhē', audio: 'zhch_che_a', tone: 1 },
    },
  },
  {
    id: 'zhch4', initials: ['zh', 'ch'], control: 'zh', aspirated: 'ch', final: '', tone: 2,
    items: {
      zh: { char: '长', pinyin: 'cháng', audio: 'zhch_chang_c', tone: 2 },
      ch: { char: '张', pinyin: 'zhāng', audio: 'zhch_chang_a', tone: 2 },
    },
  },
  {
    id: 'zhch5', initials: ['zh', 'ch'], control: 'zh', aspirated: 'ch', final: '', tone: 1,
    items: {
      zh: { char: '超', pinyin: 'chāo', audio: 'zhch_chao_c', tone: 1 },
      ch: { char: '招', pinyin: 'zhāo', audio: 'zhch_chao_a', tone: 1 },
    },
  },
  {
    id: 'zhch6', initials: ['zh', 'ch'], control: 'zh', aspirated: 'ch', final: '', tone: 2,
    items: {
      zh: { char: '成', pinyin: 'chéng', audio: 'zhch_cheng_c', tone: 2 },
      ch: { char: '争', pinyin: 'zhēng', audio: 'zhch_cheng_a', tone: 2 },
    },
  },
  {
    id: 'zhch7', initials: ['zh', 'ch'], control: 'zh', aspirated: 'ch', final: '', tone: 1,
    items: {
      zh: { char: '吃', pinyin: 'chī', audio: 'zhch_chi_c', tone: 1 },
      ch: { char: '知', pinyin: 'zhī', audio: 'zhch_chi_a', tone: 1 },
    },
  },
  {
    id: 'zhch8', initials: ['zh', 'ch'], control: 'zh', aspirated: 'ch', final: '', tone: 1,
    items: {
      zh: { char: '出', pinyin: 'chū', audio: 'zhch_chu_c', tone: 1 },
      ch: { char: '朱', pinyin: 'zhū', audio: 'zhch_chu_a', tone: 1 },
    },
  },
  {
    id: 'zhch9', initials: ['zh', 'ch'], control: 'zh', aspirated: 'ch', final: '', tone: 1,
    items: {
      zh: { char: '穿', pinyin: 'chuān', audio: 'zhch_chuan_c', tone: 1 },
      ch: { char: '专', pinyin: 'zhuān', audio: 'zhch_chuan_a', tone: 1 },
    },
  },
  {
    id: 'zhch10', initials: ['zh', 'ch'], control: 'zh', aspirated: 'ch', final: '', tone: 1,
    items: {
      zh: { char: '春', pinyin: 'chūn', audio: 'zhch_chun_c', tone: 1 },
      ch: { char: '准', pinyin: 'zhǔn', audio: 'zhch_chun_a', tone: 1 },
    },
  },
  {
    id: 'zhch11', initials: ['zh', 'ch'], control: 'zh', aspirated: 'ch', final: '', tone: 2,
    items: {
      zh: { char: '查', pinyin: 'chá', audio: 'zhch_cha_c', tone: 2 },
      ch: { char: '扎', pinyin: 'zhā', audio: 'zhch_cha_a', tone: 2 },
    },
  },
  {
    id: 'zhch12', initials: ['zh', 'ch'], control: 'zh', aspirated: 'ch', final: '', tone: 2,
    items: {
      zh: { char: '柴', pinyin: 'chái', audio: 'zhch_chai_c', tone: 2 },
      ch: { char: '摘', pinyin: 'zhāi', audio: 'zhch_chai_a', tone: 2 },
    },
  },
  {
    id: 'zhch13', initials: ['zh', 'ch'], control: 'zh', aspirated: 'ch', final: '', tone: 2,
    items: {
      zh: { char: '潮', pinyin: 'cháo', audio: 'zhch_chao2_c', tone: 2 },
      ch: { char: '着', pinyin: 'zháo', audio: 'zhch_chao2_a', tone: 2 },
    },
  },
  {
    id: 'zhch14', initials: ['zh', 'ch'], control: 'zh', aspirated: 'ch', final: '', tone: 2,
    items: {
      zh: { char: '陈', pinyin: 'chén', audio: 'zhch_chen_c', tone: 2 },
      ch: { char: '真', pinyin: 'zhēn', audio: 'zhch_chen_a', tone: 2 },
    },
  },
  {
    id: 'jq1', initials: ['j', 'q'], control: 'j', aspirated: 'q', final: '', tone: 1,
    items: {
      j: { char: '家', pinyin: 'jiā', audio: 'jq_jia_c', tone: 1 },
      q: { char: '掐', pinyin: 'qiā', audio: 'jq_jia_a', tone: 1 },
    },
  },
  {
    id: 'jq2', initials: ['j', 'q'], control: 'j', aspirated: 'q', final: '', tone: 1,
    items: {
      j: { char: '京', pinyin: 'jīng', audio: 'jq_jing_c', tone: 1 },
      q: { char: '青', pinyin: 'qīng', audio: 'jq_jing_a', tone: 1 },
    },
  },
  {
    id: 'jq3', initials: ['j', 'q'], control: 'j', aspirated: 'q', final: '', tone: 4,
    items: {
      j: { char: '见', pinyin: 'jiàn', audio: 'jq_jian_c', tone: 4 },
      q: { char: '欠', pinyin: 'qiàn', audio: 'jq_jian_a', tone: 4 },
    },
  },
  {
    id: 'jq4', initials: ['j', 'q'], control: 'j', aspirated: 'q', final: '', tone: 1,
    items: {
      j: { char: '江', pinyin: 'jiāng', audio: 'jq_jiang_c', tone: 1 },
      q: { char: '枪', pinyin: 'qiāng', audio: 'jq_jiang_a', tone: 1 },
    },
  },
  {
    id: 'jq5', initials: ['j', 'q'], control: 'j', aspirated: 'q', final: '', tone: 1,
    items: {
      j: { char: '交', pinyin: 'jiāo', audio: 'jq_jiao_c', tone: 1 },
      q: { char: '敲', pinyin: 'qiāo', audio: 'jq_jiao_a', tone: 1 },
    },
  },
  {
    id: 'jq6', initials: ['j', 'q'], control: 'j', aspirated: 'q', final: '', tone: 3,
    items: {
      j: { char: '姐', pinyin: 'jiě', audio: 'jq_jie_c', tone: 3 },
      q: { char: '且', pinyin: 'qiě', audio: 'jq_jie_a', tone: 3 },
    },
  },
  {
    id: 'jq7', initials: ['j', 'q'], control: 'j', aspirated: 'q', final: '', tone: 1,
    items: {
      j: { char: '金', pinyin: 'jīn', audio: 'jq_jin_c', tone: 1 },
      q: { char: '亲', pinyin: 'qīn', audio: 'jq_jin_a', tone: 1 },
    },
  },
  {
    id: 'jq8', initials: ['j', 'q'], control: 'j', aspirated: 'q', final: '', tone: 3,
    items: {
      j: { char: '九', pinyin: 'jiǔ', audio: 'jq_jiu_c', tone: 3 },
      q: { char: '秋', pinyin: 'qiū', audio: 'jq_jiu_a', tone: 3 },
    },
  },
  {
    id: 'jq9', initials: ['j', 'q'], control: 'j', aspirated: 'q', final: '', tone: 2,
    items: {
      j: { char: '局', pinyin: 'jú', audio: 'jq_ju_c', tone: 2 },
      q: { char: '渠', pinyin: 'qú', audio: 'jq_ju_a', tone: 2 },
    },
  },
  {
    id: 'jq10', initials: ['j', 'q'], control: 'j', aspirated: 'q', final: '', tone: 3,
    items: {
      j: { char: '卷', pinyin: 'juǎn', audio: 'jq_juan_c', tone: 3 },
      q: { char: '圈', pinyin: 'quān', audio: 'jq_juan_a', tone: 3 },
    },
  },
  {
    id: 'jq11', initials: ['j', 'q'], control: 'j', aspirated: 'q', final: '', tone: 1,
    items: {
      j: { char: '军', pinyin: 'jūn', audio: 'jq_jun_c', tone: 1 },
      q: { char: '群', pinyin: 'qún', audio: 'jq_jun_a', tone: 1 },
    },
  },
  {
    id: 'jq12', initials: ['j', 'q'], control: 'j', aspirated: 'q', final: '', tone: 4,
    items: {
      j: { char: '叫', pinyin: 'jiào', audio: 'jq_jiao4_c', tone: 4 },
      q: { char: '俏', pinyin: 'qiào', audio: 'jq_jiao4_a', tone: 4 },
    },
  },
  {
    id: 'jq13', initials: ['j', 'q'], control: 'j', aspirated: 'q', final: '', tone: 3,
    items: {
      j: { char: '紧', pinyin: 'jǐn', audio: 'jq_jin3_c', tone: 3 },
      q: { char: '请', pinyin: 'qǐng', audio: 'jq_jin3_a', tone: 3 },
    },
  },
  {
    id: 'jq14', initials: ['j', 'q'], control: 'j', aspirated: 'q', final: '', tone: 3,
    items: {
      j: { char: '讲', pinyin: 'jiǎng', audio: 'jq_jiang3_c', tone: 3 },
      q: { char: '抢', pinyin: 'qiǎng', audio: 'jq_jiang3_a', tone: 3 },
    },
  },
];

const pairDifficultyCounts = {};
function pairDifficulty(pair) {
  const count = pairDifficultyCounts[pair.control] || 0;
  pairDifficultyCounts[pair.control] = count + 1;
  return count < 4 ? 'easy' : count < 9 ? 'standard' : 'challenge';
}
function pinyinInitial(pinyin) {
  const plain = String(pinyin).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\d/g, '');
  if (plain.startsWith('zh')) return 'zh';
  if (plain.startsWith('ch')) return 'ch';
  return plain[0];
}

// Some generated rows put the ch/c word in the zh/z slot. Normalize by the
// pinyin initial so the control side is always the unaspirated sound.
function normalizePair(pair) {
  const controlItem = pair.items[pair.control];
  const aspiratedItem = pair.items[pair.aspirated];
  const controlInitial = pinyinInitial(controlItem.pinyin);
  const aspiratedInitial = pinyinInitial(aspiratedItem.pinyin);
  if (controlInitial === pair.control && aspiratedInitial === pair.aspirated) return pair;
  if (controlInitial === pair.aspirated && aspiratedInitial === pair.control) {
    return {
      ...pair,
      items: {
        ...pair.items,
        [pair.control]: aspiratedItem,
        [pair.aspirated]: controlItem,
      },
    };
  }
  return pair;
}

export const EAR_PAIRS = [
  ...PAIRS.map((pair) => ({ ...pair, difficulty: 'easy' })),
  ...EXTRA_PAIRS.map((pair) => ({ ...pair, difficulty: pairDifficulty(pair) })),
].map(normalizePair);
export const PRACTICE_PAIRS = EAR_PAIRS;

export const PAIR_BY_INITIAL = Object.fromEntries(PAIRS.flatMap((pair) => pair.initials.map((initial) => [initial, pair])));
export const PAIR_BY_ID = Object.fromEntries(PAIRS.map((pair) => [pair.id, pair]));

export function targetFor(initial, tone) {
  const sound = SOUNDS[initial];
  if (!sound) throw new Error('Unknown initial: ' + initial);
  return {
    initial,
    type: sound.type,
    aspirated: sound.aspirated,
    tone: tone || 1,
  };
}

export function baselineKeyFor(initial) {
  const pair = PAIR_BY_INITIAL[initial];
  return pair ? pair.control : null;
}

export const WORDS = [
  { word: '苹果', pinyin: 'píngguǒ', initial: 'p', syllable: 'píng', tone: 2, audio: 'pingguo', emoji: '🍎' },
  { word: '皮球', pinyin: 'píqiú', initial: 'p', syllable: 'pí', tone: 2, audio: 'piqiu', emoji: '🏐' },
  { word: '拼图', pinyin: 'pīntú', initial: 'p', syllable: 'pīn', tone: 1, audio: 'pintu', emoji: '🧩' },
  { word: '葡萄', pinyin: 'pútao', initial: 'p', syllable: 'pú', tone: 2, audio: 'putao', emoji: '🍇' },
  { word: '天空', pinyin: 'tiānkōng', initial: 't', syllable: 'tiān', tone: 1, audio: 'tiankong', emoji: '🌤️' },
  { word: '跳高', pinyin: 'tiàogāo', initial: 't', syllable: 'tiào', tone: 4, audio: 'tiaogao', emoji: '🦘' },
  { word: '太阳', pinyin: 'tàiyáng', initial: 't', syllable: 'tài', tone: 4, audio: 'taiyang', emoji: '☀️' },
  { word: '踢球', pinyin: 'tīqiú', initial: 't', syllable: 'tī', tone: 1, audio: 'tiqiu', emoji: '⚽' },
  { word: '苦瓜', pinyin: 'kǔguā', initial: 'k', syllable: 'kǔ', tone: 3, audio: 'kugua', emoji: '🥒' },
  { word: '开门', pinyin: 'kāimén', initial: 'k', syllable: 'kāi', tone: 1, audio: 'kaimen', emoji: '🚪' },
  { word: '口袋', pinyin: 'kǒudài', initial: 'k', syllable: 'kǒu', tone: 3, audio: 'koudai', emoji: '👝' },
  { word: '空气', pinyin: 'kōngqì', initial: 'k', syllable: 'kōng', tone: 1, audio: 'kongqi', emoji: '🌬️' },
  { word: '擦汗', pinyin: 'cāhàn', initial: 'c', syllable: 'cā', tone: 1, audio: 'cahan', emoji: '🧻' },
  { word: '匆忙', pinyin: 'cōngmáng', initial: 'c', syllable: 'cōng', tone: 1, audio: 'congmang', emoji: '🏃' },
  { word: '刺猬', pinyin: 'cìwei', initial: 'c', syllable: 'cì', tone: 4, audio: 'ciwei', emoji: '🦔' },
  { word: '词语', pinyin: 'cíyǔ', initial: 'c', syllable: 'cí', tone: 2, audio: 'ciyu', emoji: '📖' },
  { word: '吃饭', pinyin: 'chīfàn', initial: 'ch', syllable: 'chī', tone: 1, audio: 'chifan', emoji: '🍚' },
  { word: '唱歌', pinyin: 'chànggē', initial: 'ch', syllable: 'chàng', tone: 4, audio: 'changge', emoji: '🎤' },
  { word: '春天', pinyin: 'chūntiān', initial: 'ch', syllable: 'chūn', tone: 1, audio: 'chuntian', emoji: '🌷' },
  { word: '尺子', pinyin: 'chǐzi', initial: 'ch', syllable: 'chǐ', tone: 3, audio: 'chizi', emoji: '📏' },
  { word: '七岁', pinyin: 'qīsuì', initial: 'q', syllable: 'qī', tone: 1, audio: 'qisui', emoji: '🎂' },
  { word: '气球', pinyin: 'qìqiú', initial: 'q', syllable: 'qì', tone: 4, audio: 'qiqiu', emoji: '🎈' },
  { word: '骑车', pinyin: 'qíchē', initial: 'q', syllable: 'qí', tone: 2, audio: 'qiche', emoji: '🚲' },
  { word: '秋天', pinyin: 'qiūtiān', initial: 'q', syllable: 'qiū', tone: 1, audio: 'qiutian', emoji: '🍂' },
];

export function wordsFor(initial) {
  return WORDS.filter((word) => word.initial === initial);
}

export const BLOW_LEVELS = [
  { id: 'paper', title: '吹动纸条', target: 1.8, prompt: '把纸条吹得飘起来，坚持 3 秒。', icon: '🍃' },
  { id: 'candle', title: '吹蜡烛', target: 2.4, prompt: '像吹生日蜡烛，一口气吹 4 秒。', icon: '🕯️' },
  { id: 'boat', title: '小帆船', target: 3.0, prompt: '用稳稳的气流，把小船吹到对岸。', icon: '⛵' },
];

export const TONGUE_TWISTERS = [
  {
    title: '吃葡萄',
    text: '吃葡萄不吐葡萄皮。',
    note: '重点：ch、p、t。可以慢一点，先把每个送气音吹出来。',
    audio: 'twister_putao',
  },
  {
    title: '七加一',
    text: '七加一，七减一，加完减完等于几？',
    note: '重点：q、j。注意 q 的细长气流。',
    audio: 'twister_qijia',
  },
  {
    title: '小兔子',
    text: '小兔子，开铺子，卖瓜子，卖汽水。',
    note: '重点：t、p、q。说清楚每一个字。',
    audio: 'twister_tuzi',
  },
];

export const ENCOURAGEMENTS = [
  '这口气，送得真像一阵小风。',
  '慢一点，气流会更听话。',
  '你已经在变清楚的路上了。',
  '先感受风，再读字。',
  '不着急，一次只练一个音。',
];

export const ASSESS_INTRO = {
  title: '5–6 分钟送气小测评',
  text: '你会读 6 组“像双胞胎”的字。每个音读 3 次，系统会比较分布，而不是拿一次读数下结论；哪组分布重叠，会自动再读 1 次。',
  bullet: [
    '找一个安静的地方，麦克风离嘴巴一拳远。',
    '每个音读 3 次；按一下后可以先准备，不用马上出声。',
    '前面的空白和点击声会被忽略，录音只在这台设备上分析。',
  ],
};

export const PRIVACY_TEXT = '所有声音都在这台设备上分析。我们不保存音频，只保存分数和音节特征。';
