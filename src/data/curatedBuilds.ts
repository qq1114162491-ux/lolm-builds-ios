import type { BuildPlan } from '../types/lolm';

/**
 * LOLM 7.3 版本（2026-12）热门与 T0/T1 核心英雄精编多流派出装库
 * 所有 equipId / runeId / skillId 均严格对齐腾讯官方 7.3 最新静态库
 */

// 通用 1-15 级加点生成器
export function makeSkillOrder(
  maxFirst: 'Q' | 'W' | 'E',
  maxSecond: 'Q' | 'W' | 'E',
  lvl1?: 'Q' | 'W' | 'E',
  lvl2?: 'Q' | 'W' | 'E'
): BuildPlan['skillOrder'] {
  const all: ('Q' | 'W' | 'E')[] = ['Q', 'W', 'E'];
  const third = all.find((k) => k !== maxFirst && k !== maxSecond)!;
  const l1 = lvl1 || maxFirst;
  const l2 = lvl2 || (l1 === maxFirst ? maxSecond : maxFirst);
  const l3 = all.find((k) => k !== l1 && k !== l2)!;
  // Wild Rift 15 级体系: 5/9/13 级升大招 R
  const levels: ('Q' | 'W' | 'E' | 'R')[] = [
    l1,       // 1
    l2,       // 2
    l3,       // 3
    maxFirst, // 4
    'R',      // 5
    maxFirst, // 6
    maxFirst, // 7
    maxSecond,// 8
    'R',      // 9
    maxSecond,// 10
    maxSecond,// 11
    third,    // 12
    'R',      // 13
    third,    // 14
    third,    // 15
  ];
  // 如果 lvl1 不是 maxFirst，微调确保 maxFirst 满4级
  if (l1 !== maxFirst) {
    levels[7] = maxFirst;
    levels[11] = maxSecond;
  }
  return { maxFirst, maxSecond, levels };
}

// 常用召唤师技能常量
const FLASH = '81090101';
const IGNITE = '81100101';
const GHOST = '81010101';
const SMITE = '81110101';
const BARRIER = '81050101';
const EXHAUST = '81060101';
const HEAL = '81030101';
const CLEANSE = '81070101';

// 常用符文常量
const R = {
  // 基石
  GRASP: '572111001',
  CONQ: '572112001',
  ELEC: '572113001',
  AERY: '572114001',
  PHASE: '572115001',
  FLEET: '572116001',
  LT: '572120001',
  FS: '572122001',
  PTA: '572123001',
  COMET: '572124001',
  DH: '572126001',
  GLACIAL: '572127001',
  GUARDIAN: '572129001',
  // 精密
  BRUTAL: '572211001',
  TRIUMPH: '572414001',
  GATHER_FIGHT: '572225001', // 战意
  GIANT_SLAYER: '572212001', // 砍倒
  LAST_STAND: '572220001',   // 坚毅不倒
  COUP: '572224001',         // 致命一击
  ALACRITY: '572221001',     // 传说：攻速
  BLOODLINE: '572223001',    // 传说：血统
  HASTE: '572226001',        // 传说：急速
  // 主宰
  SUDDEN: '572217001',       // 猛然冲击
  EMPOWERED: '572514001',    // 强化攻击
  CHEAP_SHOT: '572515001',   // 恶意中伤
  MARK_WEAK: '572523001',    // 连破
  BULLY: '572524001',        // 凌弱
  HUBRIS: '572527001',       // 狂妄
  EYEBALL: '572516001',      // 眼球收集器
  ZOMBIE: '572518001',       // 僵尸守卫
  RELENTLESS: '572526001',   // 无情猎手
  // 坚决
  FONT: '572118001',         // 生命源泉
  COLOSSUS: '572323001',     // 巨像勇气
  PERSEVERANCE_WALL: '572326001', // 坚定壁垒
  DEMOLISH: '572415001',     // 爆破
  BONE: '572312001',         // 骸骨镀层
  SECOND_WIND: '572318001',  // 复苏之风
  NULL_ORB: '572320001',     // 无效化之法球
  TENACITY: '572316001',     // 坚韧
  REVITALIZE: '572322001',   // 复苏
  OVERGROWTH: '572324001',   // 过度生长
  // 启迪
  MANAFLOW: '572412001',     // 法力流系带
  SWEET: '572416001',        // 植物学家
  HEXFLASH: '572421001',     // 海克斯闪现
  AXIOM: '572424001',        // 公理秘术
  TRANSCEND: '572418001',    // 超然
  CELERITY: '572425001',     // 迅捷
  ABS_FOCUS: '572427001',    // 绝对专注
  SCORCH: '572213001',       // 焦灼
  STORM: '572215001',        // 风暴聚集
  NIMBUS: '572417001',       // 灵光披风
};

