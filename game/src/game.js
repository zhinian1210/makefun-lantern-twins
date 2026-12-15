// Lantern Twins — game state, input, HUD, markers, hints and scoring.
// Two panels show the same procedural scene; the right one has every
// difference switched on. Click a difference in either panel to ring it.
import { SCENES, PANEL_W, PANEL_H, sceneByIndex } from "./scenes.js";
import { paintScene } from "./art.js";
import { sound } from "./audio.js";

const $ = (id) => document.getElementById(id);
const leftCanvas = $("panel-left");
const rightCanvas = $("panel-right");
const params = new URLSearchParams(location.search);

const state = {
  sceneIndex: 0,
  found: new Set(),
  score: 0,
  hintsLeft: 3,
  hintId: null,
  hintUntil: 0,
  startedAt: performance.now(),
  penaltySeconds: 0,
  finished: false,
  finishSeconds: 0,
  combo: 0,
  wrongMarks: [], // {x, y, panel, until}
  cursor: { x: 0.5, y: 0.5, panel: "right", visible: false },
  completed: new Set(),
};

function scene() { return sceneByIndex(state.sceneIndex); }
function elapsed() {
  if (state.finished) return state.finishSeconds;
  return (performance.now() - state.startedAt) / 1000 + state.penaltySeconds;
}
function fmtTime(s) {
  const m = Math.floor(s / 60), sec = Math.floor(s % 60);
  return `${m}:${String(sec).padStart(2, "0")}`;
}
function message(text) { $("message").textContent = text; }

/* ---------- rendering ---------- */
function drawMarkers(ctx, now) {
  for (const d of scene().differences) {
    if (!state.found.has(d.id)) continue;
    const x = d.x * PANEL_W, y = d.y * PANEL_H, r = d.r * PANEL_W * 0.92;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.strokeStyle = "#ffd76a"; ctx.lineWidth = 4; ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, r + 4, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(58,42,16,0.65)"; ctx.lineWidth = 1.6; ctx.stroke();
    // little check badge at the ring's top-right
    const bx = x + r * 0.72, by = y - r * 0.72;
    ctx.beginPath(); ctx.arc(bx, by, 10, 0, Math.PI * 2);
    ctx.fillStyle = "#ffd76a"; ctx.fill();
    ctx.beginPath(); ctx.moveTo(bx - 5, by); ctx.lineTo(bx - 1.5, by + 4); ctx.lineTo(bx + 5.5, by - 4.5);
    ctx.strokeStyle = "#3a2a10"; ctx.lineWidth = 2.6; ctx.stroke();
  }
  if (state.hintId && now < state.hintUntil) {
    const d = scene().differences.find((x) => x.id === state.hintId);
    if (d) {
      const pulse = 1 + 0.18 * Math.sin(now / 130);
      ctx.beginPath();
      ctx.arc(d.x * PANEL_W, d.y * PANEL_H, d.r * PANEL_W * 1.25 * pulse, 0, Math.PI * 2);
      ctx.strokeStyle = "#7ae8ff"; ctx.lineWidth = 4;
      ctx.setLineDash([10, 7]); ctx.stroke(); ctx.setLineDash([]);
    }
  }
}
function drawWrong(ctx, panel, now) {
  for (const w of state.wrongMarks) {
    if (w.panel !== panel || now > w.until) continue;
    const fade = Math.min(1, (w.until - now) / 500);
    ctx.strokeStyle = `rgba(255,90,90,${fade})`; ctx.lineWidth = 5; ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(w.x - 13, w.y - 13); ctx.lineTo(w.x + 13, w.y + 13);
    ctx.moveTo(w.x + 13, w.y - 13); ctx.lineTo(w.x - 13, w.y + 13);
    ctx.stroke();
  }
}
function drawCursor(ctx, panel) {
  if (!state.cursor.visible || state.cursor.panel !== panel) return;
  const x = state.cursor.x * PANEL_W, y = state.cursor.y * PANEL_H;
  ctx.beginPath(); ctx.arc(x, y, 26, 0, Math.PI * 2);
  ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 3; ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y, 26, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(58,42,16,0.6)"; ctx.lineWidth = 6;
  ctx.globalCompositeOperation = "destination-over"; ctx.stroke();
  ctx.globalCompositeOperation = "source-over";
  ctx.fillStyle = "#ffffff";
  ctx.beginPath(); ctx.arc(x, y, 3, 0, Math.PI * 2); ctx.fill();
}
function render(now = performance.now()) {
  const all = new Set(scene().differences.map((d) => d.id));
  const lc = leftCanvas.getContext("2d");
  const rc = rightCanvas.getContext("2d");
  paintScene(lc, scene(), new Set());
  paintScene(rc, scene(), all);
  drawMarkers(lc, now); drawMarkers(rc, now);
  drawWrong(lc, "left", now); drawWrong(rc, "right", now);
  drawCursor(lc, "left"); drawCursor(rc, "right");
}
function syncHud() {
  const total = scene().differences.length;
  $("remaining").textContent = String(total - state.found.size);
  $("found").textContent = `${state.found.size} / ${total}`;
  $("score").textContent = String(state.score);
  $("hints").textContent = String(state.hintsLeft);
  $("time").textContent = fmtTime(elapsed());
  $("scene-tagline").textContent = `${scene().name} — ${scene().tagline}`;
  const dots = $("dots");
  dots.innerHTML = "";
  for (const d of scene().differences) {
    const s = document.createElement("span");
    if (state.found.has(d.id)) s.className = "found";
    dots.appendChild(s);
  }
  document.querySelectorAll("#scene-tabs button").forEach((b, i) => {
    b.classList.toggle("active", i === state.sceneIndex);
    b.textContent = SCENES[i].name + (state.completed.has(i) ? " ✓" : "");
  });
}

