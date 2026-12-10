import type { BuildPlan, CustomBuildRecord, Equip, Hero, RankEntry, SituationalItem } from '../types/lolm';
import { CURATED_BUILDS, makeSkillOrder } from './curatedBuilds';

const FLASH = '81090101';
const IGNITE = '81100101';
const GHOST = '81010101';
const SMITE = '81110101';
const BARRIER = '81050101';
const EXHAUST = '81060101';

// 对 AP 刺客 / AP 战士 / 重装坦克 / 穿甲刺客 / 软辅 / 硬辅 / 特效射手 的精准原型表
const AP_ASSASSIN_IDS = new Set(['10011', '10013', '10029', '10031', '10084', '10086', '10095', '10103', '10120']);
const AP_BRUISER_IDS = new Set(['10035', '10054', '10061', '10089', '10090', '10096', '10099', '10126', '10135', '10140']);
const HEARTSTEEL_TANK_IDS = new Set(['10004', '10008', '10062', '10064', '10074', '10076', '10083', '10088', '10117', '10118', '10125', '10132', '10136', '10152']);
const ONHIT_ADC_IDS = new Set(['10010', '10026', '10053', '10067', '10079', '10093', '10110', '10134']);
const ENCHANTER_SUP_IDS = new Set(['10007', '10020', '10034', '10047', '10048', '10075', '10080', '10091', '10097', '10105', '10108']);
const ENGAGE_SUP_IDS = new Set(['10021', '10033', '10044', '10052', '10081', '10116', '10124', '10130', '10132']);
const AD_ASSASSIN_IDS = new Set(['10005', '10006', '10017', '10039', '10070', '10124', '10128', '10151']);

function inferPrimaryLane(hero: Hero, bestRank?: RankEntry): string {
  if (bestRank) {
    const map: Record<string, string> = { '1': '中路', '2': '上单', '3': '下路', '4': '辅助', '5': '打野' };
    if (map[bestRank.position]) return map[bestRank.position];
  }
  const first = (hero.lane || '').split(';')[0];
  if (first === '单人路') return '上单';
  if (first === '射手') return '下路';
  return first || '中路';
}

