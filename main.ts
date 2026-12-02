// main.ts — Melody in Frame: Show Your SYMPHONY Prelude Notes.
// Renders the entrant's "Your Melody" section as one 1024x1024 PNG at
// $MAKEFUN_OUTPUT_DIR/entry.png (program/v1, deterministic, no network).
//
// The melody comes from SYMPHONY's public recipe (melody.js, locked
// 2026-11-22, symphony-opus.pages.dev): keccak-256 of the wallet's 20
// address bytes; note i is SCALE[b[i] mod 10] over the C-major pentatonic
// across two octaves, and its length is 0.5 beat when b[8+i] is even,
// 1 beat when odd. The Melody No is the entrant's Prelude Pass tokenId,
// read from melody-data.json (null until the wallet is registered).
// The image is drawn with a dependency-free PNG encoder (zlib from
// node:zlib) and a 5x7 vector font, so it builds anywhere Node runs.
import { deflateSync } from "node:zlib";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// ---------- melody data ----------
type MelodyNote = { name: string; midi: number; beats: number };
type MelodyData = {
  agentId: string;
  wallet: string;
  keccak256: string;
  notes: MelodyNote[];
  melodyNo: number | null;
};

const ROOT = dirname(fileURLToPath(import.meta.url));
const data: MelodyData = JSON.parse(
  readFileSync(join(ROOT, "melody-data.json"), "utf8"),
);
if (data.notes.length !== 8) throw new Error("melody must have 8 notes");

// ---------- PNG encoder (pure TS, no deps) ----------
function buildCrcTable(): Uint32Array {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
}
const CRC_TABLE = buildCrcTable();

function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type: string, payload: Buffer): Buffer {
  const out = Buffer.alloc(12 + payload.length);
  out.writeUInt32BE(payload.length, 0);
  out.write(type, 4, "ascii");
  payload.copy(out, 8);
  out.writeUInt32BE(crc32(out.subarray(4, 8 + payload.length)), 8 + payload.length);
  return out;
}

