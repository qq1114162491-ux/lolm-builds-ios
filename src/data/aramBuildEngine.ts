import type { Equip, Hero } from '../types/lolm';
import {
  HEXTECH_AUGMENTS,
  type AramArchetype,
  type HextechAugment,
  type SpiritBond,
} from './aramAugments';
import { makeSkillOrder } from './curatedBuilds';

export interface AramBuildPlan {
  heroId: string;
  tier: 'T0' | 'T1' | 'T2' | 'T3';
  archetype: AramArchetype;
  bond: SpiritBond;
  title: string;
  badge: string;
  summary: string;
  coreItems: string[];
  lateItems: string[];
  bootMid: string;
  bootUpgrade: string;
  optionalItems: string[];
  recommendedPotions: string[]; // 手游符文大乱斗 100g 战术药剂推荐
  spells: [string, string];     // 嚎哭深渊技能（标记/战车雪球/清晰术/闪现/疾跑/屏障）
  recommendedAugments: {
    prismatic: string[];
    gold: string[];
    silver: string[];
  };
  skillOrder: {
    maxFirst: 'Q' | 'W' | 'E';
    maxSecond: 'Q' | 'W' | 'E';
    levels: ('Q' | 'W' | 'E' | 'R')[];
  };
  aramTips: string[];
  isCurated: boolean;
}

const FLASH = '81090101';
const SNOWBALL = '81020101';      // 标记（雪球）
const CHARIOT_SNOWBALL = '89030101'; // 战车雪球
const CLARITY = '81041011';       // 清晰术
const GHOST = '81010101';
const BARRIER = '81050101';
const EXHAUST = '81060101';