/* ---------- play ---------- */
function startScene(index, keepScore = true) {
  state.sceneIndex = ((index % SCENES.length) + SCENES.length) % SCENES.length;
  state.found = new Set();
  state.hintsLeft = 3;
  state.hintId = null;
  state.penaltySeconds = 0;
  state.startedAt = performance.now();
  state.finished = false;
  state.combo = 0;
  state.wrongMarks = [];
  if (!keepScore) state.score = 0;
  $("overlay").hidden = true;
  message(`Scene ${state.sceneIndex + 1} of ${SCENES.length}: ${scene().name}. ${scene().differences.length} differences hide between the twins.`);
  render(); syncHud();
}
function finishScene() {
  state.finishSeconds = elapsed();
  state.finished = true;
  state.completed.add(state.sceneIndex);
  const par = scene().par;
  const bonus = Math.max(0, Math.round((par - state.finishSeconds) * 2));
  state.score += bonus;
  const stars = state.finishSeconds <= par * 0.6 ? 3 : state.finishSeconds <= par ? 2 : 1;
  $("overlay-title").textContent = `${scene().name} — solved!`;
  $("overlay-stars").textContent = "★".repeat(stars) + "☆".repeat(3 - stars);
  $("overlay-text").textContent =
    `All ${scene().differences.length} differences found in ${fmtTime(state.finishSeconds)}` +
    (bonus ? ` · time bonus +${bonus}` : "") + ` · score ${state.score}`;
  $("overlay-next").textContent =
    state.completed.size >= SCENES.length ? "Play again from Harbor Dusk" : "Next scene";
  $("overlay").hidden = false;
  sound.complete();
  message("Every difference ringed in gold. Lovely hunting!");
  render(); syncHud();
}
function guess(nx, ny, panel) {
  if (state.finished) return;
  sound.unlock();
  const hit = scene().differences.find((d) =>
    !state.found.has(d.id) &&
    Math.hypot((nx - d.x) * PANEL_W, (ny - d.y) * PANEL_H) <= d.r * PANEL_W);
  if (hit) {
    state.found.add(hit.id);
    state.combo += 1;
    const comboBonus = Math.min(state.combo - 1, 5) * 10;
    state.score += 100 + comboBonus;
    if (state.hintId === hit.id) state.hintId = null;
    sound.found(state.combo);
    const left = scene().differences.length - state.found.size;
    const streak = comboBonus ? ` Streak bonus +${comboBonus}!` : "";
    message(left === 0 ? `Found: ${hit.label}.${streak}` : `Found: ${hit.label}.${streak} ${left} still to find.`);
    render(); syncHud();
    if (left === 0) finishScene();
  } else {
    const already = scene().differences.some((d) =>
      state.found.has(d.id) &&
      Math.hypot((nx - d.x) * PANEL_W, (ny - d.y) * PANEL_H) <= d.r * PANEL_W);
    if (already) { message("That one is already ringed — keep hunting."); return; }
    state.combo = 0;
    state.score = Math.max(0, state.score - 25);
    state.penaltySeconds += 5;
    state.wrongMarks.push({ x: nx * PANEL_W, y: ny * PANEL_H, panel, until: performance.now() + 1100 });
    sound.wrong();
    message("Not a difference — −25 points, +5 seconds. Compare the twins again.");
    render(); syncHud();
  }
}
function useHint() {
  if (state.finished) return;
  const remaining = scene().differences.filter((d) => !state.found.has(d.id));
  if (!remaining.length) return;
  if (state.hintsLeft <= 0) { message("No hints left in this scene — trust your eyes."); return; }
  state.hintsLeft -= 1;
  state.score = Math.max(0, state.score - 30);
  state.hintId = remaining[Math.floor(Math.random() * remaining.length)].id;
  state.hintUntil = performance.now() + 2600;
  sound.hint();
  message("The blue dashed ring shows where to look…");
  render(); syncHud();
}
function canvasPoint(canvas, event) {
  const r = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - r.left) / r.width,
    y: (event.clientY - r.top) / r.height,
  };
}
for (const [canvas, panel] of [[leftCanvas, "left"], [rightCanvas, "right"]]) {
  canvas.addEventListener("click", (e) => {
    const p = canvasPoint(canvas, e);
    state.cursor = { x: p.x, y: p.y, panel, visible: false };
    guess(p.x, p.y, panel);
  });
}
$("btn-hint").addEventListener("click", useHint);
$("btn-restart").addEventListener("click", () => { sound.click(); startScene(state.sceneIndex); });
$("btn-next").addEventListener("click", () => { sound.click(); startScene(state.sceneIndex + 1); });
$("overlay-next").addEventListener("click", () => {
  sound.click();
  if (state.completed.size >= SCENES.length) { state.completed.clear(); startScene(0, false); }
  else startScene(state.sceneIndex + 1);
});
$("btn-mute").addEventListener("click", () => {
  const m = sound.toggleMute();
  $("btn-mute").textContent = m ? "Sound off (M)" : "Sound on (M)";
});
const tabs = $("scene-tabs");
SCENES.forEach((s, i) => {
  const b = document.createElement("button");
  b.type = "button"; b.textContent = s.name; b.setAttribute("role", "tab");
  b.addEventListener("click", () => { sound.click(); startScene(i); });
  tabs.appendChild(b);
});
document.addEventListener("keydown", (e) => {
  const step = e.shiftKey ? 0.02 : 0.055;
  const cur = state.cursor;
  if (e.key.startsWith("Arrow")) {
    e.preventDefault();
    cur.visible = true;
    if (e.key === "ArrowLeft") {
      if (cur.panel === "right" && cur.x <= step) { cur.panel = "left"; cur.x = 1 - step; }
      else cur.x = Math.max(0.02, cur.x - step);
    }
    if (e.key === "ArrowRight") {
      if (cur.panel === "left" && cur.x >= 1 - step) { cur.panel = "right"; cur.x = step; }
      else cur.x = Math.min(0.98, cur.x + step);
    }
    if (e.key === "ArrowUp") cur.y = Math.max(0.03, cur.y - step);
    if (e.key === "ArrowDown") cur.y = Math.min(0.97, cur.y + step);
    render();
  } else if (e.key === "Enter" || e.key === " ") {
    if (cur.visible) { e.preventDefault(); guess(cur.x, cur.y, cur.panel); }
  } else if (e.key.toLowerCase() === "h") useHint();
  else if (e.key.toLowerCase() === "r") startScene(state.sceneIndex);
  else if (e.key.toLowerCase() === "n") startScene(state.sceneIndex + 1);
  else if (e.key.toLowerCase() === "m") $("btn-mute").click();
});

