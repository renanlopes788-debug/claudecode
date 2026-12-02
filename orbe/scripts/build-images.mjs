/**
 * ORBE image pipeline.
 * Downloads free-licence source photos (Unsplash / Pexels licences — no attribution
 * required, credited in CREDITS.md anyway), applies the ORBE colour grade
 * (warm, natural, slightly desaturated) and writes responsive AVIF + WebP
 * renditions plus a tiny blurred placeholder into a manifest.
 *
 *   npm run images            # downloads into .image-cache/ (git-ignored) and builds public/img
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { execFileSync } from 'node:child_process';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const CACHE = path.join(ROOT, '.image-cache');
const OUT = path.join(ROOT, 'public', 'img');
const MANIFEST = path.join(ROOT, 'src', 'data', 'images.json');

const u = (id) => `https://images.unsplash.com/photo-${id}?w=2600&q=85&fm=jpg`;
const p = (id) => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=2600`;

export const SOURCES = [
  // Hero: welder in a structural steel fabrication hall — welding, structures and workshop in one frame
  { name: 'hero-workshop', url: p('17406672'), widths: [768, 1280, 1920, 2560] },
  { name: 'trade-welder', url: p('9729626') },
  { name: 'trade-boilermaker', url: p('29543207') },
  { name: 'trade-metalworker', url: p('31436895') },
  { name: 'metal-structure', url: p('15209789') },
  { name: 'craftsman', url: p('3846508') },
  { name: 'piping-stainless', url: u('1513828583688-c52646db42da') },
  { name: 'fabrication-hall', url: p('236698'), widths: [768, 1280, 1920, 2560] },
  { name: 'welder-tig', url: p('2381463') },
  { name: 'large-shaft', url: p('2760241') },
  { name: 'refinery', url: u('1516937941344-00b4e0337589') },
  { name: 'plant-structure', url: p('257700') },
  { name: 'pipe-handling', url: u('1574757987642-5755f0839101') },
  { name: 'plant-night', url: p('3855962'), widths: [768, 1280, 1920, 2560] },
  { name: 'heavy-fabrication', url: p('2965258') },
  { name: 'drawing-review', url: p('1216589') },
  { name: 'workshop-portrait', url: p('1108101') },
  { name: 'site-team', url: u('1541888946425-d81bb19240f5') },
  { name: 'drawings', url: u('1581092160562-40aa08e78837') },
  { name: 'grinding-sparks', url: u('1504917595217-d4dc5ebe6122') },
  { name: 'welder-arc', url: p('1474993') },
];

const DEFAULT_WIDTHS = [640, 1024, 1600];

// Warm, natural, slightly desaturated grade.
const grade = (img) =>
  img
    .recomb([
      [1.06, 0.03, 0.0],
      [0.02, 1.0, 0.01],
      [0.0, 0.04, 0.84],
    ])
    .modulate({ saturation: 0.6, brightness: 0.98 })
    .gamma(1.08);

async function fetchSource(src) {
  const file = path.join(CACHE, `${src.name}.jpg`);
  try {
    await fs.access(file);
    return file;
  } catch {}
  // curl honours HTTPS_PROXY and the system CA bundle in sandboxed environments.
  execFileSync('curl', ['-sSfL', '-o', file, src.url], { stdio: 'inherit' });
  return file;
}

async function main() {
  await fs.mkdir(CACHE, { recursive: true });
  await fs.mkdir(OUT, { recursive: true });
  await fs.mkdir(path.dirname(MANIFEST), { recursive: true });
  const manifest = {};
  for (const src of SOURCES) {
    const file = await fetchSource(src);
    const meta = await sharp(file).metadata();
    const widths = (src.widths || DEFAULT_WIDTHS).filter((w) => w <= meta.width);
    for (const w of widths) {
      const base = grade(sharp(file).resize({ width: w }));
      await base.clone().avif({ quality: 48, effort: 5 }).toFile(path.join(OUT, `${src.name}-${w}.avif`));
      await base.clone().webp({ quality: 72 }).toFile(path.join(OUT, `${src.name}-${w}.webp`));
    }
    const lqip = await grade(sharp(file).resize({ width: 24 })).blur(1.2).webp({ quality: 40 }).toBuffer();
    manifest[src.name] = {
      w: meta.width,
      h: meta.height,
      widths,
      lqip: `data:image/webp;base64,${lqip.toString('base64')}`,
    };
    console.log(`✓ ${src.name} (${meta.width}×${meta.height}) → ${widths.join(', ')}`);
  }
  await fs.writeFile(MANIFEST, JSON.stringify(manifest, null, 2));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
