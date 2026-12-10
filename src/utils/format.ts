import type { Equip, ParsedEquipStats } from '../types/lolm';

export const POSITION_MAP: Record<string, { label: string; short: string; laneKeyword: string }> = {
  '2': { label: '上单', short: '单人路', laneKeyword: '单人路' },
  '5': { label: '打野', short: '打野', laneKeyword: '打野' },
  '1': { label: '中路', short: '中路', laneKeyword: '中路' },
  '3': { label: '下路', short: '射手', laneKeyword: '射手' },
  '4': { label: '辅助', short: '辅助', laneKeyword: '辅助' },
};

export const DAN_MAP: Record<string, string> = {
  '1': '钻石以上',
  '2': '大师以上',
  '3': '王者',
  '4': '峡谷之巅',
};

export const RUNE_TREE_META: Record<
  string,
  { name: string; short: string; color: string; bg: string; border: string }
> = {
  RUNE_PATH_KEY_STONE: {
    name: '基石符文',
    short: '基石',
    color: '#F5D06B',
    bg: 'rgba(200, 155, 60, 0.14)',
    border: 'rgba(200, 155, 60, 0.45)',
  },
  RUNE_PATH_PRECISION: {
    name: '精密',
    short: '精密',
    color: '#E7C26B',
    bg: 'rgba(231, 194, 107, 0.14)',
    border: 'rgba(231, 194, 107, 0.4)',
  },
  RUNE_PATH_DOMINATION: {
    name: '主宰',
    short: '主宰',
    color: '#F46E6E',
    bg: 'rgba(244, 110, 110, 0.14)',
    border: 'rgba(244, 110, 110, 0.4)',
  },
  RUNE_PATH_RESOLVE: {
    name: '坚决',
    short: '坚决',
    color: '#5CE08C',
    bg: 'rgba(92, 224, 140, 0.14)',
    border: 'rgba(92, 224, 140, 0.4)',
  },
  RUNE_PATH_SORCERY: {
    name: '启迪',
    short: '启迪',
    color: '#56D6F5',
    bg: 'rgba(86, 214, 245, 0.14)',
    border: 'rgba(86, 214, 245, 0.4)',
  },
};

export const EQUIP_TYPE_LABEL: Record<string, string> = {
  Attack: '物理输出',
  Spell: '法术伤害',
  Defence: '防御生存',
  Support: '辅助功能',
  Active: '鞋履进化',
  Recommend: '特殊药剂',
};

export function tierStyle(strengthLevel: string | number | undefined) {
  const lv = Number(strengthLevel);
  if (Number.isNaN(lv)) {
    return { label: '—', cls: 'bg-slate-800/80 text-slate-400 border-slate-700/60' };
  }
  switch (lv) {
    case 0:
      return {
        label: 'T0',
        cls: 'bg-gradient-to-br from-[#F5C76B] via-[#C89B3C] to-[#8A6118] text-[#110D04] border-[#FCE3A4] shadow-[0_0_12px_rgba(245,199,107,0.45)] font-extrabold',
      };
    case 1:
      return {
        label: 'T1',
        cls: 'bg-gradient-to-br from-[#29D3C4]/25 to-[#0A7F78]/30 text-[#5CEEE0] border-[#0AC8B9]/60 font-bold',
      };
    case 2:
      return {
        label: 'T2',
        cls: 'bg-sky-500/15 text-sky-300 border-sky-400/40 font-semibold',
      };
    case 3:
      return {
        label: 'T3',
        cls: 'bg-indigo-500/15 text-indigo-300 border-indigo-400/35 font-medium',
      };
    case 4:
      return {
        label: 'T4',
        cls: 'bg-slate-700/40 text-slate-300 border-slate-600/50 font-medium',
      };
    default:
      return {
        label: `T${lv}`,
        cls: 'bg-slate-800/60 text-slate-400 border-slate-700/50 font-medium',
      };
  }
}

