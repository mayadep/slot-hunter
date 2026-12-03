// 키 입력 해석. DOM/Pixi 비의존 (스모크 테스트 대상). 게임 규칙 없음.
export interface KeyInput {
  key: string;
  ctrlKey: boolean;
  metaKey: boolean;
  altKey: boolean;
  repeat: boolean;
}

export type KeyCommand = { type: 'hold'; col: number } | { type: 'spin' | 'fight' | 'speed' | 'restart' | 'pause' };

const COMMANDS: Record<string, KeyCommand> = {
  '1': { type: 'hold', col: 0 },
  '2': { type: 'hold', col: 1 },
  '3': { type: 'hold', col: 2 },
  ' ': { type: 'spin' },
  f: { type: 'fight' },
  s: { type: 'speed' },
  n: { type: 'restart' },
  p: { type: 'pause' },
};

/** 조합키(브라우저 단축키)와 누르고 있어 생기는 반복 입력은 게임 행동이 아니다. 골드를 쓰는 스핀이 연달아 나가지 않게 한 번 누름 = 한 행동 */
export function keyCommand(e: KeyInput): KeyCommand | null {
  if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return null;
  return COMMANDS[e.key.toLowerCase()] ?? null;
}
