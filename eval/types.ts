// eval 이 읽는 sim 출력 스키마 (sim/record.ts 의 RunRecord schema 1 과 동일한 필드만 사용).
// eval 은 src/ 내부 구현을 import 하지 않는다: sim CLI 출력(JSON)만이 계약이다.

export interface WaveRec {
  index: number;
  boss: boolean;
  ticks: number;
  allyDps: number;
  enemyHp: number;
  threatSeconds: number;
  leaked: number;
  hitTickCap: boolean;
  livesAfter: number;
}

export interface DecisionRec {
  wave: number;
  n: number;
  spread: number;
  best: string;
  bestType: string;
}

export interface RunRec {
  schema: number;
  bot: string;
  seed: number;
  won: boolean;
  crashed: boolean;
  error?: string;
  wavesCleared: number;
  totalWaves: number;
  battleTicks: number;
  spinPhases: number;
  waves: WaveRec[];
  spinGains: boolean[];
  magnitudeMax: number;
  build: string;
  picks: string[];
  decisions: DecisionRec[];
  hash: string;
  ms: number;
}

export interface SimFile {
  meta: {
    schema: number;
    bot: string;
    runs: number;
    baseSeed: number;
    flags: Record<string, boolean>;
    content?: { unitTypes: number; enemyBehaviors: number; items: number; activeSystems: number };
  };
  records: RunRec[];
}

export type Range = [number, number];

export type Status = 'pass' | 'fail' | 'na' | 'waived';

export interface Verdict {
  id: string;
  group: 'hard' | 'target' | 'pressure' | 'optimize' | 'budget' | 'info';
  value: number | string | null;
  expect: string;
  status: Status;
  note?: string;
}
