// 순수 뷰모델: core 의 합법 행동 + 관측 → 행동 패널에 그릴 버튼/상태 문구. Pixi 비의존. 게임 규칙 없음.
// 무엇이 가능한지는 legalActions 가 정한다. 여기서는 이름을 붙이고 선택한 칸 기준으로 추리기만 한다.
import { levelMult, planWave, type Action, type ContentDB, type EnemyBehaviorId, type Observation, type SpinResult, type UnitBehaviorId } from '../core/index';
import { ITEMS } from '../content/items';
import { AGENCY_ID, AGENCY_PARAMS, spinCost, waveIncome, type AgencyState } from '../systems/agency';
import { EVOLUTION_ID, EVOLUTION_PARAMS, type EvolutionState } from '../systems/evolution';
import { ITEMS_ID, ITEMS_PARAMS, type ItemsState } from '../systems/items';
import { META_ID, VOWS, type MetaState } from '../systems/meta';
import { SYNERGY_PARAMS } from '../systems/synergy';

export interface PanelEntry {
  label: string;
  action: Action;
}

const COL_NAMES = ['후열', '중열', '전열'];
const LANE_NAMES = ['A', 'B', 'C'];

const BRANCH_NAMES: Record<string, string> = {
  bastion: '요새', wall: '성벽', piercer: '관통수', rapid: '속사수', whirl: '회전검', heavy: '중검', barrage: '연속포', siege: '공성포',
};
const VOW_NAMES: Record<string, string> = { guard_vow: '수호 서약', archer_vow: '사수 서약' };

export const cellName = (cell: number): string => `${LANE_NAMES[Math.floor(cell / 3)]}${COL_NAMES[cell % 3]}`;
export const itemName = (id: string): string => ITEMS.find((i) => i.id === id)?.name ?? id;

/** 행동 변경 수치(fx)를 그 행동의 기본 유닛과 비교한 문구로. 좋아 보이는 변화가 실제로는 손해인지 드러나게 초 단위로 쓴다 */
export function fxText(db: ContentDB, behavior: UnitBehaviorId, fx: Record<string, number>): string {
  const def = Object.values(db.units).find((u) => u.behavior === behavior);
  if (!def) return '';
  const secs = (ticks: number): string => `${Number((ticks / db.rules.ticksPerSecond).toFixed(2))}초`;
  const cooldown = def.cooldown + (fx.cdAdd ?? 0);
  const out: string[] = [];
  if ((fx.pierce ?? 0) > 0) out.push('관통');
  const every = def.params.stunEvery;
  if (every !== undefined) out.push(`기절 ${secs(every * def.cooldown)}→${secs((fx.stunEvery ?? every) * cooldown)}마다`);
  if (cooldown !== def.cooldown) out.push(`공격 간격 ${secs(def.cooldown)}→${secs(cooldown)}`);
  return out.join(', ');
}

/**
 * 칸 하나에 실제로 적용될 행동 변경(시너지/아이템/전직/서약이 합쳐진 결과)을 짧게. 바뀐 게 없으면 ''.
 * 방패병은 기절 간격, 나머지는 공격 간격이 기본과 다를 때만 초 단위로 쓴다 (칸 폭이 좁다)
 */
export function effectText(db: ContentDB, unit: string, fx: Record<string, number>): string {
  const def = db.units[unit];
  if (!def) return '';
  const secs = (ticks: number): string => `${Number((ticks / db.rules.ticksPerSecond).toFixed(2))}초`;
  const cooldown = Math.max(1, def.cooldown + (fx.cdAdd ?? 0));
  const out: string[] = [];
  if ((fx.pierce ?? 0) > 0) out.push('관통');
  const every = def.params.stunEvery;
  if (every !== undefined) {
    const stun = (fx.stunEvery ?? every) * cooldown;
    if (stun !== every * def.cooldown) out.push(`기절${secs(stun)}`);
  } else if (cooldown !== def.cooldown) out.push(`간격${secs(cooldown)}`);
  return out.join(' ');
}

