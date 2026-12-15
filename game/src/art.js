// Procedural canvas art for Lantern Twins. Every scene is painted by code
// from a fixed seed — no images, no fonts, no downloads — so the two panels
// are pixel-for-pixel identical except where a difference variant is on.
import { PANEL_W, PANEL_H } from "./scenes.js";

function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
function circle(c, x, y, r, fill) {
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { c.fillStyle = fill; c.fill(); }
}
function ellipse(c, x, y, rx, ry, fill) {
  c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  c.fillStyle = fill; c.fill();
}
function rect(c, x, y, w, h, fill) { c.fillStyle = fill; c.fillRect(x, y, w, h); }
function rrect(c, x, y, w, h, r, fill) {
  c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = fill; c.fill();
}
function tri(c, x1, y1, x2, y2, x3, y3, fill) {
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.lineTo(x3, y3); c.closePath();
  c.fillStyle = fill; c.fill();
}
function line(c, x1, y1, x2, y2, stroke, w = 2) {
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2);
  c.strokeStyle = stroke; c.lineWidth = w; c.stroke();
}
function sky(c, top, mid, low) {
  const g = c.createLinearGradient(0, 0, 0, PANEL_H);
  g.addColorStop(0, top); g.addColorStop(0.55, mid); g.addColorStop(1, low);
  rect(c, 0, 0, PANEL_W, PANEL_H, g);
}
function cloud(c, x, y, s, fill) {
  ellipse(c, x, y, 34 * s, 13 * s, fill);
  ellipse(c, x - 24 * s, y + 5 * s, 24 * s, 10 * s, fill);
  ellipse(c, x + 26 * s, y + 5 * s, 26 * s, 11 * s, fill);
}
function stars(c, seed, n, ymax = 180) {
  const rnd = seeded(seed);
  for (let i = 0; i < n; i++) {
    const x = rnd() * PANEL_W, y = rnd() * ymax, r = 0.8 + rnd() * 1.6;
    circle(c, x, y, r, "rgba(255,244,200,0.85)");
  }
}
function bunting(c, x1, y1, x2, y2, sag, colours, skipIndex = -1) {
  const n = 9;
  c.beginPath(); c.moveTo(x1, y1);
  c.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + sag, x2, y2);
  c.strokeStyle = "rgba(40,30,60,0.55)"; c.lineWidth = 1.6; c.stroke();
  for (let i = 0; i < n; i++) {
    if (i === skipIndex) continue;
    const t = (i + 0.5) / n;
    const x = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * ((x1 + x2) / 2) + t * t * x2;
    const y = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * (Math.max(y1, y2) + sag) + t * t * y2;
    tri(c, x - 9, y, x + 9, y, x, y + 20, colours[i % colours.length]);
  }
}
function cat(c, x, y, body, eye = "#ffd76a") {
  ellipse(c, x, y, 20, 13, body);                       // body
  circle(c, x + 16, y - 12, 11, body);                  // head
  tri(c, x + 8, y - 20, x + 13, y - 30, x + 16, y - 19, body); // ears
  tri(c, x + 18, y - 21, x + 25, y - 29, x + 26, y - 18, body);
  c.beginPath(); c.arc(x - 22, y - 4, 12, Math.PI * 0.9, Math.PI * 1.9);
  c.strokeStyle = body; c.lineWidth = 5; c.stroke();    // tail
  circle(c, x + 13, y - 13, 1.8, eye);
  circle(c, x + 20, y - 13, 1.8, eye);
}

