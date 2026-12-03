// Реальные имена файлов совпадают с именами слоёв в Figma (экспорт: npm run assets).
const A = import.meta.env.BASE_URL + 'assets';
const png = (dir, name) => `${A}/${dir}/${name}.png`;

export const characterSrc = (file) => png('character', file);
export const backgroundSrc = (name) => `${A}/backgrounds/${name}.jpg`;
export const fx = (name) => png('effects', `effect_${name}`);
export const ctl = (name) => png('controls', name);

// Ширины состояний в единицах макета — чтобы hover/pressed (с обводкой) не меняли размер кнопки
export const BUTTONS = {
  mute: { default: ['sound_toggle_on', 161.7], muted: ['sound_toggle_off', 161.7], hover: ['sound_toggle_hover', 205.9] },
  minus: { default: ['volume_minus_default', 134.6], hover: ['volume_minus_hover', 185.3], pressed: ['volume_minus_pressed', 140.4], disabled: ['volume_minus_disabled', 133.7] },
  plus: { default: ['volume_plus_default', 141.2], hover: ['volume_plus_hover', 184.3], pressed: ['volume_plus_pressed', 147.8], disabled: ['volume_plus_disabled', 147.8] },
};
export const SLIDER_LEVELS = [0, 25, 50, 75, 100];
export const PANEL = { name: 'sound_panel_background', w: 763.9, h: 254.6 };