/** 아이템이 무엇을 바꾸는지 한 줄로. 수치는 아이템 데이터의 params 에서 읽는다 */
export function itemText(id: string): string {
  const def = ITEMS.find((i) => i.id === id);
  if (!def) return '';
  if (def.params.cell !== undefined) return `${cellName(def.params.cell)} 칸(W)이 라인에서 와일드`;
  if (def.params.pierce !== undefined) return '궁수 사격이 관통';
  if (def.params.stunEvery !== undefined) return `방패병이 ${def.params.stunEvery}타마다 기절`;
  return '';
}

/** 유닛이 전투에서 어떻게 움직이는지 한 줄로. 수치는 콘텐츠/시스템 params 에서 읽는다 */
export function unitText(db: ContentDB, unit: string): string {
  const def = db.units[unit];
  if (!def) return '';
  const p = def.params;
  // 엘프 사선: 누가 엘프로 세어지는지 이름으로 쓰고, 관통을 받지 않는 엘프에게도 기여한다는 것을 알린다
  const synergy = SYNERGY_PARAMS.elfPierce > 0 && def.tags.includes('elf');
  const elves = Object.values(db.units).filter((u) => u.tags.includes('elf')).map((u) => u.name).join('·');
  const elfLine = synergy ? ` (가로줄 ${elves} 2기면 관통)` : '';
  const elfHelp = synergy ? ' (같은 가로줄 궁수의 관통을 도움)' : '';
  const armor = p.armor !== undefined && p.armor < 1 ? `받는 피해 ${Math.round((1 - p.armor) * 100)}% 감소, ` : '';
  const text: Record<UnitBehaviorId, string> = {
    guard: `${armor}같은 레인의 가까운 적 타격, ${p.stunEvery}타마다 기절`,
    cleave: '같은 레인에서 닿는 적을 한꺼번에 벰',
    shoot: `같은 레인 가장 앞 적 사격${elfLine}`,
    bombard: `레인을 가리지 않는 범위 포격, 거리 ${p.minRange} 안의 적은 못 노림`,
    heal: '자기/옆 레인에서 가장 다친 아군 회복 (연장전에는 불가)',
    chill: `같은 레인의 적들을 약하게 때리고 느리게 함${elfHelp}`,
  };
  return `${def.name}: ${text[def.behavior]}`;
}

/** 레벨이 체력/공격(회복 유닛은 회복량)에 곱하는 배수와 한 단계 올리면 되는 값. 수치는 core 의 계산식을 그대로 쓴다 */
export function levelText(db: ContentDB, level: number, unit = ''): string {
  const mult = (lv: number): number => Number(levelMult(db, lv).toFixed(2));
  const power = db.units[unit]?.behavior === 'heal' ? '회복' : '공격';
  return `체력·${power} x${mult(level)}${level >= db.rules.maxLevel ? ' (만렙)' : `→${mult(level + 1)}`}`;
}

/** 아직 레벨이 모자라 전직 버튼이 없는 칸에 필요한 레벨과 갈래 이름을 알린다. 갈래가 없거나 이미 열렸거나 전직 시스템이 꺼졌으면 '' */
export function evolveHint(db: ContentDB, obs: Observation, cell: number): string {
  const c = obs.board[cell];
  const behavior = c ? db.units[c.unit]?.behavior : undefined;
  const branches = behavior ? EVOLUTION_PARAMS.branches[behavior] : undefined;
  if (!c || !branches || obs.sys[EVOLUTION_ID] === undefined || c.level >= EVOLUTION_PARAMS.minLevel) return '';
  return `Lv${EVOLUTION_PARAMS.minLevel}부터 전직: ${branches.map((b) => BRANCH_NAMES[b.id] ?? b.id).join('/')}`;
}

const enemyList = (db: ContentDB, enemies: Record<string, number>): string =>
  Object.entries(enemies)
    .map(([id, n]) => `${db.enemies[id]?.name ?? id}x${n}`)
    .join(' ');

/** 상단의 웨이브 적 요약. 웨이브 번호는 전투가 끝나야 넘어가므로 전투 중의 nextWave 는 지금 싸우는 웨이브다 */
export function waveText(db: ContentDB, obs: Observation, fighting: boolean): string {
  const { enemies, boss, bossNext } = obs.nextWave;
  const bossInfo = boss ? '보스 웨이브!' : bossNext !== null ? `보스까지 ${bossNext}` : '';
  return [`${fighting ? '지금' : '다음'}: ${enemyList(db, enemies)}`, bossInfo, growthText(db, obs.wave)].filter((x) => x !== '').join('  ');
}

