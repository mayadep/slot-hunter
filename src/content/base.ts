// S1 기본 콘텐츠. 데이터만 정의한다 (행동 로직은 src/core/battle.ts).
// 수치는 초기 가설이며 반복 루프에서 조정된다.
import type { ContentDB, EnemyDef, ReelDef, SymbolDef, UnitDef } from '../core/types';

const units: UnitDef[] = [
  {
    id: 'shield', name: '방패병', role: 'tank', tags: ['human'],
    hp: 120, atk: 6, cooldown: 20, range: 4, behavior: 'guard',
    params: { armor: 0.6, stunEvery: 3, stunTicks: 20 },
  },
  {
    id: 'blade', name: '검사', role: 'melee', tags: ['human'],
    hp: 70, atk: 12, cooldown: 16, range: 6, behavior: 'cleave',
    params: {},
  },
  {
    id: 'archer', name: '궁수', role: 'ranged', tags: ['elf'],
    hp: 40, atk: 9, cooldown: 18, range: 55, behavior: 'shoot',
    params: {},
  },
  {
    id: 'bomber', name: '포격수', role: 'ranged', tags: ['dwarf'],
    hp: 40, atk: 14, cooldown: 40, range: 60, behavior: 'bombard',
    params: { radius: 12, minRange: 14 },
  },
  {
    id: 'cleric', name: '사제', role: 'support', tags: ['human'],
    hp: 50, atk: 10, cooldown: 30, range: 0, behavior: 'heal',
    params: {},
  },
  {
    id: 'frost', name: '서리술사', role: 'support', tags: ['elf'],
    hp: 45, atk: 3, cooldown: 30, range: 50, behavior: 'chill',
    params: { slowTicks: 40, slowFactor: 0.6 },
  },
];

const enemies: EnemyDef[] = [
  {
    id: 'grunt', name: '졸개', hp: 40, atk: 5, cooldown: 20, speed: 0.35, range: 3, leak: 1, cost: 1, minWave: 0,
    behavior: 'melee', params: {},
  },
  {
    id: 'runner', name: '도약꾼', hp: 25, atk: 3, cooldown: 15, speed: 0.7, range: 3, leak: 1, cost: 1, minWave: 2,
    behavior: 'leaper', params: {},
  },
  {
    id: 'spitter', name: '침뱉이', hp: 30, atk: 6, cooldown: 30, speed: 0.3, range: 25, leak: 1, cost: 2, minWave: 4,
    behavior: 'spitter', params: { ammo: 8 },
  },
  {
    id: 'warder', name: '방벽병', hp: 45, atk: 4, cooldown: 25, speed: 0.3, range: 3, leak: 1, cost: 2, minWave: 5,
    behavior: 'warder', params: { shieldEvery: 60, shieldAmount: 18, shieldRange: 30, shieldCap: 1 },
  },
  {
    id: 'brute', name: '파쇄자', hp: 160, atk: 14, cooldown: 40, speed: 0.25, range: 3, leak: 3, cost: 4, minWave: 7,
    behavior: 'smasher', params: { splash: 0.5 },
  },
  {
    id: 'warlord', name: '군주', hp: 800, atk: 25, cooldown: 30, speed: 0.25, range: 3, leak: 20, cost: 0, minWave: 9,
    boss: true, behavior: 'warlord',
    params: { summonEvery: 120, summonCount: 2, summonMax: 12, switchEvery: 200 },
  },
];

const symbols: SymbolDef[] = [
  ...units.map((u): SymbolDef => ({ id: u.id, kind: 'unit', unit: u.id })),
  { id: 'blank', kind: 'blank' },
];

// 릴1=후열(col0), 릴2=중열(col1), 릴3=전열(col2). 각 16칸, 빈칸 4개.
const reels: [ReelDef, ReelDef, ReelDef] = [
  { strip: ['archer', 'cleric', 'blank', 'bomber', 'archer', 'frost', 'blank', 'cleric', 'blade', 'archer', 'blank', 'bomber', 'cleric', 'frost', 'blank', 'shield'] },
  { strip: ['blade', 'archer', 'blank', 'shield', 'cleric', 'frost', 'blank', 'blade', 'bomber', 'archer', 'blank', 'blade', 'cleric', 'shield', 'blank', 'frost'] },
  { strip: ['shield', 'blade', 'blank', 'shield', 'archer', 'frost', 'blank', 'shield', 'frost', 'blade', 'blank', 'shield', 'cleric', 'blade', 'blank', 'bomber'] },
];

const byId = <T extends { id: string }>(xs: T[]): Record<string, T> => Object.fromEntries(xs.map((x) => [x.id, x]));

export const baseContent: ContentDB = {
  units: byId(units),
  enemies: byId(enemies),
  symbols: byId(symbols),
  reels,
  waves: {
    budgetBase: 6,
    budgetPerWave: 2.2,
    hpGrowthPerWave: 0.10,
    atkGrowthPerWave: 0.06,
    spawnWindowBase: 200,
    spawnWindowPerWave: 10,
    bossEscort: 0.5,
  },
  rules: {
    acts: 3,
    wavesPerAct: 10,
    lives: 20,
    maxLevel: 7,
    levelScale: 0.55,
    spinsPerWave: 1,
    ticksPerSecond: 20,
    maxTicksPerWave: 2400,
    overtimeTick: 1700,
    laneLength: 100,
    columnX: [12, 24, 36],
    laneGap: 10,
    meleeReach: 3,
  },
};