/* ---------------- Harbor Dusk ---------------- */
function paintHarbor(c, v) {
  sky(c, "#2b2a5e", "#b5506e", "#f2a65a");
  stars(c, 11, 40, 130);
  // moon (diff: full -> crescent)
  circle(c, 90, 67, 30, "#f7ead1");
  circle(c, 80, 58, 6, "#e8d5ae"); circle(c, 102, 78, 4.5, "#e8d5ae");
  if (v.has("moon")) circle(c, 108, 58, 26, "#3a3568");
  cloud(c, 210, 58, 0.9, "rgba(70,50,100,0.55)");
  cloud(c, 400, 42, 0.7, "rgba(70,50,100,0.45)");
  // distant hills + sea
  tri(c, 0, 250, 150, 190, 320, 250, "#4a3a6b");
  tri(c, 240, 250, 420, 200, 560, 250, "#54407a");
  const sea = c.createLinearGradient(0, 250, 0, PANEL_H);
  sea.addColorStop(0, "#7a4a72"); sea.addColorStop(1, "#2e3a6e");
  rect(c, 0, 250, PANEL_W, PANEL_H - 250, sea);
  const rnd = seeded(7);
  for (let i = 0; i < 46; i++) {
    const y = 258 + rnd() * 150, x = rnd() * PANEL_W, w = 14 + rnd() * 42;
    rect(c, x, y, w, 2.4, "rgba(255,190,120,0.35)");
  }
  // harbour houses
  const houses = [
    [18, 196, 52, 58, "#e8b4a0", "#8a4a5e"], [76, 182, 46, 72, "#f2d5a7", "#7a3a52"],
    [300, 190, 50, 64, "#c9d6e8", "#5e4a7a"], [356, 178, 44, 76, "#f0c8b8", "#8a4a5e"],
    [406, 196, 40, 58, "#d8e6c8", "#5e6b4a"],
  ];
  for (const [x, y, w, h, wall, roof] of houses) {
    rect(c, x, y, w, h, wall);
    tri(c, x - 4, y, x + w + 4, y, x + w / 2, y - 24, roof);
    for (let r = 0; r < 2; r++) for (let col = 0; col < 2; col++)
      rect(c, x + 8 + col * (w / 2), y + 12 + r * 26, 11, 14, "#ffe9a8");
  }
  // lit window diff on the house at x=356 (window centre ~372,246)
  rect(c, 364, 238, 16, 18, v.has("window") ? "#fff3b0" : "#5a5470");
  if (v.has("window")) { circle(c, 372, 247, 17, "rgba(255,230,140,0.35)"); rect(c, 364, 238, 16, 18, "#fff3b0"); }
  // lighthouse (lamp diff)
  tri(c, 448, 254, 498, 254, 488, 128, "#e8e2d5");
  tri(c, 455, 214, 491, 214, 488, 186, "#c94f5e");
  tri(c, 462, 162, 484, 162, 482, 140, "#c94f5e");
  rect(c, 458, 108, 30, 24, "#3a3454");
  circle(c, 473, 99, 13, v.has("lamp") ? "#4a4664" : "#ffe98a");
  if (!v.has("lamp")) {
    tri(c, 473, 99, 372, 70, 372, 128, "rgba(255,233,138,0.20)");
    circle(c, 473, 99, 20, "rgba(255,233,138,0.30)"); circle(c, 473, 99, 9, "#fff6c0");
  }
  tri(c, 452, 110, 494, 110, 473, 82, "#8a3a4e");
  // bunting between poles (flag diff: middle flag missing)
  line(c, 128, 96, 128, 200, "#3a3454", 4); line(c, 448, 96, 448, 200, "#3a3454", 4);
  bunting(c, 128, 100, 448, 100, 52, ["#ff8a7a", "#ffd76a", "#7ad6c2", "#8ab6ff"], v.has("flag") ? 4 : -1);
  // big sailboat (sail diff)
  line(c, 168, 150, 168, 262, "#4a3428", 4);
  tri(c, 172, 156, 172, 252, 226, 252, v.has("sail") ? "#ff7a6e" : "#f7ead1");
  tri(c, 164, 168, 164, 252, 122, 252, v.has("sail") ? "#f7ead1" : "#ffd76a");
  tri(c, 112, 262, 232, 262, 214, 288, "#8a4a3a");
  rect(c, 112, 258, 120, 7, "#6e3a2e");
  circle(c, 150, 274, 5, "#ffd76a"); circle(c, 178, 274, 5, "#ffd76a"); circle(c, 204, 274, 5, "#ffd76a");
  // small boats
  for (const [x, y, s, col] of [[268, 300, 0.55, "#7ad6c2"], [60, 300, 0.45, "#8ab6ff"]]) {
    line(c, x, y - 62 * s, x, y, "#4a3428", 3);
    tri(c, x + 3, y - 58 * s, x + 3, y - 4, x + 40 * s, y - 4, col);
    tri(c, x - 34 * s, y, x + 44 * s, y, x + 32 * s, y + 16 * s, "#6e4a3a");
  }
  // dock + cat (cat diff)
  rect(c, 0, 348, 190, 14, "#6e4a34");
  for (let i = 0; i < 6; i++) rect(c, 8 + i * 32, 362, 8, 34, "#54382a");
  rect(c, 118, 318, 30, 30, "#a06a42"); rect(c, 126, 296, 24, 24, "#b57a4e");
  cat(c, 62, 338, v.has("cat") ? "#23202e" : "#e8913a");
  // buoy (stripe diff)
  ellipse(c, 403, 356, 20, 8, "rgba(255,255,255,0.25)");
  tri(c, 388, 352, 418, 352, 403, 322, "#e85a4e");
  if (!v.has("buoy")) rect(c, 394, 336, 18, 7, "#f7ead1");
  circle(c, 403, 320, 5, "#ffd76a");
}

