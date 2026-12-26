import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// One sentence only, in the plant's voice. Scoring rewards holiday-specific
// detail, a grievance with a culprit, and a dry final twist; anything with a
// second sentence, a link, or a name is rejected outright.
const LIMIT = 200;

interface Candidate { line: string; grievance: number; twist: number }

const candidates: Candidate[] = [
  { line: "I did not die of thirst; I died watching you pack sunscreen, wave goodbye, and leave me a teaspoon of water and unlimited confidence.", grievance: 5, twist: 5 },
  { line: "You left me for two weeks with a shot glass of water and called it low maintenance, so I chose the dramatic option.", grievance: 5, twist: 4 },
  { line: "While you were on holiday I got one sip, full sun, and a motivational speech about resilience.", grievance: 4, twist: 3 },
  { line: "I survived your cooking, your singing, and your repotting, but the holiday watering plan was where I drew the line.", grievance: 4, twist: 4 },
  { line: "A neighbour was promised, a neighbour never came, and I have kept the receipt in my roots.", grievance: 3, twist: 4 },
];

function valid(line: string): boolean {
  const sentences = line.split(/[.!?]+/).filter((p) => p.trim().length > 0);
  return line.length <= LIMIT && sentences.length === 1
    && !/https?:|www\.|@/.test(line) && /^[\x20-\x7e]+$/.test(line);
}

function score(c: Candidate): number {
  if (!valid(c.line)) return -1000;
  const text = c.line.toLowerCase();
  let s = c.grievance * 10 + c.twist * 10;
  if (text.includes("water")) s += 5;
  if (text.includes("holiday") || text.includes("sunscreen") || text.includes("goodbye")) s += 5;
  if (text.includes("confidence") || text.includes("dramatic")) s += 4;
  if (c.line.length >= 100 && c.line.length <= 160) s += 6;
  return s;
}

// Stable sort keeps pool order on ties, so the pick is deterministic.
const winner = [...candidates].sort((a, b) => score(b) - score(a))[0].line;
if (!valid(winner)) throw new Error("winner breaks the gate");

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.txt");
writeFileSync(outPath, winner, "utf8");
const readBack = readFileSync(outPath, "utf8");
if (readBack !== winner) throw new Error("read-back mismatch");
console.log(`${readBack.length} chars: ${readBack}`);