/** 이번 웨이브에 적의 체력/공격에 곱해지는 배수. 마릿수만으로는 같은 적이 강해지는 것이 안 보인다. 배수가 없으면 ''. 값은 core 의 웨이브 계획에서 읽는다 (시드와 무관) */
function growthText(db: ContentDB, wave: number): string {
  const { hpMult, atkMult } = planWave(db, 0, wave);
  const x = (v: number): number => Number(v.toFixed(2));
  return x(hpMult) === 1 && x(atkMult) === 1 ? '' : `적 체력 x${x(hpMult)} 공격 x${x(atkMult)}`;
}

/** 레인 하나에 처음 등장할 적 요약 */
export function laneText(db: ContentDB, enemies: Record<string, number>): string {
  return `예고: ${enemyList(db, enemies) || '없음'}`;
}

/** 지난 전투에서 그 레인을 돌파한 적. 없으면 '' */
export function leakText(db: ContentDB, enemies: Record<string, number>): string {
  const list = enemyList(db, enemies);
  return list ? `지난 돌파: ${list}` : '';
}

/** 런이 끝난 화면의 둘째 줄. 패배면 마지막 전투에서 어느 레인을 누가 뚫었는지, 승리면 남은 라이프 */
export function overText(db: ContentDB, obs: Observation, leaks: readonly Record<string, number>[]): string {
  if (obs.phase === 'won') return `남은 라이프 ${obs.lives}`;
  const lanes = leaks
    .map((enemies, lane) => {
      const list = enemyList(db, enemies);
      return list ? `${LANE_NAMES[lane]}레인 ${list}` : '';
    })
    .filter((x) => x !== '');
  return lanes.length > 0 ? `마지막 돌파: ${lanes.join(' / ')}` : '';
}

/** 전투 중 연장전 안내. 시작 warnSeconds 초 전부터는 남은 시간을, 시작한 뒤에는 바뀐 규칙과 남은 적이 전부 돌파하기까지의 시간을 알린다. 그 전에는 '' */
export function overtimeText(db: ContentDB, tick: number, warnSeconds: number): string {
  const left = Math.ceil((db.rules.overtimeTick - tick) / db.rules.ticksPerSecond);
  // 틱 상한에 닿으면 core 가 남은 적을 전부 누수로 처리한다
  const end = Math.max(0, Math.ceil((db.rules.maxTicksPerWave - tick) / db.rules.ticksPerSecond));
  // 두 줄: 한 줄로 이으면 왼쪽의 적 설명과 겹친다
  if (tick >= db.rules.overtimeTick) return `연장전: 회복·감속 불가, 적은 저지 무시\n${end}초 뒤 남은 적 전부 돌파`;
  return left <= warnSeconds ? `연장전까지 ${left}초` : '';
}

/** 적이 전투에서 어떻게 압박하는지 한 줄로. 수치는 콘텐츠 params 에서 읽는다 */
export function enemyText(db: ContentDB, enemy: string): string {
  const def = db.enemies[enemy];
  if (!def) return '';
  const p = def.params;
  const secs = (ticks: number): string => `${Number((ticks / db.rules.ticksPerSecond).toFixed(2))}초`;
  // 앞쪽만 노리는 유닛: 뛰어넘어 뒤로 간 적은 이들의 조준에서 벗어난다
  const forward: UnitBehaviorId[] = ['shoot', 'bombard', 'chill'];
  const blind = Object.values(db.units).filter((u) => forward.includes(u.behavior)).map((u) => u.name).join('·');
  // 소환되는 부하: core 와 같이 보스가 아닌 첫 근접 적. 이번 웨이브 목록에 없을 수 있어 이름으로 쓴다
  const minion = Object.values(db.enemies).find((e) => e.behavior === 'melee' && !e.boss)?.name ?? '부하';
  const text: Record<EnemyBehaviorId, string> = {
    melee: '걸어와서 막아선 유닛을 때림',
    leaper: `첫 저지 유닛을 뛰어넘음 (지나친 적은 ${blind}가 못 노림)`,
    spitter: `거리 ${def.range}에서 앞 유닛 뒤로 ${p.ammo}발 곡사 뒤 근접`,
    warder: `${secs(p.shieldEvery ?? 0)}마다 같은 레인의 가까운 적에게 방벽`,
    smasher: '때릴 때 옆 레인 같은 열 유닛도 피해',
    warlord: `${secs(p.summonEvery ?? 0)}마다 ${minion} ${p.summonCount ?? 1}기 소환(총 ${p.summonMax ?? 0}), 유닛 적은 레인 이동`,
  };
  const leak = def.leak > 1 ? ` (새면 라이프 -${def.leak})` : '';
  return `${def.name}: ${text[def.behavior]}${leak}`;
}

