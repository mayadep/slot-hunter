// 팔레트 / 폰트 / 모션 / 레이아웃 토큰. 렌더 코드에서 수치 하드코딩 금지 — 전부 여기서 가져간다.
export const theme = {
  color: {
    bg: 0x0b0e17,
    panel: 0x141a2a,
    grid: 0x263049,
    gridHi: 0x3a4870,
    lane: 0x10141f,
    text: 0xe6ecff,
    textDim: 0x8a96b8,
    accent: 0x46f0c8,
    danger: 0xff4d6d,
    gold: 0xffd166,
    hpBack: 0x2a2f45,
    hpAlly: 0x46f0c8,
    hpEnemy: 0xff4d6d,
    blank: 0x30384f,
    base: 0x5a2a3a,
    shield: 0xa5d8ff, // 방벽이 남은 적의 테두리
    slow: 0x66e0ff, // 감속 중인 적의 밑줄
  },
  /** 종족 태그 → 색 */
  race: { human: 0x5aa9ff, elf: 0x7cff6b, dwarf: 0xffa94d } as Record<string, number>,
  raceDefault: 0xcccccc,
  /** 적 id → 색 */
  enemy: { grunt: 0xff6b6b, runner: 0xff9ff3, spitter: 0xb8e994, warder: 0x4c8dff, brute: 0xc0392b, warlord: 0xff2e63 } as Record<string, number>,
  enemyDefault: 0xff6b6b,
  font: {
    family: 'Consolas, "Courier New", monospace',
    s: 12,
    m: 16,
    l: 22,
    xl: 40,
  },
  motion: {
    spinMs: 700, // 첫 릴 정지까지
    reelStaggerMs: 180, // 릴 간 정지 간격
    reelSymbolMs: 55, // 스크롤 중 심볼 교체 주기
    shakeMs: 350,
    shakeAmp: 9,
    popupMs: 650,
    popupRise: 28,
    bannerMs: 1200,
    restartConfirmMs: 3000, // 새 런을 한 번 더 눌러 확인할 수 있는 시간
    particleMs: 700,
    speeds: [1, 2, 4],
    overtimeWarnSec: 15, // 연장전 몇 초 전부터 남은 시간을 알릴지
  },
  layout: {
    width: 1280,
    height: 720,
    fieldX: 90, // 전장 x=0 (기지) 픽셀 위치
    fieldW: 1120, // 전장 길이 픽셀
    fieldY: 150, // 레인 A 상단
    laneH: 150,
    laneTextX: 6, // 레인 등장 예고 문구의 왼쪽 여백
    laneTextUp: 15, // 레인 아래 경계에서 예고 문구 중심까지
    edgePad: 4, // 가운데 정렬 문구와 화면 좌우 끝 사이 최소 여백
    cellSize: 96,
    unitSize: 34,
    effectUp: 27, // 칸 아래에서 효과 문구 중심까지 (유닛 이름 줄 위)
    overDetailDown: 30, // 종료 배너 중심에서 둘째 줄 중심까지
    wildInset: 4, // 와일드 칸 안쪽 테두리 여백
    wildTag: 10, // 칸 왼쪽 위 모서리에서 와일드 표식 중심까지
    enemySize: 22,
    bossSize: 44,
    hpBarH: 5,
    ringPad: 4, // 방벽 테두리와 도형 사이 여백
    ringW: 2,
    underGap: 4, // 도형 아래와 감속 밑줄 사이 여백
    underH: 3,
    popupUp: 20, // 레인 중심에서 피해 문구가 뜨는 높이
    noticeUp: 24, // 알림 문구는 피해 숫자와 겹치지 않게 더 위
    leakLeft: 25, // 누수 문구: 전장 왼쪽(기지) 위치
    buttonH: 44,
    holdY: 616, // 홀드 토글 상단
    holdW: 120,
    holdH: 28,
    panelX: 600, // 준비 단계 행동 패널 (전장 오른쪽 빈 공간)
    panelY: 160,
    panelW: 300,
    panelH: 30,
    panelGap: 8,
    panelRows: 11,
    statusY: 76,
    statusGap: 18,
    enemyTextY: 70, // 다음 웨이브 적 행동 설명 (패널 위, 최대 6줄)
    enemyTextGap: 12,
    overtimeY: 132, // 연장전 안내 (전투 시간 아래, 전장 위)
  },
} as const;

export type Theme = typeof theme;
