/**
 * Ganimi Kava — Indian Guerrilla Archery Game Engine
 * 1280x720 logical canvas, stealth & ambush mechanics, wind ballistics, and procedural historical art.
 */
(function () {
  "use strict";

  const W = 1280;
  const H = 720;
  const GRAVITY = 520;
  const STORAGE_KEY = "ganimi_kava_save_v1";

  const canvas = document.getElementById("game-canvas");
  const ctx = canvas.getContext("2d");

  // UI elements
  const hudEl = document.getElementById("hud");
  const quiverBarEl = document.getElementById("quiver-bar");
  const hpBarEl = document.getElementById("hp-bar");
  const hpTextEl = document.getElementById("hp-text");
  const stealthBadgeEl = document.getElementById("stealth-badge");
  const alertBarEl = document.getElementById("alert-bar");
  const windArrowEl = document.getElementById("wind-arrow");
  const windTextEl = document.getElementById("wind-text");
  const missionTitleHud = document.getElementById("mission-title-hud");
  const objectiveHud = document.getElementById("objective-hud");
  const trainingChecklistEl = document.getElementById("training-checklist");
  const btnResetRange = document.getElementById("btn-reset-range");
  const btnSkipTraining = document.getElementById("btn-skip-training");
  const scoreTextEl = document.getElementById("score-text");

  const welcomeScreen = document.getElementById("welcome-screen");
  const titleScreen = document.getElementById("title-screen");
  const briefingScreen = document.getElementById("briefing-screen");
  const resultScreen = document.getElementById("result-screen");
  const pauseScreen = document.getElementById("pause-screen");
  const missionGrid = document.getElementById("mission-grid");
  const totalValorEl = document.getElementById("total-valor");
  let guideReturnTarget = "menu";

  // Save data
  let saveData = loadSave();

  function loadSave() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (_) {}
    return { bestScores: {} };
  }

  function persistSave() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(saveData));
    } catch (_) {}
  }

  function getTotalValor() {
    return Object.values(saveData.bestScores).reduce((a, b) => a + b, 0);
  }

  // Game State
  let mode = "menu"; // menu | briefing | playing | paused | result
  let currentMissionIdx = 0;
  let mission = null;
  let state = null;
  let lastTime = 0;

  // Input State
  const keys = {};
  const mouse = {
    x: 640,
    y: 360,
    down: false,
    drawing: false,
    drawTime: 0,
    maxDraw: 0.78
  };

  function toCanvasCoords(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * W,
      y: ((clientY - rect.top) / rect.height) * H
    };
  }

  // Initialize Campaign War Map
  function renderMissionGrid() {
    missionGrid.innerHTML = "";
    window.MISSIONS.forEach((m, idx) => {
      const best = saveData.bestScores[m.id] || 0;
      const card = document.createElement("button");
      card.className = "mission-card";
      card.innerHTML = `
        <div class="mission-card-top">
          <span>${m.number} • ${m.era}</span>
          <span>${m.difficulty}</span>
        </div>
        <div class="mission-card-title">${m.title}</div>
        <div class="mission-card-desc">${m.shortDesc}</div>
        <div class="mission-card-history">${m.miniHistory || ""}</div>
        <div class="mission-card-meta">
          <span>${best > 0 ? "✓ Cleared" : "Unclaimed"}</span>
          <span>Best Valor: ${best}</span>
        </div>
      `;
      card.addEventListener("click", () => openBriefing(idx));
      missionGrid.appendChild(card);
    });
    totalValorEl.textContent = getTotalValor();
  }

  function showOverlay(el) {
    el.classList.remove("hidden");
    if (window.gsap) {
      const card = el.querySelector(".overlay-card");
      gsap.fromTo(card, { y: 18, opacity: 0, scale: 0.97 }, { y: 0, opacity: 1, scale: 1, duration: 0.28, ease: "power2.out" });
    }
  }

  function hideAllOverlays() {
    welcomeScreen.classList.add("hidden");
    titleScreen.classList.add("hidden");
    briefingScreen.classList.add("hidden");
    resultScreen.classList.add("hidden");
    pauseScreen.classList.add("hidden");
  }

  function openWelcome() {
    mode = "welcome";
    hudEl.classList.add("hidden");
    quiverBarEl.classList.add("hidden");
    hideAllOverlays();
    showOverlay(welcomeScreen);
    if (window.gsap) {
      gsap.fromTo(
        ".welcome-pillars span",
        { y: 10, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.35, stagger: 0.08, delay: 0.1, ease: "power2.out" }
      );
    }
  }

  function openMenu() {
    mode = "menu";
    hudEl.classList.add("hidden");
    quiverBarEl.classList.add("hidden");
    hideAllOverlays();
    renderMissionGrid();
    showOverlay(titleScreen);
    if (window.gsap) {
      gsap.fromTo(
        "#mission-grid .mission-card",
        { y: 14, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.28, stagger: 0.05, delay: 0.06, ease: "power2.out" }
      );
    }
  }

  function openBriefing(idx) {
    currentMissionIdx = idx;
    mission = window.MISSIONS[idx];
    mode = "briefing";
    hideAllOverlays();
    document.getElementById("brief-era").textContent = mission.era;
    document.getElementById("brief-title").textContent = mission.title;
    document.getElementById("brief-history").textContent = mission.history;
    document.getElementById("brief-tip").textContent = "Guerrilla Tip: " + mission.tip;
    const list = document.getElementById("brief-obj-list");
    list.innerHTML = "";
    mission.objectivesText.forEach((txt) => {
      const li = document.createElement("li");
      li.textContent = txt;
      list.appendChild(li);
    });
    showOverlay(briefingScreen);
  }

  function startMission(idx) {
    currentMissionIdx = idx;
    mission = window.MISSIONS[idx];
    hideAllOverlays();
    hudEl.classList.remove("hidden");
    quiverBarEl.classList.remove("hidden");
    mode = "playing";

    if (window.gsap) {
      gsap.fromTo(hudEl, { y: -18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.32, ease: "power2.out" });
      gsap.fromTo(quiverBarEl, { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.32, ease: "power2.out" });
    }

    const vIdx = mission.playerStart.vantageIndex;
    const startV = mission.vantages[vIdx];

    state = {
      time: 0,
      wind: mission.windBase,
      windTarget: mission.windBase,
      windTimer: 3.5,
      score: 0,
      shotsFired: 0,
      shotsHit: 0,
      headshots: 0,
      stealthKills: 0,
      alarmLevel: 0, // 0..100
      alertBannerTimer: 0,
      reinforcementsCalled: false,
      shake: 0,
      hitStop: 0,
      selectedArrow: "teer",
      quiver: {
        teer: Infinity,
        agni: mission.quiver.agni,
        shabda: mission.quiver.shabda,
        tri: mission.quiver.tri
      },
      player: {
        vantageIdx: vIdx,
        x: mission.playerStart.x,
        y: startV.y,
        targetY: startV.y,
        hp: 100,
        maxHp: 100,
        crouching: false,
        concealed: false,
        facing: 1,
        hurtTimer: 0
      },
      arrows: [],
      stuckArrows: [],
      enemyProjectiles: [],
      particles: [],
      rain: createWeatherParticles(mission.theme),
      lures: [],
      callouts: [],
      carts: mission.carts.map((c) => ({ ...c, burnTimer: 0, destroyed: false })),
      trainingTargets: (mission.trainingTargets || []).map((t) => ({
        ...t,
        dir: 1,
        hit: false,
        hitFlash: 0
      })),
      drills: {
        moved: false,
        climbed: false,
        crouched: false
      },
      traps: mission.traps.map((t, i) => ({
        ...t,
        id: "trap-" + i,
        triggered: false,
        falling: false,
        currentY: t.kind === "barrel" ? t.y : t.anchorY + t.ropeLen,
        vy: 0,
        destroyed: false
      })),
      torches: mission.torches.map((t) => ({ ...t })),
      enemies: mission.enemies.map((e, i) => makeEnemy(e, i))
    };

    btnResetRange.classList.toggle("hidden", !mission.isTraining);
    btnSkipTraining.classList.toggle("hidden", !mission.isTraining);
    trainingChecklistEl.classList.toggle("hidden", !mission.isTraining);

    mouse.down = false;
    mouse.drawing = false;
    mouse.drawTime = 0;

    selectArrowType("teer");
    updateHUD();
    window.soundEngine.playTutariHorn();
    addCallout(
      state.player.x + 60,
      state.player.y - 60,
      mission.isTraining ? "PRACTICE RANGE READY" : "AMBUSH READY",
      "#ff8c1a"
    );
  }

  function makeEnemy(cfg, idx) {
    const stats = {
      sentry: { hp: cfg.armored ? 115 : 75, speed: 52, range: 260, label: cfg.armored ? "Armored Sentry" : "Sentry" },
      bandookchi: { hp: 70, speed: 44, range: 540, label: "Bandookchi" },
      torchbearer: { hp: 65, speed: 48, range: 240, label: "Torchbearer" },
      runner: { hp: 60, speed: 120, range: 180, label: "Signal Runner" },
      commander: { hp: 145, speed: 46, range: 300, label: "Commander" }
    }[cfg.type];

    return {
      id: "en-" + idx,
      type: cfg.type,
      label: stats.label,
      x: cfg.x,
      y: mission.groundY,
      patrolMin: cfg.patrolMin,
      patrolMax: cfg.patrolMax,
      facing: cfg.facing || -1,
      dir: cfg.facing || -1,
      hp: stats.hp,
      maxHp: stats.hp,
      speed: stats.speed,
      armored: Boolean(cfg.armored || cfg.type === "commander"),
      torchLit: cfg.type === "torchbearer",
      state: "patrol", // patrol | suspicious | alerted | fleeing | dead
      suspicion: 0,
      investigateX: null,
      investigateTimer: 0,
      aimTimer: 0,
      aimDuration: cfg.type === "bandookchi" ? 2.15 : 2.6,
      burnTimer: 0,
      hurtFlash: 0,
      walkPhase: Math.random() * 6.28
    };
  }

  function createWeatherParticles(theme) {
    const list = [];
    const count = theme === "monsoon" ? 130 : theme === "night" ? 36 : 45;
    for (let i = 0; i < count; i++) {
      list.push({
        x: Math.random() * W,
        y: Math.random() * H,
        len: 10 + Math.random() * 14,
        speed: theme === "monsoon" ? 420 + Math.random() * 180 : 18 + Math.random() * 24,
        phase: Math.random() * Math.PI * 2,
        size: 1.5 + Math.random() * 2.5
      });
    }
    return list;
  }

  function selectArrowType(type) {
    if (!state) return;
    if (type !== "teer" && state.quiver[type] <= 0) {
      addCallout(state.player.x, state.player.y - 45, "Out of " + type + "!", "#ff7a6e");
      return;
    }
    state.selectedArrow = type;
    document.querySelectorAll(".arrow-slot").forEach((btn) => {
      const active = btn.dataset.type === type;
      btn.classList.toggle("active", active);
      if (active && window.gsap) {
        gsap.fromTo(btn, { scale: 0.94 }, { scale: 1, duration: 0.18, ease: "back.out(2)" });
      }
    });
  }

  function updateQuiverUI() {
    if (!state) return;
    ["teer", "agni", "shabda", "tri"].forEach((t) => {
      const countEl = document.getElementById("count-" + t);
      const slotEl = document.querySelector(`.arrow-slot[data-type="${t}"]`);
      const val = state.quiver[t];
      countEl.textContent = val === Infinity ? "∞" : val;
      slotEl.classList.toggle("empty", val !== Infinity && val <= 0);
    });
  }

  function updateHUD() {
    if (!state || !mission) return;
    const p = state.player;
    hpBarEl.style.width = `${Math.max(0, (p.hp / p.maxHp) * 100)}%`;
    hpTextEl.textContent = `${Math.ceil(p.hp)}`;

    alertBarEl.style.width = `${Math.min(100, state.alarmLevel)}%`;
    stealthBadgeEl.className = "badge";
    if (mission.isTraining) {
      stealthBadgeEl.classList.add(p.concealed ? "concealed" : "exposed");
      stealthBadgeEl.textContent = p.concealed ? "HIDDEN ✓" : "VISIBLE";
    } else if (state.alarmLevel >= 65) {
      stealthBadgeEl.classList.add("alerted");
      stealthBadgeEl.textContent = "SPOTTED!";
    } else if (p.concealed) {
      stealthBadgeEl.classList.add("concealed");
      stealthBadgeEl.textContent = "HIDDEN (2x)";
    } else {
      stealthBadgeEl.classList.add("exposed");
      stealthBadgeEl.textContent = "VISIBLE";
    }

    const wMag = Math.abs(state.wind).toFixed(0);
    const wFeel = Math.abs(state.wind) < 10 ? "Light" : Math.abs(state.wind) < 22 ? "Med" : "Strong";
    windArrowEl.textContent = state.wind >= 2 ? "→" : state.wind <= -2 ? "←" : "•";
    windTextEl.textContent = `${wMag} (${wFeel})`;

    missionTitleHud.textContent = `${mission.number}: ${mission.title}`;

    if (mission.isTraining) {
      const hitBullseyes = state.trainingTargets.filter((t) => t.kind === "bullseye" && t.hit).length;
      const hitMoving = state.trainingTargets.some((t) => t.kind === "moving" && t.hit);
      const trapsCleared = state.traps.filter((t) => t.destroyed || t.triggered).length;
      objectiveHud.textContent = `Complete all 6 drills below`;
      trainingChecklistEl.innerHTML = `
        <span class="drill-chip ${state.drills.moved ? "done" : ""}">${state.drills.moved ? "✓" : "○"} Move (A/D)</span>
        <span class="drill-chip ${state.drills.climbed ? "done" : ""}">${state.drills.climbed ? "✓" : "○"} Climb (W/S)</span>
        <span class="drill-chip ${state.drills.crouched ? "done" : ""}">${state.drills.crouched ? "✓" : "○"} Hide in Bush (C)</span>
        <span class="drill-chip ${hitBullseyes === 3 ? "done" : ""}">${hitBullseyes === 3 ? "✓" : "○"} Bullseyes (${hitBullseyes}/3)</span>
        <span class="drill-chip ${hitMoving ? "done" : ""}">${hitMoving ? "✓" : "○"} Moving (${hitMoving ? 1 : 0}/1)</span>
        <span class="drill-chip ${trapsCleared === 2 ? "done" : ""}">${trapsCleared === 2 ? "✓" : "○"} Rope &amp; Barrel (${trapsCleared}/2)</span>
      `;
    } else {
      const aliveEnemies = state.enemies.filter((e) => e.state !== "dead").length;
      const intactCarts = state.carts.filter((c) => !c.destroyed).length;
      const objBarrels = state.traps.filter((t) => t.objective && !t.destroyed).length;

      const parts = [];
      if (intactCarts > 0) parts.push(`Carts left: ${intactCarts}`);
      if (objBarrels > 0) parts.push(`Powder caches: ${objBarrels}`);
      parts.push(`Enemies left: ${aliveEnemies}`);
      objectiveHud.textContent = parts.join("  •  ");
    }

    scoreTextEl.textContent = state.score;
    updateQuiverUI();
  }

  // Input listeners
  window.addEventListener("keydown", (e) => {
    const k = e.key.toLowerCase();
    keys[k] = true;

    if (k === "m") {
      const muted = window.soundEngine.toggleMute();
      document.getElementById("btn-mute").textContent = muted ? "🔇" : "🔊";
    }

    if (k === "escape") {
      if (mode === "playing") togglePause(true);
      else if (mode === "paused") togglePause(false);
    }

    if (mode !== "playing" || !state) return;

    if (k === "1") selectArrowType("teer");
    if (k === "2") selectArrowType("agni");
    if (k === "3") selectArrowType("shabda");
    if (k === "4") selectArrowType("tri");

    if (k === "r" && mouse.drawing) {
      mouse.drawing = false;
      mouse.drawTime = 0;
      addCallout(state.player.x, state.player.y - 45, "Shot Canceled", "#b5aa94");
    }

    if (k === " " || k === "c") {
      e.preventDefault();
      state.player.crouching = !state.player.crouching;
    }

    if (k === "w" || k === "arrowup") {
      switchVantage(-1);
    } else if (k === "s" || k === "arrowdown") {
      switchVantage(1);
    } else if (k === "t" && mission.isTraining) {
      startMission(currentMissionIdx);
    }
  });

  window.addEventListener("keyup", (e) => {
    keys[e.key.toLowerCase()] = false;
  });

  function switchVantage(delta) {
    if (!state || !mission) return;
    const next = state.player.vantageIdx + delta;
    if (next < 0 || next >= mission.vantages.length) return;
    state.player.vantageIdx = next;
    if (state.drills) state.drills.climbed = true;
    const v = mission.vantages[next];
    state.player.targetY = v.y;
    state.player.x = Math.max(v.x1 + 18, Math.min(v.x2 - 18, state.player.x));
    addCallout(state.player.x, v.y - 38, v.label, "#e6b85c");
  }

  canvas.addEventListener("mousemove", (e) => {
    const pos = toCanvasCoords(e.clientX, e.clientY);
    mouse.x = pos.x;
    mouse.y = pos.y;
  });

  canvas.addEventListener("mousedown", (e) => {
    if (mode !== "playing" || !state) return;
    const pos = toCanvasCoords(e.clientX, e.clientY);
    mouse.x = pos.x;
    mouse.y = pos.y;

    if (e.button === 2) {
      if (mouse.drawing) {
        mouse.drawing = false;
        mouse.drawTime = 0;
      } else {
        state.player.crouching = !state.player.crouching;
      }
      return;
    }

    if (e.button === 0) {
      mouse.down = true;
      mouse.drawing = true;
      mouse.drawTime = 0.08;
      window.soundEngine.playBowDraw();
    }
  });

  window.addEventListener("mouseup", (e) => {
    if (e.button === 0 && mode === "playing" && mouse.drawing && state) {
      firePlayerBow();
    }
    if (e.button === 0) {
      mouse.down = false;
      mouse.drawing = false;
      mouse.drawTime = 0;
    }
  });

  canvas.addEventListener("contextmenu", (e) => e.preventDefault());

  // Button wiring
  document.getElementById("btn-enter-game").addEventListener("click", openMenu);
  document.getElementById("btn-back-welcome").addEventListener("click", openWelcome);
  document.getElementById("btn-welcome-guide").addEventListener("click", () => {
    guideReturnTarget = "welcome";
    hideAllOverlays();
    mode = "briefing";
    showOverlay(pauseScreen);
    document.getElementById("btn-pause-resume").textContent = "Back";
    document.getElementById("btn-pause-restart").classList.add("hidden");
    document.getElementById("btn-pause-map").classList.add("hidden");
  });

  document.getElementById("btn-quick-train").addEventListener("click", () => startMission(0));
  document.getElementById("btn-quick-mission1").addEventListener("click", () => openBriefing(1));
  btnResetRange.addEventListener("click", () => {
    if (mission && mission.isTraining) startMission(currentMissionIdx);
  });
  btnSkipTraining.addEventListener("click", () => openBriefing(1));

  document.querySelectorAll(".arrow-slot").forEach((btn) => {
    btn.addEventListener("click", () => selectArrowType(btn.dataset.type));
  });

  document.getElementById("btn-mute").addEventListener("click", () => {
    const muted = window.soundEngine.toggleMute();
    document.getElementById("btn-mute").textContent = muted ? "🔇" : "🔊";
  });

  document.getElementById("btn-pause").addEventListener("click", () => {
    if (mode === "playing") togglePause(true);
    else if (mode === "paused") togglePause(false);
  });

  document.getElementById("btn-how-to").addEventListener("click", () => {
    guideReturnTarget = "menu";
    hideAllOverlays();
    mode = "briefing";
    showOverlay(pauseScreen);
    document.getElementById("btn-pause-resume").textContent = "Back to Campaign";
    document.getElementById("btn-pause-restart").classList.add("hidden");
    document.getElementById("btn-pause-map").classList.add("hidden");
  });

  document.getElementById("btn-back-map").addEventListener("click", openMenu);
  document.getElementById("btn-start-mission").addEventListener("click", () => startMission(currentMissionIdx));

  document.getElementById("btn-pause-resume").addEventListener("click", () => {
    if (state && mode === "paused") togglePause(false);
    else {
      document.getElementById("btn-pause-restart").classList.remove("hidden");
      document.getElementById("btn-pause-map").classList.remove("hidden");
      document.getElementById("btn-pause-resume").textContent = "Resume";
      if (guideReturnTarget === "welcome") openWelcome();
      else openMenu();
    }
  });
  document.getElementById("btn-pause-restart").addEventListener("click", () => startMission(currentMissionIdx));
  document.getElementById("btn-pause-map").addEventListener("click", openMenu);

  document.getElementById("btn-result-map").addEventListener("click", openMenu);
  document.getElementById("btn-result-retry").addEventListener("click", () => startMission(currentMissionIdx));
  document.getElementById("btn-result-next").addEventListener("click", () => {
    const nextIdx = (currentMissionIdx + 1) % window.MISSIONS.length;
    openBriefing(nextIdx);
  });

  function togglePause(pause) {
    document.getElementById("btn-pause-restart").classList.remove("hidden");
    document.getElementById("btn-pause-map").classList.remove("hidden");
    document.getElementById("btn-pause-resume").textContent = "Resume";
    if (pause) {
      mode = "paused";
      showOverlay(pauseScreen);
    } else {
      mode = "playing";
      hideAllOverlays();
    }
  }

  // Bow & Ballistics
  function getAimAngleAndPower() {
    const p = state.player;
    const bowY = p.y - (p.crouching ? 24 : 38);
    const dx = mouse.x - p.x;
    const dy = mouse.y - bowY;
    const angle = Math.atan2(dy, dx);
    const ratio = Math.min(1, Math.max(0.25, mouse.drawTime / mouse.maxDraw));
    return { originX: p.x + Math.cos(angle) * 14, originY: bowY + Math.sin(angle) * 14, angle, ratio };
  }

  function firePlayerBow() {
    const type = state.selectedArrow;
    if (type !== "teer" && state.quiver[type] <= 0) {
      selectArrowType("teer");
      return;
    }

    const { originX, originY, angle, ratio } = getAimAngleAndPower();
    const speed = 390 + ratio * 660; // up to 1050 px/s
    const isAmbush = state.player.concealed;

    const spawnArrow = (angOffset) => {
      const a = angle + angOffset;
      state.arrows.push({
        x: originX,
        y: originY,
        vx: Math.cos(a) * speed,
        vy: Math.sin(a) * speed,
        type,
        power: ratio,
        ambush: isAmbush,
        trail: [],
        alive: true
      });
    };

    if (type === "tri") {
      spawnArrow(-0.075);
      spawnArrow(0);
      spawnArrow(0.075);
      state.shotsFired += 3;
    } else {
      spawnArrow(0);
      state.shotsFired += 1;
    }

    if (type !== "teer") {
      state.quiver[type] -= 1;
      if (state.quiver[type] <= 0) {
        setTimeout(() => {
          if (state && state.selectedArrow === type) selectArrowType("teer");
        }, 120);
      }
    }

    window.soundEngine.playBowRelease(ratio, type === "agni");

    // Firing while exposed raises slight awareness
    if (!isAmbush) {
      raiseAlarm(4);
    }
    updateHUD();
  }

  function addCallout(x, y, text, color = "#fff") {
    if (!state) return;
    state.callouts.push({ x, y, text, color, life: 1.25, maxLife: 1.25 });
  }

  function spawnParticles(x, y, color, count = 12, speed = 150) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = (0.3 + Math.random() * 0.9) * speed;
      state.particles.push({
        x,
        y,
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s - 40,
        color,
        size: 2 + Math.random() * 3.5,
        life: 0.4 + Math.random() * 0.45,
        maxLife: 0.85
      });
    }
  }

  function raiseAlarm(amount) {
    state.alarmLevel = Math.min(100, state.alarmLevel + amount);
    if (state.alarmLevel >= 70 && state.alertBannerTimer <= 0) {
      state.alertBannerTimer = 6;
      window.soundEngine.playTutariHorn();
      // Wake runner
      state.enemies.forEach((e) => {
        if (e.state !== "dead" && e.type === "runner") {
          e.state = "fleeing";
        }
      });
    }
  }

  function triggerExplosion(x, y, radius, dmg) {
    window.soundEngine.playExplosion();
    state.shake = Math.max(state.shake, 14);
    spawnParticles(x, y - 16, "#ff7b1a", 34, 280);
    spawnParticles(x, y - 20, "#ffd875", 18, 190);
    addCallout(x, y - 55, "BOOM!", "#ff9933");

    // Damage enemies in radius
    state.enemies.forEach((e) => {
      if (e.state === "dead") return;
      const dist = Math.hypot(e.x - x, e.y - 24 - y);
      if (dist <= radius) {
        const falloff = 1 - (dist / radius) * 0.45;
        damageEnemy(e, dmg * falloff, false, true);
        e.burnTimer = 3.2;
      }
    });

    // Damage carts in radius
    state.carts.forEach((c) => {
      if (c.destroyed) return;
      if (Math.abs(c.x - x) <= radius + 45) {
        damageCart(c, dmg * 0.85, true);
      }
    });

    // Chain-detonate barrels
    state.traps.forEach((t) => {
      if (t.kind === "barrel" && !t.destroyed && Math.hypot(t.x - x, t.y - y) < radius) {
        t.destroyed = true;
        setTimeout(() => {
          if (state && mode === "playing") triggerExplosion(t.x, t.y, t.radius, t.dmg);
        }, 120);
      }
    });

    raiseAlarm(18);
  }

  function damageCart(cart, amount, ignite = false) {
    if (cart.destroyed) return;
    cart.hp -= amount;
    if (ignite) cart.burnTimer = Math.max(cart.burnTimer, 5.5);
    if (cart.hp <= 0) {
      cart.hp = 0;
      cart.destroyed = true;
      state.score += 350;
      window.soundEngine.playExplosion();
      state.shake = Math.max(state.shake, 10);
      spawnParticles(cart.x, cart.y - 28, "#ff8c1a", 28, 220);
      addCallout(cart.x, cart.y - 68, "WAGON DESTROYED +350", "#ffd166");
    }
  }

  function damageEnemy(enemy, dmg, isHeadshot, isSilentKillAttempt) {
    if (enemy.state === "dead") return;
    enemy.hp -= dmg;
    enemy.hurtFlash = 0.22;

    if (enemy.hp <= 0) {
      enemy.hp = 0;
      enemy.state = "dead";
      enemy.torchLit = false;
      let pts = enemy.type === "commander" ? 260 : enemy.type === "runner" ? 220 : 120;
      if (isHeadshot) {
        pts += 80;
        state.headshots += 1;
      }
      if (state.player.concealed) {
        pts += 75;
        state.stealthKills += 1;
      }
      state.score += pts;
      addCallout(
        enemy.x,
        enemy.y - 58,
        (isHeadshot ? "HEADSHOT! " : "") + "+" + pts,
        isHeadshot ? "#ffd166" : "#9ef0b8"
      );
      spawnParticles(enemy.x, enemy.y - 28, "#c7382b", 12, 120);
      state.hitStop = 0.035;

      // Nearby allies notice only if close and not concealed
      state.enemies.forEach((other) => {
        if (other.state !== "dead" && Math.abs(other.x - enemy.x) < 130) {
          other.state = "suspicious";
          other.investigateX = enemy.x;
          other.investigateTimer = 4.0;
        }
      });
    } else {
      if (!isSilentKillAttempt) {
        enemy.state = "alerted";
        enemy.facing = state.player.x < enemy.x ? -1 : 1;
        raiseAlarm(10);
      } else {
        enemy.state = "suspicious";
        enemy.investigateX = enemy.x - 40;
        enemy.investigateTimer = 3.5;
      }
      addCallout(enemy.x, enemy.y - 54, `-${Math.round(dmg)}`, "#ff9f7f");
    }
  }

  // Update loop
  function update(dt) {
    if (mode !== "playing" || !state) return;

    if (state.hitStop > 0) {
      state.hitStop -= dt;
      return;
    }

    state.time += dt;
    state.shake = Math.max(0, state.shake - dt * 28);
    if (state.alertBannerTimer > 0) state.alertBannerTimer -= dt;

    // Dynamic Wind Gusts
    state.windTimer -= dt;
    if (state.windTimer <= 0) {
      state.windTimer = 4 + Math.random() * 4;
      state.windTarget = mission.windBase + (Math.random() * 2 - 1) * mission.windGust;
    }
    state.wind += (state.windTarget - state.wind) * dt * 0.8;

    updatePlayer(dt);
    updateTrainingTargets(dt);
    updateArrows(dt);
    updateTraps(dt);
    updateCarts(dt);
    updateEnemies(dt);
    updateEnemyProjectiles(dt);
    updateParticles(dt);
    updateLures(dt);
    checkMissionOutcome();
    updateHUD();
  }

  function updateTrainingTargets(dt) {
    if (!state.trainingTargets) return;
    for (const t of state.trainingTargets) {
      t.hitFlash = Math.max(0, t.hitFlash - dt);
      if (t.kind === "moving") {
        t.x += t.dir * t.speed * dt;
        if (t.x <= t.minX) {
          t.x = t.minX;
          t.dir = 1;
        } else if (t.x >= t.maxX) {
          t.x = t.maxX;
          t.dir = -1;
        }
      }
    }
  }

  function updatePlayer(dt) {
    const p = state.player;
    const v = mission.vantages[p.vantageIdx];
    const moveSpeed = p.crouching ? 115 : 210;

    if (keys["a"] || keys["arrowleft"]) {
      p.x -= moveSpeed * dt;
      if (state.drills) state.drills.moved = true;
    }
    if (keys["d"] || keys["arrowright"]) {
      p.x += moveSpeed * dt;
      if (state.drills) state.drills.moved = true;
    }
    p.x = Math.max(v.x1 + 14, Math.min(v.x2 - 14, p.x));
    p.y += (p.targetY - p.y) * Math.min(1, dt * 14);
    p.facing = mouse.x >= p.x ? 1 : -1;
    p.hurtTimer = Math.max(0, p.hurtTimer - dt);

    // Check if inside cover bush/rock
    const inCoverZone = v.covers.some((c) => p.x >= c.x1 && p.x <= c.x2);
    p.concealed = inCoverZone && (p.crouching || !mouse.drawing);
    if (p.concealed && p.crouching && state.drills) {
      state.drills.crouched = true;
    }

    if (mouse.drawing) {
      mouse.drawTime = Math.min(mouse.maxDraw, mouse.drawTime + dt);
    }

    // Slow alarm decay if player stays concealed
    if (p.concealed && state.alarmLevel > 0) {
      state.alarmLevel = Math.max(0, state.alarmLevel - dt * 2.4);
    }
  }

  function updateArrows(dt) {
    const windAccel = state.wind * 2.6;

    for (let i = state.arrows.length - 1; i >= 0; i--) {
      const ar = state.arrows[i];
      ar.trail.push({ x: ar.x, y: ar.y });
      if (ar.trail.length > 10) ar.trail.shift();

      ar.vx += windAccel * dt;
      ar.vy += GRAVITY * dt;
      ar.x += ar.vx * dt;
      ar.y += ar.vy * dt;

      if (ar.type === "agni" && Math.random() < 0.7) {
        state.particles.push({
          x: ar.x,
          y: ar.y,
          vx: (Math.random() - 0.5) * 30,
          vy: -25 - Math.random() * 20,
          color: Math.random() < 0.5 ? "#ff7714" : "#ffd166",
          size: 3,
          life: 0.25,
          maxLife: 0.25
        });
      }

      // 1. Check traps (ropes & barrels)
      let hitSomething = false;
      for (const t of state.traps) {
        if (t.destroyed || t.triggered) continue;
        if (t.kind === "boulder" || t.kind === "oilpot") {
          // Rope hitbox
          if (Math.abs(ar.x - t.x) < 18 && ar.y >= t.anchorY && ar.y <= t.anchorY + t.ropeLen) {
            t.triggered = true;
            t.falling = true;
            state.shotsHit += 1;
            window.soundEngine.playHit("wood");
            addCallout(t.x, t.anchorY + 35, "ROPE CUT!", "#ffd166");
            hitSomething = true;
            break;
          }
        } else if (t.kind === "barrel") {
          if (Math.abs(ar.x - t.x) < 22 && ar.y >= t.y - 36 && ar.y <= t.y) {
            t.destroyed = true;
            state.shotsHit += 1;
            triggerExplosion(t.x, t.y - 16, t.radius, t.dmg);
            hitSomething = true;
            break;
          }
        }
      }
      if (hitSomething) {
        state.arrows.splice(i, 1);
        continue;
      }

      // 2. Check torches (extinguish with Teer or Shabda)
      if (ar.type !== "agni") {
        for (const torch of state.torches) {
          if (!torch.lit) continue;
          if (Math.abs(ar.x - torch.x) < 18 && ar.y >= torch.y - 58 && ar.y <= torch.y - 18) {
            torch.lit = false;
            state.shotsHit += 1;
            state.score += 50;
            window.soundEngine.playHit("wood");
            spawnParticles(torch.x, torch.y - 45, "#a0a0a0", 10, 60);
            addCallout(torch.x, torch.y - 60, "TORCH DOUSED +50", "#8ecae6");
            hitSomething = true;
            break;
          }
        }
        if (hitSomething) {
          state.arrows.splice(i, 1);
          continue;
        }
      }

      // 2.5. Check training targets
      for (const tt of state.trainingTargets || []) {
        if (tt.kind === "bullseye") {
          const dist = Math.hypot(ar.x - tt.x, ar.y - tt.y);
          if (dist <= tt.radius) {
            state.shotsHit += 1;
            tt.hit = true;
            tt.hitFlash = 0.25;
            let pts = 45;
            let msg = "HIT +45";
            if (dist <= tt.radius * 0.36) {
              pts = 120;
              msg = "BULLSEYE! +120";
              state.headshots += 1;
              window.soundEngine.playHit("headshot");
            } else if (dist <= tt.radius * 0.72) {
              pts = 75;
              msg = "INNER RING +75";
              window.soundEngine.playHit("wood");
            } else {
              window.soundEngine.playHit("wood");
            }
            state.score += pts;
            addCallout(tt.x, tt.y - tt.radius - 16, msg, pts === 120 ? "#ffd166" : "#9ef0b8");
            state.stuckArrows.push({ x: ar.x, y: ar.y, angle: Math.atan2(ar.vy, ar.vx), fire: ar.type === "agni" });
            if (state.stuckArrows.length > 35) state.stuckArrows.shift();
            hitSomething = true;
            break;
          }
        } else if (tt.kind === "moving") {
          if (Math.abs(ar.x - tt.x) < 19 && ar.y >= tt.y - 54 && ar.y <= tt.y) {
            state.shotsHit += 1;
            tt.hit = true;
            tt.hitFlash = 0.3;
            const isHead = ar.y <= tt.y - 36;
            const pts = isHead ? 150 : 100;
            if (isHead) state.headshots += 1;
            state.score += pts;
            window.soundEngine.playHit(isHead ? "headshot" : "wood");
            addCallout(tt.x, tt.y - 62, isHead ? "MOVING HEADSHOT! +150" : "MOVING HIT! +100", "#ffd166");
            hitSomething = true;
            break;
          }
        }
      }
      if (hitSomething) {
        state.arrows.splice(i, 1);
        continue;
      }

      // 3. Check supply carts
      for (const cart of state.carts) {
        if (cart.destroyed) continue;
        if (Math.abs(ar.x - cart.x) < 52 && ar.y >= cart.y - 58 && ar.y <= cart.y) {
          state.shotsHit += 1;
          window.soundEngine.playHit("wood");
          const dmg = ar.type === "agni" ? 65 : 22 * ar.power;
          damageCart(cart, dmg, ar.type === "agni");
          state.stuckArrows.push({
            x: ar.x,
            y: ar.y,
            angle: Math.atan2(ar.vy, ar.vx),
            fire: ar.type === "agni"
          });
          if (state.stuckArrows.length > 35) state.stuckArrows.shift();
          hitSomething = true;
          break;
        }
      }
      if (hitSomething) {
        state.arrows.splice(i, 1);
        continue;
      }

      // 4. Check enemies
      for (const en of state.enemies) {
        if (en.state === "dead") continue;
        const dx = Math.abs(ar.x - en.x);
        const bodyTop = en.y - 54;
        const headBottom = en.y - 38;
        if (dx < 16 && ar.y >= bodyTop && ar.y <= en.y) {
          state.shotsHit += 1;
          const isHeadshot = ar.y <= headBottom;
          let baseDmg = ar.type === "agni" ? 68 : ar.type === "tri" ? 42 : 55;
          baseDmg *= 0.55 + ar.power * 0.65;
          if (ar.ambush) baseDmg *= 1.85;
          if (isHeadshot) baseDmg *= 1.75;

          if (en.armored && !isHeadshot && ar.power < 0.72 && ar.type !== "agni") {
            baseDmg *= 0.4;
            window.soundEngine.playHit("armor");
            addCallout(en.x, en.y - 60, "ARMOR DEFLECT!", "#cbd5e1");
          } else {
            window.soundEngine.playHit(isHeadshot ? "headshot" : "body");
          }

          if (ar.type === "agni") {
            en.burnTimer = 3.6;
            if (en.torchLit) en.torchLit = false;
          }
          if (en.type === "torchbearer" && isHeadshot) {
            en.torchLit = false;
          }

          damageEnemy(en, baseDmg, isHeadshot, ar.ambush && ar.type === "teer");
          hitSomething = true;
          break;
        }
      }
      if (hitSomething) {
        state.arrows.splice(i, 1);
        continue;
      }

      // 5. Ground collision
      if (ar.y >= mission.groundY) {
        ar.y = mission.groundY;
        if (ar.type === "shabda") {
          window.soundEngine.playChime();
          state.lures.push({ x: ar.x, y: ar.y, radius: 220, life: 4.5, maxLife: 4.5 });
          addCallout(ar.x, ar.y - 34, "SHABDA LURE!", "#7ce8ff");
          state.enemies.forEach((en) => {
            if (en.state !== "dead" && en.state !== "alerted" && Math.abs(en.x - ar.x) < 260) {
              en.state = "suspicious";
              en.investigateX = ar.x;
              en.investigateTimer = 4.6;
            }
          });
        } else if (ar.type === "agni") {
          spawnParticles(ar.x, ar.y - 4, "#ff8c1a", 12, 90);
          // Ignites nearby barrels
          state.traps.forEach((t) => {
            if (t.kind === "barrel" && !t.destroyed && Math.abs(t.x - ar.x) < 42) {
              t.destroyed = true;
              triggerExplosion(t.x, t.y - 16, t.radius, t.dmg);
            }
          });
        } else {
          window.soundEngine.playHit("wood");
        }
        state.stuckArrows.push({
          x: ar.x,
          y: ar.y,
          angle: Math.atan2(ar.vy, ar.vx),
          fire: false
        });
        if (state.stuckArrows.length > 35) state.stuckArrows.shift();
        state.arrows.splice(i, 1);
        continue;
      }

      if (ar.x < -50 || ar.x > W + 50 || ar.y > H + 50) {
        state.arrows.splice(i, 1);
      }
    }
  }

  function updateTraps(dt) {
    for (const t of state.traps) {
      if (!t.falling || t.destroyed) continue;
      t.vy += 880 * dt;
      t.currentY += t.vy * dt;

      if (t.kind === "boulder") {
        // Crush enemies while falling
        state.enemies.forEach((en) => {
          if (en.state !== "dead" && Math.abs(en.x - t.x) < t.radius + 16 && Math.abs(t.currentY - (en.y - 26)) < 34) {
            damageEnemy(en, t.dmg, false, true);
          }
        });
      }

      if (t.currentY >= mission.groundY - 12) {
        t.falling = false;
        t.destroyed = true;
        if (t.kind === "boulder") {
          window.soundEngine.playExplosion();
          state.shake = Math.max(state.shake, 12);
          spawnParticles(t.x, mission.groundY - 8, "#8c7d6b", 22, 190);
          addCallout(t.x, mission.groundY - 50, "ROCKFALL!", "#e6b85c");
          state.carts.forEach((c) => {
            if (!c.destroyed && Math.abs(c.x - t.x) < 65) damageCart(c, t.dmg, false);
          });
        } else if (t.kind === "oilpot") {
          triggerExplosion(t.x, mission.groundY - 10, t.radius, t.dmg);
        }
      }
    }
  }

  function updateCarts(dt) {
    for (const c of state.carts) {
      if (c.destroyed) continue;
      if (c.burnTimer > 0) {
        c.burnTimer -= dt;
        damageCart(c, 22 * dt, false);
        if (Math.random() < 0.45) {
          state.particles.push({
            x: c.x + (Math.random() - 0.5) * 65,
            y: c.y - 30 - Math.random() * 20,
            vx: state.wind * 0.6,
            vy: -50 - Math.random() * 40,
            color: Math.random() < 0.5 ? "#ff7b1a" : "#ffd166",
            size: 3.5,
            life: 0.4,
            maxLife: 0.4
          });
        }
      }
    }
  }

  function updateEnemies(dt) {
    const p = state.player;
    const pY = p.y - (p.crouching ? 20 : 34);

    for (const en of state.enemies) {
      if (en.state === "dead") continue;
      en.hurtFlash = Math.max(0, en.hurtFlash - dt);

      // Fire burn DoT
      if (en.burnTimer > 0) {
        en.burnTimer -= dt;
        en.hp -= 16 * dt;
        if (Math.random() < 0.35) {
          state.particles.push({
            x: en.x + (Math.random() - 0.5) * 14,
            y: en.y - 25,
            vx: 0,
            vy: -45,
            color: "#ff8c1a",
            size: 3,
            life: 0.3,
            maxLife: 0.3
          });
        }
        if (en.hp <= 0) {
          damageEnemy(en, 1, false, false);
          continue;
        }
      }

      // Check player visibility
      const dx = p.x - en.x;
      const dist = Math.hypot(dx, pY - (en.y - 36));
      const facingPlayer = (dx < 0 && en.facing === -1) || (dx > 0 && en.facing === 1);
      const sightRange = p.concealed ? 160 : mission.theme === "night" ? 390 : 540;
      const canSee =
        (facingPlayer && dist < sightRange && !p.concealed) ||
        (state.alarmLevel >= 70 && dist < 760 && !p.concealed);

      if (canSee) {
        en.suspicion = Math.min(1, en.suspicion + dt * 1.4);
        if (en.suspicion >= 0.7 || state.alarmLevel >= 65) {
          en.state = en.type === "runner" ? "fleeing" : "alerted";
          raiseAlarm(dt * 12);
        }
      } else {
        en.suspicion = Math.max(0, en.suspicion - dt * 0.35);
      }

      // Movement & behavior
      if (en.state === "fleeing") {
        en.facing = 1;
        en.x += en.speed * 1.25 * dt;
        en.walkPhase += dt * 11;
        if (en.x > W - 24 && !state.reinforcementsCalled) {
          state.reinforcementsCalled = true;
          raiseAlarm(40);
          addCallout(W - 140, mission.groundY - 75, "SIGNAL SENT! REINFORCEMENTS!", "#ff5c4d");
          // Spawn 2 reinforcements
          state.enemies.push(
            makeEnemy({ type: "bandookchi", x: W - 30, patrolMin: 780, patrolMax: 1180, facing: -1 }, state.enemies.length),
            makeEnemy({ type: "sentry", x: W - 60, patrolMin: 640, patrolMax: 1120, facing: -1, armored: true }, state.enemies.length + 1)
          );
          en.state = "dead";
        }
      } else if (en.state === "alerted") {
        en.facing = p.x < en.x ? -1 : 1;
        if (en.type === "bandookchi" || en.type === "commander") {
          en.aimTimer += dt;
          if (en.aimTimer >= en.aimDuration) {
            en.aimTimer = 0;
            fireEnemyShot(en);
          }
        } else {
          // Move closer to base of player ridge
          const targetX = Math.max(en.patrolMin - 90, p.x + 170);
          if (Math.abs(en.x - targetX) > 15) {
            en.x += Math.sign(targetX - en.x) * en.speed * 1.15 * dt;
            en.walkPhase += dt * 8;
          }
        }
      } else if (en.state === "suspicious" && en.investigateX !== null) {
        const toInv = en.investigateX - en.x;
        if (Math.abs(toInv) > 16) {
          en.facing = Math.sign(toInv);
          en.x += en.facing * en.speed * 0.9 * dt;
          en.walkPhase += dt * 7;
        } else {
          en.investigateTimer -= dt;
          if (en.investigateTimer <= 0) {
            en.state = "patrol";
            en.investigateX = null;
          }
        }
      } else {
        // Patrol
        en.x += en.dir * en.speed * dt;
        en.facing = en.dir;
        en.walkPhase += dt * 6;
        if (en.x <= en.patrolMin) {
          en.x = en.patrolMin;
          en.dir = 1;
        } else if (en.x >= en.patrolMax) {
          en.x = en.patrolMax;
          en.dir = -1;
        }
      }
    }
  }

  function fireEnemyShot(en) {
    const p = state.player;
    if (p.concealed) return;
    window.soundEngine.playMusketShot();
    const targetY = p.y - (p.crouching ? 18 : 34);
    const sx = en.x + en.facing * 18;
    const sy = en.y - 36;
    const ang = Math.atan2(targetY - sy, p.x - sx) + (Math.random() - 0.5) * 0.04;
    const spd = 760;
    state.enemyProjectiles.push({
      x: sx,
      y: sy,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd,
      dmg: en.type === "commander" ? 22 : 16
    });
    spawnParticles(sx, sy, "#ffcf70", 8, 95);
  }

  function updateEnemyProjectiles(dt) {
    const p = state.player;
    const pTop = p.y - (p.crouching ? 26 : 48);
    for (let i = state.enemyProjectiles.length - 1; i >= 0; i--) {
      const b = state.enemyProjectiles[i];
      b.x += b.vx * dt;
      b.y += b.vy * dt;

      if (!p.concealed && Math.abs(b.x - p.x) < 16 && b.y >= pTop && b.y <= p.y) {
        p.hp = Math.max(0, p.hp - b.dmg);
        p.hurtTimer = 0.25;
        state.shake = Math.max(state.shake, 8);
        spawnParticles(p.x, b.y, "#c7382b", 10, 110);
        addCallout(p.x, p.y - 54, `-${b.dmg} HP`, "#ff5c4d");
        state.enemyProjectiles.splice(i, 1);
        continue;
      }

      if (b.x < 0 || b.x > W || b.y < 0 || b.y > H) {
        state.enemyProjectiles.splice(i, 1);
      }
    }
  }

  function updateParticles(dt) {
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const pt = state.particles[i];
      pt.vy += 180 * dt;
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.life -= dt;
      if (pt.life <= 0) state.particles.splice(i, 1);
    }

    for (let i = state.callouts.length - 1; i >= 0; i--) {
      const c = state.callouts[i];
      c.y -= 26 * dt;
      c.life -= dt;
      if (c.life <= 0) state.callouts.splice(i, 1);
    }

    for (const r of state.rain) {
      if (mission.theme === "monsoon") {
        r.x += state.wind * 1.4 * dt;
        r.y += r.speed * dt;
        if (r.y > H) {
          r.y = -20;
          r.x = Math.random() * W;
        }
        if (r.x > W) r.x -= W;
        if (r.x < 0) r.x += W;
      } else {
        r.phase += dt * 1.8;
        r.x += (state.wind * 0.4 + Math.sin(r.phase) * 14) * dt;
        r.y += Math.cos(r.phase * 0.7) * 8 * dt;
        if (r.x > W) r.x -= W;
        if (r.x < 0) r.x += W;
      }
    }
  }

  function updateLures(dt) {
    for (let i = state.lures.length - 1; i >= 0; i--) {
      state.lures[i].life -= dt;
      if (state.lures[i].life <= 0) state.lures.splice(i, 1);
    }
  }

  function checkMissionOutcome() {
    if (state.player.hp <= 0) {
      endMission(false);
      return;
    }

    if (mission.isTraining) {
      const allBullseyes = state.trainingTargets.every((t) => t.hit);
      const allTraps = state.traps.every((t) => t.destroyed || t.triggered);
      const allDrills = state.drills.moved && state.drills.climbed && state.drills.crouched;
      if (allBullseyes && allTraps && allDrills) {
        endMission(true);
      }
      return;
    }

    const aliveEnemies = state.enemies.filter((e) => e.state !== "dead").length;
    const intactCarts = state.carts.filter((c) => !c.destroyed).length;
    const objBarrels = state.traps.filter((t) => t.objective && !t.destroyed).length;

    if (aliveEnemies === 0 && intactCarts === 0 && objBarrels === 0) {
      endMission(true);
    }
  }

  function endMission(victory) {
    mode = "result";
    const accuracy = state.shotsFired > 0 ? Math.round((state.shotsHit / state.shotsFired) * 100) : 0;
    let finalScore = state.score;
    if (victory) {
      finalScore += Math.round(state.player.hp * 3);
      if (!mission.isTraining && state.alarmLevel < 40) finalScore += 250; // Ghost bonus
      const prev = saveData.bestScores[mission.id] || 0;
      if (finalScore > prev) {
        saveData.bestScores[mission.id] = finalScore;
        persistSave();
      }
      window.soundEngine.playTutariHorn();
    }

    document.getElementById("result-tag").textContent = mission.isTraining
      ? "TRAINING COMPLETE"
      : victory
      ? "MISSION ACCOMPLISHED"
      : "AMBUSH COMPROMISED";
    document.getElementById("result-title").textContent = mission.isTraining
      ? "Ready for Guerrilla Combat!"
      : victory
      ? "Victory for Swarajya!"
      : "Archer Fallen";
    document.getElementById("result-desc").textContent = mission.isTraining
      ? "You mastered movement, stealth cover, wind drift, moving targets, and traps. Advance to Mission 1!"
      : victory
      ? `The ${mission.title} ambush succeeded. Imperial scouts scattered into the hills.`
      : "Enemy matchlock fire overwhelmed your ridge position. Re-position between ledges and use cover!";

    const statsEl = document.getElementById("result-stats");
    statsEl.innerHTML = `
      <div class="stat-box"><div class="label">Score</div><div class="val" id="res-score-val">0</div></div>
      <div class="stat-box"><div class="label">Accuracy</div><div class="val">${accuracy}%</div></div>
      <div class="stat-box"><div class="label">Stealth Kills</div><div class="val">${state.stealthKills}</div></div>
      <div class="stat-box"><div class="label">Bullseyes / Headshots</div><div class="val">${state.headshots}</div></div>
    `;

    const nextBtn = document.getElementById("btn-result-next");
    nextBtn.textContent = mission.isTraining ? "Start Mission 1 (Small) →" : "Next Mission →";
    nextBtn.classList.toggle("hidden", !victory);
    showOverlay(resultScreen);

    if (window.gsap) {
      const scoreEl = document.getElementById("res-score-val");
      const counter = { v: 0 };
      gsap.to(counter, {
        v: finalScore,
        duration: 0.7,
        ease: "power2.out",
        onUpdate: () => {
          scoreEl.textContent = Math.round(counter.v);
        }
      });
    } else {
      document.getElementById("res-score-val").textContent = finalScore;
    }
  }

  // ==================== RENDERER ====================
  function render() {
    ctx.save();
    if (state && state.shake > 0) {
      ctx.translate((Math.random() - 0.5) * state.shake, (Math.random() - 0.5) * state.shake);
    }

    const theme = mission ? mission.theme : "monsoon";
    drawBackdrop(theme);

    if (state && mission) {
      drawTerrainAndVantages();
      drawTorches();
      drawTraps();
      drawTrainingTargets();
      drawCarts();
      drawStuckArrows();
      drawLures();
      drawEnemies();
      drawPlayer();
      drawArrows();
      drawEnemyProjectiles();
      drawNightLighting(theme);
      drawParticles();
      drawWeather(theme);
      drawAimTrajectory();
      drawCallouts();
    }

    ctx.restore();
  }

  function drawBackdrop(theme) {
    const palettes = {
      monsoon: { sky1: "#182b24", sky2: "#304a40", mt1: "#1a2f27", mt2: "#12211b", ground: "#1a281d" },
      night: { sky1: "#070b14", sky2: "#131c2e", mt1: "#0d1524", mt2: "#080e17", ground: "#11181c" },
      aravalli: { sky1: "#3c2818", sky2: "#8f5b2e", mt1: "#593b22", mt2: "#3b2616", ground: "#3b2d1b" },
      dawn_fog: { sky1: "#252938", sky2: "#6b5c63", mt1: "#383645", mt2: "#24252f", ground: "#202421" }
    };
    const pal = palettes[theme] || palettes.monsoon;

    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, pal.sky1);
    grad.addColorStop(0.65, pal.sky2);
    grad.addColorStop(1, pal.ground);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Sun or Moon
    if (theme === "night") {
      ctx.fillStyle = "rgba(235, 243, 255, 0.85)";
      ctx.beginPath();
      ctx.arc(980, 115, 34, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(235, 243, 255, 0.12)";
      ctx.beginPath();
      ctx.arc(980, 115, 65, 0, Math.PI * 2);
      ctx.fill();
    } else if (theme === "aravalli" || theme === "dawn_fog") {
      ctx.fillStyle = "rgba(255, 175, 92, 0.28)";
      ctx.beginPath();
      ctx.arc(930, 180, 56, 0, Math.PI * 2);
      ctx.fill();
    }

    // Distant Sahyadri / Aravalli ridge with fort silhouette
    ctx.fillStyle = pal.mt1;
    ctx.beginPath();
    ctx.moveTo(0, 440);
    ctx.lineTo(180, 295);
    ctx.lineTo(390, 355);
    ctx.lineTo(610, 245);
    ctx.lineTo(840, 330);
    ctx.lineTo(1010, 230);
    // Hilltop fort bastion (Gad)
    ctx.lineTo(1045, 230);
    ctx.lineTo(1045, 208);
    ctx.lineTo(1115, 208);
    ctx.lineTo(1115, 230);
    ctx.lineTo(1280, 310);
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();

    // Closer ridge
    ctx.fillStyle = pal.mt2;
    ctx.beginPath();
    ctx.moveTo(0, 500);
    ctx.lineTo(240, 380);
    ctx.lineTo(480, 460);
    ctx.lineTo(790, 415);
    ctx.lineTo(1090, 455);
    ctx.lineTo(1280, 395);
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();

    // Ancient Banyan silhouette on left cliff
    ctx.fillStyle = "#0b120d";
    ctx.fillRect(0, 160, 58, 480);
    ctx.beginPath();
    ctx.moveTo(48, 250);
    ctx.quadraticCurveTo(180, 180, 320, 240);
    ctx.lineTo(300, 255);
    ctx.quadraticCurveTo(180, 210, 48, 275);
    ctx.fill();

    // Saffron Bhagwa Dhwaj fluttering with wind!
    drawBhagwaFlag(1080, 208, 38);
  }

  function drawBhagwaFlag(x, y, poleH) {
    const t = state ? state.time : performance.now() / 1000;
    const wind = state ? state.wind : 15;
    const dir = wind >= 0 ? 1 : -1;
    const flutter = Math.sin(t * (4 + Math.abs(wind) * 0.15)) * 4;

    ctx.strokeStyle = "#8a6840";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x, y - poleH);
    ctx.stroke();

    ctx.fillStyle = "#ff7b14";
    ctx.beginPath();
    ctx.moveTo(x, y - poleH);
    ctx.lineTo(x + dir * (22 + Math.abs(wind) * 0.25), y - poleH + 6 + flutter);
    ctx.lineTo(x + dir * 12, y - poleH + 11);
    ctx.lineTo(x + dir * (20 + Math.abs(wind) * 0.2), y - poleH + 17 - flutter * 0.6);
    ctx.lineTo(x, y - poleH + 20);
    ctx.closePath();
    ctx.fill();
  }

  function drawTerrainAndVantages() {
    const gY = mission.groundY;
    // Valley road / ground
    ctx.fillStyle = mission.theme === "aravalli" ? "#2e2213" : "#151d17";
    ctx.fillRect(0, gY, W, H - gY);

    ctx.strokeStyle = "rgba(212, 162, 76, 0.25)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, gY);
    ctx.lineTo(W, gY);
    ctx.stroke();

    // Vantage ledges & cover foliage
    mission.vantages.forEach((v, idx) => {
      const isCurrent = idx === state.player.vantageIdx;
      // Stone/wooden branch platform
      ctx.fillStyle = "#2b241d";
      ctx.beginPath();
      ctx.roundRect(v.x1, v.y, v.x2 - v.x1, 16, 6);
      ctx.fill();

      ctx.strokeStyle = isCurrent ? "#ff8c1a" : "rgba(212, 162, 76, 0.35)";
      ctx.lineWidth = isCurrent ? 2.2 : 1.2;
      ctx.stroke();

      // Cover bushes on ledge
      v.covers.forEach((c) => {
        const midX = (c.x1 + c.x2) / 2;
        const width = c.x2 - c.x1;
        ctx.fillStyle = mission.theme === "aravalli" ? "rgba(74, 92, 46, 0.85)" : "rgba(28, 74, 44, 0.88)";
        ctx.beginPath();
        ctx.ellipse(midX, v.y - 8, width * 0.52, 20, 0, Math.PI, 0);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(midX - width * 0.22, v.y - 5, width * 0.3, 14, 0, Math.PI, 0);
        ctx.ellipse(midX + width * 0.22, v.y - 5, width * 0.3, 14, 0, Math.PI, 0);
        ctx.fill();

        if (mission.isTraining || mission.id === "pratapgad-scouts") {
          ctx.fillStyle = "rgba(180, 245, 200, 0.85)";
          ctx.font = "bold 11px system-ui, sans-serif";
          ctx.textAlign = "center";
          ctx.fillText("Hide [C]", midX, v.y - 31);
        }
      });
    });
  }

  function drawTrainingTargets() {
    if (!state.trainingTargets || state.trainingTargets.length === 0) return;
    for (const t of state.trainingTargets) {
      ctx.save();
      if (t.hitFlash > 0) ctx.filter = "brightness(1.7)";

      if (t.kind === "bullseye") {
        // Wooden post
        ctx.strokeStyle = "#5c3d24";
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(t.x, t.y);
        ctx.lineTo(t.x, mission.groundY);
        ctx.stroke();

        // Concentric straw target
        const rings = [
          { r: t.radius, col: "#d9c29c" },
          { r: t.radius * 0.72, col: "#b83227" },
          { r: t.radius * 0.36, col: "#ffd166" }
        ];
        rings.forEach((rg) => {
          ctx.fillStyle = rg.col;
          ctx.beginPath();
          ctx.arc(t.x, t.y, rg.r, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.strokeStyle = "#3b2616";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(t.x, t.y, t.radius, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = t.hit ? "#7df2b8" : "#f4ebd9";
        ctx.font = "bold 11px system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText((t.hit ? "✓ " : "") + t.label, t.x, t.y - t.radius - 10);
      } else if (t.kind === "moving") {
        // Track rail
        ctx.strokeStyle = "rgba(212, 162, 76, 0.35)";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(t.minX - 20, mission.groundY - 4);
        ctx.lineTo(t.maxX + 20, mission.groundY - 4);
        ctx.stroke();

        // Straw dummy on wheels
        ctx.fillStyle = "#c9a86a";
        ctx.fillRect(t.x - 10, t.y - 44, 20, 32);
        ctx.fillStyle = "#ffd166";
        ctx.beginPath();
        ctx.arc(t.x, t.y - 50, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#2b1d12";
        ctx.beginPath();
        ctx.arc(t.x - 8, t.y - 7, 7, 0, Math.PI * 2);
        ctx.arc(t.x + 8, t.y - 7, 7, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = t.hit ? "#7df2b8" : "#ffd166";
        ctx.font = "bold 11px system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText((t.hit ? "✓ " : "") + t.label, t.x, t.y - 66);
      }
      ctx.restore();
    }
  }

  function drawTorches() {
    for (const t of state.torches) {
      ctx.fillStyle = "#4b3828";
      ctx.fillRect(t.x - 3, t.y - 50, 6, 50);
      ctx.fillStyle = "#2a231e";
      ctx.fillRect(t.x - 8, t.y - 54, 16, 6);

      if (t.lit) {
        const fl = Math.sin(state.time * 16 + t.x) * 3;
        ctx.fillStyle = "#ff8c1a";
        ctx.beginPath();
        ctx.ellipse(t.x, t.y - 62, 7, 12 + fl * 0.4, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#fff1a8";
        ctx.beginPath();
        ctx.ellipse(t.x, t.y - 60, 3.5, 6, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  function drawTraps() {
    for (const t of state.traps) {
      if (t.destroyed) continue;
      if (t.kind === "boulder" || t.kind === "oilpot") {
        if (!t.triggered) {
          // Support beam + rope
          ctx.fillStyle = "#3f2e1f";
          ctx.fillRect(t.x - 22, t.anchorY - 12, 44, 12);
          ctx.strokeStyle = "#d4a24c";
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(t.x, t.anchorY);
          ctx.lineTo(t.x, t.currentY);
          ctx.stroke();

          if (mission.isTraining || mission.id === "umbarkhind") {
            ctx.fillStyle = "#ffd166";
            ctx.font = "bold 11px system-ui, sans-serif";
            ctx.textAlign = "center";
            ctx.fillText("Shoot Rope!", t.x, t.anchorY - 18);
          }
        }
        if (t.kind === "boulder") {
          ctx.fillStyle = "#6c645b";
          ctx.beginPath();
          ctx.arc(t.x, t.currentY + 12, t.radius, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = "#38332e";
          ctx.lineWidth = 2;
          ctx.stroke();
        } else {
          // Oil pot
          ctx.fillStyle = "#9c4221";
          ctx.beginPath();
          ctx.ellipse(t.x, t.currentY + 10, 16, 18, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#ff9933";
          ctx.beginPath();
          ctx.arc(t.x, t.currentY - 7, 5, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (t.kind === "barrel") {
        // Gunpowder barrel
        ctx.fillStyle = t.objective ? "#8f241e" : "#5e3c23";
        ctx.fillRect(t.x - 15, t.y - 36, 30, 36);
        ctx.strokeStyle = "#e6b85c";
        ctx.lineWidth = 2;
        ctx.strokeRect(t.x - 15, t.y - 36, 30, 36);
        ctx.fillStyle = "#ffcf70";
        ctx.font = "bold 11px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(t.objective ? "POWDER" : "OIL", t.x, t.y - 14);
      }
    }
  }

  function drawCarts() {
    for (const c of state.carts) {
      if (c.destroyed) {
        // Charred wreck
        ctx.fillStyle = "#241d19";
        ctx.fillRect(c.x - 42, c.y - 16, 84, 16);
        continue;
      }
      // Wooden supply wagon
      ctx.fillStyle = "#5c3d24";
      ctx.fillRect(c.x - 48, c.y - 44, 96, 28);
      ctx.strokeStyle = "#332113";
      ctx.lineWidth = 2;
      ctx.strokeRect(c.x - 48, c.y - 44, 96, 28);

      // Canopy tarp
      ctx.fillStyle = "#a8987d";
      ctx.beginPath();
      ctx.ellipse(c.x, c.y - 44, 44, 16, 0, Math.PI, 0);
      ctx.fill();

      // Wheels
      [c.x - 28, c.x + 28].forEach((wx) => {
        ctx.fillStyle = "#2b1d12";
        ctx.beginPath();
        ctx.arc(wx, c.y - 12, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#8c6b45";
        ctx.lineWidth = 2;
        ctx.stroke();
      });

      // HP Bar
      if (c.hp < c.maxHp) {
        ctx.fillStyle = "rgba(0,0,0,0.6)";
        ctx.fillRect(c.x - 32, c.y - 72, 64, 6);
        ctx.fillStyle = "#ff8c1a";
        ctx.fillRect(c.x - 32, c.y - 72, 64 * (c.hp / c.maxHp), 6);
      }
    }
  }

  function drawStuckArrows() {
    for (const sa of state.stuckArrows) {
      ctx.save();
      ctx.translate(sa.x, sa.y);
      ctx.rotate(sa.angle);
      ctx.strokeStyle = "#d9c29c";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-18, 0);
      ctx.lineTo(4, 0);
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawLures() {
    for (const l of state.lures) {
      const p = 1 - (l.life % 1);
      ctx.strokeStyle = `rgba(124, 232, 255, ${(1 - p) * 0.7})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(l.x, l.y - 6, 12 + p * 65, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  function drawEnemies() {
    for (const en of state.enemies) {
      if (en.state === "dead") continue;
      const bob = Math.sin(en.walkPhase) * 2;
      const x = en.x;
      const y = en.y;

      ctx.save();
      if (en.hurtFlash > 0) ctx.filter = "brightness(2)";

      // Legs
      ctx.strokeStyle = "#1f2428";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(x - 4, y - 20);
      ctx.lineTo(x - 6 + bob, y);
      ctx.moveTo(x + 4, y - 20);
      ctx.lineTo(x + 6 - bob, y);
      ctx.stroke();

      // Tunic / Armor
      ctx.fillStyle = en.armored ? "#596270" : en.type === "runner" ? "#8c3a2b" : "#3a4d3f";
      ctx.fillRect(x - 9, y - 40, 18, 22);

      // Head & Turban/Helm
      ctx.fillStyle = "#c9966b";
      ctx.beginPath();
      ctx.arc(x, y - 47, 7, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = en.type === "commander" ? "#e6b85c" : en.armored ? "#7c8796" : "#a83228";
      ctx.beginPath();
      ctx.arc(x, y - 50, 8, Math.PI, 0);
      ctx.fill();

      // Weapon
      if (en.type === "bandookchi") {
        // Matchlock musket + glowing aim line when aiming
        ctx.strokeStyle = "#2b1e16";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(x, y - 33);
        ctx.lineTo(x + en.facing * 26, y - 36);
        ctx.stroke();

        if (en.state === "alerted" && en.aimTimer > 0.35 && !state.player.concealed) {
          const progress = en.aimTimer / en.aimDuration;
          ctx.strokeStyle = `rgba(255, 75, 55, ${0.25 + progress * 0.65})`;
          ctx.lineWidth = 1 + progress * 1.5;
          ctx.setLineDash([6, 4]);
          ctx.beginPath();
          ctx.moveTo(x + en.facing * 26, y - 36);
          ctx.lineTo(state.player.x, state.player.y - (state.player.crouching ? 18 : 34));
          ctx.stroke();
          ctx.setLineDash([]);
        }
      } else if (en.type === "torchbearer") {
        ctx.strokeStyle = "#5c3d24";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(x + en.facing * 8, y - 24);
        ctx.lineTo(x + en.facing * 14, y - 48);
        ctx.stroke();
        if (en.torchLit) {
          ctx.fillStyle = "#ff8c1a";
          ctx.beginPath();
          ctx.arc(x + en.facing * 14, y - 52, 6, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        // Spear & shield
        ctx.strokeStyle = "#7a5b3e";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(x + en.facing * 8, y - 8);
        ctx.lineTo(x + en.facing * 13, y - 54);
        ctx.stroke();
      }

      ctx.restore();

      // Alert icon & HP bar
      if (en.state === "alerted" || en.state === "fleeing") {
        ctx.fillStyle = "#ff5c4d";
        ctx.font = "bold 15px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(en.state === "fleeing" ? ">> !" : "!", x, y - 64);
      } else if (en.state === "suspicious") {
        ctx.fillStyle = "#ffd166";
        ctx.font = "bold 14px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("?", x, y - 64);
      }

      if (en.hp < en.maxHp) {
        ctx.fillStyle = "rgba(0,0,0,0.65)";
        ctx.fillRect(x - 16, y - 62, 32, 4);
        ctx.fillStyle = "#e63946";
        ctx.fillRect(x - 16, y - 62, 32 * (en.hp / en.maxHp), 4);
      }
    }
  }

  function drawPlayer() {
    const p = state.player;
    const x = p.x;
    const y = p.y;
    const h = p.crouching ? 26 : 42;

    ctx.save();
    if (p.concealed) ctx.globalAlpha = 0.65;
    if (p.hurtTimer > 0) ctx.filter = "brightness(1.8)";

    // Mavale / Bhil Archer body (white-gold angarkha & saffron pheta turban)
    ctx.fillStyle = "#d9d2c3";
    ctx.fillRect(x - 8, y - h, 16, h * 0.62);

    // Waist sash (saffron)
    ctx.fillStyle = "#ff8c1a";
    ctx.fillRect(x - 9, y - h * 0.45, 18, 5);

    // Legs
    ctx.strokeStyle = "#2b251f";
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(x - 4, y - h * 0.38);
    ctx.lineTo(x - 6, y);
    ctx.moveTo(x + 4, y - h * 0.38);
    ctx.lineTo(x + 6, y);
    ctx.stroke();

    // Head + Saffron Pheta Turban
    const headY = y - h - 6;
    ctx.fillStyle = "#c9966b";
    ctx.beginPath();
    ctx.arc(x, headY, 6.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#ff7b14";
    ctx.beginPath();
    ctx.ellipse(x, headY - 3, 9, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Composite Horn Bow (Kaman)
    const aim = getAimAngleAndPower();
    const pull = mouse.drawing ? aim.ratio * 10 : 0;
    const bowCenterY = y - (p.crouching ? 24 : 38);

    ctx.save();
    ctx.translate(x, bowCenterY);
    ctx.rotate(aim.angle);

    // Bow limbs
    ctx.strokeStyle = "#d4a24c";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(8, -19);
    ctx.quadraticCurveTo(18 - pull * 0.3, 0, 8, 19);
    ctx.stroke();

    // Bowstring
    ctx.strokeStyle = "#f4ebd9";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(8, -19);
    ctx.lineTo(6 - pull, 0);
    ctx.lineTo(8, 19);
    ctx.stroke();

    // Nocked arrow if drawing
    if (mouse.drawing) {
      ctx.strokeStyle = state.selectedArrow === "agni" ? "#ff7b14" : "#f4ebd9";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(6 - pull, 0);
      ctx.lineTo(26 - pull * 0.3, 0);
      ctx.stroke();
    }

    ctx.restore();
    ctx.restore();

    // Draw sweet-spot tension ring around archer when drawing
    if (mouse.drawing) {
      const ratio = aim.ratio;
      ctx.strokeStyle = ratio >= 0.85 ? "#6df0b0" : "#ff8c1a";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(x, bowCenterY, 28, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ratio);
      ctx.stroke();
    }
  }

  function drawArrows() {
    for (const ar of state.arrows) {
      const ang = Math.atan2(ar.vy, ar.vx);
      ctx.strokeStyle = ar.type === "agni" ? "rgba(255, 140, 26, 0.55)" : "rgba(244, 235, 217, 0.35)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ar.trail.forEach((pt, idx) => {
        if (idx === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      });
      ctx.stroke();

      ctx.save();
      ctx.translate(ar.x, ar.y);
      ctx.rotate(ang);
      ctx.strokeStyle = ar.type === "agni" ? "#ffcf70" : ar.type === "shabda" ? "#7ce8ff" : "#f4ebd9";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-16, 0);
      ctx.lineTo(8, 0);
      ctx.stroke();
      ctx.fillStyle = ar.type === "agni" ? "#ff5500" : "#cbd5e1";
      ctx.beginPath();
      ctx.moveTo(11, 0);
      ctx.lineTo(5, -3);
      ctx.lineTo(5, 3);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }

  function drawEnemyProjectiles() {
    ctx.fillStyle = "#ffdf80";
    for (const b of state.enemyProjectiles) {
      ctx.beginPath();
      ctx.arc(b.x, b.y, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawNightLighting(theme) {
    if (theme !== "night" && theme !== "dawn_fog") return;
    const isNight = theme === "night";

    // Subtle atmospheric overlay with warm light cutouts around torches & fire
    ctx.save();
    ctx.fillStyle = isNight ? "rgba(6, 10, 20, 0.45)" : "rgba(180, 185, 195, 0.14)";
    ctx.fillRect(0, 0, W, H);

    if (isNight) {
      ctx.globalCompositeOperation = "lighter";
      const glowAt = (gx, gy, r, col) => {
        const g = ctx.createRadialGradient(gx, gy, 4, gx, gy, r);
        g.addColorStop(0, col);
        g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(gx, gy, r, 0, Math.PI * 2);
        ctx.fill();
      };
      state.torches.forEach((t) => {
        if (t.lit) glowAt(t.x, t.y - 55, t.radius, "rgba(255, 145, 40, 0.25)");
      });
      state.enemies.forEach((e) => {
        if (e.state !== "dead" && e.torchLit) glowAt(e.x, e.y - 45, 115, "rgba(255, 145, 40, 0.22)");
      });
      state.arrows.forEach((a) => {
        if (a.type === "agni") glowAt(a.x, a.y, 70, "rgba(255, 130, 30, 0.3)");
      });
    }
    ctx.restore();
  }

  function drawParticles() {
    for (const pt of state.particles) {
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function drawWeather(theme) {
    if (theme === "monsoon") {
      ctx.strokeStyle = "rgba(180, 215, 210, 0.28)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      for (const r of state.rain) {
        ctx.moveTo(r.x, r.y);
        ctx.lineTo(r.x + state.wind * 0.14, r.y + r.len);
      }
      ctx.stroke();
    } else if (theme === "night") {
      ctx.fillStyle = "rgba(175, 255, 120, 0.65)";
      for (const r of state.rain) {
        const a = 0.3 + 0.7 * Math.abs(Math.sin(r.phase));
        ctx.globalAlpha = a;
        ctx.beginPath();
        ctx.arc(r.x, r.y, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    } else {
      ctx.fillStyle = "rgba(255, 220, 170, 0.22)";
      for (const r of state.rain) {
        ctx.beginPath();
        ctx.arc(r.x, r.y, r.size, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  function drawAimTrajectory() {
    if (!mouse.drawing) return;
    const { originX, originY, angle, ratio } = getAimAngleAndPower();
    const speed = 390 + ratio * 660;
    let vx = Math.cos(angle) * speed;
    let vy = Math.sin(angle) * speed;
    let x = originX;
    let y = originY;
    const windAccel = state.wind * 2.6;
    const step = 0.04;

    const dotCount = mission && mission.isTraining ? 22 : 12;
    for (let i = 0; i < dotCount; i++) {
      vx += windAccel * step;
      vy += GRAVITY * step;
      x += vx * step;
      y += vy * step;
      ctx.fillStyle = `rgba(255, 220, 140, ${Math.max(0.15, 0.88 - i * (0.72 / dotCount))})`;
      ctx.beginPath();
      ctx.arc(x, y, Math.max(1.2, 2.6 - i * 0.06), 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawCallouts() {
    ctx.font = "bold 13px system-ui, sans-serif";
    ctx.textAlign = "center";
    for (const c of state.callouts) {
      ctx.globalAlpha = Math.min(1, c.life / c.maxLife);
      ctx.fillStyle = "rgba(0,0,0,0.6)";
      ctx.fillText(c.text, c.x + 1, c.y + 1);
      ctx.fillStyle = c.color;
      ctx.fillText(c.text, c.x, c.y);
    }
    ctx.globalAlpha = 1;
  }

  // Main Loop
  function loop(ts) {
    if (!lastTime) lastTime = ts;
    const dt = Math.min(0.05, (ts - lastTime) / 1000);
    lastTime = ts;

    update(dt);
    render();
    requestAnimationFrame(loop);
  }

  openWelcome();
  requestAnimationFrame(loop);
})();
