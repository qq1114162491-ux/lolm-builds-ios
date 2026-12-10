export interface OfficialMeta {
  version: string;
  fileTime: string;
  rankDate: string;
  syncedAt: string;
  source: 'live' | 'cache';
  warning?: string;
}

export interface Hero {
  heroId: string;
  name: string;
  title: string;
  alias: string;
  roles: string[];
  lane: string;
  intro: string;
  avatar: string;
  card: string;
  poster: string;
  searchkey: string;
  isWeekFree: boolean;
  difficultyL: number;
  damage: number;
  surviveL: number;
  assistL: number;
}

export interface HeroSpell {
  spellId: string;
  spellKey: string;
  name: string;
  description: string;
  detail: string[];
  abilityIconPath: string;
  cdtime: string;
  costtype: string;
  costvalue: string;
}

export interface HeroStats {
  hp: number;
  hpperlevel: number;
  mp: number;
  mpperlevel: number;
  attack: number;
  attackperlevel: number;
  armor: number;
  armorperlevel: number;
  spellblock: number;
  spellblockperlevel: number;
  movespeed: number;
  attackspeed: number;
  attackspeedperlevel: number;
  durability: number;
  mobility: number;
  damage: number;
  difficultyL: number;
}

export interface HeroDetailData {
  heroId: string;
  version: string;
  fileTime: string;
  stats: HeroStats;
  spells: HeroSpell[];
  rankHistory: Record<string, RankEntry[]>;
}

export interface Equip {
  equipId: string;
  name: string;
  iconPath: string;
  from: string[];
  into: string[];
  type: 'Attack' | 'Spell' | 'Defence' | 'Support' | 'Active' | 'Recommend' | string;
  level: '初级' | '中级' | '高级' | string;
  price: number;
  description: string[];
  hp?: string;
  hpRegen?: string;
  armor?: string;
  armorPene?: string;
  armorPeneRate?: string;
  critRate?: string;
  critDamage?: string;
  attackSpeed?: string;
  magicAttack?: string;
  mp?: string;
  mpRegen?: string;
  magicBlock?: string;
  magicPene?: string;
  magicPeneRate?: string;
  cd?: string;
  moveSpeed?: string;
  moveRate?: string;
  ad?: string;
}

export interface ParsedEquipStats {
  hp: number;
  mp: number;
  ad: number;
  ap: number;
  armor: number;
  mr: number;
  attackSpeed: number;
  critRate: number;
  abilityHaste: number;
  moveSpeed: number;
  moveRate: number;
  armorPen: number;
  armorPenPct: number;
  magicPen: number;
  magicPenPct: number;
  vamp: number;
}

export interface Rune {
  runeId: string;
  name: string;
  description: string;
  detailInfo: string;
  attrName: string;
  type:
    | 'RUNE_PATH_KEY_STONE'
    | 'RUNE_PATH_PRECISION'
    | 'RUNE_PATH_DOMINATION'
    | 'RUNE_PATH_RESOLVE'
    | 'RUNE_PATH_SORCERY'
    | string;
  iconPath: string;
  sortOrder: number;
  primarySlotIndex: number;
  primarySlotSortOrder: number;
}

export interface SummonerSkill {
  skillId: string;
  name: string;
  iconPath: string;
  funcDesc: string;
  cd: string;
  mode: string;
}

export interface RankEntry {
  id: number;
  position: string; // '1' 中路, '2' 上单, '3' 下路, '4' 辅助, '5' 打野
  hero_id: string;
  strength: string;
  appear_rate: string;
  forbid_rate: string;
  win_rate: string;
  dtstatdate: string;
  strength_level: string; // '0' -> T0, '1' -> T1, ...
  appear_rate_float: string;
  forbid_rate_float: string;
  win_rate_float: string;
  appear_rate_percent: string;
  forbid_rate_percent: string;
  win_rate_percent: string;
}

export interface BootstrapData {
  meta: OfficialMeta;
  heroes: Hero[];
  equips: Equip[];
  runes: Rune[];
  skills: SummonerSkill[];
  rankData: Record<string, Record<string, RankEntry[]>>;
}

export type ScenarioKey = 'heal' | 'ap' | 'tank' | 'burst';

export interface SituationalItem {
  scenario: ScenarioKey;
  label: string;
  equipId: string;
  replaceIndex: number;
  reason: string;
}

export interface BuildPlan {
  id: string;
  title: string;
  badge: string; // e.g. '版本答案' | '国服高胜率' | '绝活爆发' | '逆风坦度'
  lane: string;
  difficultyTag?: string;
  summary: string;
  coreItems: string[]; // 3 core equipIds
  lateItems: string[]; // 2 late equipIds
  bootMid: string; // 2-tier boot equipId
  bootUpgrade: string; // 3-tier evolved boot equipId (7.3 mechanism)
  optionalItems: string[]; // 3-4 situational equipIds
  situationalCounters?: SituationalItem[];
  runes: {
    keystone: string;
    primaryTree: 'PRECISION' | 'DOMINATION' | 'RESOLVE' | 'SORCERY';
    primary: [string, string, string];
    secondary: string;
  };
  spells: [string, string];
  skillOrder: {
    maxFirst: 'Q' | 'W' | 'E';
    maxSecond: 'Q' | 'W' | 'E';
    levels: ('Q' | 'W' | 'E' | 'R')[]; // 15 levels
  };
  playstyleTips: string[];
  isCurated: boolean;
  isCustom?: boolean;
  updatedAt?: string;
}

export interface CustomBuildRecord {
  id: string;
  heroId: string;
  title: string;
  lane: string;
  note: string;
  items: string[]; // up to 6 equipIds (includes boot if chosen, or 5+boot)
  bootId: string;
  runes: {
    keystone: string;
    primary: string[];
    secondary: string;
  };
  spells: [string, string];
  updatedAt: string;
}

export type ActiveTab = 'heroes' | 'aram' | 'companion' | 'tierlist' | 'items' | 'builder';

export interface SavedShareCode {
  id: string;
  heroId: string;
  mode: 'rift' | 'aram';
  label: string;
  code: string;
  updatedAt: string;
}

export interface ElectronEnvApi {
  isDesktop?: boolean;
  platform?: string;
  setOverlayMode?: (enabled: boolean) => Promise<boolean>;
  setAlwaysOnTop?: (flag: boolean) => Promise<boolean>;
  setOpacity?: (opacity: number) => Promise<number>;
  onOverlayChanged?: (cb: (state: { overlay: boolean; alwaysOnTop: boolean }) => void) => () => void;
}