function buildSituationalCounters(archetype: 'ad_fighter' | 'ad_assassin' | 'adc' | 'ap' | 'tank' | 'enchanter'): SituationalItem[] {
  switch (archetype) {
    case 'ap':
      return [
        { scenario: 'heal', label: '敌方多回血', equipId: '2149', replaceIndex: 4, reason: '莫雷洛秘典施加 50% 重伤，克制剑魔、蒙多、索拉卡等强续航阵容。' },
        { scenario: 'ap', label: '敌方多爆发AP', equipId: '2186', replaceIndex: 4, reason: '女妖面纱提供法术护盾与魔抗，防止被先手开团秒杀。' },
        { scenario: 'tank', label: '敌方多坦克', equipId: '2144', replaceIndex: 3, reason: '虚空之杖提供高额百分比法术穿透，轻松融化高魔抗前排。' },
        { scenario: 'burst', label: '敌方强刺客', equipId: '2386', replaceIndex: 3, reason: '中娅沙漏提供护甲与 2.5 秒金身无敌，瓦解敌方刺客进场爆发。' },
      ];
    case 'adc':
      return [
        { scenario: 'heal', label: '敌方多回血', equipId: '2249', replaceIndex: 3, reason: '凡性的提醒兼具高额百分比破甲与 50% 重伤，打肉打回血一举两得。' },
        { scenario: 'ap', label: '敌方多爆发AP', equipId: '2246', replaceIndex: 4, reason: '玛莫提乌斯之噬触发魔法护盾与吸血，避免被法师一套融化。' },
        { scenario: 'tank', label: '敌方多坦克', equipId: '2278', replaceIndex: 3, reason: '多米尼克领主的致意配合破败/暴击大幅提高切坦效率。' },
        { scenario: 'burst', label: '敌方强刺客', equipId: '2259', replaceIndex: 4, reason: '守护天使提供护甲与复活二次输出机会，显著提高团战容错。' },
      ];
    case 'ad_assassin':
      return [
        { scenario: 'heal', label: '敌方多回血', equipId: '2252', replaceIndex: 4, reason: '炼金朋克链锯剑补足重伤与生命值，防止刺杀失败被反吸。' },
        { scenario: 'ap', label: '敌方多爆发AP', equipId: '2246', replaceIndex: 4, reason: '大饮魔刀提供高额魔抗与保命盾，轻松贴脸硬吃法师技能。' },
        { scenario: 'tank', label: '敌方多坦克', equipId: '2269', replaceIndex: 2, reason: '赛瑞尔达的怨恨提供百分比破甲与技能减速，大幅提升打肉伤害。' },
        { scenario: 'burst', label: '敌方控制/爆发', equipId: '2161', replaceIndex: 3, reason: '夜之锋刃法术护盾抵挡先手硬控，确保进场连招不被打断。' },
      ];
    case 'tank':
      return [
        { scenario: 'heal', label: '敌方多回血', equipId: '2348', replaceIndex: 3, reason: '荆棘之甲在挨打或控住对手时触发 50% 重伤，坦克必备反制件。' },
        { scenario: 'ap', label: '敌方多持续AP', equipId: '2358', replaceIndex: 4, reason: '自然之力叠加巨额魔抗与移速，让敌方双 AP 彻底刮痧。' },
        { scenario: 'tank', label: '敌方多物理暴击', equipId: '2345', replaceIndex: 4, reason: '兰顿之兆大幅降低暴击伤害，正面硬顶发育成型的暴击射手。' },
        { scenario: 'burst', label: '敌方集火爆发', equipId: '2383', replaceIndex: 4, reason: '石像鬼石板甲团战开启巨额护盾，轻松吃满敌方全套集火。' },
      ];
    case 'enchanter':
      return [
        { scenario: 'heal', label: '敌方多回血', equipId: '2149', replaceIndex: 4, reason: '莫雷洛秘典用消耗技能轻松帮全队挂上群体 50% 重伤。' },
        { scenario: 'ap', label: '敌方强控/AP', equipId: '2387', replaceIndex: 4, reason: '米凯尔的祝福秒解关键控制并回血，强保己方核心不被秒。' },
        { scenario: 'tank', label: '己方多法核', equipId: '2160', replaceIndex: 3, reason: '流水法杖为队友提供额外法强与技能急速，大幅增强团战持续输出。' },
        { scenario: 'burst', label: '敌方强刺客', equipId: '2380', replaceIndex: 4, reason: '钢铁烈阳之匣群体护盾直接抵消刺客与 AOE 的第一波致命爆发。' },
      ];
    default:
      return [
        { scenario: 'heal', label: '敌方多回血', equipId: '2252', replaceIndex: 4, reason: '炼金朋克链锯剑提供生命值、急速与 50% 重伤，对拼续航英雄首选。' },
        { scenario: 'ap', label: '敌方多爆发AP', equipId: '2246', replaceIndex: 4, reason: '玛莫提乌斯之噬提供魔抗与高额法术护盾，正面硬扛 AP 爆发。' },
        { scenario: 'tank', label: '敌方多坦克', equipId: '2289', replaceIndex: 2, reason: '黑色切割者削减 30% 护甲，既提高自身伤害又能帮射手打坦。' },
        { scenario: 'burst', label: '敌方高爆发', equipId: '2257', replaceIndex: 3, reason: '死亡之舞延迟伤害并击杀回血，配合血手团战极难被瞬间秒杀。' },
      ];
  }
}

function detectArchetype(hero: Hero, lane: string): 'ad_fighter' | 'ad_assassin' | 'adc' | 'ap' | 'tank' | 'enchanter' {
  if (AP_ASSASSIN_IDS.has(hero.heroId) || AP_BRUISER_IDS.has(hero.heroId)) return 'ap';
  if (ENCHANTER_SUP_IDS.has(hero.heroId)) return 'enchanter';
  if (HEARTSTEEL_TANK_IDS.has(hero.heroId) || ENGAGE_SUP_IDS.has(hero.heroId)) return 'tank';
  if (AD_ASSASSIN_IDS.has(hero.heroId)) return 'ad_assassin';
  const roles = hero.roles || [];
  if (roles.includes('射手') || lane === '下路') return 'adc';
  if (roles.includes('法师')) return 'ap';
  if (roles.includes('辅助')) return 'enchanter';
  if (roles.includes('坦克')) return 'tank';
  if (roles.includes('刺客')) return 'ad_assassin';
  return 'ad_fighter';
}