export function cleanOfficialDesc(raw: string): string {
  if (!raw) return '';
  return raw
    .replace(/armour_ratio/g, '护甲')
    .replace(/magic_ratio/g, '魔抗')
    .replace(/<[^>]+>/g, '')
    .replace(/\r/g, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function parseEquipStats(equip: Equip | undefined): ParsedEquipStats {
  const stats: ParsedEquipStats = {
    hp: 0,
    mp: 0,
    ad: 0,
    ap: 0,
    armor: 0,
    mr: 0,
    attackSpeed: 0,
    critRate: 0,
    abilityHaste: 0,
    moveSpeed: 0,
    moveRate: 0,
    armorPen: 0,
    armorPenPct: 0,
    magicPen: 0,
    magicPenPct: 0,
    vamp: 0,
  };
  if (!equip) return stats;

  const num = (v?: string, div = 10000) => (v ? Math.round((Number(v) / div) * 10) / 10 : 0);

  stats.hp = num(equip.hp, 10000);
  stats.mp = num(equip.mp, 10000);
  stats.ad = num(equip.ad, 10000);
  stats.ap = num(equip.magicAttack, 10000);
  stats.armor = num(equip.armor, 10000);
  stats.mr = num(equip.magicBlock, 10000);
  stats.attackSpeed = num(equip.attackSpeed, 100);
  stats.critRate = num(equip.critRate, 100);
  stats.moveSpeed = num(equip.moveSpeed, 100);
  stats.moveRate = num(equip.moveRate, 100);

  const text = (equip.description || []).join('\n');
  const ahMatch = text.match(/\+(\d+)\s*技能急速/);
  if (ahMatch) stats.abilityHaste = Number(ahMatch[1]);

  const apFlat = text.match(/\+(\d+)\s*护甲穿透/);
  if (apFlat) stats.armorPen = Number(apFlat[1]);

  const apPct = text.match(/\+(\d+)%\s*护甲穿透/);
  if (apPct) stats.armorPenPct = Number(apPct[1]);

  const mpFlat = text.match(/\+(\d+)\s*法术穿透/);
  if (mpFlat) stats.magicPen = Number(mpFlat[1]);

  const mpPct = text.match(/\+(\d+)%\s*法术穿透/);
  if (mpPct) stats.magicPenPct = Number(mpPct[1]);

  const vampMatch = text.match(/\+(\d+)%\s*(?:物理吸血|全能吸血|法术吸血)/);
  if (vampMatch) stats.vamp = Number(vampMatch[1]);

  const msPctMatch = text.match(/\+(\d+)%\s*移动速度/);
  if (msPctMatch && stats.moveRate === 0) stats.moveRate = Number(msPctMatch[1]);

  return stats;
}

export function extractStatTags(equip: Equip): { label: string; color: string }[] {
  const s = parseEquipStats(equip);
  const tags: { label: string; color: string }[] = [];
  if (s.ad > 0) tags.push({ label: `+${s.ad} 攻击`, color: 'text-amber-300 bg-amber-500/12 border-amber-500/30' });
  if (s.ap > 0) tags.push({ label: `+${s.ap} 法强`, color: 'text-violet-300 bg-violet-500/12 border-violet-500/30' });
  if (s.hp > 0) tags.push({ label: `+${s.hp} 生命`, color: 'text-emerald-300 bg-emerald-500/12 border-emerald-500/30' });
  if (s.armor > 0) tags.push({ label: `+${s.armor} 护甲`, color: 'text-orange-300 bg-orange-500/12 border-orange-500/30' });
  if (s.mr > 0) tags.push({ label: `+${s.mr} 魔抗`, color: 'text-cyan-300 bg-cyan-500/12 border-cyan-500/30' });
  if (s.attackSpeed > 0) tags.push({ label: `+${s.attackSpeed}% 攻速`, color: 'text-yellow-300 bg-yellow-500/12 border-yellow-500/30' });
  if (s.critRate > 0) tags.push({ label: `+${s.critRate}% 暴击`, color: 'text-rose-300 bg-rose-500/12 border-rose-500/30' });
  if (s.abilityHaste > 0) tags.push({ label: `+${s.abilityHaste} 急速`, color: 'text-sky-300 bg-sky-500/12 border-sky-500/30' });
  if (s.armorPen > 0) tags.push({ label: `+${s.armorPen} 穿甲`, color: 'text-red-300 bg-red-500/12 border-red-500/30' });
  if (s.armorPenPct > 0) tags.push({ label: `+${s.armorPenPct}% 破甲`, color: 'text-red-300 bg-red-500/12 border-red-500/30' });
  if (s.magicPen > 0) tags.push({ label: `+${s.magicPen} 法穿`, color: 'text-fuchsia-300 bg-fuchsia-500/12 border-fuchsia-500/30' });
  if (s.magicPenPct > 0) tags.push({ label: `+${s.magicPenPct}% 法穿`, color: 'text-fuchsia-300 bg-fuchsia-500/12 border-fuchsia-500/30' });
  if (s.moveSpeed > 0) tags.push({ label: `+${s.moveSpeed} 移速`, color: 'text-teal-300 bg-teal-500/12 border-teal-500/30' });
  if (s.mp > 0) tags.push({ label: `+${s.mp} 法力`, color: 'text-blue-300 bg-blue-500/12 border-blue-500/30' });
  return tags;
}

export function formatGold(price: number): string {
  return price.toLocaleString('zh-CN');
}