// 精编 LOLM 手游符文大乱斗 24 位代表性 T0/T1 英雄
const CURATED_ARAM: Record<string, Omit<AramBuildPlan, 'heroId' | 'isCurated'>> = {
  // 腕豪 瑟提（体修锻体第一代表）
  '10068': {
    tier: 'T0',
    archetype: 'body_refine',
    bond: 'bear',
    title: '体修锻体心之钢核爆轰拳流',
    badge: '手游体修之王',
    summary: '狂野巨熊体修流顶流！心之钢 + 霸王血铠配合锻体叠血，满豪意蓄意轰拳一拳 4000+ 真伤血条再厚也秒！',
    coreItems: ['2366', '2378', '2350'],
    lateItems: ['2367', '2344'],
    bootMid: '2406',
    bootUpgrade: '2414',
    optionalItems: ['2362', '2348', '2289', '2358'],
    recommendedPotions: ['2908', '2910', '2912'], // 水银/重生/龙魂药剂
    spells: [FLASH, CHARIOT_SNOWBALL],
    recommendedAugments: {
      prismatic: ['wr-body-refine', 'wr-gigantify', 'wr-destiny-weapon'],
      gold: ['wr-fury-aura', 'wr-starfall-shield', 'wr-rebirth-guard'],
      silver: ['wr-master-forge', 'wr-rock-solid', 'wr-action-start'],
    },
    skillOrder: makeSkillOrder('W', 'Q', 'E', 'W'),
    aramTips: [
      '开局首出心之钢靠战车雪球主动进场敲钢，若刷到锻体与巨型化后期可直接拉满血量转化一拳清屏！',
      '100g 水银药剂（5 秒免控）或重生药剂（3 秒泉水复活）在后期决胜团极其关键！',
    ],
  },
  // 蒙多医生（体修不死巨兽）
  '10062': {
    tier: 'T0',
    archetype: 'body_refine',
    bond: 'bear',
    title: '锻体心之钢狂徒万血邪修流',
    badge: 'T0 万血不死神',
    summary: '锻体叠层 + 巨型化 + 狂徒铠甲，血量冲破两万自带恐怖攻击力，在嚎哭深渊顶着五个人把塔拆完！',
    coreItems: ['2366', '2344', '2378'],
    lateItems: ['2367', '2358'],
    bootMid: '2406',
    bootUpgrade: '2414',
    optionalItems: ['2348', '2362', '2803', '2373'],
    recommendedPotions: ['2908', '2912', '2910'],
    spells: [SNOWBALL, GHOST],
    recommendedAugments: {
      prismatic: ['wr-body-refine', 'wr-gigantify', 'wr-destiny-weapon'],
      gold: ['wr-rebirth-guard', 'wr-starfall-shield', 'wr-fury-aura'],
      silver: ['wr-rock-solid', 'wr-master-forge', 'wr-vitality'],
    },
    skillOrder: makeSkillOrder('Q', 'E', 'Q', 'E'),
    aramTips: [
      '第一件心之钢、第二件狂徒铠甲成型后即可永不回城；胡了体修与巨型化时团战直接一马当先追着敌方 C 位砍！',
    ],
  },
  // 铸星龙王 奥瑞利安·索尔（T0 真神）
  '10023': {
    tier: 'T0',
    archetype: 'ap_archmage',
    bond: 'cat',
    title: '冰杖面具大法师全屏星瀑流',
    badge: '符文大乱斗 T0 真神',
    summary: '单线兵线密集疯狂吸星尘！大法师+加速巫术+珠光护手让 E 黑洞与天瀑大招几乎无冷却覆盖整座桥！',
    coreItems: ['2146', '2141', '2804'],
    lateItems: ['2145', '2386'],
    bootMid: '2409',
    bootUpgrade: '2417',
    optionalItems: ['2144', '2149', '2180', '2963'],
    recommendedPotions: ['2909', '2911', '2912'],
    spells: [FLASH, CLARITY],
    recommendedAugments: {
      prismatic: ['wr-jeweled-gauntlet', 'wr-oye-bees', 'wr-ultimate-rune'],
      gold: ['wr-archmage', 'wr-accelerating-sorcery', 'wr-magic-missile'],
      silver: ['wr-recursion', 'wr-haste-plus', 'wr-adaptive-defense'],
    },
    skillOrder: makeSkillOrder('Q', 'E', 'E', 'Q'),
    aramTips: [
      '每次兵线交汇准时放 E 叠星尘，遇到未知符文可尝试冲 18 级终极符文，后期一个大招直接清屏！',
    ],
  },
  // 图奇 老鼠（手游招牌毒爆黑科技）
  '10053': {
    tier: 'T0',
    archetype: 'onhit_venom',
    bond: 'eagle',
    title: '虚幻武器精巧狙击全图毒爆流',
    badge: 'T0 手游黑科技之王',
    summary: 'LOLM 符文大乱斗最出圈黑科技！W 毒瓶联动「虚幻武器 + 精巧狙击手」无限刷新 E 毒爆，配合台风闪电打击屏幕外炸死全队！',
    coreItems: ['2242', '2251', '2285'],
    lateItems: ['2245', '2249'],
    bootMid: '2403',
    bootUpgrade: '2412',
    optionalItems: ['2291', '2151', '2280', '2259'],
    recommendedPotions: ['2906', '2908', '2912'], // 潜行/水银/龙魂药剂
    spells: [FLASH, BARRIER],
    recommendedAugments: {
      prismatic: ['wr-typhoon', 'wr-lightning-strike', 'wr-flying-sword'],
      gold: ['wr-ethereal-weapon', 'wr-sharpshooter', 'wr-vulnerability'],
      silver: ['wr-double-strike', 'wr-shrink-ray', 'wr-recursion'],
    },
    skillOrder: makeSkillOrder('E', 'Q', 'E', 'W'),
    aramTips: [
      '抽到「虚幻武器」+「精巧狙击手」后立刻起飞：丢 W 命中触发特效并刷新技能，站安全距离无限引爆 E 毒性爆发！',
      '没抽到毒爆组合就走台风 + 闪电打击 + 万用瞄准镜，同样是毁天灭地的隐身加特林。',
    ],
  },
  // 提莫（残疫易损满桥蘑菇流）
  '10046': {
    tier: 'T0',
    archetype: 'ap_archmage',
    bond: 'cat',
    title: '残疫易损大法师满桥毒菇流',
    badge: 'T0 折磨天花板',
    summary: '手游残疫 + 易损 + 珠光护手 + 加速巫术四重联动！每颗蘑菇触发暴击灼烧与残疫焦土，两秒种一颗彻底封桥！',
    coreItems: ['2180', '2804', '2141'],
    lateItems: ['2145', '2158'],
    bootMid: '2409',
    bootUpgrade: '2417',
    optionalItems: ['2149', '2144', '2151', '2386'],
    recommendedPotions: ['2906', '2913', '2909'],
    spells: [FLASH, CLARITY],
    recommendedAugments: {
      prismatic: ['wr-jeweled-gauntlet', 'wr-oye-bees', 'wr-destiny-weapon'],
      gold: ['wr-vulnerability', 'wr-archmage', 'wr-accelerating-sorcery'],
      silver: ['wr-recursion', 'wr-haste-plus', 'wr-adaptive-defense'],
    },
    skillOrder: makeSkillOrder('E', 'Q', 'Q', 'E'),
    aramTips: [
      '核心必出「残疫」+「大面具」+「黯炎火炬」，易损让蘑菇毒伤和装备灼烧全都能暴击，敌人踩一颗直接掉大半管血！',
    ],
  },
  // 莫甘娜（精巧狙击手无限黑水）
  '10028': {
    tier: 'T0',
    archetype: 'ap_archmage',
    bond: 'cat',
    title: '精巧狙击残疫无限黑水流',
    badge: 'T0 全能法王',
    summary: '一滩黑水全吃易损与精巧狙击手减 CD，配合大法师与法术冰川，Q 禁锢接无尽黑水让对面根本迈不开步！',
    coreItems: ['2804', '2141', '2386'],
    lateItems: ['2146', '2145'],
    bootMid: '2409',
    bootUpgrade: '2417',
    optionalItems: ['2180', '2149', '2144', '2963'],
    recommendedPotions: ['2909', '2911', '2908'],
    spells: [FLASH, CLARITY],
    recommendedAugments: {
      prismatic: ['wr-jeweled-gauntlet', 'wr-oye-bees', 'wr-destiny-weapon'],
      gold: ['wr-sharpshooter', 'wr-vulnerability', 'wr-accelerating-sorcery'],
      silver: ['wr-recursion', 'wr-haste-plus', 'wr-adaptive-defense'],
    },
    skillOrder: makeSkillOrder('W', 'Q', 'W', 'Q'),
    aramTips: [
      '精巧狙击手 + 易损 + 双面具是莫甘娜的梦幻组合；战车雪球盛行的局里，E 魔免护盾捏给己方主 C 价值千金！',
    ],
  },
  // 索拉卡（心曲唯快不破永动机）
  '10097': {
    tier: 'T0',
    archetype: 'heart_melody',
    bond: 'deer',
    title: '心曲魔弹唯快不破飙车奶妈流',
    badge: 'T0 神圣雌鹿核心',
    summary: '「心曲魔弹 + 回复不休 + 唯快不破 + 心曲之速」手游软辅天花板！配狂徒铠甲实现无限加血且移速飙车炸翻全场！',
    coreItems: ['2155', '2118', '2344'],
    lateItems: ['2160', '2611'],
    bootMid: '2407',
    bootUpgrade: '2415',
    optionalItems: ['2381', '2352', '2387', '2149'],
    recommendedPotions: ['2911', '2908', '2910'], // 驱散/水银/重生药剂
    spells: [FLASH, CLARITY],
    recommendedAugments: {
      prismatic: ['wr-heart-melody', 'wr-destiny-weapon', 'wr-gigantify'],
      gold: ['wr-endless-heal', 'wr-speed-king', 'wr-accelerating-sorcery'],
      silver: ['wr-heart-speed', 'wr-wind-walker', 'wr-recursion'],
    },
    skillOrder: makeSkillOrder('W', 'Q', 'Q', 'W'),
    aramTips: [
      '凑齐神圣雌鹿套装后，每次给队友回血都能叠高移速与追踪心曲飞弹，第三件补狂徒直接彻底永动！',
    ],
  },
  // 璐璐（神圣雌鹿软辅）
  '10048': {
    tier: 'T0',
    archetype: 'heart_melody',
    bond: 'deer',
    title: '心曲风行大核守护流',
    badge: 'T0 第一保姆',
    summary: '心曲魔弹+唯快不破+风行术，给队友套盾加速瞬间触发飙车回血与漫天追踪魔弹，变羊专治冲阵刺客！',
    coreItems: ['2155', '2352', '2160'],
    lateItems: ['2118', '2381'],
    bootMid: '2407',
    bootUpgrade: '2415',
    optionalItems: ['2611', '2387', '2149', '2380'],
    recommendedPotions: ['2911', '2908', '2909'],
    spells: [FLASH, EXHAUST],
    recommendedAugments: {
      prismatic: ['wr-heart-melody', 'wr-oye-bees', 'wr-destiny-weapon'],
      gold: ['wr-endless-heal', 'wr-speed-king', 'wr-archmage'],
      silver: ['wr-heart-speed', 'wr-wind-walker', 'wr-recursion'],
    },
    skillOrder: makeSkillOrder('E', 'W', 'E', 'W'),
    aramTips: [
      '如果己方有大嘴/老鼠/金克丝，香炉+心曲之速直接把双人组拉满攻速与移速！',
    ],
  },
  // 米利欧（手游心曲流代表）
  '10108': {
    tier: 'T0',
    archetype: 'heart_melody',
    bond: 'deer',
    title: '心曲加射程群体净化永动流',
    badge: 'T0 心曲真神',
    summary: 'W 篝火群体加射程+持续回血极速叠满「心曲魔弹」能量球，大招群体解控让敌方强开阵容彻底绝望！',
    coreItems: ['2155', '2118', '2160'],
    lateItems: ['2352', '2381'],
    bootMid: '2407',
    bootUpgrade: '2415',
    optionalItems: ['2611', '2387', '2149', '2380'],
    recommendedPotions: ['2911', '2908', '2907'],
    spells: [FLASH, CLARITY],
    recommendedAugments: {
      prismatic: ['wr-heart-melody', 'wr-destiny-weapon', 'wr-oye-bees'],
      gold: ['wr-endless-heal', 'wr-speed-king', 'wr-accelerating-sorcery'],
      silver: ['wr-heart-speed', 'wr-wind-walker', 'wr-recursion'],
    },
    skillOrder: makeSkillOrder('E', 'W', 'Q', 'E'),
    aramTips: [
      '米利欧 W 持续群体治疗几乎每跳都能触发心曲魔弹与回复不休，是手游神圣雌鹿流胜率最高的辅助之一！',
    ],
  },
  // 克格莫 大嘴（台风闪电加特林）
  '10110': {
    tier: 'T0',
    archetype: 'adc_typhoon',
    bond: 'eagle',
    title: '台风闪电打击万用瞄准融坦流',
    badge: 'T0 体修克星',
    summary: '专治万血体修锻体怪！W 百分比魔伤配「台风 + 闪电打击 + 万用瞄准镜」，隔半个屏幕三秒融化前排！',
    coreItems: ['2242', '2285', '2291'],
    lateItems: ['2251', '2266'],
    bootMid: '2403',
    bootUpgrade: '2412',
    optionalItems: ['2279', '2345', '2297', '2259'],
    recommendedPotions: ['2908', '2909', '2912'],
    spells: [FLASH, BARRIER],
    recommendedAugments: {
      prismatic: ['wr-typhoon', 'wr-lightning-strike', 'wr-flying-sword'],
      gold: ['wr-universal-scope', 'wr-vulnerability', 'wr-ethereal-weapon'],
      silver: ['wr-double-strike', 'wr-shrink-ray', 'wr-adaptive-defense'],
    },
    skillOrder: makeSkillOrder('W', 'Q', 'W', 'Q'),
    aramTips: [
      '看到狩猎怒鹰套装（台风 / 闪电打击 / 万用瞄准镜 / 双重打击）无脑凑羁绊，水银药剂防先手强控必买！',
    ],
  },
  // 希维尔（台风弹射清道夫）
  '10107': {
    tier: 'T0',
    archetype: 'adc_typhoon',
    bond: 'eagle',
    title: '台风迅刃无限暴击弹射流',
    badge: 'T0 全屏弹射',
    summary: '「台风」分裂箭叠 W 弹射，A 一下前排对面五个人同时掉血！配纳沃利迅刃实现无限法盾与全队加速！',
    coreItems: ['2238', '2271', '2245'],
    lateItems: ['2249', '2243'],
    bootMid: '2403',
    bootUpgrade: '2412',
    optionalItems: ['2251', '2260', '2279', '2259'],
    recommendedPotions: ['2908', '2912', '2907'],
    spells: [FLASH, BARRIER],
    recommendedAugments: {
      prismatic: ['wr-typhoon', 'wr-lightning-strike', 'wr-destiny-weapon'],
      gold: ['wr-universal-scope', 'wr-speed-king', 'wr-vulnerability'],
      silver: ['wr-double-strike', 'wr-shrink-ray', 'wr-recursion'],
    },
    skillOrder: makeSkillOrder('Q', 'W', 'Q', 'W'),
    aramTips: [
      '拿到台风 + 缩小射线直接攻防一体，点前排瞬间给敌方全队缩小降伤并弹死后排！',
    ],
  },
  // 亚索（飞虹无影剑流代表）
  '10037': {
    tier: 'T1',
    archetype: 'flying_sword',
    bond: 'destiny',
    title: '飞虹无影剑连击暴击剑豪流',
    badge: '7.x 飞剑快乐王',
    summary: '贴合手游 7.x 艾欧尼亚飞剑主题！飞虹无影剑 + 连击 + 万用瞄准镜，斩钢闪配合漫天剑气进退如风！',
    coreItems: ['2242', '2279', '2245'],
    lateItems: ['2257', '2362'],
    bootMid: '2403',
    bootUpgrade: '2412',
    optionalItems: ['2266', '2249', '2259', '2243'],
    recommendedPotions: ['2908', '2910', '2912'],
    spells: [FLASH, SNOWBALL],
    recommendedAugments: {
      prismatic: ['wr-flying-sword', 'wr-combo-strike', 'wr-lightning-strike'],
      gold: ['wr-universal-scope', 'wr-bass-drop', 'wr-fury-aura'],
      silver: ['wr-double-strike', 'wr-shadow-sprint', 'wr-adaptive-defense'],
    },
    skillOrder: makeSkillOrder('Q', 'E', 'Q', 'E'),
    aramTips: [
      '大乱斗里风墙能挡掉对面大半技能与雪球，配合连击和飞虹无影剑大招落地瞬间清场！',
    ],
  },
  // 雷恩加尔 狮子狗（愤怒光环代表）
  '10006': {
    tier: 'T0',
    archetype: 'fury_fighter',
    bond: 'lion',
    title: '愤怒光环一秒两吼不死狮子流',
    badge: 'T0 愤怒光环战神',
    summary: '手游符文大乱斗「愤怒光环」最强载体！草丛无限飞扑，挨打秒刷 W 双吼回满血解控，肉到对面绝望！',
    coreItems: ['2287', '2244', '2257'],
    lateItems: ['2350', '2362'],
    bootMid: '2406',
    bootUpgrade: '2414',
    optionalItems: ['2366', '2289', '2286', '2348'],
    recommendedPotions: ['2906', '2908', '2910'],
    spells: [FLASH, CHARIOT_SNOWBALL],
    recommendedAugments: {
      prismatic: ['wr-body-refine', 'wr-combo-strike', 'wr-ace-mark'],
      gold: ['wr-fury-aura', 'wr-rebirth-guard', 'wr-bass-drop'],
      silver: ['wr-shadow-sprint', 'wr-rock-solid', 'wr-recursion'],
    },
    skillOrder: makeSkillOrder('Q', 'W', 'Q', 'W'),
    aramTips: [
      '只要刷到「愤怒光环」，直接转半肉焚天死舞站撸流，草丛跳进去吃技能连按 W 战吼回血永远打不死！',
    ],
  },
  // 布兰德 火男
  '10119': {
    tier: 'T0',
    archetype: 'ap_archmage',
    bond: 'cat',
    title: '珠光易损双面具核爆烈焰流',
    badge: 'T0 场均伤害王',
    summary: '被动烈焰全吃「易损」与「珠光护手」暴击，一套 R-W-E 引爆三环在窄桥直接打出爆炸全屏清场！',
    coreItems: ['2804', '2141', '2146'],
    lateItems: ['2145', '2386'],
    bootMid: '2409',
    bootUpgrade: '2417',
    optionalItems: ['2149', '2144', '2963', '2180'],
    recommendedPotions: ['2909', '2911', '2912'],
    spells: [FLASH, CLARITY],
    recommendedAugments: {
      prismatic: ['wr-jeweled-gauntlet', 'wr-oye-bees', 'wr-destiny-weapon'],
      gold: ['wr-vulnerability', 'wr-magic-missile', 'wr-archmage'],
      silver: ['wr-recursion', 'wr-haste-plus', 'wr-adaptive-defense'],
    },
    skillOrder: makeSkillOrder('W', 'E', 'W', 'E'),
    aramTips: [
      '拿到易损后优先出大面具 + 黯炎火炬，双灼烧跳伤持续暴击，打万血体修坦克一样飞快！',
    ],
  },
  // 拉克丝
  '10003': {
    tier: 'T0',
    archetype: 'ap_archmage',
    bond: 'cat',
    title: '大法师精巧狙击无限激光流',
    badge: 'T0 远程炮台',
    summary: '「精巧狙击手 + 大法师 + 珠光护手」，超远距离 QER 秒完脆皮几乎立刻冷却完毕，W 护盾窄桥一次套五人！',
    coreItems: ['2148', '2180', '2145'],
    lateItems: ['2158', '2172'],
    bootMid: '2409',
    bootUpgrade: '2417',
    optionalItems: ['2144', '2386', '2149', '2701'],
    recommendedPotions: ['2909', '2911', '2912'],
    spells: [FLASH, CLARITY],
    recommendedAugments: {
      prismatic: ['wr-jeweled-gauntlet', 'wr-oye-bees', 'wr-destiny-weapon'],
      gold: ['wr-sharpshooter', 'wr-archmage', 'wr-magic-missile'],
      silver: ['wr-recursion', 'wr-haste-plus', 'wr-wind-walker'],
    },
    skillOrder: makeSkillOrder('E', 'Q', 'E', 'Q'),
    aramTips: [
      '开局点清晰术保证无限丢 E 消耗，残疫让大招冷却压缩到十几秒一发！',
    ],
  },
  // 基兰 时光守护者（大法师无限 Q 代表）
  '10080': {
    tier: 'T0',
    archetype: 'ap_archmage',
    bond: 'cat',
    title: '大法师加速巫术无限定时炸弹流',
    badge: 'T0 无限双Q折磨',
    summary: '手游「大法师」最离谱的收益英雄！配合 W 刷新与高额技能急速，无限连环双 Q 群晕 + 20 秒一次大招复活！',
    coreItems: ['2148', '2167', '2180'],
    lateItems: ['2145', '2386'],
    bootMid: '2407',
    bootUpgrade: '2415',
    optionalItems: ['2142', '2141', '2381', '2149'],
    recommendedPotions: ['2910', '2911', '2909'],
    spells: [FLASH, CLARITY],
    recommendedAugments: {
      prismatic: ['wr-jeweled-gauntlet', 'wr-heart-melody', 'wr-oye-bees'],
      gold: ['wr-archmage', 'wr-accelerating-sorcery', 'wr-speed-king'],
      silver: ['wr-recursion', 'wr-wind-walker', 'wr-haste-plus'],
    },
    skillOrder: makeSkillOrder('Q', 'W', 'Q', 'W'),
    aramTips: [
      '拿到大法师和循环往复后，Q-W-Q 连环炸弹几乎无间隙，顺便给队友套 E 99% 加速直接冲烂对面！',
    ],
  },
  // 卢锡安（连击闪电打击）
  '10042': {
    tier: 'T0',
    archetype: 'adc_typhoon',
    bond: 'eagle',
    title: '连击闪电打击圣枪洗礼流',
    badge: 'T0 爆发射手',
    summary: '被动双枪完美吃满「连击」与「闪电打击」，配合「别换台」护盾开 R 圣枪洗礼一梭子扫死满血前排！',
    coreItems: ['2267', '2271', '2245'],
    lateItems: ['2249', '2243'],
    bootMid: '2403',
    bootUpgrade: '2412',
    optionalItems: ['2238', '2242', '2280', '2259'],
    recommendedPotions: ['2908', '2909', '2912'],
    spells: [FLASH, BARRIER],
    recommendedAugments: {
      prismatic: ['wr-lightning-strike', 'wr-combo-strike', 'wr-jeweled-gauntlet'],
      gold: ['wr-bass-drop', 'wr-universal-scope', 'wr-vulnerability'],
      silver: ['wr-dont-change-channel', 'wr-double-strike', 'wr-recursion'],
    },
    skillOrder: makeSkillOrder('Q', 'E', 'Q', 'E'),
    aramTips: [
      '如果抽到珠光护手 + 易损，卢锡安大招圣枪洗礼每颗子弹都能暴击，伤害直接毁天灭地！',
    ],
  },
  // 厄运小姐 女枪（AP 易损流 / 暴击别换台）
  '10066': {
    tier: 'T0',
    archetype: 'ap_archmage',
    bond: 'cat',
    title: '易损珠光护手暴雨清场流',
    badge: 'T0 双修霸主',
    summary: '刷到「易损」+「珠光护手」+「别换台」，不管穿甲暴击还是残疫面具 AP 流，一发大招弹幕时间直接融化五人！',
    coreItems: ['2280', '2245', '2249'],
    lateItems: ['2243', '2269'],
    bootMid: '2410',
    bootUpgrade: '2418',
    optionalItems: ['2180', '2141', '2804', '2255'],
    recommendedPotions: ['2908', '2909', '2912'],
    spells: [FLASH, CLARITY],
    recommendedAugments: {
      prismatic: ['wr-jeweled-gauntlet', 'wr-oye-bees', 'wr-destiny-weapon'],
      gold: ['wr-vulnerability', 'wr-sharpshooter', 'wr-magic-missile'],
      silver: ['wr-dont-change-channel', 'wr-recursion', 'wr-shrink-ray'],
    },
    skillOrder: makeSkillOrder('Q', 'E', 'E', 'Q'),
    aramTips: [
      '「别换台」给引导大招的女枪套上厚盾极其舒服；抽到易损+精巧狙击手可果断切残疫+大面具主 E 折磨对手！',
    ],
  },
  // 艾克（潜行药剂核爆流）
  '10011': {
    tier: 'T1',
    archetype: 'shadow_wolf',
    bond: 'wolf',
    title: '潜行药剂隐身核爆时空流',
    badge: 'T1 黑科技核爆',
    summary: '手游经典黑科技！吃下 100g「潜行药剂」隐身切入甩 W 接 R 核爆，对面看不到人影就被瞬间清场！',
    coreItems: ['2143', '2701', '2145'],
    lateItems: ['2158', '2386'],
    bootMid: '2409',
    bootUpgrade: '2417',
    optionalItems: ['2385', '2144', '2149', '2168'],
    recommendedPotions: ['2906', '2909', '2912'], // 潜行药剂核心！
    spells: [FLASH, SNOWBALL],
    recommendedAugments: {
      prismatic: ['wr-demon-pact', 'wr-ace-mark', 'wr-jeweled-gauntlet'],
      gold: ['wr-bass-drop', 'wr-archmage', 'wr-ethereal-weapon'],
      silver: ['wr-shadow-sprint', 'wr-recursion', 'wr-adaptive-defense'],
    },
    skillOrder: makeSkillOrder('Q', 'E', 'Q', 'E'),
    aramTips: [
      '出门或中期花 100 金币买「潜行药剂」，隐身走位到敌方阵型中心放 W 护盾并精准把大招影子带进人群核爆！',
    ],
  },
  // 努努和威朗普（潜行雪球核爆）
  '10008': {
    tier: 'T1',
    archetype: 'body_refine',
    bond: 'bear',
    title: '潜行雪球核爆 / 体修滚球流',
    badge: 'T1 快乐核弹',
    summary: '吃潜行药剂隐身开绝对零度草丛核爆，配「别换台」护盾防打断，顺风 AP 秒天秒地、常规体修肉到离谱！',
    coreItems: ['2366', '2341', '2141'],
    lateItems: ['2362', '2344'],
    bootMid: '2406',
    bootUpgrade: '2414',
    optionalItems: ['2701', '2145', '2386', '2358'],
    recommendedPotions: ['2906', '2908', '2912'],
    spells: [FLASH, CHARIOT_SNOWBALL],
    recommendedAugments: {
      prismatic: ['wr-body-refine', 'wr-gigantify', 'wr-jeweled-gauntlet'],
      gold: ['wr-glacial-spell', 'wr-speed-king', 'wr-starfall-shield'],
      silver: ['wr-dont-change-channel', 'wr-action-start', 'wr-rock-solid'],
    },
    skillOrder: makeSkillOrder('Q', 'W', 'W', 'Q'),
    aramTips: [
      '蹲草丛吃 100g 潜行药剂开 R 接「别换台」护盾，对手还没反应过来就被零度核爆秒杀！',
    ],
  },
  // 塞拉斯
  '10120': {
    tier: 'T0',
    archetype: 'shadow_wolf',
    bond: 'wolf',
    title: '大法师愤怒光环偷大永动流',
    badge: 'T0 偷大狂魔',
    summary: '大乱斗满桥神级大招随便偷！大法师+鼓声暴起+愤怒光环，W 残血一秒一口直接吸满，团战七进七出！',
    coreItems: ['2385', '2143', '2145'],
    lateItems: ['2386', '2168'],
    bootMid: '2407',
    bootUpgrade: '2415',
    optionalItems: ['2158', '2167', '2144', '2149'],
    recommendedPotions: ['2908', '2910', '2912'],
    spells: [FLASH, CHARIOT_SNOWBALL],
    recommendedAugments: {
      prismatic: ['wr-combo-strike', 'wr-ultimate-rune', 'wr-jeweled-gauntlet'],
      gold: ['wr-fury-aura', 'wr-bass-drop', 'wr-archmage'],
      silver: ['wr-recursion', 'wr-shadow-sprint', 'wr-vitality'],
    },
    skillOrder: makeSkillOrder('W', 'E', 'E', 'W'),
    aramTips: [
      '拿到愤怒光环或循环往复时，残血千万别慌，直接贴脸滚技能用 W 吸满反杀！',
    ],
  },
  // 奥拉夫
  '10106': {
    tier: 'T0',
    archetype: 'fury_fighter',
    bond: 'lion',
    title: '愤怒光环战车雪球免控战神流',
    badge: 'T0 免控疯狗',
    summary: '大招全程免控 + 战车雪球飞脸！拿到愤怒光环与重生的守护，砍进人群残血吸血越打越凶完全拦不住！',
    coreItems: ['2287', '2244', '2257'],
    lateItems: ['2350', '2362'],
    bootMid: '2408',
    bootUpgrade: '2416',
    optionalItems: ['2289', '2294', '2366', '2358'],
    recommendedPotions: ['2910', '2912', '2909'],
    spells: [CHARIOT_SNOWBALL, GHOST],
    recommendedAugments: {
      prismatic: ['wr-body-refine', 'wr-lightning-strike', 'wr-flying-sword'],
      gold: ['wr-fury-aura', 'wr-rebirth-guard', 'wr-speed-king'],
      silver: ['wr-action-start', 'wr-vitality', 'wr-double-strike'],
    },
    skillOrder: makeSkillOrder('Q', 'E', 'Q', 'W'),
    aramTips: [
      '配合「唯快不破」+ 疾跑 + 大招移速加成，砍一刀回半管血，直接追着对面五个人从一塔砍到高地！',
    ],
  },
  // 斯莫德
  '10138': {
    tier: 'T0',
    archetype: 'adc_typhoon',
    bond: 'eagle',
    title: '加速巫术循环极速225层小火龙',
    badge: 'T0 大后期核弹',
    summary: '窄桥兵线与英雄扎堆，循环往复+加速巫术让小火龙 7 分钟叠满 225 层，一口真伤灼烧直接融化全队！',
    coreItems: ['2267', '2262', '2250'],
    lateItems: ['2281', '2249'],
    bootMid: '2407',
    bootUpgrade: '2415',
    optionalItems: ['2279', '2243', '2259', '2245'],
    recommendedPotions: ['2908', '2909', '2912'],
    spells: [FLASH, CLARITY],
    recommendedAugments: {
      prismatic: ['wr-jeweled-gauntlet', 'wr-destiny-weapon', 'wr-ultimate-rune'],
      gold: ['wr-accelerating-sorcery', 'wr-vulnerability', 'wr-sharpshooter'],
      silver: ['wr-recursion', 'wr-haste-plus', 'wr-shrink-ray'],
    },
    skillOrder: makeSkillOrder('Q', 'W', 'W', 'Q'),
    aramTips: [
      '易损可以让 225 层灼烧和 Q 爆炸全额暴击，前期用 W 往人群里吐口水飞速叠层！',
    ],
  },
  // 科加斯 大虫子
  '10088': {
    tier: 'T0',
    archetype: 'body_refine',
    bond: 'bear',
    title: '锻体巨型化吞天万血巨兽流',
    badge: 'T0 体型遮天',
    summary: '大招盛宴 + 心之钢 + 锻体 + 巨型化四重体型叠满，后期一只脚盖住半座桥，一口真伤直接咬死满血射手！',
    coreItems: ['2366', '2803', '2344'],
    lateItems: ['2362', '2348'],
    bootMid: '2405',
    bootUpgrade: '2413',
    optionalItems: ['2373', '2358', '2383', '2341'],
    recommendedPotions: ['2908', '2910', '2912'],
    spells: [FLASH, CHARIOT_SNOWBALL],
    recommendedAugments: {
      prismatic: ['wr-body-refine', 'wr-gigantify', 'wr-destiny-weapon'],
      gold: ['wr-starfall-shield', 'wr-rebirth-guard', 'wr-glacial-spell'],
      silver: ['wr-master-forge', 'wr-rock-solid', 'wr-adaptive-defense'],
    },
    skillOrder: makeSkillOrder('Q', 'W', 'Q', 'W'),
    aramTips: [
      '前 6 层有 R 别省直接咬炮车小兵涨血量，后期战车雪球飞脸 W 沉默接 R 一口 1800+ 真伤秒杀后排！',
    ],
  },
};