function branchText(db: ContentDB, id: string): string {
  for (const [behavior, branches] of Object.entries(EVOLUTION_PARAMS.branches)) {
    const b = branches?.find((x) => x.id === id);
    if (b) return fxText(db, behavior as UnitBehaviorId, b.fx);
  }
  return '';
}

/**
 * 전직 버튼의 기본 설명(기본 유닛 대비)이 이 칸의 실제 결과와 다를 때 대신 쓸 줄. 같으면 ''.
 * before/after 는 core 가 계산한 이 칸의 전직 전후 fx (시너지/아이템/서약이 합쳐진 값)
 */
export function evolveNote(db: ContentDB, unit: string, branch: string, before: Record<string, number>, after: Record<string, number>): string {
  const behavior = db.units[unit]?.behavior;
  if (!behavior) return '';
  const was = fxText(db, behavior, before);
  const now = fxText(db, behavior, after);
  if (was === now) return '이 칸: 변화 없음';
  return now === branchText(db, branch) ? '' : `이 칸: ${now || '기본 행동'}`;
}

/** 이 칸에서 전직하면 나빠지기만 하는지: 공격 간격/기절 간격이 길어지거나 관통을 잃고, 그 대신 얻는 것이 없다 */
export function onlyWorse(db: ContentDB, unit: string, before: Record<string, number>, after: Record<string, number>): boolean {
  const def = db.units[unit];
  if (!def) return false;
  // 작을수록 좋은 값들
  const costs = (fx: Record<string, number>): number[] => {
    const cooldown = Math.max(1, def.cooldown + (fx.cdAdd ?? 0));
    const every = fx.stunEvery ?? def.params.stunEvery ?? 0;
    return [cooldown, every * cooldown, (fx.pierce ?? 0) > 0 ? 0 : 1];
  };
  const was = costs(before);
  const diff = costs(after).map((v, i) => v - (was[i] ?? 0));
  return diff.some((d) => d > 0) && diff.every((d) => d >= 0);
}

function vowText(db: ContentDB, id: string): string {
  const v = VOWS.find((x) => x.id === id);
  return v ? fxText(db, v.behavior, v.fx) : '';
}

function entryLabel(db: ContentDB, a: Action, selected: number | null): string | null {
  const f = a as unknown as Record<string, unknown>;
  switch (a.type) {
    case 'buy': {
      const id = String(f.item);
      return `구매(코인 ${ITEMS_PARAMS.price}): ${itemName(id)}\n${itemText(id)}`;
    }
    case 'exchange': {
      const id = String(f.item);
      return `교환(정수 ${ITEMS_PARAMS.exchangeEssence}): ${itemName(String(f.drop))} → ${itemName(id)}\n${itemText(id)}`;
    }
    case 'vow': {
      const id = String(f.vow);
      return `${VOW_NAMES[id] ?? id}
${vowText(db, id)}`;
    }
    case 'swap': {
      if (selected !== f.a && selected !== f.b) return null;
      return `맞바꾸기 → ${cellName(Number(selected === f.a ? f.b : f.a))}`;
    }
    case 'evolve': {
      if (selected !== f.cell) return null;
      const id = String(f.branch);
      return `전직: ${BRANCH_NAMES[id] ?? id}
${branchText(db, id)}`;
    }
    case 'jackpot':
      return selected === f.cell ? `잭팟: ${db.units[String(f.unit)]?.name ?? String(f.unit)}` : null;
    default:
      return null;
  }
}

