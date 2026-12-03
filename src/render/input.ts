// 키 입력 해석. DOM/Pixi 비의존 (스모크 테스트 대상). 게임 규칙 없음.
export interface KeyInput {
  key: string;
  /** 물리 키 위치 (KeyboardEvent.code) */
  code?: string;
  ctrlKey: boolean;
  metaKey: boolean;
  altKey: boolean;
  repeat: boolean;
}

export type KeyCommand = { type: 'hold'; col: number } | { type: 'spin' | 'fight' | 'speed' | 'restart' | 'replay' | 'pause' | 'cancel' };

const COMMANDS: Record<string, KeyCommand> = {
  '1': { type: 'hold', col: 0 },
  '2': { type: 'hold', col: 1 },
  '3': { type: 'hold', col: 2 },
  ' ': { type: 'spin' },
  f: { type: 'fight' },
  s: { type: 'speed' },
  n: { type: 'restart' },
  p: { type: 'pause' },
  r: { type: 'replay' },
  escape: { type: 'cancel' },
};

/** 게임 행동이 되는 누름인지. 왼쪽 버튼과 터치/펜 접촉은 0 이다. 오른쪽/가운데 클릭은 브라우저 몫이라 골드를 쓰지 않는다 */
export const isPrimaryPress = (button: number): boolean => button === 0;

const CODES: Record<string, string> = { KeyF: 'f', KeyS: 's', KeyN: 'n', KeyP: 'p', KeyR: 'r', Digit1: '1', Digit2: '2', Digit3: '3', Space: ' ' };

/** 눌린 글자. 한글 입력 상태에서는 key 가 자모나 'Process' 로 오므로 그때만 물리 키 위치로 읽는다 (영문 배열은 찍힌 글자가 우선) */
function pressed(e: KeyInput): string {
  if (e.key === 'Escape' || /^[ -~]$/.test(e.key)) return e.key.toLowerCase();
  return CODES[e.code ?? ''] ?? '';
}

/** 조합키(브라우저 단축키)와 누르고 있어 생기는 반복 입력은 게임 행동이 아니다. 골드를 쓰는 스핀이 연달아 나가지 않게 한 번 누름 = 한 행동 */
export function keyCommand(e: KeyInput): KeyCommand | null {
  if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return null;
  return COMMANDS[pressed(e)] ?? null;
}