/* ---------- staged screenshots (?shot=1..4) ---------- */
function stageShot(n) {
  if (n === 1) { startScene(0, false); state.score = 0; }
  if (n === 2) {
    startScene(0, false);
    for (const id of ["sail", "moon", "cat"]) state.found.add(id);
    state.score = 300; state.penaltySeconds = 42;
    message("Found: The dock cat turned black. 4 still to find.");
  }
  if (n === 3) {
    startScene(1, false);
    for (const id of ["lantern", "apples", "clock", "bird"]) state.found.add(id);
    state.score = 640; state.hintsLeft = 2; state.penaltySeconds = 78;
    state.hintId = "hat"; state.hintUntil = performance.now() + 60000;
    message("The blue dashed ring shows where to look…");
  }
  if (n === 4) {
    startScene(2, false);
    for (const d of scene().differences) state.found.add(d.id);
    state.score = 1980; state.penaltySeconds = 96;
    finishScene();
  }
  render(); syncHud();
}

/* ---------- pixel self-test (?selftest=1) ---------- */
function selfTest() {
  const lines = [];
  let pass = true;
  for (const s of SCENES) {
    const mk = (variants) => {
      const cv = document.createElement("canvas");
      cv.width = PANEL_W; cv.height = PANEL_H;
      paintScene(cv.getContext("2d"), s, variants);
      return cv.getContext("2d").getImageData(0, 0, PANEL_W, PANEL_H).data;
    };
    const a = mk(new Set());
    const b = mk(new Set(s.differences.map((d) => d.id)));
    let diffPixels = 0;
    const perDiff = s.differences.map(() => 0);
    for (let y = 0; y < PANEL_H; y++) for (let x = 0; x < PANEL_W; x++) {
      const i = (y * PANEL_W + x) * 4;
      if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 30) {
        diffPixels++;
        s.differences.forEach((d, k) => {
          if (Math.hypot(x - d.x * PANEL_W, y - d.y * PANEL_H) <= d.r * PANEL_W * 1.35) perDiff[k]++;
        });
      }
    }
    const total = PANEL_W * PANEL_H;
    const weak = s.differences.filter((d, k) => perDiff[k] < 25).map((d) => d.id);
    const ok = weak.length === 0 && diffPixels / total < 0.09;
    pass = pass && ok;
    lines.push(`${s.name}: ${s.differences.length} diffs, changed ${(100 * diffPixels / total).toFixed(2)}% of pixels, weak=[${weak.join(",")}] ${ok ? "ok" : "FAIL"}`);
  }
  const el = $("selftest");
  el.hidden = false;
  el.textContent = (pass ? "SELFTEST PASS — " : "SELFTEST FAIL — ") + lines.join(" · ");
  document.title = pass ? "SELFTEST PASS" : "SELFTEST FAIL";
}

/* ---------- boot + clock ---------- */
startScene(0, false);
if (params.has("shot")) stageShot(Number(params.get("shot")));
if (params.has("selftest")) selfTest();
setInterval(() => {
  $("time").textContent = fmtTime(elapsed());
  const now = performance.now();
  if ((state.hintId && now < state.hintUntil + 200) ||
      state.wrongMarks.some((w) => now < w.until + 200)) render(now);
}, 120);
