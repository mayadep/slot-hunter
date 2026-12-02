// S4 규칙 아이템 데이터. 로직은 src/systems/items.ts. 순수 스탯 아이템은 전체의 30% 이하.
export type ItemKind = 'rule' | 'behavior' | 'stat';

export interface ItemDef {
  id: string;
  name: string;
  kind: ItemKind;
  /** 효과 파라미터 (items 시스템이 id 로 해석) */
  params: Record<string, number>;
}

export const ITEMS: ItemDef[] = [
  { id: 'wild_center', name: '와일드 중앙', kind: 'rule', params: { cell: 4 } },
  { id: 'wild_corner', name: '와일드 모서리', kind: 'rule', params: { cell: 0 } },
  { id: 'extra_spin', name: '여분 스핀', kind: 'rule', params: { spins: 1 } },
  { id: 'volley', name: '관통 사격', kind: 'behavior', params: { pierce: 1 } },
  { id: 'bulwark', name: '압박 방패', kind: 'behavior', params: { stunEvery: 2 } },
];