export const CURATED_BUILDS: Record<string, BuildPlan[]> = {
  // ==================== 上单 / 单人路 ====================
  // 莫德凯撒 (7.3 T0 上单)
  '10035': [
    {
      id: 'morde-meta',
      title: '冰杖面具双烧轮回流',
      badge: '7.3 T0 版本答案',
      lane: '上单',
      summary: '冰杖留人配合峡谷制造者持续真伤，大招关人几乎零反制空间，团战又肉又能打。',
      coreItems: ['2146', '2168', '2141'], // 冰杖、峡谷制造者、面具
      lateItems: ['2362', '2386'], // 永生花、中娅沙漏
      bootMid: '2406', // 铁板靴
      bootUpgrade: '2414', // 装甲战靴
      optionalItems: ['2348', '2358', '2149', '2383'],
      runes: {
        keystone: R.CONQ,
        primaryTree: 'PRECISION',
        primary: [R.TRIUMPH, R.LAST_STAND, R.ALACRITY],
        secondary: R.OVERGROWTH,
      },
      spells: [FLASH, IGNITE],
      skillOrder: makeSkillOrder('Q', 'E', 'Q', 'E'),
      playstyleTips: [
        '第一件直出瑞莱的冰晶节杖，触发被动黑暗起兮后持续群体减速，黏住对手轻松打满孤立 Q。',
        '10 分钟后优先将铁板靴进化为装甲战靴，团战先手大招锁定敌方核心打野或射手。',
        '面对多回血阵容（如剑魔、蒙多）可在第二件前先补小反甲或湮灭宝珠。',
      ],
      isCurated: true,
    },
    {
      id: 'morde-heartsteel',
      title: '心之钢重装铁男流',
      badge: '后期巨无霸',
      lane: '上单',
      summary: '对线近战坦克时首出心之钢无限叠血，搭配峡谷制造者把生命值转化为海量法强与续航。',
      coreItems: ['2366', '2168', '2146'],
      lateItems: ['2348', '2362'],
      bootMid: '2405',
      bootUpgrade: '2413',
      optionalItems: ['2344', '2358', '2383'],
      runes: {
        keystone: R.GRASP,
        primaryTree: 'RESOLVE',
        primary: [R.DEMOLISH, R.SECOND_WIND, R.OVERGROWTH],
        secondary: R.LAST_STAND,
      },
      spells: [FLASH, GHOST],
      skillOrder: makeSkillOrder('Q', 'W', 'Q', 'E'),
      playstyleTips: [
        '对线重装战士或坦克时带不灭之握+心之钢，频繁换血叠加生命值上限。',
        '中期补出峡谷制造者后伤害和坦度同步质变，团战开 W 护盾能吃下两轮集火。',
      ],
      isCurated: true,
    },
  ],

  // 德莱厄斯 (7.3 T0 上单)
  '10071': [
    {
      id: 'darius-meta',
      title: '三相血手疾跑斩杀流',
      badge: '7.3 T0 线霸',
      lane: '上单',
      summary: '三相移速+血手抗爆发+亡板抓机会，疾跑一开团战血怒收割全场。',
      coreItems: ['2244', '2350', '2346'], // 三相、血手、亡板
      lateItems: ['2257', '2362'], // 死舞、永生花
      bootMid: '2405',
      bootUpgrade: '2413',
      optionalItems: ['2289', '2358', '2345', '2348'],
      runes: {
        keystone: R.CONQ,
        primaryTree: 'PRECISION',
        primary: [R.TRIUMPH, R.LAST_STAND, R.ALACRITY],
        secondary: R.BONE,
      },
      spells: [FLASH, GHOST],
      skillOrder: makeSkillOrder('Q', 'E', 'Q', 'W'),
      playstyleTips: [
        '打近战优先抢 2 级利用 AWAQ 连招迅速叠出血怒，配合疾跑完成单杀。',
        '敌方控制多选水银靴→带链碾碎者，全菜刀队选铁板靴→装甲战靴。',
        '团战切忌盲目闪现进人堆，先打前排叠满 5 层血怒再借疾跑切入后排连劈。',
      ],
      isCurated: true,
    },
    {
      id: 'darius-stride',
      title: '挺进破坏者留人流',
      badge: '克制长手',
      lane: '上单',
      summary: '面对提莫、凯南、薇恩等长手上单时用挺进破坏者主动减速留人，配合相位猛冲防止被风筝。',
      coreItems: ['2293', '2346', '2350'],
      lateItems: ['2358', '2362'],
      bootMid: '2406',
      bootUpgrade: '2414',
      optionalItems: ['2289', '2257', '2345'],
      runes: {
        keystone: R.PHASE,
        primaryTree: 'RESOLVE',
        primary: [R.DEMOLISH, R.SECOND_WIND, R.OVERGROWTH],
        secondary: R.CELERITY,
      },
      spells: [FLASH, GHOST],
      skillOrder: makeSkillOrder('Q', 'E', 'E', 'Q'),
      playstyleTips: [
        '对线长手带相位猛冲+复苏之风抗压，利用草丛拉扯等挺进破坏者成型后一击必杀。',
      ],
      isCurated: true,
    },
  ],

  // 奎桑提 (7.3 T1 上单)
  '10152': [
    {
      id: 'ksante-meta',
      title: '冰拳双抗全盛斩杀流',
      badge: '7.3 T1 高端局首选',
      lane: '上单',
      summary: '堆叠极致护甲与魔抗，全盛姿态转化海量攻击力与真伤，开团与单挑兼备。',
      coreItems: ['2150', '2348', '2373'], // 冰脉护手、荆棘之甲、败魔
      lateItems: ['2362', '2383'], // 永生花、石像鬼
      bootMid: '2406',
      bootUpgrade: '2414',
      optionalItems: ['2345', '2358', '2366', '2803'],
      runes: {
        keystone: R.GRASP,
        primaryTree: 'RESOLVE',
        primary: [R.DEMOLISH, R.BONE, R.OVERGROWTH],
        secondary: R.LAST_STAND,
      },
      spells: [FLASH, GHOST],
      skillOrder: makeSkillOrder('Q', 'W', 'Q', 'E'),
      playstyleTips: [
        '奎桑提的 Q 冷却与技能伤害高度依赖双抗加成，优先做冰脉护手+鞋子的双抗组合。',
        '团战尽量把敌方核心隔墙带走进入全盛姿态，利用 W 不可阻挡规避关键控制。',
      ],
      isCurated: true,
    },
  ],

  // 盖伦 (7.3 T1 上单)
  '10001': [
    {
      id: 'garen-meta',
      title: '黑切亡板疾跑转圈流',
      badge: '7.3 T1 稳健上分',
      lane: '上单',
      summary: '高移速高破甲，对线抗压极强，中期带线牵制与团战切 C 位一气呵成。',
      coreItems: ['2289', '2346', '2350'], // 黑切、亡板、血手
      lateItems: ['2358', '2362'], // 自然之力、永生花
      bootMid: '2406',
      bootUpgrade: '2414',
      optionalItems: ['2244', '2375', '2257', '2348'],
      runes: {
        keystone: R.GRASP,
        primaryTree: 'RESOLVE',
        primary: [R.DEMOLISH, R.SECOND_WIND, R.OVERGROWTH],
        secondary: R.TRIUMPH,
      },
      spells: [FLASH, IGNITE],
      skillOrder: makeSkillOrder('E', 'Q', 'Q', 'E'),
      playstyleTips: [
        '用 Q 解除减速并在敌方交控瞬间开 W 吃满韧性与减伤，E 技能打满 6 层黑切破甲接大招斩杀。',
        '优势局可以把黑切替换为三相之力+破舰者，极致单带推塔给对手巨大压力。',
      ],
      isCurated: true,
    },
    {
      id: 'garen-heartsteel',
      title: '心之钢霸王血铠流',
      badge: '重装坦克',
      lane: '上单',
      summary: '心之钢配合霸王血铠将巨额血量转化为高额攻击力，后期兼具 5000+ 血量与秒脆皮能力。',
      coreItems: ['2366', '2378', '2346'],
      lateItems: ['2362', '2358'],
      bootMid: '2405',
      bootUpgrade: '2413',
      optionalItems: ['2344', '2348', '2367'],
      runes: {
        keystone: R.GRASP,
        primaryTree: 'RESOLVE',
        primary: [R.DEMOLISH, R.BONE, R.OVERGROWTH],
        secondary: R.LAST_STAND,
      },
      spells: [FLASH, GHOST],
      skillOrder: makeSkillOrder('E', 'Q', 'Q', 'E'),
      playstyleTips: [
        '前期稳健叠心之钢层数，做出霸王血铠后 E 技能伤害暴涨。',
      ],
      isCurated: true,
    },
  ],

  // 蒙多医生 (7.3 心之钢版本代表)
  '10062': [
    {
      id: 'mundo-meta',
      title: '心之钢狂徒九头蛇永动流',
      badge: '7.3 版本热门',
      lane: '上单',
      summary: '7.3 心之钢体系代表英雄，叠满血量后凭借巨型九头蛇与霸王血铠砍翻后排且打不死。',
      coreItems: ['2366', '2344', '2367'], // 心之钢、狂徒、巨九
      lateItems: ['2378', '2358'], // 霸王血铠、自然之力
      bootMid: '2406',
      bootUpgrade: '2414',
      optionalItems: ['2348', '2362', '2345', '2373'],
      runes: {
        keystone: R.GRASP,
        primaryTree: 'RESOLVE',
        primary: [R.DEMOLISH, R.SECOND_WIND, R.OVERGROWTH],
        secondary: R.LAST_STAND,
      },
      spells: [FLASH, GHOST],
      skillOrder: makeSkillOrder('Q', 'E', 'Q', 'E'),
      playstyleTips: [
        '前 5 级用 Q 稳健补刀并消耗，首件做出心之钢后每 20 秒主动上去换血敲响“钢之音”。',
        '做出狂徒铠甲后脱战秒回满血，中后期巨型九头蛇+E 技能可两刀融化敌方脆皮。',
      ],
      isCurated: true,
    },
  ],

  // 慎 (7.3 高胜率上单/打野)
  '10118': [
    {
      id: 'shen-meta',
      title: '心之钢日炎全图支援流',
      badge: '7.3 高胜率',
      lane: '上单',
      summary: '当前版本上单胜率榜前列！心之钢叠加高额血量放大被动护盾与大招保护值。',
      coreItems: ['2366', '2341', '2367'], // 心之钢、日炎、巨九
      lateItems: ['2348', '2373'], // 反甲、败魔
      bootMid: '2406',
      bootUpgrade: '2414',
      optionalItems: ['2344', '2362', '2345', '2383'],
      runes: {
        keystone: R.GRASP,
        primaryTree: 'RESOLVE',
        primary: [R.COLOSSUS, R.SECOND_WIND, R.OVERGROWTH],
        secondary: R.CHEAP_SHOT,
      },
      spells: [FLASH, IGNITE],
      skillOrder: makeSkillOrder('Q', 'E', 'Q', 'E'),
      playstyleTips: [
        '开局把魂刃放在兵线前侧，敌方补刀瞬间拉 Q 穿过敌方英雄触发强化 3 刀高额百分比伤害。',
        '5 级后时刻观察小地图下路与野区动态，大招落地瞬间交 E 嘲讽往往能逆转团战。',
      ],
      isCurated: true,
    },
  ],

  // 科加斯 (7.3 T1 上单)
  '10088': [
    {
      id: 'chogath-meta',
      title: '心之钢无终恨意巨兽流',
      badge: '7.3 T1 团战BOSS',
      lane: '上单',
      summary: '心之钢 + 大招盛宴双无限生命成长，配合无终恨意与双生守护化身后期无法处理的巨兽。',
      coreItems: ['2366', '2803', '2362'], // 心之钢、无终恨意、永生花
      lateItems: ['2348', '2373'],
      bootMid: '2405',
      bootUpgrade: '2413',
      optionalItems: ['2344', '2341', '2383', '2358'],
      runes: {
        keystone: R.GRASP,
        primaryTree: 'RESOLVE',
        primary: [R.DEMOLISH, R.SECOND_WIND, R.OVERGROWTH],
        secondary: R.TRANSCEND,
      },
      spells: [FLASH, GHOST],
      skillOrder: makeSkillOrder('E', 'Q', 'Q', 'E'),
      playstyleTips: [
        '前 6 层大招尽量多吃小兵/野怪快速叠满基础血量，团战留 R 争夺大小龙或直接一口秒掉刺客。',
      ],
      isCurated: true,
    },
  ],

  // 亚托克斯 (剑魔)
  '10002': [
    {
      id: 'aatrox-meta',
      title: '星蚀焚天死亡之舞战神流',
      badge: '7.3 T2 热门上单',
      lane: '上单',
      summary: '星蚀护盾换血 + 焚天暴击回血 + 死亡之舞抗秒，大灭开启一 Q 回半管血。',
      coreItems: ['2286', '2287', '2257'], // 星蚀、焚天、死舞
      lateItems: ['2269', '2350'], // 赛瑞尔达、血手
      bootMid: '2406',
      bootUpgrade: '2414',
      optionalItems: ['2289', '2259', '2246', '2362'],
      runes: {
        keystone: R.CONQ,
        primaryTree: 'PRECISION',
        primary: [R.TRIUMPH, R.LAST_STAND, R.HASTE],
        secondary: R.SECOND_WIND,
      },
      spells: [FLASH, IGNITE],
      skillOrder: makeSkillOrder('Q', 'E', 'Q', 'E'),
      playstyleTips: [
        '利用 Q1E 调整外圈位置消耗，W 命中后接 Q2 + Q3 外圈稳定打出满额爆发。',
        '面对护甲高的对手将星蚀后的装备调整为黑色切割者或赛瑞尔达的怨恨。',
      ],
      isCurated: true,
    },
  ],

  // 瑟提
  '10068': [
    {
      id: 'sett-meta',
      title: '心之钢霸王血铠真伤一拳流',
      badge: '7.3 蓄意轰拳',
      lane: '上单',
      summary: '巨额生命值叠加霸王血铠攻击力，团战抱肉砸脆皮接满豪意真伤 W 一拳清屏。',
      coreItems: ['2366', '2367', '2378'], // 心之钢、巨九、霸王血铠
      lateItems: ['2350', '2362'], // 血手、永生花
      bootMid: '2406',
      bootUpgrade: '2414',
      optionalItems: ['2289', '2293', '2346', '2348'],
      runes: {
        keystone: R.CONQ,
        primaryTree: 'PRECISION',
        primary: [R.TRIUMPH, R.LAST_STAND, R.ALACRITY],
        secondary: R.OVERGROWTH,
      },
      spells: [FLASH, IGNITE],
      skillOrder: makeSkillOrder('W', 'Q', 'E', 'W'),
      playstyleTips: [
        '对线尽量用 E 拉两侧目标触发眩晕，确保满豪意 W 中心真伤必中，W 读条期间可交闪现调整方向。',
      ],
      isCurated: true,
    },
  ],

  // 提莫
  '10046': [
    {
      id: 'teemo-meta',
      title: '黯炎火炬面具双烧蘑菇流',
      badge: '7.3 高胜率折磨流',
      lane: '上单',
      summary: '纳什对线压制 + 黯炎火炬与大面具双灼烧，一颗蘑菇直接让脆皮失去战斗力。',
      coreItems: ['2151', '2804', '2141'], // 纳什、黯炎火炬、面具
      lateItems: ['2145', '2158'], // 帽子、无限法球
      bootMid: '2409',
      bootUpgrade: '2417',
      optionalItems: ['2386', '2149', '2144', '2701'],
      runes: {
        keystone: R.AERY,
        primaryTree: 'DOMINATION',
        primary: [R.CHEAP_SHOT, R.MARK_WEAK, R.EYEBALL],
        secondary: R.SCORCH,
      },
      spells: [FLASH, IGNITE],
      skillOrder: makeSkillOrder('E', 'Q', 'Q', 'E'),
      playstyleTips: [
        '利用射程与致盲压制近战上单，河道与龙坑提前布置蘑菇阵掌控团战前视野与血线。',
      ],
      isCurated: true,
    },
  ],

  // 墨菲特 (石头人)
  '10083': [
    {
      id: 'malphite-tank',
      title: '护甲流反甲冰拳开团王',
      badge: '7.3 T2 菜刀克星',
      lane: '上单',
      summary: '高额护甲同步提升 W 与 E 伤害，团战一记势不可挡直接终结敌方双 C。',
      coreItems: ['2150', '2348', '2341'], // 冰脉护手、荆棘之甲、日炎
      lateItems: ['2357', '2362'], // 冰心、永生花
      bootMid: '2406',
      bootUpgrade: '2414',
      optionalItems: ['2345', '2373', '2383', '2803'],
      runes: {
        keystone: R.COMET,
        primaryTree: 'RESOLVE',
        primary: [R.COLOSSUS, R.BONE, R.OVERGROWTH],
        secondary: R.MANAFLOW,
      },
      spells: [FLASH, IGNITE],
      skillOrder: makeSkillOrder('Q', 'E', 'Q', 'E'),
      playstyleTips: [
        '对线期多用奥术彗星+Q 消耗拉扯，等敌方血量低于 60% 或打野到来时大招一锤定音。',
      ],
      isCurated: true,
    },
    {
      id: 'malphite-ap',
      title: '核弹秒杀 AP 石头人',
      badge: '脆皮噩梦',
      lane: '中路',
      summary: '全法强核弹流，面对无位移脆皮阵容一记 R+E+Q 瞬间蒸发后排。',
      coreItems: ['2180', '2701', '2145'], // 残疫、风暴狂涌、帽子
      lateItems: ['2158', '2386'], // 无限法球、中娅
      bootMid: '2409',
      bootUpgrade: '2417',
      optionalItems: ['2148', '2144', '2186'],
      runes: {
        keystone: R.ELEC,
        primaryTree: 'DOMINATION',
        primary: [R.SUDDEN, R.MARK_WEAK, R.EYEBALL],
        secondary: R.AXIOM,
      },
      spells: [FLASH, IGNITE],
      skillOrder: makeSkillOrder('Q', 'E', 'Q', 'E'),
      playstyleTips: [
        '残疫提供高额终极技能急速与落地焦灼减抗，非常适合核弹石头人高频找机会。',
      ],
      isCurated: true,
    },
  ],

  // 塞拉斯 (7.3 T1 上/中/野三摇)
  '10120': [
    {
      id: 'sylas-meta',
      title: '巫妖火箭腰带高爆发流',
      badge: '7.3 T1 高Ban率',
      lane: '中路',
      summary: '火箭腰带补位移清线，巫妖强化被动旋风斩，偷取强力团战大招一打多。',
      coreItems: ['2385', '2143', '2145'], // 火箭腰带、巫妖、帽子
      lateItems: ['2386', '2158'], // 中娅、无限法球
      bootMid: '2407',
      bootUpgrade: '2415',
      optionalItems: ['2168', '2167', '2144', '2149'],
      runes: {
        keystone: R.CONQ,
        primaryTree: 'PRECISION',
        primary: [R.TRIUMPH, R.LAST_STAND, R.HASTE],
        secondary: R.SUDDEN,
      },
      spells: [FLASH, IGNITE],
      skillOrder: makeSkillOrder('W', 'E', 'E', 'W'),
      playstyleTips: [
        '塞拉斯核心依赖技能穿插被动普攻，尽量打 E1→A→E2→A→Q→A→残血 W 反杀的节奏。',
        '面对坦克较多的阵容可将火箭腰带替换为峡谷制造者+星界驱驰打持续拉扯。',
      ],
      isCurated: true,
    },
  ],

  // 菲奥娜 (剑姬)
  '10032': [
    {
      id: 'fiora-meta',
      title: '三相破舰者无敌单带流',
      badge: '单挑之王',
      lane: '上单',
      summary: '极致单带与百分百真伤破绽，任何重装坦克后期都无法单独防守剑姬分推。',
      coreItems: ['2244', '2287', '2257'], // 三相、焚天、死舞
      lateItems: ['2375', '2350'], // 破舰者、血手
      bootMid: '2408',
      bootUpgrade: '2416',
      optionalItems: ['2242', '2286', '2259', '2246'],
      runes: {
        keystone: R.GRASP,
        primaryTree: 'RESOLVE',
        primary: [R.DEMOLISH, R.BONE, R.OVERGROWTH],
        secondary: R.TRIUMPH,
      },
      spells: [FLASH, IGNITE],
      skillOrder: makeSkillOrder('Q', 'E', 'Q', 'W'),
      playstyleTips: [
        '对线期多用不灭之握+Q 戳前置破绽消耗，W 留给对手关键控制技能反晕。',
      ],
      isCurated: true,
    },
  ],

  // 锐雯
  '10092': [
    {
      id: 'riven-meta',
      title: '星蚀黑切焚天极速流',
      badge: '绝活上分',
      lane: '上单',
      summary: '高技能急速无缝折翼之舞，星蚀+焚天兼顾爆发护盾与团战残血续航。',
      coreItems: ['2286', '2289', '2287'], // 星蚀、黑切、焚天
      lateItems: ['2257', '2259'], // 死舞、复活甲
      bootMid: '2407',
      bootUpgrade: '2415',
      optionalItems: ['2281', '2350', '2269', '2246'],
      runes: {
        keystone: R.CONQ,
        primaryTree: 'PRECISION',
        primary: [R.BRUTAL, R.LAST_STAND, R.HASTE],
        secondary: R.SUDDEN,
      },
      spells: [FLASH, IGNITE],
      skillOrder: makeSkillOrder('Q', 'E', 'Q', 'W'),
      playstyleTips: [
        '熟练卡 Q 冷却，利用 E-R1 取消大招前摇，团战优先找侧翼闪现 W 秒杀敌方双 C。',
      ],
      isCurated: true,
    },
  ],

  // 格温
  '10054': [
    {
      id: 'gwen-meta',
      title: '纳什峡谷制造者剪肉流',
      badge: '坦克克星',
      lane: '上单',
      summary: '版本心之钢重装坦克盛行，格温凭借百分比魔法真伤成为最强反制利器。',
      coreItems: ['2151', '2168', '2145'], // 纳什、峡谷制造者、帽子
      lateItems: ['2167', '2386'], // 星界驱驰、中娅
      bootMid: '2408',
      bootUpgrade: '2416',
      optionalItems: ['2158', '2144', '2149', '2186'],
      runes: {
        keystone: R.CONQ,
        primaryTree: 'PRECISION',
        primary: [R.TRIUMPH, R.GIANT_SLAYER, R.ALACRITY],
        secondary: R.OVERGROWTH,
      },
      spells: [FLASH, GHOST],
      skillOrder: makeSkillOrder('Q', 'E', 'E', 'Q'),
      playstyleTips: [
        '对线攒满 4 层 Q 再上前换血，团战卡好 W 圣霭边缘让敌方远程输出完全打不到你。',
      ],
      isCurated: true,
    },
  ],

  // ==================== 打野 ====================
  // 魔腾 (7.3 T0 打野)
  '10151': [
    {
      id: 'nocturne-meta',
      title: '海克斯刚壁星蚀关灯流',
      badge: '7.3 T0 野王',
      lane: '打野',
      summary: '海克斯注力刚壁大幅缩短大招 CD 并在落地提供巨额攻速与移速，关灯飞脸无解锁头。',
      coreItems: ['2806', '2286', '2257'], // 海克斯注力刚壁、星蚀、死舞
      lateItems: ['2289', '2259'], // 黑切、复活甲
      bootMid: '2406',
      bootUpgrade: '2414',
      optionalItems: ['2293', '2269', '2161', '2350'],
      runes: {
        keystone: R.LT,
        primaryTree: 'PRECISION',
        primary: [R.TRIUMPH, R.COUP, R.ALACRITY],
        secondary: R.AXIOM,
      },
      spells: [FLASH, SMITE],
      skillOrder: makeSkillOrder('Q', 'E', 'Q', 'W'),
      playstyleTips: [
        '5 级前速刷双河蟹抢先到 5，公理秘术 + 海克斯注力刚壁让你几乎每波团都有大招。',
        '飞脸瞬间秒开 W 护盾挡掉敌方第一手自保控制，挂 E 恐惧稳定收下人头。',
      ],
      isCurated: true,
    },
    {
      id: 'nocturne-lethality',
      title: '穿甲暮刃一击秒杀流',
      badge: '脆皮收割',
      lane: '打野',
      summary: '敌方多无位移脆皮时走纯穿甲路线，关灯落地两刀直接融化后排。',
      coreItems: ['2255', '2256', '2161'], // 幽梦、暮刃、夜之锋刃
      lateItems: ['2269', '2259'],
      bootMid: '2410',
      bootUpgrade: '2418',
      optionalItems: ['2806', '2280', '2274'],
      runes: {
        keystone: R.ELEC,
        primaryTree: 'DOMINATION',
        primary: [R.SUDDEN, R.MARK_WEAK, R.EYEBALL],
        secondary: R.AXIOM,
      },
      spells: [FLASH, SMITE],
      skillOrder: makeSkillOrder('Q', 'E', 'Q', 'W'),
      playstyleTips: [
        '夜之锋刃 + 自带 W 双重魔法护盾，飞进敌方阵型也能轻松吃掉两个关键技能完成单切。',
      ],
      isCurated: true,
    },
  ],

  // 希瓦娜 (7.3 T1 打野)
  '10049': [
    {
      id: 'shyvana-meta',
      title: '三相焚天半肉龙女流',
      badge: '7.3 T1 野核',
      lane: '打野',
      summary: '刷野极快控龙无敌，三相配合焚天+血手进场变龙又肉伤害又爆炸。',
      coreItems: ['2244', '2287', '2350'], // 三相、焚天、血手
      lateItems: ['2257', '2362'], // 死舞、永生花
      bootMid: '2406',
      bootUpgrade: '2414',
      optionalItems: ['2242', '2266', '2346', '2348'],
      runes: {
        keystone: R.CONQ,
        primaryTree: 'PRECISION',
        primary: [R.TRIUMPH, R.LAST_STAND, R.ALACRITY],
        secondary: R.OVERGROWTH,
      },
      spells: [FLASH, SMITE],
      skillOrder: makeSkillOrder('Q', 'W', 'W', 'Q'),
      playstyleTips: [
        '优先刷满被动层数并主控小龙，变龙后尽量用 E 喷中多名敌人再接普攻与 Q 撕碎阵型。',
      ],
      isCurated: true,
    },
  ],

  // 阿木木 (7.3 高胜率打野)
  '10004': [
    {
      id: 'amumu-meta',
      title: '日炎大面具先手团控流',
      badge: '7.3 胜率榜首',
      lane: '打野',
      summary: '全分段胜率超 55%！双 Q 锁定 + 大招毁天灭地团控，日炎+面具兼顾坦度与高额持续魔法伤。',
      coreItems: ['2341', '2141', '2348'], // 日炎、面具、反甲
      lateItems: ['2704', '2362'], // 深渊面具、永生花
      bootMid: '2406',
      bootUpgrade: '2414',
      optionalItems: ['2357', '2146', '2383', '2373'],
      runes: {
        keystone: R.CONQ,
        primaryTree: 'RESOLVE',
        primary: [R.COLOSSUS, R.BONE, R.OVERGROWTH],
        secondary: R.TRIUMPH,
      },
      spells: [FLASH, SMITE],
      skillOrder: makeSkillOrder('E', 'Q', 'W', 'E'),
      playstyleTips: [
        '两段 Q 容错极高，团战第一段 Q 进场拉近距离直接 R 控住敌方核心，留第二段 Q 追击交闪现的目标。',
      ],
      isCurated: true,
    },
  ],

  // 凯隐
  '10005': [
    {
      id: 'kayn-blue',
      title: '蓝凯幽梦暮刃穿墙秒杀流',
      badge: '脆皮梦魇',
      lane: '打野',
      summary: '极致穿甲与穿墙机动性，W-Q 一套瞬秒敌方后排不留反应时间。',
      coreItems: ['2255', '2256', '2269'], // 幽梦、暮刃、赛瑞尔达
      lateItems: ['2161', '2259'], // 夜之锋刃、复活甲
      bootMid: '2410',
      bootUpgrade: '2418',
      optionalItems: ['2274', '2286', '2280'],
      runes: {
        keystone: R.FS,
        primaryTree: 'DOMINATION',
        primary: [R.SUDDEN, R.MARK_WEAK, R.EYEBALL],
        secondary: R.TRIUMPH,
      },
      spells: [FLASH, SMITE],
      skillOrder: makeSkillOrder('Q', 'W', 'Q', 'E'),
      playstyleTips: [
        '敌方 3 个以上脆皮优先变蓝凯，带先攻加速能量积累并提升中期爆发经济雪球。',
      ],
      isCurated: true,
    },
    {
      id: 'kayn-red',
      title: '红凯星蚀黑切吸血战神流',
      badge: '克制多肉',
      lane: '打野',
      summary: '面对多坦克战士阵容变身拉亚斯特，百分比最大生命值伤害与大招巨额回复化身团战永动机。',
      coreItems: ['2286', '2289', '2257'], // 星蚀、黑切、死舞
      lateItems: ['2350', '2259'],
      bootMid: '2406',
      bootUpgrade: '2414',
      optionalItems: ['2287', '2269', '2362'],
      runes: {
        keystone: R.CONQ,
        primaryTree: 'PRECISION',
        primary: [R.TRIUMPH, R.LAST_STAND, R.HASTE],
        secondary: R.OVERGROWTH,
      },
      spells: [FLASH, SMITE],
      skillOrder: makeSkillOrder('Q', 'W', 'Q', 'E'),
      playstyleTips: [
        '红凯团战残血时大招钻入敌方高血量坦克体内，瞬间回复大半管血继续作战。',
      ],
      isCurated: true,
    },
  ],

  // 李青 (盲僧)
  '10059': [
    {
      id: 'leesin-meta',
      title: '星蚀焚天节奏穿甲流',
      badge: '节奏野王',
      lane: '打野',
      summary: '星蚀+焚天提供极致前中期小规模团战爆发与续航，后期补死舞与复活甲保证回旋踢容错。',
      coreItems: ['2286', '2287', '2289'], // 星蚀、焚天、黑切
      lateItems: ['2257', '2259'], // 死舞、复活甲
      bootMid: '2406',
      bootUpgrade: '2414',
      optionalItems: ['2255', '2269', '2161', '2350'],
      runes: {
        keystone: R.CONQ,
        primaryTree: 'DOMINATION',
        primary: [R.SUDDEN, R.MARK_WEAK, R.EYEBALL],
        secondary: R.TRIUMPH,
      },
      spells: [FLASH, SMITE],
      skillOrder: makeSkillOrder('Q', 'W', 'Q', 'W'),
      playstyleTips: [
        '手游盲僧 W 可自由位移无需摸眼，多利用地形绕后 R 闪将敌方主力踢回己方人群。',
      ],
      isCurated: true,
    },
  ],

  // 佛耶戈
  '10057': [
    {
      id: 'viego-meta',
      title: '三相焚天破败收割流',
      badge: '团战刷屏王',
      lane: '打野',
      summary: '三相+焚天赋予极高中期单挑与进场坦度，只要先拿到第一个魂即可接管整场团战。',
      coreItems: ['2244', '2287', '2257'], // 三相、焚天、死舞
      lateItems: ['2350', '2259'], // 血手、复活甲
      bootMid: '2406',
      bootUpgrade: '2414',
      optionalItems: ['2242', '2292', '2280', '2266'],
      runes: {
        keystone: R.CONQ,
        primaryTree: 'PRECISION',
        primary: [R.TRIUMPH, R.COUP, R.ALACRITY],
        secondary: R.SUDDEN,
      },
      spells: [FLASH, SMITE],
      skillOrder: makeSkillOrder('Q', 'W', 'Q', 'W'),
      playstyleTips: [
        '团战不要第一个吃满控制进场，等队友压低敌方前排或脆皮血线后借 W-Q-R 斩杀捡魂连刷。',
      ],
      isCurated: true,
    },
  ],

  // 雷克塞 (7.3 热门打野)
  '10145': [
    {
      id: 'reksai-meta',
      title: '挺进破坏者黑切节奏流',
      badge: '7.3 强势掘地',
      lane: '打野',
      summary: '前期极强野区入侵与越塔能力，挺进破坏者补足减速留人，中后期半肉充当先手副坦。',
      coreItems: ['2293', '2289', '2350'], // 挺进、黑切、血手
      lateItems: ['2257', '2259'], // 死舞、复活甲
      bootMid: '2406',
      bootUpgrade: '2414',
      optionalItems: ['2286', '2287', '2346', '2161'],
      runes: {
        keystone: R.CONQ,
        primaryTree: 'PRECISION',
        primary: [R.TRIUMPH, R.COUP, R.ALACRITY],
        secondary: R.SUDDEN,
      },
      spells: [FLASH, SMITE],
      skillOrder: makeSkillOrder('Q', 'E', 'Q', 'W'),
      playstyleTips: [
        '充分利用地听术侦测敌方野区动向，多用闪现顶起稳定控制配合线上爆发秒杀。',
      ],
      isCurated: true,
    },
  ],

  // 嘉文四世 (皇子)
  '10056': [
    {
      id: 'j4-meta',
      title: '星蚀焚天半肉开团流',
      badge: '7.3 T2 节奏万金油',
      lane: '打野',
      summary: '百搭任何阵容的节奏打野，星蚀+焚天保证伤害与残血反打，大招天崩地裂封锁无位移射手。',
      coreItems: ['2286', '2287', '2289'], // 星蚀、焚天、黑切
      lateItems: ['2257', '2350'], // 死舞、血手
      bootMid: '2406',
      bootUpgrade: '2414',
      optionalItems: ['2259', '2348', '2362', '2345'],
      runes: {
        keystone: R.CONQ,
        primaryTree: 'PRECISION',
        primary: [R.TRIUMPH, R.LAST_STAND, R.HASTE],
        secondary: R.SUDDEN,
      },
      spells: [FLASH, SMITE],
      skillOrder: makeSkillOrder('Q', 'E', 'E', 'Q'),
      playstyleTips: [
        '2 级即可用 EQ 抓中下两路逼闪，后期团战优先框住无闪现的敌方核心 C 位。',
      ],
      isCurated: true,
    },
  ],

  // 卡兹克 (螳螂)
  '10017': [
    {
      id: 'khazix-meta',
      title: '暮刃幽梦孤立秒杀流',
      badge: '野区刺客王',
      lane: '打野',
      summary: '极致孤立无援单体爆发，利用隐身与高穿甲反复进出战场收割残局。',
      coreItems: ['2256', '2255', '2269'], // 暮刃、幽梦、赛瑞尔达
      lateItems: ['2161', '2259'], // 夜之锋刃、复活甲
      bootMid: '2410',
      bootUpgrade: '2418',
      optionalItems: ['2286', '2274', '2280'],
      runes: {
        keystone: R.FS,
        primaryTree: 'DOMINATION',
        primary: [R.SUDDEN, R.MARK_WEAK, R.EYEBALL],
        secondary: R.TRIUMPH,
      },
      spells: [FLASH, SMITE],
      skillOrder: makeSkillOrder('Q', 'W', 'Q', 'W'),
      playstyleTips: [
        '5 级优先进化 Q 加快刷野控龙效率，9 级进化 E 团战起飞连跳收割。',
      ],
      isCurated: true,
    },
  ],

  // ==================== 中路 ====================
  // 莫甘娜 (7.3 T0 中路/辅助/打野)
  '10028': [
    {
      id: 'morgana-meta',
      title: '黯炎火炬面具双烧推线流',
      badge: '7.3 T0 版本答案',
      lane: '中路',
      summary: 'W 瞬间无伤清兵掌握中路线权，魔免护盾克制一切强开，团战大招+中娅沙漏定乾坤。',
      coreItems: ['2804', '2141', '2386'], // 黯炎火炬、大面具、中娅沙漏
      lateItems: ['2146', '2145'], // 冰杖、帽子
      bootMid: '2409',
      bootUpgrade: '2417',
      optionalItems: ['2149', '2144', '2180', '2158'],
      runes: {
        keystone: R.COMET,
        primaryTree: 'SORCERY',
        primary: [R.MANAFLOW, R.TRANSCEND, R.SCORCH],
        secondary: R.CHEAP_SHOT,
      },
      spells: [FLASH, IGNITE],
      skillOrder: makeSkillOrder('W', 'Q', 'W', 'Q'),
      playstyleTips: [
        '主 W 抢线权支援野区，Q 命中后在目标脚下铺 W 配合双灼烧与彗星打出巨额消耗。',
        '7.3 版本中娅沙漏为独立高法强大件，第三件直接合出让开团 R 稳如泰山。',
      ],
      isCurated: true,
    },
  ],

  // 奥莉安娜 (发条 - 7.3 高胜率中单)
  '10012': [
    {
      id: 'orianna-meta',
      title: '卢登帽子法穿团战核爆流',
      badge: '7.3 胜率领跑',
      lane: '中路',
      summary: '对线手长压制力拉满，团战一记精准拉大即可直接终结比赛。',
      coreItems: ['2148', '2145', '2158'], // 卢登、帽子、无限法球
      lateItems: ['2144', '2386'], // 法穿棒、中娅
      bootMid: '2409',
      bootUpgrade: '2417',
      optionalItems: ['2142', '2701', '2149', '2186'],
      runes: {
        keystone: R.PHASE,
        primaryTree: 'SORCERY',
        primary: [R.MANAFLOW, R.TRANSCEND, R.STORM],
        secondary: R.BONE,
      },
      spells: [FLASH, BARRIER],
      skillOrder: makeSkillOrder('Q', 'W', 'Q', 'W'),
      playstyleTips: [
        '对线将魔偶藏在兵线后侧压缩对手补刀空间，触发相位猛冲可轻松拉扯一切刺客。',
        '团战优先给进场开团队友套 E 护盾，在其切入敌阵瞬间引爆 R-W 连招。',
      ],
      isCurated: true,
    },
  ],

  // 弗拉基米尔 (吸血鬼 - 7.3 T2 高胜率中单)
  '10090': [
    {
      id: 'vlad-meta',
      title: '风暴狂涌帽子核爆进场流',
      badge: '7.3 后期主宰',
      lane: '中路',
      summary: '疾跑+闪现直冲后排，蓄力 E-R-Q 瞬间引爆风暴狂涌与无限法球，血池规避全部反制。',
      coreItems: ['2701', '2145', '2158'], // 风暴狂涌、帽子、无限法球
      lateItems: ['2167', '2144'], // 星界驱驰、法穿棒
      bootMid: '2407',
      bootUpgrade: '2415',
      optionalItems: ['2168', '2386', '2385', '2149'],
      runes: {
        keystone: R.PHASE,
        primaryTree: 'SORCERY',
        primary: [R.NIMBUS, R.TRANSCEND, R.STORM],
        secondary: R.LAST_STAND,
      },
      spells: [FLASH, GHOST],
      skillOrder: makeSkillOrder('Q', 'E', 'Q', 'W'),
      playstyleTips: [
        '前期以稳健补刀发育为主，红怒 Q 尽量留给敌方英雄换血建立血线优势。',
        '团战攒好红怒开疾跑蓄力 E 闪现进场，R 挂中敌方双 C 瞬间释放 E-Q 再交 W 血池撤离。',
      ],
      isCurated: true,
    },
  ],

  // 加里奥 (7.3 T1 中单)
  '10099': [
    {
      id: 'galio-meta',
      title: '时光之杖巫妖半肉支援流',
      badge: '7.3 T1 团队引擎',
      lane: '中路',
      summary: '法系英雄天敌，极快清线速度配大招全图保排反打，能抗能控还能秒脆皮。',
      coreItems: ['2147', '2143', '2145'], // 时光、巫妖、帽子
      lateItems: ['2386', '2158'], // 中娅、无限法球
      bootMid: '2405',
      bootUpgrade: '2413',
      optionalItems: ['2146', '2149', '2704', '2362'],
      runes: {
        keystone: R.PHASE,
        primaryTree: 'RESOLVE',
        primary: [R.COLOSSUS, R.SECOND_WIND, R.OVERGROWTH],
        secondary: R.TRANSCEND,
      },
      spells: [FLASH, IGNITE],
      skillOrder: makeSkillOrder('Q', 'W', 'Q', 'E'),
      playstyleTips: [
        '5 级后紧盯边路和野区碰撞，大招英雄登场落地瞬间按住 W 蓄力嘲讽往往一举定胜负。',
      ],
      isCurated: true,
    },
  ],

  // 彗 (7.3 T2 中/辅双修新锐)
  '10147': [
    {
      id: 'hwei-meta',
      title: '黯炎火炬视界专注炮台流',
      badge: '7.3 T2 全能法师',
      lane: '中路',
      summary: '十种画技适应所有战局，黯炎火炬+视界专注+大面具赋予恐怖的远程拉扯与团战 AOE。',
      coreItems: ['2804', '2172', '2141'], // 黯炎火炬、视界专注、大面具
      lateItems: ['2145', '2144'], // 帽子、法穿棒
      bootMid: '2409',
      bootUpgrade: '2417',
      optionalItems: ['2386', '2148', '2149', '2142'],
      runes: {
        keystone: R.COMET,
        primaryTree: 'SORCERY',
        primary: [R.MANAFLOW, R.TRANSCEND, R.SCORCH],
        secondary: R.CHEAP_SHOT,
      },
      spells: [FLASH, BARRIER],
      skillOrder: makeSkillOrder('Q', 'E', 'Q', 'W'),
      playstyleTips: [
        '对线常用 QE 清兵并配合 EE 拉扯触发被动绝望印记；被突脸时果断 EQ 恐惧自保。',
      ],
      isCurated: true,
    },
  ],

  // 诺拉 (7.3 最新中路英雄 10166)
  '10166': [
    {
      id: 'norra-meta',
      title: '卢登视界传送阵游走流',
      badge: '7.3 全新英雄',
      lane: '中路',
      summary: '高机动法系游走法师，利用传送门奇袭边路并凭借卢登+无限法球打出爆发连招。',
      coreItems: ['2148', '2158', '2145'], // 卢登、无限法球、帽子
      lateItems: ['2172', '2386'], // 视界专注、中娅
      bootMid: '2409',
      bootUpgrade: '2417',
      optionalItems: ['2804', '2144', '2149', '2167'],
      runes: {
        keystone: R.ELEC,
        primaryTree: 'DOMINATION',
        primary: [R.SUDDEN, R.MARK_WEAK, R.EYEBALL],
        secondary: R.MANAFLOW,
      },
      spells: [FLASH, IGNITE],
      skillOrder: makeSkillOrder('Q', 'E', 'Q', 'W'),
      playstyleTips: [
        '清完中路兵线后多利用地形传送门支援边路和打野，团战注意保留自保位移和沙漏。',
      ],
      isCurated: true,
    },
  ],

  // 梅尔 (7.3 热门法师 10139)
  '10139': [
    {
      id: 'mel-meta',
      title: '黯炎火炬星界驱驰斩杀流',
      badge: '7.3 热门反弹法师',
      lane: '中路',
      summary: 'W 技能反弹一切关键飞行道具，配合黯炎火炬+星界驱驰快速叠层触发大招全图处决。',
      coreItems: ['2804', '2167', '2145'], // 黯炎火炬、星界驱驰、帽子
      lateItems: ['2158', '2144'], // 无限法球、法穿棒
      bootMid: '2409',
      bootUpgrade: '2417',
      optionalItems: ['2148', '2386', '2141', '2149'],
      runes: {
        keystone: R.COMET,
        primaryTree: 'SORCERY',
        primary: [R.MANAFLOW, R.TRANSCEND, R.SCORCH],
        secondary: R.COUP,
      },
      spells: [FLASH, BARRIER],
      skillOrder: makeSkillOrder('Q', 'E', 'Q', 'E'),
      playstyleTips: [
        'W 反弹不要轻易交掉，留给敌方高价值控制或大招（如艾希大招、拉克丝 Q、娜美大招）。',
      ],
      isCurated: true,
    },
  ],

  // 阿狸
  '10038': [
    {
      id: 'ahri-meta',
      title: '残疫卢登灵动魅惑流',
      badge: '7.3 游走核心',
      lane: '中路',
      summary: '残疫提供极高大招冷却与爆发减抗，三段灵魄突袭让阿狸进退自如掌控全场节奏。',
      coreItems: ['2180', '2148', '2145'], // 残疫、卢登、帽子
      lateItems: ['2158', '2386'], // 无限法球、中娅
      bootMid: '2409',
      bootUpgrade: '2417',
      optionalItems: ['2701', '2144', '2172', '2149'],
      runes: {
        keystone: R.ELEC,
        primaryTree: 'DOMINATION',
        primary: [R.SUDDEN, R.MARK_WEAK, R.EYEBALL],
        secondary: R.MANAFLOW,
      },
      spells: [FLASH, IGNITE],
      skillOrder: makeSkillOrder('Q', 'W', 'Q', 'E'),
      playstyleTips: [
        '中后期多埋伏视野盲区利用 R1 贴脸 E 魅惑秒杀落单 C 位，击杀刷新一段 R 轻松撤场。',
      ],
      isCurated: true,
    },
  ],

  // 亚索
  '10037': [
    {
      id: 'yasuo-meta',
      title: '破败盾弓无尽暴击战神流',
      badge: '快乐上分',
      lane: '中路',
      summary: '炮铜胫甲 + 盾弓 + 无尽迅速满暴满攻速，后期补死舞与永生花化身团战剑豪。',
      coreItems: ['2242', '2279', '2245'], // 破败、盾弓、无尽
      lateItems: ['2257', '2362'], // 死舞、永生花
      bootMid: '2403',
      bootUpgrade: '2412',
      optionalItems: ['2266', '2249', '2259', '2243'],
      runes: {
        keystone: R.LT,
        primaryTree: 'PRECISION',
        primary: [R.TRIUMPH, R.LAST_STAND, R.ALACRITY],
        secondary: R.BONE,
      },
      spells: [FLASH, IGNITE],
      skillOrder: makeSkillOrder('Q', 'E', 'Q', 'E'),
      playstyleTips: [
        '第一件先出狂战士胫甲拉满 Q 技能冷却，面对长手法师时利用小兵 E 进 E 出换血。',
      ],
      isCurated: true,
    },
  ],

  // 永恩
  '10069': [
    {
      id: 'yone-meta',
      title: '破败盾弓无尽灵体切C流',
      badge: '切后排利器',
      lane: '中路',
      summary: '高攻速配合双暴击件成型极快，利用 E 技能无伤远程开团切碎后排。',
      coreItems: ['2242', '2279', '2245'],
      lateItems: ['2257', '2259'],
      bootMid: '2403',
      bootUpgrade: '2412',
      optionalItems: ['2266', '2249', '2362', '2243'],
      runes: {
        keystone: R.LT,
        primaryTree: 'PRECISION',
        primary: [R.TRIUMPH, R.LAST_STAND, R.ALACRITY],
        secondary: R.SECOND_WIND,
      },
      spells: [FLASH, IGNITE],
      skillOrder: makeSkillOrder('Q', 'E', 'Q', 'W'),
      playstyleTips: [
        '攒好两层 Q 吹风后开 E 越墙 Q3-R 连控，打完爆发及时二段 E 拉回安全位置。',
      ],
      isCurated: true,
    },
  ],

  // 劫
  '10039': [
    {
      id: 'zed-meta',
      title: '暮刃幽梦赛瑞尔达影杀流',
      badge: '刺客代表',
      lane: '中路',
      summary: '极致护甲穿透与技能急速，三镖精准命中连半肉都扛不住瞬狱影杀阵。',
      coreItems: ['2256', '2255', '2269'], // 暮刃、幽梦、赛瑞尔达
      lateItems: ['2161', '2286'], // 夜之锋刃、星蚀
      bootMid: '2410',
      bootUpgrade: '2418',
      optionalItems: ['2274', '2259', '2289', '2246'],
      runes: {
        keystone: R.FS,
        primaryTree: 'DOMINATION',
        primary: [R.SUDDEN, R.MARK_WEAK, R.EYEBALL],
        secondary: R.TRANSCEND,
      },
      spells: [FLASH, IGNITE],
      skillOrder: makeSkillOrder('Q', 'E', 'Q', 'W'),
      playstyleTips: [
        '对线用 WEQ 远程压低血量，5 级落地前先在安全处放好 W 影子，进场打完伤害秒换影脱身。',
      ],
      isCurated: true,
    },
  ],

  // 阿卡丽
  '10031': [
    {
      id: 'akali-meta',
      title: '风暴狂涌无限法球瞬杀流',
      badge: '高端局刺客',
      lane: '中路',
      summary: '风暴狂涌+无限法球双斩杀机制，配合 R2 斩杀线极其恐怖，霞阵拉扯秀翻全场。',
      coreItems: ['2701', '2158', '2145'], // 风暴狂涌、无限法球、帽子
      lateItems: ['2143', '2386'], // 巫妖、中娅
      bootMid: '2409',
      bootUpgrade: '2417',
      optionalItems: ['2168', '2144', '2149', '2385'],
      runes: {
        keystone: R.ELEC,
        primaryTree: 'DOMINATION',
        primary: [R.SUDDEN, R.MARK_WEAK, R.EYEBALL],
        secondary: R.SECOND_WIND,
      },
      spells: [FLASH, IGNITE],
      skillOrder: makeSkillOrder('Q', 'E', 'Q', 'W'),
      playstyleTips: [
        'R1 贴脸瞬间必接 E1 保证表里杀缭乱命中，团战利用 W 烟雾弹等待二段技能冷却收割。',
      ],
      isCurated: true,
    },
  ],

  // 辛德拉
  '10024': [
    {
      id: 'syndra-meta',
      title: '卢登风暴狂涌秒杀法核流',
      badge: '定点爆破',
      lane: '中路',
      summary: '超远距离 QE 推球晕眩开团，层数叠满后大招自带真伤斩杀几乎一击必杀。',
      coreItems: ['2148', '2701', '2145'], // 卢登、风暴狂涌、帽子
      lateItems: ['2158', '2144'], // 无限法球、法穿棒
      bootMid: '2409',
      bootUpgrade: '2417',
      optionalItems: ['2386', '2172', '2149', '2186'],
      runes: {
        keystone: R.FS,
        primaryTree: 'SORCERY',
        primary: [R.MANAFLOW, R.TRANSCEND, R.STORM],
        secondary: R.CHEAP_SHOT,
      },
      spells: [FLASH, BARRIER],
      skillOrder: makeSkillOrder('Q', 'W', 'Q', 'E'),
      playstyleTips: [
        '前期多用技能命中敌方英雄快速积累超凡层数，40 层双球后线上爆发质变。',
      ],
      isCurated: true,
    },
  ],

  // 布兰德 (火男 - 7.3 T1 中/辅)
  '10119': [
    {
      id: 'brand-meta',
      title: '面具冰杖黯炎团战核爆流',
      badge: '7.3 T1 高伤害',
      lane: '中路',
      summary: '全峡谷最高团战 AOE 之一，面具+黯炎火炬+冰杖让对手在烈焰与减速中融化。',
      coreItems: ['2141', '2146', '2804'], // 大面具、冰杖、黯炎火炬
      lateItems: ['2145', '2386'], // 帽子、中娅
      bootMid: '2409',
      bootUpgrade: '2417',
      optionalItems: ['2149', '2144', '2158'],
      runes: {
        keystone: R.COMET,
        primaryTree: 'SORCERY',
        primary: [R.MANAFLOW, R.TRANSCEND, R.SCORCH],
        secondary: R.CHEAP_SHOT,
      },
      spells: [FLASH, IGNITE],
      skillOrder: makeSkillOrder('W', 'E', 'W', 'Q'),
      playstyleTips: [
        '小规模团战用 E-Q 稳晕或直接在敌方密集站位中丢 R-W-E 触发连环三环爆炸。',
      ],
      isCurated: true,
    },
  ],

  // ==================== 下路 / 射手 ====================
  // 斯莫德 (7.3 T1 射手)
  '10138': [
    {
      id: 'smolder-meta',
      title: '吸蓝刀魔宗火炮叠层核弹流',
      badge: '7.3 T1 后期之神',
      lane: '下路',
      summary: '当前版本胜率第一射手！快速叠满 225 层后自带百分百真伤灼烧与斩杀，大后期一喷毁天灭地。',
      coreItems: ['2267', '2262', '2250'], // 夺萃之镰、魔宗、火炮
      lateItems: ['2281', '2249'], // 朔极之矛、凡性的提醒
      bootMid: '2407',
      bootUpgrade: '2415',
      optionalItems: ['2279', '2243', '2259', '2245'],
      runes: {
        keystone: R.FLEET,
        primaryTree: 'PRECISION',
        primary: [R.TRIUMPH, R.COUP, R.HASTE],
        secondary: R.MANAFLOW,
      },
      spells: [FLASH, BARRIER],
      skillOrder: makeSkillOrder('Q', 'W', 'Q', 'W'),
      playstyleTips: [
        '对线期优先用 Q 补尾刀与消耗叠加龙之研习层数，25 层后范围溅射叠层速度翻倍。',
        '火炮加射程后可超远距离安全喷 Q 触发斩杀，E 技能留着穿墙规避刺客突进。',
      ],
      isCurated: true,
    },
  ],

  // 伊泽瑞尔 (EZ - 7.3 T1 射手)
  '10098': [
    {
      id: 'ezreal-meta',
      title: '魔宗三相赛瑞尔达拉扯流',
      badge: '7.3 T1 高登场率',
      lane: '下路',
      summary: '高登场高胜率的万金油射手，两件套魔切+三相强势期无解，灵活 E 技能极难被针对。',
      coreItems: ['2262', '2244', '2269'], // 魔宗、三相、赛瑞尔达
      lateItems: ['2242', '2281'], // 破败、青龙刀
      bootMid: '2407',
      bootUpgrade: '2415',
      optionalItems: ['2150', '2246', '2259', '2249'],
      runes: {
        keystone: R.PTA,
        primaryTree: 'PRECISION',
        primary: [R.BRUTAL, R.GIANT_SLAYER, R.BLOODLINE],
        secondary: R.MANAFLOW,
      },
      spells: [FLASH, BARRIER],
      skillOrder: makeSkillOrder('Q', 'E', 'Q', 'E'),
      playstyleTips: [
        '首次回家优先买女神之泪加速叠出魔切，对拼时多利用 W-Q 与被动满层攻速站桩走 A。',
        '敌方全物理刺客时可将三相换为冰脉护手，风筝能力直接拉满。',
      ],
      isCurated: true,
    },
  ],

  // 烬 (7.3 T1 射手)
  '10022': [
    {
      id: 'jhin-meta',
      title: '收集者无尽火炮第四枪流',
      badge: '7.3 T1 节奏射手',
      lane: '下路',
      summary: '前期配合收集者滚雪球能力极强，火炮拉长第四发必暴子弹射程，一枪带走脆皮。',
      coreItems: ['2280', '2245', '2250'], // 收集者、无尽、火炮
      lateItems: ['2249', '2243'], // 凡性提醒、饮血剑
      bootMid: '2410',
      bootUpgrade: '2418',
      optionalItems: ['2255', '2288', '2259', '2297'],
      runes: {
        keystone: R.FLEET,
        primaryTree: 'PRECISION',
        primary: [R.BRUTAL, R.COUP, R.BLOODLINE],
        secondary: R.CELERITY,
      },
      spells: [FLASH, BARRIER],
      skillOrder: makeSkillOrder('Q', 'W', 'Q', 'W'),
      playstyleTips: [
        '对线多卡第四发子弹配合迅捷步法移速上去白嫖换血，团战用 W 超远定身配合队友开团。',
      ],
      isCurated: true,
    },
  ],

  // 薇恩 (VN)
  '10010': [
    {
      id: 'vayne-meta',
      title: '破败界弓鬼索真伤切肉流',
      badge: '7.3 坦克终结者',
      lane: '下路',
      summary: '心之钢坦克横行的 7.3 版本最优解射手！破败+界弓+羊刀三件套任何前排三秒蒸发。',
      coreItems: ['2242', '2285', '2291'], // 破败、界弓、鬼索狂暴之刃
      lateItems: ['2266', '2259'], // 智慧末刃、复活甲
      bootMid: '2403',
      bootUpgrade: '2412',
      optionalItems: ['2279', '2260', '2297', '2345'],
      runes: {
        keystone: R.LT,
        primaryTree: 'PRECISION',
        primary: [R.BRUTAL, R.GIANT_SLAYER, R.ALACRITY],
        secondary: R.OVERGROWTH,
      },
      spells: [FLASH, BARRIER],
      skillOrder: makeSkillOrder('W', 'Q', 'Q', 'W'),
      playstyleTips: [
        '前期稳健补刀避免盲目拼线，三件套成型后开启大招利用 Q 隐身拉扯输出，切忌先手向前翻滚。',
      ],
      isCurated: true,
    },
  ],

  // 卡莎
  '10026': [
    {
      id: 'kaisa-meta',
      title: '海妖界弓纳什三进化流',
      badge: '全能收割',
      lane: '下路',
      summary: '快速进化 Q/E/W 全技能，物法混伤令敌方极难针对，大招进场切残血无人能挡。',
      coreItems: ['2292', '2285', '2151'], // 海妖杀手、界弓、纳什之牙
      lateItems: ['2291', '2386'], // 鬼索、中娅沙漏
      bootMid: '2403',
      bootUpgrade: '2412',
      optionalItems: ['2242', '2280', '2245', '2259'],
      runes: {
        keystone: R.LT,
        primaryTree: 'PRECISION',
        primary: [R.BRUTAL, R.GIANT_SLAYER, R.ALACRITY],
        secondary: R.SUDDEN,
      },
      spells: [FLASH, BARRIER],
      skillOrder: makeSkillOrder('Q', 'E', 'Q', 'E'),
      playstyleTips: [
        '优先凑齐攻击力触发 Q 进化清线对拼质变，团战留 R 调整输出位或切入收割残血后排。',
      ],
      isCurated: true,
    },
  ],

  // 金克丝
  '10018': [
    {
      id: 'jinx-meta',
      title: '育恩塔尔飓风无尽暴走流',
      badge: '7.3 团战轰炸机',
      lane: '下路',
      summary: '7.3 新装备育恩塔尔荒野箭提供完美攻速与暴击曲线，配合飓风+无尽一触发罪恶快感直接推平。',
      coreItems: ['2238', '2251', '2245'], // 育恩塔尔荒野箭、飓风、无尽
      lateItems: ['2249', '2243'], // 凡性提醒、饮血剑
      bootMid: '2403',
      bootUpgrade: '2412',
      optionalItems: ['2250', '2279', '2259', '2237'],
      runes: {
        keystone: R.LT,
        primaryTree: 'PRECISION',
        primary: [R.TRIUMPH, R.GIANT_SLAYER, R.ALACRITY],
        secondary: R.OVERGROWTH,
      },
      spells: [FLASH, BARRIER],
      skillOrder: makeSkillOrder('Q', 'W', 'Q', 'W'),
      playstyleTips: [
        '团战前用轻机枪叠 3 层攻速再切鱼骨头炮形态超远距离轰炸，E 技能捏在手里防刺客近身。',
      ],
      isCurated: true,
    },
  ],

  // 希维尔 (7.3 T2 高胜率射手)
  '10107': [
    {
      id: 'sivir-meta',
      title: '育恩塔尔迅刃无尽弹射流',
      badge: '7.3 T2 推线机器',
      lane: '下路',
      summary: '极速清兵运营与大招全队加速开团，纳沃利迅刃让 W 弹射与法术护盾无缝循环。',
      coreItems: ['2238', '2271', '2245'], // 育恩塔尔、迅刃、无尽
      lateItems: ['2249', '2243'], // 凡性提醒、饮血剑
      bootMid: '2403',
      bootUpgrade: '2412',
      optionalItems: ['2260', '2279', '2259'],
      runes: {
        keystone: R.LT,
        primaryTree: 'PRECISION',
        primary: [R.TRIUMPH, R.GIANT_SLAYER, R.BLOODLINE],
        secondary: R.MANAFLOW,
      },
      spells: [FLASH, BARRIER],
      skillOrder: makeSkillOrder('Q', 'W', 'Q', 'W'),
      playstyleTips: [
        '用 E 法术护盾挡关键技能既保命又回血，团战只需安全点前排让暴击 W 弹射融化整个敌阵。',
      ],
      isCurated: true,
    },
  ],

  // 霞 (7.3 T3 高胜率射手)
  '10051': [
    {
      id: 'xayah-meta',
      title: '迅刃无尽反手倒钩流',
      badge: '7.3 最强反开射手',
      lane: '下路',
      summary: '大招漫天飞羽完美克制魔腾、劫、石头人等强开英雄，高暴击迅刃倒钩爆发极高。',
      coreItems: ['2238', '2271', '2245'], // 育恩塔尔、迅刃、无尽
      lateItems: ['2249', '2243'],
      bootMid: '2403',
      bootUpgrade: '2412',
      optionalItems: ['2279', '2260', '2259'],
      runes: {
        keystone: R.LT,
        primaryTree: 'PRECISION',
        primary: [R.TRIUMPH, R.GIANT_SLAYER, R.BLOODLINE],
        secondary: R.BONE,
      },
      spells: [FLASH, BARRIER],
      skillOrder: makeSkillOrder('E', 'W', 'Q', 'E'),
      playstyleTips: [
        '团战尽量提前铺好羽毛阵，待敌方突进英雄交技能切入瞬间开 R 躲伤害并接 E-闪倒钩反杀。',
      ],
      isCurated: true,
    },
  ],

  // 芸阿娜 (7.3 新射手 10148)
  '10148': [
    {
      id: 'yunara-meta',
      title: '育恩塔尔无尽飓风连射流',
      badge: '7.3 新锐射手',
      lane: '下路',
      summary: '高攻速暴击大核，育恩塔尔+飓风+无尽成型后团战持续AOE输出极为可观。',
      coreItems: ['2238', '2251', '2245'], // 育恩塔尔、飓风、无尽
      lateItems: ['2249', '2243'],
      bootMid: '2403',
      bootUpgrade: '2412',
      optionalItems: ['2292', '2279', '2259', '2237'],
      runes: {
        keystone: R.LT,
        primaryTree: 'PRECISION',
        primary: [R.TRIUMPH, R.GIANT_SLAYER, R.ALACRITY],
        secondary: R.OVERGROWTH,
      },
      spells: [FLASH, BARRIER],
      skillOrder: makeSkillOrder('Q', 'E', 'Q', 'W'),
      playstyleTips: [
        '注重拉扯与输出节奏，利用攻速叠加迅速打出核心暴击爆发。',
      ],
      isCurated: true,
    },
  ],

  // ==================== 辅助 ====================
  // 锤石 (7.3 T0 辅助)
  '10130': [
    {
      id: 'thresh-meta',
      title: '山脉壁垒基克鸟盾游走流',
      badge: '7.3 T0 辅王',
      lane: '辅助',
      summary: '版本登场率第一且强度 T0 的全能硬辅！进攻开团与灯笼救人兼备，上限极高。',
      coreItems: ['2165', '2372', '2380'], // 山脉壁垒、基克的聚合、钢铁烈阳之匣
      lateItems: ['2346', '2348'], // 亡板、反甲
      bootMid: '2406',
      bootUpgrade: '2414',
      optionalItems: ['2379', '2345', '2374', '2362'],
      runes: {
        keystone: R.GLACIAL,
        primaryTree: 'RESOLVE',
        primary: [R.COLOSSUS, R.BONE, R.OVERGROWTH],
        secondary: R.HEXFLASH,
      },
      spells: [FLASH, IGNITE],
      skillOrder: makeSkillOrder('Q', 'E', 'E', 'Q'),
      playstyleTips: [
        '对线先手贴脸 E 往回刷减速后再出 Q，命中率几乎 100%，打野来抓提前给灯笼接力突袭。',
        '海克斯闪现配合墙体卡视野阴人，中期帮打野控好河道与视野节奏。',
      ],
      isCurated: true,
    },
  ],

  // 布隆 (7.3 高胜率辅助)
  '10021': [
    {
      id: 'braum-meta',
      title: '骑士之誓鸟盾铜墙铁壁流',
      badge: '7.3 辅助胜率第一',
      lane: '辅助',
      summary: '全分段胜率超 53.6%！防盗门挡掉海量弹道伤害，反手大招与被动眩晕完美守护大核射手。',
      coreItems: ['2165', '2379', '2380'], // 山脉壁垒、骑士之誓、钢铁烈阳之匣
      lateItems: ['2348', '2345'], // 反甲、兰顿
      bootMid: '2406',
      bootUpgrade: '2414',
      optionalItems: ['2372', '2344', '2362', '2357'],
      runes: {
        keystone: R.GUARDIAN,
        primaryTree: 'RESOLVE',
        primary: [R.FONT, R.BONE, R.OVERGROWTH],
        secondary: R.TRANSCEND,
      },
      spells: [FLASH, EXHAUST],
      skillOrder: makeSkillOrder('Q', 'E', 'Q', 'E'),
      playstyleTips: [
        '团战不要盲目冲进人堆送死，紧贴己方 ADC 用 W 跳护、E 举盾吃伤害，给突进战士挂上被动晕眩。',
      ],
      isCurated: true,
    },
  ],

  // 璐璐
  '10048': [
    {
      id: 'lulu-meta',
      title: '香炉和音流水大核保姆流',
      badge: '大核最佳拍档',
      lane: '辅助',
      summary: '搭配薇恩、金克丝、卡莎、斯莫德等大核射手的无解软辅，变羊+护盾+大招让刺客彻底绝望。',
      coreItems: ['2164', '2352', '2155'], // 黑雾巨镰、炽热香炉、和音之律
      lateItems: ['2160', '2387'], // 流水法杖、米凯尔的祝福
      bootMid: '2407',
      bootUpgrade: '2415',
      optionalItems: ['2188', '2611', '2381', '2149'],
      runes: {
        keystone: R.AERY,
        primaryTree: 'RESOLVE',
        primary: [R.FONT, R.BONE, R.REVITALIZE],
        secondary: R.TRANSCEND,
      },
      spells: [FLASH, EXHAUST],
      skillOrder: makeSkillOrder('E', 'W', 'Q', 'E'),
      playstyleTips: [
        '团战 W 变羊优先捏给切进来的高爆发刺客或战士，而非无脑加速；大招击飞可打断大量突进技能。',
      ],
      isCurated: true,
    },
  ],

  // 诺提勒斯 (深海泰坦)
  '10132': [
    {
      id: 'nautilus-meta',
      title: '基克鸟盾必中开团流',
      badge: '稳定锁头控',
      lane: '辅助',
      summary: '大招深海冲击必中击飞无视位移，Q 钩接平 A 禁锢让对手全程罚站。',
      coreItems: ['2165', '2372', '2380'], // 山脉壁垒、基克、鸟盾
      lateItems: ['2348', '2383'], // 反甲、石像鬼
      bootMid: '2406',
      bootUpgrade: '2414',
      optionalItems: ['2379', '2345', '2357', '2362'],
      runes: {
        keystone: R.GLACIAL,
        primaryTree: 'RESOLVE',
        primary: [R.COLOSSUS, R.BONE, R.OVERGROWTH],
        secondary: R.HEXFLASH,
      },
      spells: [FLASH, IGNITE],
      skillOrder: makeSkillOrder('W', 'Q', 'Q', 'W'),
      playstyleTips: [
        '优先把大招挂在敌方后排身上，让冲击波沿途顺便击飞敌方所有前排队友。',
      ],
      isCurated: true,
    },
  ],

  // 拉克丝
  '10003': [
    {
      id: 'lux-meta',
      title: '卢登残疫无限法球秒杀流',
      badge: '高频核弹',
      lane: '辅助',
      summary: 'Q 技能穿兵禁锢一中就秒，残疫配合公理秘术让终极闪光几乎 20 秒一发。',
      coreItems: ['2164', '2148', '2158'], // 黑雾巨镰、卢登、无限法球
      lateItems: ['2145', '2180'], // 帽子、残疫
      bootMid: '2409',
      bootUpgrade: '2417',
      optionalItems: ['2172', '2386', '2149', '2144'],
      runes: {
        keystone: R.COMET,
        primaryTree: 'SORCERY',
        primary: [R.AXIOM, R.TRANSCEND, R.SCORCH],
        secondary: R.CHEAP_SHOT,
      },
      spells: [FLASH, IGNITE],
      skillOrder: makeSkillOrder('E', 'Q', 'E', 'Q'),
      playstyleTips: [
        '对线先用 E 边缘减速限制走位再出 Q，中后期多埋伏视野盲区一发 QER 直接让敌方减员。',
      ],
      isCurated: true,
    },
  ],

  // 索拉卡
  '10097': [
    {
      id: 'soraka-meta',
      title: '和音流水耳语永动奶妈流',
      badge: '移动泉水',
      lane: '辅助',
      summary: '耳语头环升级歌之权冠 + 和音之律提供全峡谷最强单体与全图治疗强度。',
      coreItems: ['2164', '2155', '2118'], // 黑雾巨镰、和音之律、耳语头环
      lateItems: ['2160', '2611'], // 流水法杖、救赎
      bootMid: '2407',
      bootUpgrade: '2415',
      optionalItems: ['2352', '2387', '2344', '2386'],
      runes: {
        keystone: R.AERY,
        primaryTree: 'RESOLVE',
        primary: [R.FONT, R.BONE, R.REVITALIZE],
        secondary: R.TRANSCEND,
      },
      spells: [FLASH, HEAL],
      skillOrder: makeSkillOrder('W', 'Q', 'Q', 'W'),
      playstyleTips: [
        '保持站在己方后排最边缘位置，团战 E 技能沉默放在敌方刺客落点或持续施法英雄脚下。',
      ],
      isCurated: true,
    },
  ],
};