/** 스핀/전투를 뺀 행동 중 지금 보여줄 것. 칸 전용 행동은 그 칸을 선택했을 때만 */
export function panelEntries(db: ContentDB, legal: readonly Action[], selected: number | null): PanelEntry[] {
  const out: PanelEntry[] = [];
  for (const action of legal) {
    const label = entryLabel(db, action, selected);
    if (label !== null) out.push({ label, action });
  }
  return out;
}

/** 보유 아이템 때문에 라인에서 와일드로 치는 칸 */
export function wildCells(obs: Observation): number[] {
  const owned = (obs.sys[ITEMS_ID] as ItemsState | undefined)?.owned ?? [];
  return owned.map((id) => ITEMS.find((i) => i.id === id)?.params.cell).filter((c): c is number => c !== undefined);
}

/** 칸을 골라야 열리는 행동 중 지금 합법인 것만 알린다. 하나도 없으면 '' */
export function cellHint(legal: readonly Action[]): string {
  const kinds = ([['swap', '맞바꾸기'], ['evolve', '전직'], ['jackpot', '잭팟']] as const)
    .filter(([type]) => legal.some((a) => a.type === type))
    .map(([, name]) => name);
  return kinds.length > 0 ? `칸을 누르면 ${kinds.join(' / ')} 선택지가 열려` : '';
}

/** 서약을 고를 수 있는 동안, 한 번 고르면 끝인 선택이라는 것을 알린다. 서약 버튼이 없으면 '' */
export function vowHint(legal: readonly Action[]): string {
  return legal.some((a) => a.type === 'vow') ? '서약은 런당 하나, 못 바꿔' : '';
}

/** 시스템 자원 요약. 꺼진 시스템은 생략. 끝난 런은 더 쓸 데가 없는 재화/안내를 빼고 마지막 구성만 남긴다 */
export function statusLines(obs: Observation, fighting = false): string[] {
  if (obs.phase !== 'prep') return buildLine(obs);
  const out: string[] = [];
  const agency = obs.sys[AGENCY_ID] as AgencyState | undefined;
  if (agency) {
    const cost = spinCost(obs.spinsUsed);
    const short = !fighting && cost > agency.gold ? ' 골드 부족' : '';
    const spin = obs.spinsUsed < obs.spinsPerWave ? `다음 스핀 ${cost}${short}` : '스핀 끝';
    const income = waveIncome(agency.gold);
    const later = !fighting && obs.spinsUsed === 0 ? ' (첫 스핀 뒤부터)' : '';
    out.push(`골드 ${agency.gold} (${spin}, 전투 뒤 +${income.total} 중 이자 ${income.interest}/${AGENCY_PARAMS.interestCap}, ${AGENCY_PARAMS.interestPer}골드당 1)  홀드 ${agency.holdsLeft}  맞바꾸기 ${agency.swapsLeft}${later}`);
  }
  const items = obs.sys[ITEMS_ID] as ItemsState | undefined;
  if (items) out.push([`코인 ${items.coins} (전투 뒤 +${ITEMS_PARAMS.incomePerWave})  아이템 ${items.owned.map(itemName).join(', ') || '없음'}`, shopText(items, obs.essence)].filter((x) => x !== '').join('  '));
  const last = [agency ? gaugeText(agency.gauge, fighting) : '', vowName(obs)].filter((x) => x !== '').join('  ');
  if (last) out.push(last);
  return out;
}

function vowName(obs: Observation): string {
  const vow = (obs.sys[META_ID] as MetaState | undefined)?.vow;
  return vow ? (VOW_NAMES[vow] ?? vow) : '';
}

/** 런에 남은 아이템과 서약 한 줄. 둘 다 없으면 빈 목록 */
function buildLine(obs: Observation): string[] {
  const owned = (obs.sys[ITEMS_ID] as ItemsState | undefined)?.owned ?? [];
  const line = [owned.length > 0 ? `아이템 ${owned.map(itemName).join(', ')}` : '', vowName(obs)].filter((x) => x !== '').join('  ');
  return line ? [line] : [];
}