const ONHIT_IDS = new Set(['10010', '10026', '10053', '10067', '10079', '10093', '10110', '10134']);
const ENCHANTER_IDS = new Set(['10007', '10020', '10034', '10047', '10048', '10075', '10091', '10097', '10105', '10108']);
const TANK_IDS = new Set(['10004', '10008', '10021', '10033', '10035', '10044', '10062', '10064', '10068', '10074', '10076', '10081', '10083', '10088', '10116', '10117', '10118', '10125', '10130', '10132', '10136', '10152']);
const SWORD_IDS = new Set(['10032', '10037', '10040', '10054', '10055', '10057', '10069', '10070', '10092', '10094']);
const ASSASSIN_IDS = new Set(['10005', '10011', '10013', '10017', '10029', '10031', '10039', '10084', '10086', '10095', '10103', '10120', '10124', '10128', '10151']);

export function detectAramArchetype(hero: Hero): AramArchetype {
  if (CURATED_ARAM[hero.heroId]) return CURATED_ARAM[hero.heroId].archetype;
  if (ENCHANTER_IDS.has(hero.heroId)) return 'heart_melody';
  if (TANK_IDS.has(hero.heroId)) return 'body_refine';
  if (SWORD_IDS.has(hero.heroId)) return 'flying_sword';
  if (ONHIT_IDS.has(hero.heroId)) return 'onhit_venom';
  if (ASSASSIN_IDS.has(hero.heroId)) return 'shadow_wolf';
  const roles = hero.roles || [];
  if (roles.includes('射手')) return 'adc_typhoon';
  if (roles.includes('法师')) return 'ap_archmage';
  if (roles.includes('辅助')) return 'heart_melody';
  if (roles.includes('坦克')) return 'body_refine';
  if (roles.includes('刺客')) return 'shadow_wolf';
  return 'fury_fighter';
}

