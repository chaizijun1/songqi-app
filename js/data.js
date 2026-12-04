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
    "id": "bp",
    "initials": [
      "b",
      "p"
    ],
    "control": "b",
    "aspirated": "p",
    "final": "a",
    "tone": 1,
    "items": {
      "b": {
        "char": "八",
        "pinyin": "bā",
        "audio": "ba",
        "tone": 1
      },
      "p": {
        "char": "趴",
        "pinyin": "pā",
        "audio": "pa",
        "tone": 1
      }
    }
  },
  {
    "id": "dt",
    "initials": [
      "d",
      "t"
    ],
    "control": "d",
    "aspirated": "t",
    "final": "a",
    "tone": 4,
    "items": {
      "d": {
        "char": "大",
        "pinyin": "dà",
        "audio": "da",
        "tone": 4
      },
      "t": {
        "char": "踏",
        "pinyin": "tà",
        "audio": "ta",
        "tone": 4
      }
    }
  },
  {
    "id": "gk",
    "initials": [
      "g",
      "k"
    ],
    "control": "g",
    "aspirated": "k",
    "final": "ou",
    "tone": 3,
    "items": {
      "g": {
        "char": "狗",
        "pinyin": "gǒu",
        "audio": "gou",
        "tone": 3
      },
      "k": {
        "char": "口",
        "pinyin": "kǒu",
        "audio": "kou",
        "tone": 3
      }
    }
  },
  {
    "id": "zc",
    "initials": [
      "z",
      "c"
    ],
    "control": "z",
    "aspirated": "c",
    "final": "i",
    "tone": 4,
    "items": {
      "z": {
        "char": "字",
        "pinyin": "zì",
        "audio": "zi",
        "tone": 4
      },
      "c": {
        "char": "刺",
        "pinyin": "cì",
        "audio": "ci",
        "tone": 4
      }
    }
  },
  {
    "id": "zhch",
    "initials": [
      "zh",
      "ch"
    ],
    "control": "zh",
    "aspirated": "ch",
    "final": "i",
    "tone": 3,
    "items": {
      "zh": {
        "char": "纸",
        "pinyin": "zhǐ",
        "audio": "zhi",
        "tone": 3
      },
      "ch": {
        "char": "尺",
        "pinyin": "chǐ",
        "audio": "chi",
        "tone": 3
      }
    }
  },
  {
    "id": "jq",
    "initials": [
      "j",
      "q"
    ],
    "control": "j",
    "aspirated": "q",
    "final": "i",
    "tone": 1,
    "items": {
      "j": {
        "char": "鸡",
        "pinyin": "jī",
        "audio": "ji",
        "tone": 1
      },
      "q": {
        "char": "七",
        "pinyin": "qī",
        "audio": "qi",
        "tone": 1
      }
    }
  }
];
export const EAR_PAIRS = [
  {
    "id": "bp",
    "initials": [
      "b",
      "p"
    ],
    "control": "b",
    "aspirated": "p",
    "final": "a",
    "tone": 1,
    "items": {
      "b": {
        "char": "八",
        "pinyin": "bā",
        "audio": "ba",
        "tone": 1
      },
      "p": {
        "char": "趴",
        "pinyin": "pā",
        "audio": "pa",
        "tone": 1
      }
    },
    "difficulty": "easy"
  },
  {
    "id": "bp5",
    "initials": [
      "b",
      "p"
    ],
    "control": "b",
    "aspirated": "p",
    "final": "",
    "tone": 1,
    "items": {
      "b": {
        "char": "逼",
        "pinyin": "bī",
        "audio": "bp_bi_c",
        "tone": 1
      },
      "p": {
        "char": "批",
        "pinyin": "pī",
        "audio": "bp_bi_a",
        "tone": 1
      }
    },
    "difficulty": "standard"
  },
  {
    "id": "bp10",
    "initials": [
      "b",
      "p"
    ],
    "control": "b",
    "aspirated": "p",
    "final": "",
    "tone": 1,
    "items": {
      "b": {
        "char": "波",
        "pinyin": "bō",
        "audio": "bp_bo_c",
        "tone": 1
      },
      "p": {
        "char": "坡",
        "pinyin": "pō",
        "audio": "bp_bo_a",
        "tone": 1
      }
    },
    "difficulty": "challenge"
  },
  {
    "id": "dt",
    "initials": [
      "d",
      "t"
    ],
    "control": "d",
    "aspirated": "t",
    "final": "a",
    "tone": 4,
    "items": {
      "d": {
        "char": "大",
        "pinyin": "dà",
        "audio": "da",
        "tone": 4
      },
      "t": {
        "char": "踏",
        "pinyin": "tà",
        "audio": "ta",
        "tone": 4
      }
    },
    "difficulty": "easy"
  },
  {
    "id": "dt5",
    "initials": [
      "d",
      "t"
    ],
    "control": "d",
    "aspirated": "t",
    "final": "",
    "tone": 1,
    "items": {
      "d": {
        "char": "多",
        "pinyin": "duō",
        "audio": "dt_duo_c",
        "tone": 1
      },
      "t": {
        "char": "拖",
        "pinyin": "tuō",
        "audio": "dt_duo_a",
        "tone": 1
      }
    },
    "difficulty": "standard"
  },
  {
    "id": "dt10",
    "initials": [
      "d",
      "t"
    ],
    "control": "d",
    "aspirated": "t",
    "final": "",
    "tone": 4,
    "items": {
      "d": {
        "char": "带",
        "pinyin": "dài",
        "audio": "dt_dai_c",
        "tone": 4
      },
      "t": {
        "char": "太",
        "pinyin": "tài",
        "audio": "dt_dai_a",
        "tone": 4
      }
    },
    "difficulty": "challenge"
  },
  {
    "id": "gk",
    "initials": [
      "g",
      "k"
    ],
    "control": "g",
    "aspirated": "k",
    "final": "ou",
    "tone": 3,
    "items": {
      "g": {
        "char": "狗",
        "pinyin": "gǒu",
        "audio": "gou",
        "tone": 3
      },
      "k": {
        "char": "口",
        "pinyin": "kǒu",
        "audio": "kou",
        "tone": 3
      }
    },
    "difficulty": "easy"
  },
  {
    "id": "gk5",
    "initials": [
      "g",
      "k"
    ],
    "control": "g",
    "aspirated": "k",
    "final": "",
    "tone": 4,
    "items": {
      "g": {
        "char": "干",
        "pinyin": "gàn",
        "audio": "gk_gan_c",
        "tone": 4
      },
      "k": {
        "char": "看",
        "pinyin": "kàn",
        "audio": "gk_gan_a",
        "tone": 4
      }
    },
    "difficulty": "standard"
  },
  {
    "id": "gk10",
    "initials": [
      "g",
      "k"
    ],
    "control": "g",
    "aspirated": "k",
    "final": "",
    "tone": 1,
    "items": {
      "g": {
        "char": "关",
        "pinyin": "guān",
        "audio": "gk_guan_c",
        "tone": 1
      },
      "k": {
        "char": "宽",
        "pinyin": "kuān",
        "audio": "gk_guan_a",
        "tone": 1
      }
    },
    "difficulty": "challenge"
  },
  {
    "id": "zc",
    "initials": [
      "z",
      "c"
    ],
    "control": "z",
    "aspirated": "c",
    "final": "i",
    "tone": 4,
    "items": {
      "z": {
        "char": "字",
        "pinyin": "zì",
        "audio": "zi",
        "tone": 4
      },
      "c": {
        "char": "刺",
        "pinyin": "cì",
        "audio": "ci",
        "tone": 4
      }
    },
    "difficulty": "easy"
  },
  {
    "id": "zc5",
    "initials": [
      "z",
      "c"
    ],
    "control": "z",
    "aspirated": "c",
    "final": "",
    "tone": 2,
    "items": {
      "z": {
        "char": "增",
        "pinyin": "zēng",
        "audio": "zc_ceng_a",
        "tone": 2
      },
      "c": {
        "char": "层",
        "pinyin": "céng",
        "audio": "zc_ceng_c",
        "tone": 2
      }
    },
    "difficulty": "standard"
  },
  {
    "id": "zc10",
    "initials": [
      "z",
      "c"
    ],
    "control": "z",
    "aspirated": "c",
    "final": "",
    "tone": 4,
    "items": {
      "z": {
        "char": "在",
        "pinyin": "zài",
        "audio": "zc_cai4_a",
        "tone": 4
      },
      "c": {
        "char": "菜",
        "pinyin": "cài",
        "audio": "zc_cai4_c",
        "tone": 4
      }
    },
    "difficulty": "challenge"
  },
  {
    "id": "zhch",
    "initials": [
      "zh",
      "ch"
    ],
    "control": "zh",
    "aspirated": "ch",
    "final": "i",
    "tone": 3,
    "items": {
      "zh": {
        "char": "纸",
        "pinyin": "zhǐ",
        "audio": "zhi",
        "tone": 3
      },
      "ch": {
        "char": "尺",
        "pinyin": "chǐ",
        "audio": "chi",
        "tone": 3
      }
    },
    "difficulty": "easy"
  },
  {
    "id": "zhch5",
    "initials": [
      "zh",
      "ch"
    ],
    "control": "zh",
    "aspirated": "ch",
    "final": "",
    "tone": 1,
    "items": {
      "zh": {
        "char": "招",
        "pinyin": "zhāo",
        "audio": "zhch_chao_a",
        "tone": 1
      },
      "ch": {
        "char": "超",
        "pinyin": "chāo",
        "audio": "zhch_chao_c",
        "tone": 1
      }
    },
    "difficulty": "standard"
  },
  {
    "id": "zhch10",
    "initials": [
      "zh",
      "ch"
    ],
    "control": "zh",
    "aspirated": "ch",
    "final": "",
    "tone": 1,
    "items": {
      "zh": {
        "char": "准",
        "pinyin": "zhǔn",
        "audio": "zhch_chun_a",
        "tone": 1
      },
      "ch": {
        "char": "春",
        "pinyin": "chūn",
        "audio": "zhch_chun_c",
        "tone": 1
      }
    },
    "difficulty": "challenge"
  },
  {
    "id": "jq",
    "initials": [
      "j",
      "q"
    ],
    "control": "j",
    "aspirated": "q",
    "final": "i",
    "tone": 1,
    "items": {
      "j": {
        "char": "鸡",
        "pinyin": "jī",
        "audio": "ji",
        "tone": 1
      },
      "q": {
        "char": "七",
        "pinyin": "qī",
        "audio": "qi",
        "tone": 1
      }
    },
    "difficulty": "easy"
  },
  {
    "id": "jq5",
    "initials": [
      "j",
      "q"
    ],
    "control": "j",
    "aspirated": "q",
    "final": "",
    "tone": 1,
    "items": {
      "j": {
        "char": "交",
        "pinyin": "jiāo",
        "audio": "jq_jiao_c",
        "tone": 1
      },
      "q": {
        "char": "敲",
        "pinyin": "qiāo",
        "audio": "jq_jiao_a",
        "tone": 1
      }
    },
    "difficulty": "standard"
  },
  {
    "id": "jq10",
    "initials": [
      "j",
      "q"
    ],
    "control": "j",
    "aspirated": "q",
    "final": "",
    "tone": 3,
    "items": {
      "j": {
        "char": "卷",
        "pinyin": "juǎn",
        "audio": "jq_juan_c",
        "tone": 3
      },
      "q": {
        "char": "圈",
        "pinyin": "quān",
        "audio": "jq_juan_a",
        "tone": 3
      }
    },
    "difficulty": "challenge"
  }
];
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