/* ---------------- Market Morning ---------------- */
function stall(c, x, y, w, awningA, awningB, goods) {
  rect(c, x, y + 46, w, 74, "#a06a42");
  rect(c, x - 4, y + 40, w + 8, 10, "#7a4e2e");
  for (let i = 0; i < 6; i++) {
    const sx = x - 8 + i * ((w + 16) / 6);
    tri(c, sx, y + 40, sx + (w + 16) / 6, y + 40, sx + (w + 16) / 12, y, i % 2 ? awningA : awningB);
  }
  line(c, x + 4, y + 40, x + 4, y + 120, "#6e4526", 4);
  line(c, x + w - 4, y + 40, x + w - 4, y + 120, "#6e4526", 4);
  goods(c, x, y);
}
function fruitPile(c, x, y, col, col2) {
  const pts = [[0, 0], [16, 0], [32, 0], [8, -13], [24, -13], [16, -25]];
  for (const [dx, dy] of pts) { circle(c, x + dx, y + dy, 10, col); circle(c, x + dx - 3, y + dy - 3, 3, col2); }
}
function shopper(c, x, y, coat, skin, hat) {
  circle(c, x, y - 44, 11, skin);
  if (hat) { rect(c, x - 10, y - 78, 20, 26, "#3a3454"); rect(c, x - 16, y - 54, 32, 5, "#3a3454"); }
  else { c.beginPath(); c.arc(x, y - 47, 11, Math.PI, 0); c.fillStyle = "#5a3a2a"; c.fill(); }
  rrect(c, x - 13, y - 34, 26, 44, 9, coat);
  line(c, x - 6, y + 10, x - 8, y + 34, "#3a3454", 6);
  line(c, x + 6, y + 10, x + 9, y + 34, "#3a3454", 6);
  line(c, x + 12, y - 24, x + 24, y - 6, coat, 6);
}
function paintMarket(c, v) {
  sky(c, "#8ec9e8", "#cdeef2", "#fdf0d0");
  circle(c, 512, 46, 24, "#fff3b0"); circle(c, 512, 46, 32, "rgba(255,243,176,0.35)");
  cloud(c, 150, 44, 0.8, "rgba(255,255,255,0.9)");
  cloud(c, 380, 66, 0.6, "rgba(255,255,255,0.8)");
  if (v.has("balloon")) {
    ellipse(c, 322, 52, 17, 21, "#e85a8a");
    tri(c, 316, 72, 328, 72, 322, 80, "#c94f76");
    c.beginPath(); c.moveTo(322, 80); c.quadraticCurveTo(314, 96, 322, 110);
    c.strokeStyle = "#7a5a6e"; c.lineWidth = 1.6; c.stroke();
  }
  // rooftops + clock tower (clock diff)
  rect(c, 430, 96, 130, 90, "#e8c8a8"); tri(c, 422, 98, 568, 98, 495, 58, "#b5504e");
  if (v.has("bird")) {
    ellipse(c, 493, 64, 11, 8, "#3a6ea8"); circle(c, 503, 57, 6, "#3a6ea8");
    tri(c, 508, 57, 518, 60, 508, 63, "#f2a65a"); circle(c, 504, 56, 1.6, "#fff");
    line(c, 490, 71, 490, 78, "#f2a65a", 2); line(c, 497, 71, 497, 78, "#f2a65a", 2);
  }
  rect(c, 12, 108, 46, 120, "#d8b490"); tri(c, 6, 110, 64, 110, 35, 72, "#8a5a7a");
  circle(c, 35, 126, 17, "#fdf6e0");
  c.beginPath(); c.arc(35, 126, 17, 0, Math.PI * 2); c.strokeStyle = "#7a5a3a"; c.lineWidth = 3; c.stroke();
  const hourAngle = v.has("clock") ? -Math.PI / 2 + (10 / 12) * Math.PI * 2 : -Math.PI / 2 + (9 / 12) * Math.PI * 2;
  line(c, 35, 126, 35 + Math.cos(hourAngle) * 10, 126 + Math.sin(hourAngle) * 10, "#3a3454", 3);
  line(c, 35, 126, 35, 114, "#3a3454", 2.4);
  // ground
  rect(c, 0, 330, PANEL_W, 90, "#e8d5ae");
  const rnd = seeded(21);
  for (let i = 0; i < 30; i++) rect(c, rnd() * PANEL_W, 338 + rnd() * 74, 22, 3, "rgba(180,150,100,0.5)");
  // lantern string (lantern diff: second lantern)
  c.beginPath(); c.moveTo(60, 66); c.quadraticCurveTo(280, 118, 500, 62);
  c.strokeStyle = "rgba(90,60,40,0.6)"; c.lineWidth = 1.8; c.stroke();
  const lanternCols = ["#e85a4e", "#ffd76a", "#7ad6c2", "#ff9ec4", "#8ab6ff", "#ffb35c"];
  for (let i = 0; i < 6; i++) {
    const t = (i + 0.5) / 6;
    const x = (1 - t) * (1 - t) * 60 + 2 * (1 - t) * t * 280 + t * t * 500;
    const y = (1 - t) * (1 - t) * 66 + 2 * (1 - t) * t * 118 + t * t * 62;
    const col = i === 1 && v.has("lantern") ? "#b57ae8" : lanternCols[i];
    line(c, x, y, x, y + 8, "#7a5a3a", 2);
    ellipse(c, x, y + 22, 13, 15, col);
    rect(c, x - 6, y + 6, 12, 4, "#7a5a3a"); rect(c, x - 6, y + 34, 12, 4, "#7a5a3a");
    line(c, x, y + 38, x, y + 48, "#c94f5e", 2.4);
  }
  // stalls (awning diff on middle, fruit diff on left)
  stall(c, 36, 196, 124, "#e85a4e", "#fdf6e0", (cc, x, y) => {
    fruitPile(cc, x + 26, y + 84, v.has("apples") ? "#f28a2e" : "#d83a3a", "rgba(255,255,255,0.55)");
    fruitPile(cc, x + 82, y + 84, "#8ac94e", "rgba(255,255,255,0.5)");
  });
  stall(c, 216, 186, 130, v.has("awning") ? "#3a9ea8" : "#f2a65a", v.has("awning") ? "#fdf6e0" : "#3a9ea8", (cc, x, y) => {
    for (let i = 0; i < 4; i++) rrect(cc, x + 12 + i * 28, y + 58, 20, 26, 4, ["#e8c86a", "#d89a4e", "#f2d58a", "#c98a3e"][i]);
    fruitPile(cc, x + 46, y + 92, "#b57ae8", "rgba(255,255,255,0.5)");
  });
  stall(c, 398, 196, 124, "#7a5ac9", "#fdf6e0", (cc, x, y) => {
    fruitPile(cc, x + 28, y + 84, "#ffd76a", "rgba(255,255,255,0.6)");
    fruitPile(cc, x + 84, y + 84, "#ff9ec4", "rgba(255,255,255,0.55)");
  });
  // hanging sign with star (sign diff) at ~367,197
  line(c, 352, 168, 382, 168, "#6e4526", 3);
  rrect(c, 348, 182, 38, 30, 5, "#fdf6e0");
  c.beginPath(); c.roundRect(348, 182, 38, 30, 5); c.strokeStyle = "#a06a42"; c.lineWidth = 2.4; c.stroke();
  if (!v.has("sign")) {
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 5 : 11;
      const px = 367 + Math.cos(a) * r, py = 197 + Math.sin(a) * r;
      i ? c.lineTo(px, py) : c.moveTo(px, py);
    }
    c.closePath(); c.fillStyle = "#f2a65a"; c.fill();
  }
  // shoppers (hat diff)
  shopper(c, 196, 330, "#3a9ea8", "#f2c49b", false);
  shopper(c, 448, 288, "#c94f76", "#c98a5e", v.has("hat"));
  shopper(c, 96, 356, "#5a7ac9", "#f2c49b", false);
  // basket (bread diff) at ~213,357
  tri(c, 190, 344, 236, 344, 228, 378, "#b57a4e");
  rect(c, 188, 340, 50, 8, "#8a5a34");
  if (v.has("basket")) {
    ellipse(c, 202, 336, 13, 8, "#e8b46a"); ellipse(c, 222, 334, 13, 8, "#d89a4e");
    line(c, 196, 332, 202, 338, "#b57a34", 2); line(c, 216, 330, 222, 336, "#a06a2e", 2);
  } else {
    circle(c, 202, 336, 8, "#d83a3a"); circle(c, 220, 334, 8, "#8ac94e");
  }
}