function generateSmartPlans(hero: Hero, bestRank?: RankEntry): BuildPlan[] {
  const lane = inferPrimaryLane(hero, bestRank);
  const isJungle = lane === '打野';
  const isSupport = lane === '辅助';
  const archetype = detectArchetype(hero, lane);
  const counters = buildSituationalCounters(archetype);

  // 1. AP 刺客
  if (AP_ASSASSIN_IDS.has(hero.heroId)) {
    return [
      {
        id: `auto-${hero.heroId}-ap-ass`,
        title: '风暴狂涌巫妖爆发刺杀流',
        badge: '7.3 版本推荐',
        lane,
        summary: `贴合 7.3 法穿体系，${hero.name}通过风暴狂涌+无限法球迅速压低斩杀线，中娅沙漏确保进场容错。`,
        coreItems: ['2701', '2143', '2145'],
        lateItems: ['2158', '2386'],
        bootMid: '2409',
        bootUpgrade: '2417',
        optionalItems: ['2144', '2149', '2385', '2186'],
        situationalCounters: counters,
        runes: {
          keystone: '572113001', // 电击
          primaryTree: 'DOMINATION',
          primary: ['572217001', '572523001', '572516001'],
          secondary: '572414001',
        },
        spells: isJungle ? [FLASH, SMITE] : [FLASH, IGNITE],
        skillOrder: makeSkillOrder('Q', 'E'),
        playstyleTips: [
          `利用${hero.name}高机动性寻找侧翼视野盲区切入，优先秒杀敌方无位移双 C。`,
          '10 分钟后及时将法力之靴进化为灵能使之靴，最大化法穿与爆发。',
        ],
        isCurated: false,
      },
      {
        id: `auto-${hero.heroId}-ap-bruiser`,
        title: '峡谷制造者持续拉扯流',
        badge: '多肉备选',
        lane,
        summary: '敌方多半肉战士时转为峡谷制造者+纳什/火箭腰带，提升持续输出与团战生存能力。',
        coreItems: ['2168', '2385', '2145'],
        lateItems: ['2144', '2386'],
        bootMid: '2407',
        bootUpgrade: '2415',
        optionalItems: ['2151', '2149', '2186'],
        situationalCounters: counters,
        runes: {
          keystone: '572112001', // 征服者
          primaryTree: 'PRECISION',
          primary: ['572414001', '572220001', '572226001'],
          secondary: '572217001',
        },
        spells: isJungle ? [FLASH, SMITE] : [FLASH, IGNITE],
        skillOrder: makeSkillOrder('Q', 'E'),
        playstyleTips: ['对抗重装阵容时不追求一波秒杀，利用多轮技能拉扯叠加征服者与峡谷真伤。'],
        isCurated: false,
      },
    ];
  }

  // 2. AP 战士/持续法核
  if (AP_BRUISER_IDS.has(hero.heroId)) {
    return [
      {
        id: `auto-${hero.heroId}-ap-fighter`,
        title: '大面具冰杖峡谷持续压制流',
        badge: '7.3 版本推荐',
        lane,
        summary: `兼顾生命值与持续法术输出，${hero.name}在 7.3 版本中后期拉扯与团战消耗极为强势。`,
        coreItems: ['2141', '2168', '2146'],
        lateItems: ['2145', '2386'],
        bootMid: '2406',
        bootUpgrade: '2414',
        optionalItems: ['2149', '2144', '2362', '2804'],
        situationalCounters: counters,
        runes: {
          keystone: '572112001',
          primaryTree: 'PRECISION',
          primary: ['572414001', '572220001', '572226001'],
          secondary: '572324001',
        },
        spells: isJungle ? [FLASH, SMITE] : [FLASH, IGNITE],
        skillOrder: makeSkillOrder('Q', 'E'),
        playstyleTips: ['先出大面具或冰杖稳定拉扯空间，中娅沙漏留作团战吃第二轮技能的关键保命牌。'],
        isCurated: false,
      },
    ];
  }

  // 3. 软辅
  if (archetype === 'enchanter') {
    return [
      {
        id: `auto-${hero.heroId}-enchanter`,
        title: '和音香炉流水守护流',
        badge: '7.3 版本推荐',
        lane: '辅助',
        summary: `围绕己方核心构建极致护盾治疗增益，${hero.name}配合和音之律+流水/香炉大幅放大团战容错。`,
        coreItems: ['2164', '2155', '2352'],
        lateItems: ['2160', '2387'],
        bootMid: '2407',
        bootUpgrade: '2415',
        optionalItems: ['2188', '2163', '2611', '2381'],
        situationalCounters: counters,
        runes: {
          keystone: '572114001', // 艾黎
          primaryTree: 'RESOLVE',
          primary: ['572118001', '572312001', '572322001'],
          secondary: '572418001',
        },
        spells: [FLASH, EXHAUST],
        skillOrder: makeSkillOrder('E', 'W', 'Q', 'E'),
        playstyleTips: [
          '对线稳健叠加辅助装经济，团战紧跟主力输出位置，优先化解敌方第一轮强开爆发。',
          '若己方核心为法师体系可将炽热香炉替换为流水法杖或帝国指令。',
        ],
        isCurated: false,
      },
    ];
  }

  // 4. 硬辅 / 坦克
  if (archetype === 'tank') {
    if (isSupport || ENGAGE_SUP_IDS.has(hero.heroId)) {
      return [
        {
          id: `auto-${hero.heroId}-engage-sup`,
          title: '基克鸟盾先手开团流',
          badge: '7.3 版本推荐',
          lane: '辅助',
          summary: `山脉壁垒起手，基克的聚合与钢铁烈阳之匣赋予极高性价比开团与保排双能力。`,
          coreItems: ['2165', '2372', '2380'],
          lateItems: ['2348', '2345'],
          bootMid: '2406',
          bootUpgrade: '2414',
          optionalItems: ['2379', '2346', '2362', '2383'],
          situationalCounters: counters,
          runes: {
            keystone: '572127001', // 冰霜领主
            primaryTree: 'RESOLVE',
            primary: ['572323001', '572312001', '572324001'],
            secondary: '572421001', // 海克斯闪现
          },
          spells: [FLASH, IGNITE],
          skillOrder: makeSkillOrder('Q', 'W'),
          playstyleTips: ['抢 2 级与 5 级关键节点果断找开团机会，中期配合打野布控龙坑视野。'],
          isCurated: false,
        },
      ];
    }
    return [
      {
        id: `auto-${hero.heroId}-heartsteel`,
        title: '心之钢日炎永生花重装流',
        badge: '7.3 版本答案',
        lane,
        summary: `契合 7.3 心之钢体系，${hero.name}叠满血量配合日炎与永生花双生守护成为正面不可逾越的高墙。`,
        coreItems: ['2366', '2341', '2348'],
        lateItems: ['2362', '2373'],
        bootMid: '2406',
        bootUpgrade: '2414',
        optionalItems: ['2344', '2345', '2358', '2803'],
        situationalCounters: counters,
        runes: {
          keystone: '572111001', // 不灭之握
          primaryTree: 'RESOLVE',
          primary: ['572323001', '572318001', '572324001'],
          secondary: '572414001',
        },
        spells: isJungle ? [FLASH, SMITE] : [FLASH, GHOST],
        skillOrder: makeSkillOrder('Q', 'W'),
        playstyleTips: ['对线频繁触发不灭之握与心之钢层数，团战率先吃下第一波技能为双 C 创造空间。'],
        isCurated: false,
      },
    ];
  }

  // 5. 射手
  if (archetype === 'adc') {
    const isOnhit = ONHIT_ADC_IDS.has(hero.heroId);
    if (isOnhit) {
      return [
        {
          id: `auto-${hero.heroId}-onhit`,
          title: '破败界弓鬼索特效切坦流',
          badge: '7.3 版本推荐',
          lane,
          summary: `针对 7.3 高血量心之钢前排，破败+界弓+鬼索的狂暴之刃带来无解攻速与混伤融坦能力。`,
          coreItems: ['2242', '2285', '2291'],
          lateItems: ['2266', '2259'],
          bootMid: '2403',
          bootUpgrade: '2412',
          optionalItems: ['2292', '2251', '2279', '2297'],
          situationalCounters: counters,
          runes: {
            keystone: '572120001', // 致命节奏
            primaryTree: 'PRECISION',
            primary: ['572211001', '572212001', '572221001'],
            secondary: '572324001',
          },
          spells: isJungle ? [FLASH, SMITE] : [FLASH, BARRIER],
          skillOrder: makeSkillOrder('Q', 'W'),
          playstyleTips: ['利用高攻速保持走 A 距离，优先处理突脸前排叠加界弓双抗与穿透。'],
          isCurated: false,
        },
      ];
    }
    return [
      {
        id: `auto-${hero.heroId}-crit`,
        title: '育恩塔尔无尽暴击大核流',
        badge: '7.3 版本推荐',
        lane,
        summary: `7.3 暴击大核标准公式：育恩塔尔荒野箭平滑过渡攻速暴击，无尽+饮血剑接管后期团战。`,
        coreItems: ['2238', '2245', '2250'],
        lateItems: ['2249', '2243'],
        bootMid: '2403',
        bootUpgrade: '2412',
        optionalItems: ['2280', '2279', '2251', '2259'],
        situationalCounters: counters,
        runes: {
          keystone: '572120001',
          primaryTree: 'PRECISION',
          primary: ['572414001', '572212001', '572223001'],
          secondary: '572312001',
        },
        spells: isJungle ? [FLASH, SMITE] : [FLASH, BARRIER],
        skillOrder: makeSkillOrder('Q', 'E'),
        playstyleTips: ['三件套暴击成型期伤害质变，团战耐心等敌方关键控制交完后再上前收割。'],
        isCurated: false,
      },
    ];
  }

  // 6. 传统法师
  if (archetype === 'ap') {
    return [
      {
        id: `auto-${hero.heroId}-mage`,
        title: '卢登帽子法穿高爆发流',
        badge: '7.3 版本推荐',
        lane,
        summary: `卢登的回声强化清线与爆发，灭世者之帽+无限法球确立中后期一锤定音的法核统治力。`,
        coreItems: isSupport ? ['2164', '2148', '2158'] : ['2148', '2145', '2158'],
        lateItems: ['2144', '2386'],
        bootMid: '2409',
        bootUpgrade: '2417',
        optionalItems: ['2804', '2141', '2149', '2172'],
        situationalCounters: counters,
        runes: {
          keystone: '572124001', // 奥术彗星
          primaryTree: 'SORCERY',
          primary: ['572412001', '572418001', '572213001'],
          secondary: '572515001',
        },
        spells: isJungle ? [FLASH, SMITE] : isSupport ? [FLASH, IGNITE] : [FLASH, BARRIER],
        skillOrder: makeSkillOrder('Q', 'E'),
        playstyleTips: ['7.3 法穿集中在大件中，面对高魔抗阵容务必在第四件补出虚空之杖。'],
        isCurated: false,
      },
      {
        id: `auto-${hero.heroId}-burn`,
        title: '黯炎火炬面具持续消耗流',
        badge: '克制坦克',
        lane,
        summary: '面对多心之钢前排阵容，转为黯炎火炬+兰德里的苦痛面具双百分比灼烧持续消耗。',
        coreItems: ['2804', '2141', '2145'],
        lateItems: ['2144', '2386'],
        bootMid: '2409',
        bootUpgrade: '2417',
        optionalItems: ['2146', '2149', '2172'],
        situationalCounters: counters,
        runes: {
          keystone: '572124001',
          primaryTree: 'SORCERY',
          primary: ['572412001', '572418001', '572215001'],
          secondary: '572212001',
        },
        spells: isJungle ? [FLASH, SMITE] : [FLASH, BARRIER],
        skillOrder: makeSkillOrder('Q', 'E'),
        playstyleTips: ['利用远程技能不断刷新双灼烧与重伤效果，打残前排让对手无法开团。'],
        isCurated: false,
      },
    ];
  }

  // 7. AD 刺客
  if (archetype === 'ad_assassin') {
    return [
      {
        id: `auto-${hero.heroId}-assassin`,
        title: '幽梦暮刃赛瑞尔达穿甲流',
        badge: '7.3 版本推荐',
        lane,
        summary: `幽梦高移速游走滚雪球，暮刃+赛瑞尔达高额穿甲让${hero.name}成为脆皮的噩梦。`,
        coreItems: ['2255', '2256', '2269'],
        lateItems: ['2161', '2259'],
        bootMid: '2410',
        bootUpgrade: '2418',
        optionalItems: ['2286', '2274', '2280', '2246'],
        situationalCounters: counters,
        runes: {
          keystone: '572113001',
          primaryTree: 'DOMINATION',
          primary: ['572217001', '572523001', '572516001'],
          secondary: '572414001',
        },
        spells: isJungle ? [FLASH, SMITE] : [FLASH, IGNITE],
        skillOrder: makeSkillOrder('Q', 'E'),
        playstyleTips: ['10 分钟将爆发之靴升级为碎甲者之靴，多绕后排视野盲区单切敌方核心。'],
        isCurated: false,
      },
    ];
  }

  // 8. AD 战士（默认）
  return [
    {
      id: `auto-${hero.heroId}-fighter`,
      title: '三相焚天血手半肉战神流',
      badge: '7.3 版本推荐',
      lane,
      summary: `兼顾进攻爆发与残血反杀，三相+焚天+死舞让${hero.name}在边带单挑与正面团战均游刃有余。`,
      coreItems: ['2244', '2287', '2257'],
      lateItems: ['2350', '2259'],
      bootMid: '2406',
      bootUpgrade: '2414',
      optionalItems: ['2289', '2286', '2362', '2246'],
      situationalCounters: counters,
      runes: {
        keystone: '572112001',
        primaryTree: 'PRECISION',
        primary: ['572414001', '572220001', '572221001'],
        secondary: '572312001',
      },
      spells: isJungle ? [FLASH, SMITE] : [FLASH, IGNITE],
      skillOrder: makeSkillOrder('Q', 'E'),
      playstyleTips: ['中期优先掌控边路兵线与先锋/小龙节奏，进场前观察敌方关键控制交出时机。'],
      isCurated: false,
    },
    {
      id: `auto-${hero.heroId}-bruiser-bc`,
      title: '黑切星蚀破甲团战流',
      badge: '抗肉备选',
      lane,
      summary: '面对多护甲坦克阵容，黑切+星蚀大幅提升百分比伤害与团队破甲收益。',
      coreItems: ['2286', '2289', '2350'],
      lateItems: ['2257', '2362'],
      bootMid: '2405',
      bootUpgrade: '2413',
      optionalItems: ['2252', '2348', '2246'],
      situationalCounters: counters,
      runes: {
        keystone: '572112001',
        primaryTree: 'PRECISION',
        primary: ['572414001', '572212001', '572226001'],
        secondary: '572324001',
      },
      spells: isJungle ? [FLASH, SMITE] : [FLASH, GHOST],
      skillOrder: makeSkillOrder('Q', 'E'),
      playstyleTips: ['黑切叠加 30% 团队削甲，配合己方射手快速融化前排坦克。'],
      isCurated: false,
    },
  ];
}

