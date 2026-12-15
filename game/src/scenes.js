// Scene catalogue for Lantern Twins.
// Each scene is painted twice from the same code: the left panel with no
// variants, the right panel with every difference switched on. A difference
// knows where it lives (normalised 0..1 coordinates), how generous its click
// ring is, and a plain-words label shown when it is found.
export const PANEL_W = 560;
export const PANEL_H = 420;

export const SCENES = [
  {
    id: "harbor",
    name: "Harbor Dusk",
    tagline: "Sailboats, harbour houses, bunting — and one very smug dock cat.",
    par: 150,
    differences: [
      { id: "sail", x: 0.30, y: 0.52, r: 0.085, label: "The big sail changed colour" },
      { id: "lamp", x: 0.845, y: 0.235, r: 0.055, label: "The lighthouse lamp went dark" },
      { id: "cat", x: 0.135, y: 0.80, r: 0.060, label: "The dock cat turned black" },
      { id: "moon", x: 0.16, y: 0.16, r: 0.070, label: "The full moon became a crescent" },
      { id: "flag", x: 0.565, y: 0.30, r: 0.055, label: "A bunting flag vanished" },
      { id: "window", x: 0.665, y: 0.585, r: 0.050, label: "A harbour window lit up" },
      { id: "buoy", x: 0.72, y: 0.83, r: 0.055, label: "The buoy lost its stripe" },
    ],
  },
  {
    id: "market",
    name: "Market Morning",
    tagline: "Striped stalls, paper lanterns, fruit piles and early shoppers.",
    par: 180,
    differences: [
      { id: "lantern", x: 0.22, y: 0.20, r: 0.055, label: "A paper lantern changed colour" },
      { id: "awning", x: 0.50, y: 0.34, r: 0.075, label: "The middle awning swapped its stripes" },
      { id: "apples", x: 0.175, y: 0.66, r: 0.060, label: "The apples became oranges" },
      { id: "hat", x: 0.80, y: 0.55, r: 0.055, label: "A shopper gained a tall hat" },
      { id: "sign", x: 0.655, y: 0.47, r: 0.050, label: "The stall sign lost its star" },
      { id: "bird", x: 0.88, y: 0.16, r: 0.050, label: "A bird landed on the roof" },
      { id: "basket", x: 0.38, y: 0.85, r: 0.055, label: "The basket filled with bread" },
      { id: "clock", x: 0.06, y: 0.30, r: 0.050, label: "The tower clock jumped an hour" },
      { id: "balloon", x: 0.575, y: 0.14, r: 0.055, label: "A balloon drifted into view" },
    ],
  },
  {
    id: "garden",
    name: "Moonlit Garden",
    tagline: "A cottage, a great tree with an owl and a swing, a duck pond, fireflies.",
    par: 220,
    differences: [
      { id: "owl", x: 0.745, y: 0.30, r: 0.055, label: "The owl opened both eyes" },
      { id: "swing", x: 0.82, y: 0.62, r: 0.060, label: "A cushion appeared on the swing" },
      { id: "duck", x: 0.30, y: 0.83, r: 0.055, label: "A duckling joined the pond" },
      { id: "door", x: 0.20, y: 0.60, r: 0.055, label: "The cottage door changed colour" },
      { id: "smoke", x: 0.335, y: 0.24, r: 0.055, label: "The chimney smoke curled the other way" },
      { id: "stars", x: 0.52, y: 0.13, r: 0.060, label: "Three stars formed a triangle" },
      { id: "mushroom", x: 0.56, y: 0.88, r: 0.050, label: "A spotted mushroom sprouted" },
      { id: "windowcat", x: 0.135, y: 0.47, r: 0.050, label: "A cat silhouette filled the window" },
      { id: "fence", x: 0.46, y: 0.66, r: 0.050, label: "A fence plank went missing" },
      { id: "firefly", x: 0.65, y: 0.48, r: 0.050, label: "The fireflies spelled a ring" },
      { id: "moon2", x: 0.08, y: 0.12, r: 0.060, label: "The moon grew a sleepy face" },
    ],
  },
];

export function sceneByIndex(index) {
  return SCENES[((index % SCENES.length) + SCENES.length) % SCENES.length];
}
