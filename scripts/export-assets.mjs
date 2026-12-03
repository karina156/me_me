// Экспорт графики из Figma в public/assets через REST API.
// Запуск:  FIGMA_TOKEN=xxxx node scripts/export-assets.mjs
// Токен: Figma → Settings → Security → Personal access tokens (scope: file_content:read)
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const FILE_KEY = 'EyPldhoDCfwAxn9MfeqTHQ';
const TOKEN = process.env.FIGMA_TOKEN;
if (!TOKEN) { console.error('Задайте FIGMA_TOKEN'); process.exit(1); }

// [папка, имя файла, node id, формат, масштаб]
const A = [];
const add = (dir, name, id, fmt = 'png', scale = 1) => A.push({ dir, name, id, fmt, scale });

// Слои персонажа (966×1289, прозрачные) — 8 комбинаций глаза/нос/рот
add('character', 'character_normal', '1:14');
add('character', 'character_magic_eyes', '1:22');
add('character', 'character_big_nose', '1:25');
add('character', 'character_expressive_face', '1:28');
add('character', 'character_keyboard_mouth', '1:9');
add('character', 'character_magic_eyes_keyboard', '1:47');
add('character', 'character_big_nose_keyboard', '1:49');
add('character', 'character_full_effect', '1:54');
// Фоны
['1:2', '1:3', '1:4', '1:5'].forEach((id, i) => add('backgrounds', `background_purple_0${i + 1}`, id, 'jpg'));
// Эффекты
const fx = {
  ladybug_01: '1:55', ladybug_02: '1:70', ladybug_03: '1:73',
  sound_wave_yellow: '1:56', sound_wave_pink: '1:57', sound_wave_purple: '1:58',
  bead_pink: '1:59', bead_yellow: '1:60', bead_cyan: '1:61', bead_purple: '1:62', bead_orange: '1:63', bead_blue: '1:64',
  heart_orange: '1:65', heart_pink: '1:66', heart_cyan: '1:67', heart_yellow: '1:68', heart_purple: '1:69',
  star_yellow: '1:71', star_pink: '1:72',
  music_note_yellow: '1:74', music_note_pink: '1:75', music_note_blue: '1:76', music_note_purple: '1:77',
};
for (const [n, id] of Object.entries(fx)) add('effects', `effect_${n}`, id, 'png', 0.5);
// Панель управления
const ctl = {
  sound_toggle_on: '1:29', sound_toggle_off: '1:30', sound_toggle_hover: '1:31',
  volume_minus_default: '1:32', volume_minus_hover: '1:33', volume_minus_pressed: '1:34', volume_minus_disabled: '1:35',
  volume_plus_default: '1:36', volume_plus_hover: '1:42', volume_plus_pressed: '1:43', volume_plus_disabled: '1:44',
  volume_slider_0: '1:37', volume_slider_25: '1:38', volume_slider_50: '1:39', volume_slider_75: '1:40', volume_slider_100: '1:41',
  sound_panel_background: '1:51',
};
for (const [n, id] of Object.entries(ctl)) add('controls', n, id);

const headers = { 'X-Figma-Token': TOKEN };
// API принимает один format/scale на запрос — группируем
const groups = new Map();
for (const a of A) { const k = `${a.fmt}@${a.scale}`; (groups.get(k) ?? groups.set(k, []).get(k)).push(a); }

for (const [key, items] of groups) {
  const [fmt, scale] = key.split('@');
  const ids = items.map(i => i.id).join(',');
  const url = `https://api.figma.com/v1/images/${FILE_KEY}?ids=${encodeURIComponent(ids)}&format=${fmt}&scale=${scale}`;
  const res = await fetch(url, { headers });
  if (!res.ok) throw new Error(`Figma API ${res.status}: ${await res.text()}`);
  const { images, err } = await res.json();
  if (err) throw new Error(err);
  for (const it of items) {
    const src = images[it.id];
    if (!src) { console.warn('нет изображения для', it.name, it.id); continue; }
    const buf = Buffer.from(await (await fetch(src)).arrayBuffer());
    const out = path.join('public', 'assets', it.dir, `${it.name}.${fmt}`);
    await mkdir(path.dirname(out), { recursive: true });
    await writeFile(out, buf);
    console.log('✓', out, `${(buf.length / 1024).toFixed(0)} KB`);
  }
}
console.log('Готово.');