export function getHeroBuilds(
  hero: Hero,
  equipMap: Map<string, Equip>,
  bestRank?: RankEntry,
  customBuilds: CustomBuildRecord[] = []
): BuildPlan[] {
  const lane = inferPrimaryLane(hero, bestRank);
  const archetype = detectArchetype(hero, lane);
  const defaultCounters = buildSituationalCounters(archetype);

  const curated = CURATED_BUILDS[hero.heroId];
  const basePlans: BuildPlan[] = curated
    ? curated.map((p) => ({
        ...p,
        situationalCounters: p.situationalCounters || defaultCounters,
      }))
    : generateSmartPlans(hero, bestRank);

  // Filter out any equipId that might not exist in future patches
  const sanitizeIds = (ids: string[]) => ids.filter((id) => equipMap.has(id));

  const normalized = basePlans.map((p) => ({
    ...p,
    coreItems: sanitizeIds(p.coreItems),
    lateItems: sanitizeIds(p.lateItems),
    optionalItems: sanitizeIds(p.optionalItems),
  }));

  // Append user's custom builds for this hero
  const userPlans: BuildPlan[] = customBuilds
    .filter((c) => c.heroId === hero.heroId)
    .map((c) => {
      const validItems = sanitizeIds(c.items);
      return {
        id: c.id,
        title: c.title,
        badge: '我的自定义',
        lane: c.lane || lane,
        summary: c.note || '你在出装工坊中创建的个人专属方案。',
        coreItems: validItems.slice(0, 3),
        lateItems: validItems.slice(3, 5),
        bootMid: equipMap.get(c.bootId)?.from?.[0] || c.bootId || '2406',
        bootUpgrade: c.bootId || '2414',
        optionalItems: validItems.slice(5),
        situationalCounters: defaultCounters,
        runes: {
          keystone: c.runes.keystone || '572112001',
          primaryTree: 'PRECISION',
          primary: [
            c.runes.primary[0] || '572414001',
            c.runes.primary[1] || '572220001',
            c.runes.primary[2] || '572221001',
          ],
          secondary: c.runes.secondary || '572312001',
        },
        spells: c.spells,
        skillOrder: normalized[0]?.skillOrder || makeSkillOrder('Q', 'E'),
        playstyleTips: [c.note || '自定义出装方案，可在出装工坊中随时修改并模拟 1-15 级战斗属性。'],
        isCurated: false,
        isCustom: true,
        updatedAt: c.updatedAt,
      };
    });

  return [...userPlans, ...normalized];
}