function pickAugmentsByArchetype(archetype: AramArchetype) {
  const byTier = (tier: 'prismatic' | 'gold' | 'silver') =>
    HEXTECH_AUGMENTS.filter((a) => a.tier === tier && a.archetypes.includes(archetype))
      .slice(0, 3)
      .map((a) => a.id);

  return {
    prismatic: byTier('prismatic'),
    gold: byTier('gold'),
    silver: byTier('silver'),
  };
}

export function getHeroAramBuild(hero: Hero, equipMap: Map<string, Equip>): AramBuildPlan {
  const sanitize = (ids: string[]) => ids.filter((id) => equipMap.has(id));
  const curated = CURATED_ARAM[hero.heroId];
  if (curated) {
    return {
      heroId: hero.heroId,
      ...curated,
      coreItems: sanitize(curated.coreItems),
      lateItems: sanitize(curated.lateItems),
      optionalItems: sanitize(curated.optionalItems),
      recommendedPotions: sanitize(curated.recommendedPotions),
      isCurated: true,
    };
  }

  const archetype = detectAramArchetype(hero);
  const augs = pickAugmentsByArchetype(archetype);

  const templates: Record<
    AramArchetype,
    Omit<AramBuildPlan, 'heroId' | 'isCurated' | 'recommendedAugments'>
  > = {
    body_refine: {
      tier: 'T1',
      archetype,
      bond: 'bear',
      title: '体修锻体心之钢重装流',
      badge: '手游大乱斗推荐',
      summary: `契合手游狂野巨熊体修体系，${hero.name}借战车雪球进场叠钢，配狂徒铠甲与锻体符文化身万血高墙。`,
      coreItems: ['2366', '2344', '2348'],
      lateItems: ['2362', '2373'],
      bootMid: '2406',
      bootUpgrade: '2414',
      optionalItems: ['2341', '2803', '2358', '2383'],
      recommendedPotions: ['2908', '2910', '2912'],
      spells: [FLASH, CHARIOT_SNOWBALL],
      skillOrder: makeSkillOrder('Q', 'W'),
      aramTips: ['优先凑狂野巨熊羁绊（锻体/巨型化/星陨护盾/坚若磐石），后期配水银或重生药剂打决胜团！'],
    },
    flying_sword: {
      tier: 'T1',
      archetype,
      bond: 'destiny',
      title: '飞虹无影剑连击切阵流',
      badge: '手游大乱斗推荐',
      summary: `${hero.name}完美契合手游 7.x 飞剑与连击强化体系，高攻速配破败三相剑气满屏收割。`,
      coreItems: ['2242', '2244', '2257'],
      lateItems: ['2350', '2362'],
      bootMid: '2403',
      bootUpgrade: '2412',
      optionalItems: ['2279', '2287', '2259', '2266'],
      recommendedPotions: ['2908', '2912', '2910'],
      spells: [FLASH, SNOWBALL],
      skillOrder: makeSkillOrder('Q', 'E'),
      aramTips: ['优先寻找「飞虹无影剑」「连击」「鼓声暴起低音轰鸣」「双重打击」组成连招剑气流！'],
    },
    ap_archmage: {
      tier: 'T1',
      archetype,
      bond: 'cat',
      title: '大法师易损高频消耗流',
      badge: '手游大乱斗推荐',
      summary: `${hero.name}在嚎哭深渊走敏捷灵猫无限火力流，大法师+易损+残疫/双灼烧持续统治窄桥。`,
      coreItems: ['2148', '2804', '2145'],
      lateItems: ['2141', '2386'],
      bootMid: '2409',
      bootUpgrade: '2417',
      optionalItems: ['2180', '2144', '2149', '2172'],
      recommendedPotions: ['2909', '2911', '2912'],
      spells: [FLASH, CLARITY],
      skillOrder: makeSkillOrder('Q', 'E'),
      aramTips: ['看到珠光护手、易损、大法师、加速巫术、循环往复优先锁定，对面体修多记得补大面具与法穿棒！'],
    },
    adc_typhoon: {
      tier: 'T1',
      archetype,
      bond: 'eagle',
      title: '台风闪电打击暴击大核流',
      badge: '手游大乱斗推荐',
      summary: `狩猎怒鹰套装受益者！${hero.name}配合台风分裂箭、闪电打击与万用瞄准镜在安全距离瞬间融化敌阵。`,
      coreItems: ['2238', '2245', '2250'],
      lateItems: ['2249', '2243'],
      bootMid: '2403',
      bootUpgrade: '2412',
      optionalItems: ['2251', '2279', '2259', '2280'],
      recommendedPotions: ['2908', '2909', '2912'],
      spells: [FLASH, BARRIER],
      skillOrder: makeSkillOrder('Q', 'E'),
      aramTips: ['重点凑狩猎怒鹰羁绊（台风/闪电打击/万用瞄准镜/双重打击/缩小射线），100g 水银药剂防强开必买！'],
    },
    onhit_venom: {
      tier: 'T1',
      archetype,
      bond: 'eagle',
      title: '虚幻武器破败界弓特效流',
      badge: '手游大乱斗推荐',
      summary: `针对手游满场万血体修坦克，${hero.name}走破败+界弓+鬼索特效流配台风与闪电打击三秒融坦！`,
      coreItems: ['2242', '2285', '2291'],
      lateItems: ['2251', '2266'],
      bootMid: '2403',
      bootUpgrade: '2412',
      optionalItems: ['2279', '2259', '2297', '2249'],
      recommendedPotions: ['2908', '2906', '2912'],
      spells: [FLASH, BARRIER],
      skillOrder: makeSkillOrder('Q', 'W'),
      aramTips: ['优先拿台风、闪电打击、虚幻武器、易损与双重打击，特效暴击与分裂箭同时拉满！'],
    },
    fury_fighter: {
      tier: 'T1',
      archetype,
      bond: 'lion',
      title: '愤怒光环战车雪球站撸流',
      badge: '手游大乱斗推荐',
      summary: `怒吼狂狮正面压制！${hero.name}借战车雪球冲阵，配合愤怒光环与焚天死舞一秒一技能疯狂站撸！`,
      coreItems: ['2287', '2244', '2257'],
      lateItems: ['2350', '2362'],
      bootMid: '2406',
      bootUpgrade: '2414',
      optionalItems: ['2289', '2286', '2366', '2259'],
      recommendedPotions: ['2908', '2910', '2912'],
      spells: [FLASH, CHARIOT_SNOWBALL],
      skillOrder: makeSkillOrder('Q', 'E'),
      aramTips: ['金色卡「愤怒光环」和「重生的守护」是近战战士站撸翻盘的核心质变卡！'],
    },
    shadow_wolf: {
      tier: 'T2',
      archetype,
      bond: 'wolf',
      title: '暗影野狼潜行秒杀收割流',
      badge: '手游大乱斗推荐',
      summary: `暗影野狼爆发流！${hero.name}借雪球或 100g 潜行药剂绕后切入，配合王牌印记与恶魔契约瞬间蒸发后排。`,
      coreItems: hero.roles.includes('法师')
        ? ['2701', '2158', '2145']
        : ['2256', '2255', '2269'],
      lateItems: hero.roles.includes('法师') ? ['2386', '2144'] : ['2161', '2259'],
      bootMid: hero.roles.includes('法师') ? '2409' : '2410',
      bootUpgrade: hero.roles.includes('法师') ? '2417' : '2418',
      optionalItems: hero.roles.includes('法师')
        ? ['2143', '2385', '2149']
        : ['2286', '2280', '2274'],
      recommendedPotions: ['2906', '2908', '2909'],
      spells: [FLASH, SNOWBALL],
      skillOrder: makeSkillOrder('Q', 'E'),
      aramTips: ['中期别忘了花 100g 买「潜行药剂」打隐身奇袭，优先凑暗影野狼羁绊卡提升斩杀线！'],
    },
    heart_melody: {
      tier: 'T1',
      archetype,
      bond: 'deer',
      title: '心曲魔弹唯快不破神圣软辅流',
      badge: '手游大乱斗推荐',
      summary: `神圣雌鹿套装核心！${hero.name}靠「心曲魔弹 + 回复不休 + 唯快不破 + 心曲之速」化身飙车移动泉水与法术炮台！`,
      coreItems: ['2155', '2118', '2160'],
      lateItems: ['2352', '2611'],
      bootMid: '2407',
      bootUpgrade: '2415',
      optionalItems: ['2381', '2387', '2149', '2344'],
      recommendedPotions: ['2911', '2908', '2910'],
      spells: [FLASH, CLARITY],
      skillOrder: makeSkillOrder('E', 'W'),
      aramTips: ['无脑凑神圣雌鹿 4 件套（心曲魔弹 / 回复不休 / 唯快不破 / 心曲之速），团战保排输出双登顶！'],
    },
  };

  const tpl = templates[archetype];
  return {
    heroId: hero.heroId,
    ...tpl,
    coreItems: sanitize(tpl.coreItems),
    lateItems: sanitize(tpl.lateItems),
    optionalItems: sanitize(tpl.optionalItems),
    recommendedPotions: sanitize(tpl.recommendedPotions),
    recommendedAugments: augs,
    isCurated: false,
  };
}

