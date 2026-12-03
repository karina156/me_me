// Геометрия берётся из Figma (координаты в единицах макета).
export const STAGE = { w: 2427.9384765625, h: 1366.44140625 };
export const LAYER = { x: 698.5065307617188, y: 38.955078125, w: 966.3984375, h: 1288.53125 };

// 8 прозрачных слоёв персонажа = все комбинации (глаза, нос, рот). Каждый слой — того же размера.
// x — положение слоя в макете (у character_normal оно на 3 ед. левее) → без сдвига при переключении.
export const LAYERS = {
  '':    { file: 'character_normal', x: 695.27099609375 },
  E:     { file: 'character_magic_eyes', x: LAYER.x },
  N:     { file: 'character_big_nose', x: LAYER.x },
  EN:    { file: 'character_expressive_face', x: LAYER.x },
  M:     { file: 'character_keyboard_mouth', x: LAYER.x },
  EM:    { file: 'character_magic_eyes_keyboard', x: LAYER.x },
  NM:    { file: 'character_big_nose_keyboard', x: LAYER.x },
  ENM:   { file: 'character_full_effect', x: LAYER.x },
};
export const layerKey = ({ eyes, nose, mouthOpen }) => `${eyes ? 'E' : ''}${nose ? 'N' : ''}${mouthOpen ? 'M' : ''}`;

// Интерактивные зоны в пикселях слоя персонажа (966×1289). Калибруются флагом ?debug.
export const HOTSPOTS = {
  eyeL:    { x: 195, y: 385, w: 190, h: 85 },
  eyeR:    { x: 545, y: 380, w: 250, h: 85 },
  lashesL: { x: 150, y: 320, w: 250, h: 175 },
  lashesR: { x: 535, y: 310, w: 290, h: 185 },
  nose:    { x: 385, y: 375, w: 160, h: 200 },
  cheekL:  { x: 160, y: 497, w: 185, h: 85 },
  cheekR:  { x: 605, y: 497, w: 190, h: 85 },
  mouthClosed: { x: 280, y: 700, w: 437, h: 162 },
  mouthOpen:   { x: 150, y: 575, w: 640, h: 440 },
};
// Зубы: 0–4 верхний ряд (C5 D5 E5 G5 A5), 5–9 нижний (C4 D4 E4 G4 A4)
export const TEETH_RECTS = [
  ...[275, 395, 515, 635, 722].map((cx, i) => ({ x: cx - 52, y: i === 3 || i === 4 ? 655 : 660, w: 104, h: 142 })),
  ...[255, 345, 435, 530, 640].map((cx) => ({ x: cx - 48, y: 815, w: 96, h: 128 })),
];

export const BACKGROUNDS = ['background_purple_01', 'background_purple_02', 'background_purple_03', 'background_purple_04'];
