/* ============================================================
   CONSTANTS
============================================================ */
const CELL  = 34;
const HUD_H = 64;

const DIFF = {
  easy:   { cols: 9,  rows: 9,  mines: 10,  label: 'EASY'   },
  medium: { cols: 16, rows: 16, mines: 40,  label: 'MEDIUM' },
  hard:   { cols: 30, rows: 16, mines: 99,  label: 'HARD'   },
};

const C = {
  bg:       0x0a0a0f,
  surface:  0x12121a,
  surface2: 0x1a1a28,
  border:   0x252538,
  hidden:   0x1c1c2e,
  hiddenHL: 0x252540,
  revealed: 0x0c0c18,
  accent:   0x00e5ff,
  accent2:  0x7c3aed,
  danger:   0xff3b5c,
  success:  0x00ff88,
  warn:     0xffaa00,
  flag:     0xff6b35,
  mine:     0xff3b5c,
  text:     0xe8e8f0,
  muted:    0x5a5a7a,
  nums: [0, 0x00e5ff, 0x00ff88, 0xff3b5c, 0xaa77ff, 0xff9944, 0x00ffcc, 0xffffff, 0x8888aa],
};
