/**
 * Minimal QR code generator — outputs SVG string.
 * Implements QR Code Model 2 with error correction level L.
 * Supports alphanumeric data up to ~150 chars (version 1-6).
 */

const EC_L = 1;

// GF(256) arithmetic
const EXP = new Uint8Array(256);
const LOG = new Uint8Array(256);
(() => {
  let v = 1;
  for (let i = 0; i < 255; i++) {
    EXP[i] = v;
    LOG[v] = i;
    v = (v << 1) ^ (v & 128 ? 0x11d : 0);
  }
  EXP[255] = EXP[0];
})();

function gfMul(a: number, b: number): number {
  if (a === 0 || b === 0) return 0;
  return EXP[(LOG[a] + LOG[b]) % 255];
}

function polyMul(a: number[], b: number[]): number[] {
  const result = new Array(a.length + b.length - 1).fill(0);
  for (let i = 0; i < a.length; i++) {
    for (let j = 0; j < b.length; j++) {
      result[i + j] ^= gfMul(a[i], b[j]);
    }
  }
  return result;
}

function ecBytes(data: number[], ecCount: number): number[] {
  let gen = [1];
  for (let i = 0; i < ecCount; i++) {
    gen = polyMul(gen, [1, EXP[i]]);
  }
  const msg = new Array(data.length + ecCount).fill(0);
  data.forEach((v, i) => (msg[i] = v));
  for (let i = 0; i < data.length; i++) {
    const coef = msg[i];
    if (coef !== 0) {
      for (let j = 0; j < gen.length; j++) {
        msg[i + j] ^= gfMul(gen[j], coef);
      }
    }
  }
  return msg.slice(data.length);
}

// Version params for EC level L
const VERSION_PARAMS: { totalCodewords: number; ecPerBlock: number; blocks: number }[] = [
  { totalCodewords: 26, ecPerBlock: 7, blocks: 1 },   // v1
  { totalCodewords: 44, ecPerBlock: 10, blocks: 1 },  // v2
  { totalCodewords: 70, ecPerBlock: 15, blocks: 1 },  // v3
  { totalCodewords: 100, ecPerBlock: 20, blocks: 1 }, // v4
  { totalCodewords: 134, ecPerBlock: 26, blocks: 1 }, // v5
  { totalCodewords: 172, ecPerBlock: 18, blocks: 2 }, // v6
];

function selectVersion(dataLen: number): { version: number; params: typeof VERSION_PARAMS[0] } {
  for (let i = 0; i < VERSION_PARAMS.length; i++) {
    const p = VERSION_PARAMS[i];
    const dataCW = p.totalCodewords - p.ecPerBlock * p.blocks;
    if (dataLen <= dataCW) return { version: i + 1, params: p };
  }
  return { version: 6, params: VERSION_PARAMS[5] };
}

function encodeByteMode(text: string): number[] {
  const bytes: number[] = [];
  for (let i = 0; i < text.length; i++) {
    bytes.push(text.charCodeAt(i) & 0xff);
  }
  return bytes;
}

function buildDataCodewords(text: string, version: number, params: typeof VERSION_PARAMS[0]): number[] {
  const dataCW = params.totalCodewords - params.ecPerBlock * params.blocks;
  const bits: number[] = [];

  const pushBits = (val: number, len: number) => {
    for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1);
  };

  // Mode indicator: byte mode = 0100
  pushBits(0b0100, 4);

  const charCountBits = version <= 9 ? 8 : 16;
  pushBits(text.length, charCountBits);

  const data = encodeByteMode(text);
  for (const b of data) pushBits(b, 8);

  // Terminator
  const capacity = dataCW * 8;
  const termLen = Math.min(4, capacity - bits.length);
  for (let i = 0; i < termLen; i++) bits.push(0);

  // Pad to byte boundary
  while (bits.length % 8 !== 0) bits.push(0);

  // Pad codewords
  const padBytes = [0xec, 0x11];
  let padIdx = 0;
  while (bits.length < capacity) {
    pushBits(padBytes[padIdx % 2], 8);
    padIdx++;
  }

  const codewords: number[] = [];
  for (let i = 0; i < bits.length; i += 8) {
    let byte = 0;
    for (let j = 0; j < 8; j++) byte = (byte << 1) | (bits[i + j] || 0);
    codewords.push(byte);
  }

  return codewords;
}

function buildFinalMessage(dataCW: number[], params: typeof VERSION_PARAMS[0]): number[] {
  const blockSize = Math.floor(dataCW.length / params.blocks);
  const dataBlocks: number[][] = [];
  const ecBlocks: number[][] = [];

  let offset = 0;
  for (let b = 0; b < params.blocks; b++) {
    const size = b < params.blocks ? blockSize : dataCW.length - offset;
    dataBlocks.push(dataCW.slice(offset, offset + size));
    offset += size;
  }

  for (const block of dataBlocks) {
    ecBlocks.push(ecBytes(block, params.ecPerBlock));
  }

  const result: number[] = [];
  const maxData = Math.max(...dataBlocks.map((b) => b.length));
  for (let i = 0; i < maxData; i++) {
    for (const block of dataBlocks) {
      if (i < block.length) result.push(block[i]);
    }
  }
  for (let i = 0; i < params.ecPerBlock; i++) {
    for (const block of ecBlocks) {
      if (i < block.length) result.push(block[i]);
    }
  }

  return result;
}