/** 아직 살 수 없는 이번 웨이브 진열품과 필요한 재화. 살 수 있게 되면 행동 패널에 버튼으로 나오므로 '' */
function shopText(items: ItemsState, essence: number): string {
  const full = items.owned.length >= ITEMS_PARAMS.slots;
  const affordable = full ? essence >= ITEMS_PARAMS.exchangeEssence : items.coins >= ITEMS_PARAMS.price;
  if (affordable || items.shop.length === 0) return '';
  const need = full ? `교체(정수 ${ITEMS_PARAMS.exchangeEssence}부터)` : `상점(코인 ${ITEMS_PARAMS.price}부터)`;
  return `${need}: ${items.shop.map(itemName).join('/')}`;
}

/** 잭팟 게이지와 차고 비는 조건. 가득 차도 쓰기 전에 소득 있는 스핀이 나오면 비워지므로 그것을 알린다 */
function gaugeText(gauge: number, fighting: boolean): string {
  const max = AGENCY_PARAMS.gaugeMax;
  // 전투 중에는 칸을 누를 수 없다. 게이지는 웨이브를 넘겨 남으므로 언제 쓰는지만 바꿔 알린다
  const rule = gauge >= max ? `${fighting ? '전투 뒤에' : '지금'} 칸을 눌러 써. 소득 있는 스핀이 나오면 사라져` :'소득 없는 스핀 +1, 소득 있으면 0';
  return `잭팟 게이지 ${gauge}/${max} (${rule})`;
}

/** 방금 스핀이 진형에 남긴 것. 소득이 없으면 잭팟 게이지가 찬 것을 알린다 */
export function spinText(obs: Observation, spin: SpinResult): string {
  const out: string[] = [];
  if (spin.placed > 0) out.push(`새 유닛 ${spin.placed}`);
  if (spin.leveled > 0) out.push(`레벨업 ${spin.leveled}`);
  if (spin.replaced > 0) out.push(`교체 ${spin.replaced}`);
  if (spin.lines.length > 0) out.push(`라인 ${spin.lines.length}`);
  // 상한에 닿아 있으면 이번 초과분이 다 쌓였는지 알 수 없으므로 쌓인 수 대신 상한 규칙을 알린다
  if (spin.overflow) out.push(`만렙 초과 ${spin.overflow}(${obs.essence >= AGENCY_PARAMS.essenceCap ? '정수 가득, 넘친 건 버려져' : '정수'})`);
  if (spin.gain) return `이번 스핀: ${out.join(', ')}`;
  const agency = obs.sys[AGENCY_ID] as AgencyState | undefined;
  const gauge = agency ? ` → 잭팟 게이지 ${agency.gauge}/${AGENCY_PARAMS.gaugeMax}` : '';
  return `이번 스핀: ${[...out, '소득 없음'].join(', ')}${gauge}`;
}

/** 준비 단계 하단 안내. 홀드를 골랐으면 홀드가 실제로 하는 일을 먼저, 방금 돌렸으면 그 결과를 알린다. 교체 보호 여부는 시스템 params 에서 읽는다 */
export function hintText(obs: Observation, holdMask: number, spin: SpinResult | null = null, fallen = 0, canFight = false, canSpin = true): string {
  if (holdMask !== 0) return '홀드한 열: 심볼이 멈춰서 배치/스택은 없어. 라인이 되면 그 열 유닛도 Lv+1';
  if (spin) return spinText(obs, spin);
  const keeps = obs.sys[AGENCY_ID] !== undefined && AGENCY_PARAMS.protectLevel <= 1;
  const other = keeps ? ', 다른 유닛은 못 덮어' : '';
  // 스핀 전에 전투가 합법인지는 시스템이 정한다 (진형 포화). 열렸으면 알려야 스핀이 필수가 아닌 것이 보인다
  if (obs.spinsUsed === 0 && canFight) return `진형이 다 자라서 스핀 없이 전투해도 돼. 스핀: 같은 유닛 = 레벨업`;
  // 전투는 보드를 바꾸지 않는다: 쓰러진 유닛도 다음 전투에 다시 나온다는 것을 웨이브 시작에 알린다
  if (obs.spinsUsed === 0 && fallen > 0) return `쓰러진 ${fallen}기는 다시 일어나. 스핀: 같은 유닛 = 레벨업${other}`;
  if (obs.spinsUsed === 0) return `스핀: 같은 칸에 같은 유닛 = 레벨업${other}. 가로·세로·대각 3개 = 라인(Lv+1)`;
  if (!canSpin) return '더 돌릴 수 없어. 전투를 시작해';
  return `전투를 시작하거나 더 돌려. 같은 유닛 = 레벨업${other}`;
}