/**
 * 为手游「符文三选一模拟器」计算单张强化符文对指定英雄 + 已选兽灵羁绊的契合度评分
 */
export function scoreAugmentForHero(
  hero: Hero,
  augment: HextechAugment,
  plan: AramBuildPlan,
  pickedAugments: HextechAugment[] = []
): { grade: 'S+' | 'S' | 'A' | 'B'; score: number; reason: string } {
  const isSignature = augment.signatureHeroIds.includes(hero.heroId);
  const inRecommended =
    plan.recommendedAugments.prismatic.includes(augment.id) ||
    plan.recommendedAugments.gold.includes(augment.id) ||
    plan.recommendedAugments.silver.includes(augment.id);
  const matchesArchetype = augment.archetypes.includes(plan.archetype);
  const sameBondCount = pickedAugments.filter((p) => p.bond === augment.bond).length;

  if (isSignature || inRecommended) {
    return {
      grade: 'S+',
      score: 98 + (sameBondCount > 0 ? 1 : 0),
      reason: `${hero.name}手游符文大乱斗本命神卡！${augment.synergyTip}`,
    };
  }
  if (augment.bond === plan.bond && sameBondCount >= 1) {
    return {
      grade: 'S',
      score: 91,
      reason: `触发同系列兽灵羁绊（已集 ${sameBondCount + 1} 张），与${hero.name}核心流派产生强协同！`,
    };
  }
  if (matchesArchetype && augment.rating === 'S+') {
    return {
      grade: 'S',
      score: 88,
      reason: `高度契合${hero.name}的「${plan.title}」流派，强度极高，建议直接锁定！`,
    };
  }
  if (matchesArchetype || augment.bond === plan.bond) {
    return {
      grade: 'A',
      score: 76,
      reason: `与${hero.name}定位契合且可推进兽灵羁绊，无本命毕业卡时稳健可选。`,
    };
  }
  if (augment.id === 'wr-unknown-destiny' || augment.id === 'wr-transmute-prism') {
    return {
      grade: 'A',
      score: 74,
      reason: '机缘命途卡：另外两张不搭时可拿来冲 3 未知卡解锁 18 级终极符文或搏棱彩！',
    };
  }
  return {
    grade: 'B',
    score: 52,
    reason: `与${hero.name}主流玩法契合度一般，建议优先对比另外两张或点击刷新！`,
  };
}