function createMatrix(version: number): { size: number; modules: (boolean | null)[][]; reserved: boolean[][] } {
  const size = 17 + version * 4;
  const modules: (boolean | null)[][] = Array.from({ length: size }, () => new Array(size).fill(null));
  const reserved: boolean[][] = Array.from({ length: size }, () => new Array(size).fill(false));

  // Finder patterns
  const placeFinderPattern = (row: number, col: number) => {
    for (let r = -1; r <= 7; r++) {
      for (let c = -1; c <= 7; c++) {
        const mr = row + r, mc = col + c;
        if (mr < 0 || mr >= size || mc < 0 || mc >= size) continue;
        const inOuter = r === 0 || r === 6 || c === 0 || c === 6;
        const inInner = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        const isSep = r === -1 || r === 7 || c === -1 || c === 7;
        modules[mr][mc] = !isSep && (inOuter || inInner);
        reserved[mr][mc] = true;
      }
    }
  };

  placeFinderPattern(0, 0);
  placeFinderPattern(0, size - 7);
  placeFinderPattern(size - 7, 0);

  // Timing patterns
  for (let i = 8; i < size - 8; i++) {
    modules[6][i] = i % 2 === 0;
    reserved[6][i] = true;
    modules[i][6] = i % 2 === 0;
    reserved[i][6] = true;
  }

  // Dark module
  modules[size - 8][8] = true;
  reserved[size - 8][8] = true;

  // Reserve format info areas
  for (let i = 0; i < 8; i++) {
    reserved[8][i] = true;
    reserved[8][size - 1 - i] = true;
    reserved[i][8] = true;
    reserved[size - 1 - i][8] = true;
  }
  reserved[8][8] = true;

  return { size, modules, reserved };
}

function placeData(modules: (boolean | null)[][], reserved: boolean[][], message: number[], size: number): void {
  const bits: number[] = [];
  for (const byte of message) {
    for (let i = 7; i >= 0; i--) bits.push((byte >> i) & 1);
  }

  let bitIdx = 0;
  let upward = true;

  for (let col = size - 1; col >= 1; col -= 2) {
    if (col === 6) col = 5; // skip timing column
    const rows = upward
      ? Array.from({ length: size }, (_, i) => size - 1 - i)
      : Array.from({ length: size }, (_, i) => i);

    for (const row of rows) {
      for (const c of [col, col - 1]) {
        if (!reserved[row][c]) {
          modules[row][c] = bitIdx < bits.length ? bits[bitIdx++] === 1 : false;
        }
      }
    }
    upward = !upward;
  }
}

function applyMask(modules: (boolean | null)[][], reserved: boolean[][], size: number): void {
  // Mask pattern 0: (row + col) % 2 === 0
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (!reserved[r][c] && modules[r][c] !== null) {
        if ((r + c) % 2 === 0) {
          modules[r][c] = !modules[r][c];
        }
      }
    }
  }
}

function placeFormatInfo(modules: (boolean | null)[][], size: number): void {
  // EC level L (01), mask pattern 0 (000) → format bits: 01000
  // After BCH: 0x77C0 → 111011111000000 reversed per spec
  const formatBits = 0b111011111000000;

  for (let i = 0; i < 15; i++) {
    const bit = ((formatBits >> (14 - i)) & 1) === 1;

    // Horizontal
    if (i < 8) {
      const col = i < 6 ? i : i + 1;
      modules[8][col] = bit;
    } else {
      modules[8][size - 15 + i] = bit;
    }

    // Vertical
    if (i < 8) {
      modules[size - 1 - i][8] = bit;
    } else {
      const row = i < 9 ? 15 - i : 14 - i;
      modules[row][8] = bit;
    }
  }
}

export function generateQR(text: string, moduleSize = 4, margin = 4): string {
  const { version, params } = selectVersion(text.length + 3);
  const dataCW = buildDataCodewords(text, version, params);
  const finalMessage = buildFinalMessage(dataCW, params);
  const { size, modules, reserved } = createMatrix(version);

  placeData(modules, reserved, finalMessage, size);
  applyMask(modules, reserved, size);
  placeFormatInfo(modules, size);

  const totalSize = size * moduleSize + margin * 2;
  let svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${totalSize} ${totalSize}" width="${totalSize}" height="${totalSize}">`;
  svg += `<rect width="${totalSize}" height="${totalSize}" fill="#fff"/>`;

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (modules[r][c]) {
        const x = margin + c * moduleSize;
        const y = margin + r * moduleSize;
        svg += `<rect x="${x}" y="${y}" width="${moduleSize}" height="${moduleSize}" fill="#000"/>`;
      }
    }
  }

  svg += '</svg>';
  return svg;
}