/** 상단의 정수 표시. 상한을 같이 써서 넘치면 버려지는 것이 보이게 */
export const essenceText = (essence: number): string => `정수 ${essence}/${AGENCY_PARAMS.essenceCap}`;

/** 두 칸을 맞바꾸면 달라지는 전직. 앞뒤 관측을 비교만 한다 (규칙은 core 가 적용). 변화가 없으면 '' */
export function swapNote(before: Observation, after: Observation, a: number, b: number): string {
  const out: string[] = [];
  for (const [from, to] of [[a, b], [b, a]] as const) {
    const had = evolvedName(before, from);
    const now = evolvedName(after, to);
    if (had === now) continue;
    // 풀리면서 다른 전직이 붙으면 한 토막으로 (두 유닛이 서로 그러면 네 토막이 버튼 폭을 넘는다)
    if (had && now) out.push(`전직 ${had}→${now}`);
    else if (had) out.push(`${had} 전직 풀림`);
    else if (now) out.push(`${now} 전직 붙음`);
  }
  return out.join(', ');
}

/** 잭팟을 이 칸에 쓰면 생기는 변화: 배치 / 레벨업 / 교체로 잃는 것 / 만렙 헛사용. 앞뒤 관측을 비교만 한다 */
export function jackpotNote(db: ContentDB, before: Observation, after: Observation, cell: number): string {
  const was = before.board[cell];
  const now = after.board[cell];
  if (!now) return '';
  const out: string[] = [];
  if (!was) out.push(`새로 배치 Lv${now.level}`);
  else if (was.unit !== now.unit) out.push(`${db.units[was.unit]?.name ?? was.unit} Lv${was.level} 잃고 Lv${now.level}`);
  else out.push(was.level === now.level ? '만렙: 변화 없이 게이지만 씀' : `Lv${was.level}→${now.level}`);
  const had = evolvedName(before, cell);
  const has = evolvedName(after, cell);
  if (had !== has) {
    if (had) out.push(`${had} 전직 풀림`);
    if (has) out.push(`${has} 전직 붙음`);
  }
  return out.join(', ');
}

/** 칸별 fx 앞뒤를 비교해 지금 진형에서 행동 문구가 달라지는 칸 수를 알린다 */
export function formationNote(
  db: ContentDB,
  board: Observation['board'],
  before: ReadonlyMap<number, Record<string, number>>,
  after: ReadonlyMap<number, Record<string, number>>,
): string {
  const changed = board.filter((c, i) => c && effectText(db, c.unit, before.get(i) ?? {}) !== effectText(db, c.unit, after.get(i) ?? {})).length;
  return changed > 0 ? `지금 ${changed}칸 달라짐` : '지금 진형은 그대로';
}

/**
 * 행동 아이템을 사거나 바꾸면 지금 진형에서 행동이 달라지는 칸 수. 시너지/서약/전직에 이미 덮인 효과는 세지 않는다.
 * 와일드처럼 스핀 규칙만 바꾸는 아이템끼리면 ''. before/after 는 core 가 계산한 칸별 fx
 */
export function itemNote(
  db: ContentDB,
  board: Observation['board'],
  items: readonly string[],
  before: ReadonlyMap<number, Record<string, number>>,
  after: ReadonlyMap<number, Record<string, number>>,
): string {
  if (!items.some((id) => ITEMS.find((i) => i.id === id)?.kind === 'behavior')) return '';
  return formationNote(db, board, before, after);
}

/** 칸의 전직 이름. 전직하지 않았거나 유닛이 바뀌었으면 null */
export function evolvedName(obs: Observation, cell: number): string | null {
  const tag = (obs.sys[EVOLUTION_ID] as EvolutionState | undefined)?.evolved[cell];
  const unit = obs.board[cell]?.unit;
  if (!tag || !unit || !tag.startsWith(`${unit}:`)) return null;
  const id = tag.slice(unit.length + 1);
  return BRANCH_NAMES[id] ?? id;
}
