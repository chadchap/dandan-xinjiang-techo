#!/usr/bin/env node
/**
 * Builds a single self-contained interactive preview HTML artifact from the decoupled
 * multi-file project, preserving explicit <script id="CHARACTER_DATA" type="application/json">
 * decoupling while inlining optimized local images as data URIs for 100% offline preview.
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const ROOT = '/home/antigravity/dandan-xinjiang-techo';
const OUT_FILE =
  process.argv[2] ||
  '/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/70921070-e665-464b-9413-4159d8f99c19/dandan-xinjiang-techo.html';

function toDataUri(relPath) {
  const absPath = path.join(ROOT, relPath.replace(/^\.\//, ''));
  const ext = path.extname(absPath).toLowerCase();
  const mime = ext === '.png' ? 'image/png' : 'image/jpeg';
  // Use python PIL if available to lightly compress large >300KB PNG/JPG copies for fast standalone preview
  const buf = fs.readFileSync(absPath);
  if (buf.length > 350000) {
    try {
      const py = `
import io, sys, base64
from PIL import Image
im = Image.open(sys.argv[1]).convert('RGB')
im.thumbnail((840, 1120))
out = io.BytesIO()
im.save(out, format='JPEG', quality=82, optimize=True)
sys.stdout.write('data:image/jpeg;base64,' + base64.b64encode(out.getvalue()).decode('ascii'))
`;
      return execFileSync('python3', ['-c', py, absPath], { encoding: 'utf8', maxBuffer: 10 * 1024 * 1024 });
    } catch (_err) {
      // Fallback to raw buffer
    }
  }
  return `data:${mime};base64,${buf.toString('base64')}`;
}

const charData = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/character-data.json'), 'utf8'));
const diaryData = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/diary-day5.json'), 'utf8'));

// Inline relative ./assets/... references inside the standalone JSON payload
charData.immutable_dna.canon_fallback_image = toDataUri(charData.immutable_dna.canon_fallback_image);
charData.immutable_dna.canon_reference_sheets = charData.immutable_dna.canon_reference_sheets.map((s) => ({
  ...s,
  src: s.src.startsWith('./assets/') ? toDataUri(s.src) : s.src
}));
charData.revisions = charData.revisions.map((r) => ({
  ...r,
  portrait_url: r.portrait_url && r.portrait_url.startsWith('./assets/') ? toDataUri(r.portrait_url) : r.portrait_url
}));
diaryData.entries = diaryData.entries.map((e) => ({
  ...e,
  photo: e.photo
    ? {
        ...e.photo,
        src: e.photo.src.startsWith('./assets/') ? toDataUri(e.photo.src) : e.photo.src
      }
    : undefined
}));

const htmlShell = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(ROOT, 'css/techo.css'), 'utf8');
const chibiJs = fs.readFileSync(path.join(ROOT, 'js/chibi-renderer.js'), 'utf8');
const engineJs = fs.readFileSync(path.join(ROOT, 'js/character-engine.js'), 'utf8');
const appJs = fs.readFileSync(path.join(ROOT, 'js/app.js'), 'utf8');

const safeJson = (obj) => JSON.stringify(obj, null, 2).replace(/<\/script>/gi, '<\\/script>');

const standalone = htmlShell
  .replace('<link rel="stylesheet" href="./css/techo.css" />', `<style>\n${css}\n</style>`)
  .replace(
    '<script src="./js/chibi-renderer.js"></script>\n  <script src="./js/character-engine.js"></script>\n  <script src="./js/app.js"></script>',
    `<!-- Pure Decoupled JSON Data Blocks (Edit JSON only to update character/revisions without touching UI code) -->
  <script id="CHARACTER_DATA" type="application/json">\n${safeJson(charData)}\n</script>
  <script id="DIARY_DATA" type="application/json">\n${safeJson(diaryData)}\n</script>
  <script>\n${chibiJs}\n</script>
  <script>\n${engineJs}\n</script>
  <script>\n${appJs}\n</script>`
  );

fs.writeFileSync(OUT_FILE, standalone, 'utf8');
const stats = fs.statSync(OUT_FILE);
console.log(`Built standalone preview: ${OUT_FILE} (${(stats.size / 1024).toFixed(1)} KB)`);
