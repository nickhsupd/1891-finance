#!/usr/bin/env node
/*
 * Regenerate the downloadable deck PDF — kept small automatically.
 *
 * The deck uses high-resolution source photos. A naive `slidev export` embeds
 * them at full resolution on every page (we once produced a 59 MB PDF). This
 * script first caps every raster image in public/ at MAX px on the long side and
 * re-encodes at QUALITY (idempotent — already-small files are skipped), then runs
 * Slidev's export. The embedded images are therefore bounded no matter how large
 * the originals are.
 *
 * Deps are installed ON DEMAND (never added to package.json, so Vercel builds
 * don't pull Chromium). Run:
 *     npm i --no-save playwright-chromium sharp && npm run pdf
 * In CI this is handled by .github/workflows/pdf.yml.
 */
import { readdir, stat, writeFile } from 'node:fs/promises'
import { join, dirname, extname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawnSync } from 'node:child_process'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const PUBLIC = join(ROOT, 'public')
const MAX = 1600          // longest edge, px — plenty for a 980px-wide slide canvas
const QUALITY = 80        // JPEG / PNG quality
const SIZE_FLOOR = 1_500_000 // bytes; skip anything already under this and within MAX

let sharp
try {
  sharp = (await import('sharp')).default
} catch {
  console.error('\n[export-pdf] Missing optimizer deps. Install them on demand:')
  console.error('    npm i --no-save playwright-chromium sharp\n')
  process.exit(1)
}

console.log('[export-pdf] Optimizing source images (cap', MAX + 'px, q' + QUALITY + ')…')
for (const file of await readdir(PUBLIC)) {
  const ext = extname(file).toLowerCase()
  if (!['.jpg', '.jpeg', '.png'].includes(ext)) continue
  const path = join(PUBLIC, file)
  const meta = await sharp(path).metadata()
  const bytes = (await stat(path)).size
  if (Math.max(meta.width ?? 0, meta.height ?? 0) <= MAX && bytes < SIZE_FLOOR) continue

  let pipeline = sharp(path).resize({ width: MAX, height: MAX, fit: 'inside', withoutEnlargement: true })
  pipeline = ext === '.png'
    ? pipeline.png({ quality: QUALITY, compressionLevel: 9, palette: true })
    : pipeline.jpeg({ quality: QUALITY })
  const buf = await pipeline.toBuffer()
  await writeFile(path, buf)
  console.log('  optimized', file, '→', (buf.length / 1024).toFixed(0) + 'KB')
}

console.log('[export-pdf] Exporting PDF via Slidev…')
const res = spawnSync(
  'npx',
  ['slidev', 'export', 'slides.md', '--output', 'public/phi-psi-endowment.pdf', '--timeout', '120000'],
  { cwd: ROOT, stdio: 'inherit' }
)
process.exit(res.status ?? 0)