/* ---------------- Moonlit Garden ---------------- */
function paintGarden(c, v) {
  sky(c, "#141a3e", "#2a3468", "#3e4a7a");
  stars(c, 33, 90, 230);
  // moon (face diff)
  circle(c, 45, 50, 26, "#f7ead1"); circle(c, 45, 50, 34, "rgba(247,234,209,0.18)");
  if (v.has("moon2")) {
    c.beginPath(); c.arc(36, 46, 4, Math.PI * 0.15, Math.PI * 0.85); c.strokeStyle = "#8a7a5a"; c.lineWidth = 2.2; c.stroke();
    c.beginPath(); c.arc(54, 46, 4, Math.PI * 0.15, Math.PI * 0.85); c.stroke();
    c.beginPath(); c.arc(45, 56, 6, Math.PI * 0.2, Math.PI * 0.8); c.stroke();
    circle(c, 32, 56, 4, "rgba(255,160,160,0.7)"); circle(c, 58, 56, 4, "rgba(255,160,160,0.7)");
  } else { circle(c, 36, 42, 5, "#e8d5ae"); circle(c, 56, 60, 4, "#e8d5ae"); }
  // star triangle diff
  if (v.has("stars")) {
    for (const [x, y] of [[291, 34], [268, 70], [314, 70]]) {
      circle(c, x, y, 5, "#fff3b0"); circle(c, x, y, 10, "rgba(255,243,176,0.35)");
    }
    line(c, 291, 34, 268, 70, "rgba(255,243,176,0.5)", 1.6);
    line(c, 268, 70, 314, 70, "rgba(255,243,176,0.5)", 1.6);
    line(c, 314, 70, 291, 34, "rgba(255,243,176,0.5)", 1.6);
  }
  cloud(c, 190, 52, 0.8, "rgba(40,48,96,0.8)");
  cloud(c, 470, 40, 0.65, "rgba(40,48,96,0.7)");
  // ground + path
  rect(c, 0, 300, PANEL_W, 120, "#24402e");
  ellipse(c, 280, 420, 340, 60, "#2c4e36");
  tri(c, 128, 420, 196, 420, 150, 306, "#8a7a5e");
  // cottage (door diff, window-cat diff, smoke diff)
  rect(c, 52, 196, 150, 112, "#e8dcc4");
  tri(c, 40, 200, 214, 200, 127, 128, "#7a4a5e");
  rect(c, 172, 140, 22, 44, "#a08a7a");
  const smokeDir = v.has("smoke") ? -1 : 1;
  for (let i = 0; i < 4; i++)
    circle(c, 183 + smokeDir * i * 13, 128 - i * 17, 8 + i * 3.4, "rgba(220,225,245,0.55)");
  rrect(c, 96, 238, 34, 70, 14, v.has("door") ? "#3a9ea8" : "#c94f5e");
  circle(c, 122, 274, 3.4, "#ffd76a");
  rect(c, 62, 182, 30, 34, "#ffe9a8");
  c.beginPath(); c.rect(62, 182, 30, 34); c.strokeStyle = "#7a5a3a"; c.lineWidth = 3; c.stroke();
  line(c, 77, 182, 77, 216, "#7a5a3a", 2.4);
  if (v.has("windowcat")) cat(c, 70, 206, "#2a2438", "#ffe9a8");
  rect(c, 152, 222, 34, 30, "#ffe9a8");
  c.beginPath(); c.rect(152, 222, 34, 30); c.strokeStyle = "#7a5a3a"; c.lineWidth = 3; c.stroke();
  // fence (plank diff)
  for (let i = 0; i < 9; i++) {
    if (v.has("fence") && i === 4) continue;
    const x = 224 + i * 17;
    rect(c, x, 262, 11, 42, "#c9b490"); tri(c, x, 262, x + 11, 262, x + 5.5, 252, "#c9b490");
  }
  rect(c, 220, 274, 158, 6, "#b09a76"); rect(c, 220, 292, 158, 6, "#b09a76");
  // great tree + owl (owl diff) + swing (cushion diff)
  c.beginPath(); c.moveTo(452, 330); c.quadraticCurveTo(446, 240, 430, 180);
  c.lineTo(452, 176); c.quadraticCurveTo(466, 240, 474, 330); c.closePath();
  c.fillStyle = "#4e3826"; c.fill();
  line(c, 448, 210, 392, 160, "#4e3826", 11); line(c, 456, 200, 512, 150, "#4e3826", 10);
  for (const [x, y, r, col] of [[420, 128, 56, "#2e5e3e"], [478, 112, 50, "#35704a"], [448, 84, 48, "#2a5638"], [392, 158, 36, "#35704a"], [508, 152, 34, "#2e5e3e"]])
    circle(c, x, y, r, col);
  const rnd = seeded(5);
  for (let i = 0; i < 26; i++) circle(c, 380 + rnd() * 150, 60 + rnd() * 120, 3.4, "rgba(140,220,150,0.35)");
  // owl on branch ~417,126
  ellipse(c, 417, 132, 15, 18, "#8a6a4a");
  circle(c, 417, 116, 13, "#a07a54");
  tri(c, 406, 108, 410, 96, 414, 107, "#8a6a4a"); tri(c, 420, 107, 425, 96, 428, 108, "#8a6a4a");
  if (v.has("owl")) {
    circle(c, 412, 116, 5.4, "#fff"); circle(c, 423, 116, 5.4, "#fff");
    circle(c, 412, 116, 2.6, "#23202e"); circle(c, 423, 116, 2.6, "#23202e");
  } else {
    line(c, 407, 116, 417, 116, "#3a2a1a", 2.4); line(c, 418, 116, 428, 116, "#3a2a1a", 2.4);
  }
  tri(c, 414, 122, 421, 122, 417, 128, "#f2a65a");
  ellipse(c, 417, 140, 9, 10, "#c9a878");
  // swing hanging from right branch ~459,260
  line(c, 438, 168, 444, 252, "#c9b490", 2.4); line(c, 486, 158, 480, 252, "#c9b490", 2.4);
  rect(c, 436, 252, 54, 9, "#8a5a34");
  if (v.has("swing")) rrect(c, 442, 240, 42, 13, 6, "#e85a8a");
  // pond + ducks (duckling diff)
  ellipse(c, 150, 372, 128, 38, "#2a4a7a");
  ellipse(c, 150, 366, 112, 30, "#35609a");
  for (let i = 0; i < 12; i++) rect(c, 60 + rnd() * 180, 348 + rnd() * 40, 16, 2.2, "rgba(190,220,255,0.4)");
  const duck = (x, y, s, body) => {
    ellipse(c, x, y, 20 * s, 12 * s, body);
    circle(c, x + 16 * s, y - 11 * s, 9 * s, body);
    tri(c, x + 23 * s, y - 12 * s, x + 34 * s, y - 9 * s, x + 23 * s, y - 6 * s, "#f2a65a");
    circle(c, x + 18 * s, y - 13 * s, 1.8 * s, "#23202e");
    tri(c, x - 18 * s, y - 4 * s, x - 30 * s, y - 12 * s, x - 14 * s, y + 2 * s, body);
  };
  duck(118, 362, 1, "#f2ead8"); duck(196, 382, 0.8, "#d8cbb0");
  if (v.has("duck")) duck(162, 352, 0.5, "#ffd76a");
  // mushroom diff
  if (v.has("mushroom")) {
    rect(c, 308, 368, 12, 16, "#f2ead8");
    c.beginPath(); c.arc(314, 368, 19, Math.PI, 0); c.fillStyle = "#d83a4e"; c.fill();
    circle(c, 304, 358, 3.4, "#fff"); circle(c, 318, 352, 4, "#fff"); circle(c, 326, 362, 2.8, "#fff");
  } else {
    for (let i = 0; i < 5; i++) line(c, 300 + i * 7, 384, 298 + i * 8, 366, "#3e7a4a", 3);
  }
  // flowers + fireflies (ring diff)
  const cols = ["#ff9ec4", "#ffd76a", "#b57ae8", "#ff8a7a"];
  for (let i = 0; i < 22; i++) {
    const x = 16 + rnd() * 528, y = 318 + rnd() * 88;
    if (y > 340 && x < 280) continue;
    circle(c, x, y, 3.6, cols[i % 4]); circle(c, x, y, 1.5, "#fff3b0");
  }
  if (v.has("firefly")) {
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2;
      const x = 364 + Math.cos(a) * 26, y = 202 + Math.sin(a) * 20;
      circle(c, x, y, 7, "rgba(255,240,140,0.30)"); circle(c, x, y, 3, "#fff0a0");
    }
  } else {
    for (let i = 0; i < 9; i++) {
      const x = 320 + rnd() * 120, y = 170 + rnd() * 80;
      circle(c, x, y, 6, "rgba(255,240,140,0.25)"); circle(c, x, y, 2.6, "#fff0a0");
    }
  }
}

const PAINTERS = { harbor: paintHarbor, market: paintMarket, garden: paintGarden };

// Paint one panel. `variantIds` is a Set of difference ids switched on.
export function paintScene(ctx, scene, variantIds) {
  ctx.save();
  ctx.clearRect(0, 0, PANEL_W, PANEL_H);
  PAINTERS[scene.id](ctx, variantIds);
  ctx.restore();
}
