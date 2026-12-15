// Level catalogue for Twin Lanterns.
// Each difference is stored in panel-normalised coordinates (0..1 across one
// picture) so hit-testing works identically on the left and right panels.
// x/y mark the centre of the changed detail, r is the forgiving click radius.
export const PANEL_W = 560;
export const PANEL_H = 430;

export const LEVELS = [
  {
    id: 'harbor',
    name: 'Harbor Dusk',
    subtitle: 'A fishing town settling into evening',
    accent: '#ffb35c',
    par: 75,
    diffs: [
      { id: 'sun', label: 'The sun has swollen', x: 438 / 560, y: 92 / 430, r: 0.085 },
      { id: 'gull', label: 'An extra gull joined the flock', x: 318 / 560, y: 66 / 430, r: 0.055 },
      { id: 'chimney', label: 'A chimney vanished', x: 92 / 560, y: 168 / 430, r: 0.06 },
      { id: 'lamp', label: 'The lighthouse lamp went dark', x: 494 / 560, y: 150 / 430, r: 0.06 },
      { id: 'awning', label: 'The cafe awning changed colour', x: 352 / 560, y: 238 / 430, r: 0.07 },
      { id: 'sail', label: 'The sail changed colour', x: 176 / 560, y: 300 / 430, r: 0.075 },
    ],
  },
  {
    id: 'market',
    name: 'Lantern Night Market',
    subtitle: 'Steam, silk and a hundred small lights',
    accent: '#ff7a6b',
    par: 85,
    diffs: [
      { id: 'biglantern', label: 'The great lantern turned gold', x: 104 / 560, y: 104 / 430, r: 0.085 },
      { id: 'string', label: 'A lantern on the string is missing', x: 402 / 560, y: 82 / 430, r: 0.055 },
      { id: 'sign', label: 'The noodle sign changed its emblem', x: 300 / 560, y: 150 / 430, r: 0.065 },
      { id: 'cat', label: 'The roof cat slipped away', x: 466 / 560, y: 168 / 430, r: 0.06 },
      { id: 'awning2', label: 'The stall awning changed colour', x: 196 / 560, y: 244 / 430, r: 0.075 },
      { id: 'steamers', label: 'A steamer basket is missing', x: 84 / 560, y: 316 / 430, r: 0.065 },
    ],
  },
  {
    id: 'snow',
    name: 'Snowpeak Camp',
    subtitle: 'One quiet night above the tree line',
    accent: '#8fd0ff',
    par: 85,
    diffs: [
      { id: 'moon', label: 'The moon filled out', x: 476 / 560, y: 68 / 430, r: 0.07 },
      { id: 'flag', label: 'The summit flag changed colour', x: 112 / 560, y: 118 / 430, r: 0.06 },
      { id: 'pine', label: 'A pine tree appeared', x: 316 / 560, y: 238 / 430, r: 0.065 },
      { id: 'tent', label: 'The tent changed colour', x: 164 / 560, y: 306 / 430, r: 0.085 },
      { id: 'fire', label: 'The campfire shrank', x: 272 / 560, y: 348 / 430, r: 0.065 },
      { id: 'snowman', label: 'The snowman lost its scarf', x: 414 / 560, y: 308 / 430, r: 0.07 },
    ],
  },
  {
    id: 'garden',
    name: 'Autumn Garden',
    subtitle: 'Last picnic of the year',
    accent: '#ffc46b',
    par: 95,
    diffs: [
      { id: 'kite', label: 'The kite drifted sideways', x: 378 / 560, y: 76 / 430, r: 0.09 },
      { id: 'canopy', label: 'A branch turned crimson', x: 118 / 560, y: 128 / 430, r: 0.085 },
      { id: 'lantern', label: 'The garden lantern went dark', x: 492 / 560, y: 214 / 430, r: 0.06 },
      { id: 'duck', label: 'A duck left the pond', x: 452 / 560, y: 358 / 430, r: 0.065 },
      { id: 'cushion', label: 'The bench cushion changed colour', x: 196 / 560, y: 292 / 430, r: 0.065 },
      { id: 'pumpkins', label: 'A pumpkin rolled away', x: 96 / 560, y: 344 / 430, r: 0.065 },
      { id: 'mushroom', label: 'A mushroom sprouted', x: 172 / 560, y: 384 / 430, r: 0.055 },
    ],
  },
];