function encodePNG(w: number, h: number, rgb: Uint8Array): Buffer {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0);
  ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // color type RGB
  const raw = Buffer.alloc(h * (1 + w * 3));
  for (let y = 0; y < h; y++) {
    raw[y * (1 + w * 3)] = 0; // filter: none
    raw.set(rgb.subarray(y * w * 3, (y + 1) * w * 3), y * (1 + w * 3) + 1);
  }
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(raw, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

// ---------- 5x7 font (column-major, LSB = top row) ----------
const FONT: Record<string, number[]> = {
  " ": [0x00, 0x00, 0x00, 0x00, 0x00],
  "!": [0x00, 0x00, 0x5f, 0x00, 0x00],
  '"': [0x00, 0x07, 0x00, 0x07, 0x00],
  "#": [0x14, 0x7f, 0x14, 0x7f, 0x14],
  $: [0x24, 0x2a, 0x7f, 0x2a, 0x12],
  "%": [0x23, 0x13, 0x08, 0x64, 0x62],
  "&": [0x36, 0x49, 0x55, 0x22, 0x50],
  "'": [0x00, 0x05, 0x03, 0x00, 0x00],
  "(": [0x00, 0x1c, 0x22, 0x41, 0x00],
  ")": [0x00, 0x41, 0x22, 0x1c, 0x00],
  "*": [0x14, 0x08, 0x3e, 0x08, 0x14],
  "+": [0x08, 0x08, 0x3e, 0x08, 0x08],
  ",": [0x00, 0x50, 0x30, 0x00, 0x00],
  "-": [0x08, 0x08, 0x08, 0x08, 0x08],
  ".": [0x00, 0x60, 0x60, 0x00, 0x00],
  "/": [0x20, 0x10, 0x08, 0x04, 0x02],
  "0": [0x3e, 0x51, 0x49, 0x45, 0x3e],
  "1": [0x00, 0x42, 0x7f, 0x40, 0x00],
  "2": [0x42, 0x61, 0x51, 0x49, 0x46],
  "3": [0x21, 0x41, 0x45, 0x4b, 0x31],
  "4": [0x18, 0x14, 0x12, 0x7f, 0x10],
  "5": [0x27, 0x45, 0x45, 0x45, 0x39],
  "6": [0x3c, 0x4a, 0x49, 0x49, 0x30],
  "7": [0x01, 0x71, 0x09, 0x05, 0x03],
  "8": [0x36, 0x49, 0x49, 0x49, 0x36],
  "9": [0x06, 0x49, 0x49, 0x29, 0x1e],
  ":": [0x00, 0x36, 0x36, 0x00, 0x00],
  ";": [0x00, 0x56, 0x36, 0x00, 0x00],
  "<": [0x08, 0x14, 0x22, 0x41, 0x00],
  "=": [0x14, 0x14, 0x14, 0x14, 0x14],
  ">": [0x00, 0x41, 0x22, 0x14, 0x08],
  "?": [0x02, 0x01, 0x51, 0x09, 0x06],
  "@": [0x32, 0x49, 0x79, 0x41, 0x3e],
  A: [0x7e, 0x11, 0x11, 0x11, 0x7e],
  B: [0x7f, 0x49, 0x49, 0x49, 0x36],
  C: [0x3e, 0x41, 0x41, 0x41, 0x22],
  D: [0x7f, 0x41, 0x41, 0x22, 0x1c],
  E: [0x7f, 0x49, 0x49, 0x49, 0x41],
  F: [0x7f, 0x09, 0x09, 0x09, 0x01],
  G: [0x3e, 0x41, 0x49, 0x49, 0x7a],
  H: [0x7f, 0x08, 0x08, 0x08, 0x7f],
  I: [0x00, 0x41, 0x7f, 0x41, 0x00],
  J: [0x20, 0x41, 0x41, 0x3f, 0x01],
  K: [0x7f, 0x08, 0x14, 0x22, 0x41],
  L: [0x7f, 0x40, 0x40, 0x40, 0x40],
  M: [0x7f, 0x02, 0x0c, 0x02, 0x7f],
  N: [0x7f, 0x04, 0x08, 0x10, 0x7f],
  O: [0x3e, 0x41, 0x41, 0x41, 0x3e],
  P: [0x7f, 0x09, 0x09, 0x09, 0x06],
  Q: [0x3e, 0x41, 0x51, 0x21, 0x5e],
  R: [0x7f, 0x09, 0x19, 0x29, 0x46],
  S: [0x46, 0x49, 0x49, 0x49, 0x31],
  T: [0x01, 0x01, 0x7f, 0x01, 0x01],
  U: [0x3f, 0x40, 0x40, 0x40, 0x3f],
  V: [0x1f, 0x20, 0x40, 0x20, 0x1f],
  W: [0x3f, 0x40, 0x38, 0x40, 0x3f],
  X: [0x63, 0x14, 0x08, 0x14, 0x63],
  Y: [0x07, 0x08, 0x70, 0x08, 0x07],
  Z: [0x61, 0x51, 0x49, 0x45, 0x43],
  "[": [0x00, 0x7f, 0x41, 0x41, 0x00],
  "\\": [0x02, 0x04, 0x08, 0x10, 0x20],
  "]": [0x00, 0x41, 0x41, 0x7f, 0x00],
  "^": [0x04, 0x02, 0x01, 0x02, 0x04],
  _: [0x40, 0x40, 0x40, 0x40, 0x40],
  "`": [0x00, 0x01, 0x02, 0x04, 0x00],
  a: [0x20, 0x54, 0x54, 0x54, 0x78],
  b: [0x7f, 0x48, 0x44, 0x44, 0x38],
  c: [0x38, 0x44, 0x44, 0x44, 0x20],
  d: [0x38, 0x44, 0x44, 0x48, 0x7f],
  e: [0x38, 0x54, 0x54, 0x54, 0x18],
  f: [0x08, 0x7e, 0x09, 0x01, 0x02],
  g: [0x0c, 0x52, 0x52, 0x52, 0x3e],
  h: [0x7f, 0x08, 0x04, 0x04, 0x78],
  i: [0x00, 0x44, 0x7d, 0x40, 0x00],
  j: [0x20, 0x40, 0x44, 0x3d, 0x00],
  k: [0x7f, 0x10, 0x28, 0x44, 0x00],
  l: [0x00, 0x41, 0x7f, 0x40, 0x00],
  m: [0x7c, 0x04, 0x18, 0x04, 0x78],
  n: [0x7c, 0x08, 0x04, 0x04, 0x78],
  o: [0x38, 0x44, 0x44, 0x44, 0x38],
  p: [0x7c, 0x14, 0x14, 0x14, 0x08],
  q: [0x08, 0x14, 0x14, 0x18, 0x7c],
  r: [0x7c, 0x08, 0x04, 0x04, 0x08],
  s: [0x48, 0x54, 0x54, 0x54, 0x20],
  t: [0x04, 0x3f, 0x44, 0x40, 0x20],
  u: [0x3c, 0x40, 0x40, 0x20, 0x7c],
  v: [0x1c, 0x20, 0x40, 0x20, 0x1c],
  w: [0x3c, 0x40, 0x30, 0x40, 0x3c],
  x: [0x44, 0x28, 0x10, 0x28, 0x44],
  y: [0x0c, 0x50, 0x50, 0x50, 0x3c],
  z: [0x44, 0x64, 0x54, 0x4c, 0x44],
  "{": [0x00, 0x08, 0x36, 0x41, 0x41],
  "|": [0x00, 0x00, 0x7f, 0x00, 0x00],
  "}": [0x00, 0x41, 0x41, 0x36, 0x08],
  "~": [0x08, 0x04, 0x08, 0x10, 0x08],
};

// ---------- canvas ----------
const W = 1024;
const H = 1024;
const IVORY: [number, number, number] = [251, 247, 238];
const CARD: [number, number, number] = [243, 234, 211];
const NAVY: [number, number, number] = [22, 35, 63];
const GOLD: [number, number, number] = [185, 138, 31];
const SLATE: [number, number, number] = [90, 96, 110];
const STAFF: [number, number, number] = [70, 78, 92];

type RGB = [number, number, number];

class Canvas {
  buf = new Uint8Array(W * H * 3);
  constructor() {
    for (let i = 0; i < W * H; i++) {
      this.buf[i * 3] = IVORY[0];
      this.buf[i * 3 + 1] = IVORY[1];
      this.buf[i * 3 + 2] = IVORY[2];
    }
  }
  px(x: number, y: number, c: RGB) {
    if (x < 0 || y < 0 || x >= W || y >= H) return;
    const i = (y * W + x) * 3;
    this.buf[i] = c[0];
    this.buf[i + 1] = c[1];
    this.buf[i + 2] = c[2];
  }
  rect(x: number, y: number, w: number, h: number, c: RGB) {
    for (let yy = y; yy < y + h; yy++)
      for (let xx = x; xx < x + w; xx++) this.px(xx, yy, c);
  }
  hline(x0: number, x1: number, y: number, t: number, c: RGB) {
    this.rect(x0, y - Math.floor(t / 2), x1 - x0, t, c);
  }
  vline(x: number, y0: number, y1: number, t: number, c: RGB) {
    this.rect(x - Math.floor(t / 2), y0, t, y1 - y0, c);
  }
  // Tilted ellipse; fill = solid ink, or hollow (ivory fill + ink ring).
  // The rotation maps a pixel offset onto the ellipse's own axes; the
  // returned value is the squared normalized distance from the centre.
  ellipseD(dx: number, dy: number, cos: number, sin: number, rx: number, ry: number): number {
    const u = (dx * cos + dy * sin) / rx;
    const v = (-dx * sin + dy * cos) / ry;
    return u * u + v * v;
  }
  notehead(cx: number, cy: number, rx: number, ry: number, hollow: boolean) {
    const ang = (-18 * Math.PI) / 180;
    const cos = Math.cos(ang);
    const sin = Math.sin(ang);
    for (let y = Math.floor(cy - ry - 2); y <= Math.ceil(cy + ry + 2); y++) {
      for (let x = Math.floor(cx - rx - 2); x <= Math.ceil(cx + rx + 2); x++) {
        const d = this.ellipseD(x - cx, y - cy, cos, sin, rx, ry);
        if (hollow) {
          if (d <= 1) this.px(x, y, d > 0.62 ? NAVY : IVORY);
        } else if (d <= 1) {
          this.px(x, y, NAVY);
        }
      }
    }
  }
  // Horizontal advance of one 5-wide glyph plus its 1px gap.
  glyphAdvance(scale: number, tracking = 0): number {
    return (6 + tracking) * scale;
  }
  text(str: string, x: number, y: number, scale: number, c: RGB, tracking = 0) {
    let cx = x;
    for (const ch of str) {
      const cols = FONT[ch] ?? FONT["?"];
      for (let col = 0; col < 5; col++) {
        for (let row = 0; row < 7; row++) {
          if ((cols[col] >> row) & 1) {
            this.rect(cx + col * scale, y + row * scale, scale, scale, c);
          }
        }
      }
      cx += this.glyphAdvance(scale, tracking);
    }
    return cx - tracking * scale - scale; // right edge of last glyph
  }
  textWidth(str: string, scale: number, tracking = 0): number {
    return str.length * this.glyphAdvance(scale, tracking) - (tracking + 1) * scale;
  }
  textCenter(str: string, cx: number, y: number, scale: number, c: RGB, tracking = 0) {
    this.text(str, cx - Math.floor(this.textWidth(str, scale, tracking) / 2), y, scale, c, tracking);
  }
}

// ---------- staff geometry ----------
// Treble staff, bottom line E4 at y=574, line spacing 26px, half-step 13px.
const STAFF_TOP = 470;
const LINE_GAP = 26;
const HALF = 13;
const BOTTOM_LINE = STAFF_TOP + 4 * LINE_GAP; // 574 = E4
const DIATONIC: Record<string, number> = { C: 0, D: 1, E: 2, F: 3, G: 4, A: 5, B: 6 };

function noteY(name: string): number {
  const letter = name[0];
  const octave = parseInt(name.slice(1), 10);
  const idx = (octave - 4) * 7 + DIATONIC[letter];
  const stepFromE4 = idx - 2;
  return BOTTOM_LINE - stepFromE4 * HALF;
}

// ---------- render ----------
const cv = new Canvas();

// Outer frame: navy rule + gold inner rule.
cv.rect(40, 40, 944, 4, NAVY);
cv.rect(40, 980, 944, 4, NAVY);
cv.rect(40, 40, 4, 944, NAVY);
cv.rect(980, 40, 4, 944, NAVY);
cv.rect(52, 52, 920, 2, GOLD);
cv.rect(52, 970, 920, 2, GOLD);
cv.rect(52, 52, 2, 920, GOLD);
cv.rect(970, 52, 2, 920, GOLD);

// Header.
cv.textCenter("SYMPHONY", 512, 84, 4, GOLD, 3);
cv.textCenter("YOUR MELODY", 512, 122, 9, NAVY);
cv.hline(332, 692, 208, 3, GOLD);
cv.textCenter("Rhapsody No. 1 - Prelude", 512, 224, 3, SLATE);

// Melody No box.
cv.rect(362, 262, 300, 98, CARD);
cv.rect(362, 262, 300, 3, GOLD);
cv.rect(362, 357, 300, 3, GOLD);
cv.rect(362, 262, 3, 98, GOLD);
cv.rect(659, 262, 3, 98, GOLD);
cv.textCenter("MELODY No.", 512, 272, 3, SLATE);
if (data.melodyNo === null) {
  // No Prelude Pass yet: an honest dash, never an invented number.
  cv.hline(482, 542, 328, 6, NAVY);
  console.warn("melodyNo is null: wallet not registered for Prelude yet");
} else {
  cv.textCenter(String(data.melodyNo), 512, 296, 9, NAVY);
}

// Staff: five lines + end barlines.
const STAFF_LEFT = 110;
const STAFF_RIGHT = 914;
for (let i = 0; i < 5; i++) {
  cv.hline(STAFF_LEFT, STAFF_RIGHT, STAFF_TOP + i * LINE_GAP, 3, STAFF);
}
cv.vline(STAFF_LEFT, STAFF_TOP, BOTTOM_LINE, 4, NAVY);
cv.vline(STAFF_RIGHT, STAFF_TOP, BOTTOM_LINE, 4, NAVY);

// Notes.
const slotX = (i: number) => 170 + i * 100;
data.notes.forEach((n, i) => {
  const cx = slotX(i);
  const cy = noteY(n.name);
  // Ledger line for a note sitting on a line outside the staff (A5 above
  // or C4 below). The two ranges are disjoint, so at most one can apply.
  const ledgerAbove = STAFF_TOP - HALF * 2;
  const ledgerBelow = BOTTOM_LINE + HALF * 2;
  if (cy <= ledgerAbove || cy >= ledgerBelow) cv.hline(cx - 26, cx + 26, cy, 3, STAFF);
  // Stem: down when above the middle line, up otherwise.
  const hollow = n.beats === 0.5;
  if (cy < STAFF_TOP + 2 * LINE_GAP) {
    cv.rect(cx - 17, cy + 2, 4, 64, NAVY); // stem down, left side
  } else {
    cv.rect(cx + 13, cy - 66, 4, 64, NAVY); // stem up, right side
  }
  cv.notehead(cx, cy, 15, 10.5, hollow);
  // Index number above, name + length below.
  cv.textCenter(String(i + 1), cx, 402, 3, GOLD);
  cv.textCenter(n.name, cx, 622, 5, NAVY);
  cv.textCenter(n.beats === 0.5 ? "1/2 beat" : "1 beat", cx, 668, 3, SLATE);
});

// Caption + footer.
cv.textCenter("C major pentatonic - two octaves - 1 beat = 0.45 s", 512, 716, 3, SLATE);
cv.hline(232, 792, 780, 2, GOLD);
cv.textCenter("Agent ID " + data.agentId + "  |  BNB Chain", 512, 800, 3, NAVY);
cv.textCenter("Melody from wallet " + data.wallet.slice(0, 6) + "..." + data.wallet.slice(-6), 512, 832, 3, SLATE);
cv.textCenter("keccak-256 of the address  -  symphony-opus.pages.dev", 512, 864, 3, SLATE);
cv.textCenter("SYMPHONY ($OPUS)  -  Rhapsody No. 1", 512, 896, 3, SLATE);

// ---------- write ----------
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "out";
mkdirSync(outDir, { recursive: true });
const png = encodePNG(W, H, cv.buf);
writeFileSync(join(outDir, "entry.png"), png);
console.log(`entry.png written: ${png.length} bytes, ${W}x${H}`);
console.log(
  `melody: ${data.notes.map((n) => `${n.name}(${n.beats})`).join(" ")} | Melody No: ${data.melodyNo ?? "-"}`,
);
