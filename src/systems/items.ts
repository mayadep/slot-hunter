// S4_rule_items: 슬롯 규칙/유닛 행동을 비트는 아이템. 상점에서 코인으로 구매, 아이템 슬롯 제한. flag: sys.items
// 코인은 이 시스템이 소유한다 (다른 시스템 상태를 읽지 않음). 상점 목록은 시드+웨이브로 결정론적으로 뽑는다.
// 정수(essence)는 core 의 공유 자원이다. 슬롯이 찼을 때 아이템 교환에 쓴다.
import { hash32 } from '../core/index';
import type { Action, BattleState, ContentDB, GameSystem, RunState } from '../core/index';
import { ITEMS, type ItemDef } from '../content/items';

export const ITEMS_ID = 'items';
export const ITEMS_FLAG = 'sys.items';

export interface ItemsParams {
  slots: number; // 보유 가능한 아이템 수
  shopSize: number; // 웨이브마다 진열되는 아이템 수
  price: number;
  startCoins: number;
  incomePerWave: number;
  exchangeEssence: number; // 슬롯이 찼을 때 보유 아이템을 진열품으로 갈아끼우는 정수 비용
  pool: ItemDef[];
}

export const ITEMS_PARAMS: ItemsParams = { slots: 1, shopSize: 3, price: 3, startCoins: 2, incomePerWave: 1, exchangeEssence: 6, pool: ITEMS };

export interface ItemsState {
  coins: number;
  owned: string[];
  shop: string[]; // 이번 웨이브 진열 (구매하면 제거)
}

function st(s: RunState): ItemsState {
  return s.sys[ITEMS_ID] as ItemsState;
}

function rollShop(seed: number, wave: number, p: ItemsParams, owned: string[]): string[] {
  const avail = p.pool.filter((i) => !owned.includes(i.id)).map((i) => i.id);
  const out: string[] = [];
  let h = hash32(seed, 0x17e5 + wave);
  while (out.length < p.shopSize && avail.length > 0) {
    h = hash32(h, 0x9e37);
    out.push(avail.splice(h % avail.length, 1)[0] as string);
  }
  return out;
}

export function makeItems(p: ItemsParams = ITEMS_PARAMS): GameSystem {
  const def = (id: string): ItemDef | undefined => p.pool.find((i) => i.id === id);
  const owned = (s: RunState): ItemDef[] => st(s).owned.map(def).filter((d): d is ItemDef => d !== undefined);
  return {
    id: ITEMS_ID,
    flag: ITEMS_FLAG,
    init(_db: ContentDB, s: RunState) {
      s.sys[ITEMS_ID] = { coins: p.startCoins, owned: [], shop: rollShop(s.seed, 0, p, []) } satisfies ItemsState;
    },
    legalActions(_db, s, actions) {
      const a = st(s);
      if (a.owned.length >= p.slots) {
        if ((s.essence ?? 0) < p.exchangeEssence) return actions;
        return [...actions, ...a.owned.flatMap((drop) => a.shop.map((item): Action => ({ type: 'exchange', drop, item })))];
      }
      if (a.coins < p.price) return actions;
      return [...actions, ...a.shop.map((item): Action => ({ type: 'buy', item }))];
    },
    applyAction(_db, s, action) {
      if (action.type === 'exchange') {
        const a = st(s);
        const drop = String((action as { drop?: unknown }).drop);
        const item = String((action as { item?: unknown }).item);
        const at = a.owned.indexOf(drop);
        const essence = s.essence ?? 0;
        if (at < 0 || a.owned.length < p.slots || !a.shop.includes(item) || essence < p.exchangeEssence) throw new Error('invalid exchange');
        s.essence = essence - p.exchangeEssence;
        a.owned[at] = item;
        a.shop = a.shop.filter((x) => x !== item);
        return true;
      }
      if (action.type !== 'buy') return false;
      const a = st(s);
      const item = String((action as { item?: unknown }).item);
      if (!a.shop.includes(item) || a.owned.length >= p.slots || a.coins < p.price) throw new Error('invalid buy');
      a.coins -= p.price;
      a.owned.push(item);
      a.shop = a.shop.filter((x) => x !== item);
      return true;
    },
    extraSpins(_db, s) {
      return owned(s).reduce((n, d) => n + (d.id === 'extra_spin' ? (d.params.spins ?? 0) : 0), 0);
    },
    beforeSpin(_db, s, ctx) {
      for (const d of owned(s)) if (d.id.startsWith('wild_') && d.params.cell !== undefined) ctx.wild.push(d.params.cell);
    },
    onWaveStart(db: ContentDB, s: RunState, b: BattleState) {
      for (const d of owned(s)) {
        if (d.kind !== 'behavior') continue;
        for (const u of b.units) {
          const ud = db.units[u.def];
          if (d.id === 'volley' && ud?.behavior === 'shoot') u.fx.pierce = d.params.pierce ?? 1;
          if (d.id === 'bulwark' && ud?.behavior === 'guard') u.fx.stunEvery = d.params.stunEvery ?? 2;
        }
      }
    },
    onWaveEnd(_db, s, rec) {
      const a = st(s);
      a.coins += p.incomePerWave;
      a.shop = rollShop(s.seed, rec.index + 1, p, a.owned);
    },
  };
}
