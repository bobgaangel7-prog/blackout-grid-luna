(() => {
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");

  let width = 0;
  let height = 0;

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width * window.devicePixelRatio;
    canvas.height = height * window.devicePixelRatio;
    ctx.setTransform(window.devicePixelRatio, 0, 0, window.devicePixelRatio, 0, 0);
  }
  window.addEventListener("resize", resize);
  resize();

  let sceneData = {
    id: "ruelle",
    title: "CHAPITRE I — LA COUR & LA RUELLE",
    skyTop: "#090d16",
    skyBottom: "#172236",
    hotspots: [
      { id: "flaque", label: "La flaque pâle", x: 0.45, dialogueId: "flaque_intro" },
      { id: "grille", label: "La grille rouillée", x: 0.83, dialogueId: "grille_examine" }
    ]
  };

  let dialoguesDB = {
    flaque_intro: {
      speaker: "LUNA",
      mood: "Troublée",
      lines: [
        "L'eau froide reflète un ciel sans étoiles... Comme la nuit où tout a basculé.",
        "Une lueur pâle tremble juste sous la surface."
      ],
      choices: [
        { text: "Ramasser l'éclat de verre froid", item: { id: "glass_shard", name: "Éclat de miroir froid", desc: "Reflète une silhouette familière." }, lucidityDelta: 5 },
        { text: "Reculer en silence", lucidityDelta: -5 }
      ]
    },
    grille_examine: {
      speaker: "LUNA",
      mood: "Déterminée",
      lines: [
        "Le cadenas est rongé par la rouille, mais la ruelle derrière mène vers la ville basse.",
        "Je ne resterai pas enfermée ici."
      ],
      choices: [
        { text: "Forcer le passage vers l'Acte II (Refuge)", switchAct: 2 },
        { text: "Observer encore la cour", lucidityDelta: 0 }
      ]
    }
  };

  Promise.all([
    fetch("scenes/ruelle.json").then((r) => r.json()).catch(() => null),
    fetch("data/dialogues.json").then((r) => r.json()).catch(() => null)
  ]).then(([sJson, dJson]) => {
    if (sJson) sceneData = sJson;
    if (dJson) dialoguesDB = dJson;
    syncHUD();
  });

  const state = SaveManager.get();
  const luna = {
    xRatio: state.lunaX || 0.25,
    targetXRatio: state.lunaX || 0.25,
    facing: 1,
    walkPhase: 0,
    walkBlend: 0,
    interactTimer: 0,
    attackTimer: 0,
    jumpVel: 0,
    jumpOffset: 0,
    pendingHotspot: null
  };

  let joyVecX = 0;

  const hudTitle = document.getElementById("chapter-title");
  const actLabel = document.getElementById("act-label");
  const lucidityFill = document.getElementById("lucidity-fill");
  const journalCount = document.getElementById("journal-count");
  const actionHud = document.getElementById("action-hud");
  const hintBanner = document.getElementById("hint-banner");

  function syncHUD() {
    const s = SaveManager.get();
    actLabel.textContent = s.act === 2 ? "ACTE II — MODE ACTION" : "ACTE I";
    hudTitle.textContent = s.act === 2 ? "CHAPITRE II — LA QUÊTE D'UN REFUGE" : sceneData.title;
    lucidityFill.style.width = `${Math.max(0, Math.min(100, s.lucidity))}%`;
    journalCount.textContent = s.items.length;

    if (s.act === 2) {
      actionHud.classList.remove("hidden");
      hintBanner.textContent = "Utilise le joystick pour déplacer Luna et la lame pour te défendre.";
    } else {
      actionHud.classList.add("hidden");
      hintBanner.textContent = "Touche un point lumineux ou le sol pour guider Luna...";
    }
  }

  const dialogueBox = document.getElementById("dialogue-box");
  const speakerName = document.getElementById("speaker-name");
  const speakerMood = document.getElementById("speaker-mood");
  const dialogueText = document.getElementById("dialogue-text");
  const dialogueChoices = document.getElementById("dialogue-choices");
  const btnNext = document.getElementById("btn-dialogue-next");

  let activeDialogue = null;
  let lineIndex = 0;

  function openDialogue(id) {
    const dlg = dialoguesDB[id];
    if (!dlg) return;
    activeDialogue = dlg;
    lineIndex = 0;
    luna.interactTimer = 0.7;
    AudioEngine.interact();
    renderDialogueLine();
    dialogueBox.classList.remove("hidden");
  }

  function renderDialogueLine() {
    speakerName.textContent = activeDialogue.speaker;
    speakerMood.textContent = activeDialogue.mood;
    dialogueText.textContent = activeDialogue.lines[lineIndex];
    dialogueChoices.innerHTML = "";

    const isLast = lineIndex >= activeDialogue.lines.length - 1;
    if (isLast && activeDialogue.choices) {
      btnNext.classList.add("hidden");
      activeDialogue.choices.forEach((choice) => {
        const btn = document.createElement("button");
        btn.className = "choice-btn";
        btn.textContent = choice.text;
        btn.onclick = () => {
          if (choice.item) SaveManager.addItem(choice.item);
          if (typeof choice.lucidityDelta === "number") {
            const cur = SaveManager.get().lucidity;
            SaveManager.update({ lucidity: Math.max(0, Math.min(100, cur + choice.lucidityDelta)) });
          }
          if (choice.switchAct) {
            SaveManager.update({ act: choice.switchAct });
          }
          closeDialogue();
          syncHUD();
        };
        dialogueChoices.appendChild(btn);
      });
    } else {
      btnNext.classList.remove("hidden");
    }
  }

  function closeDialogue() {
    activeDialogue = null;
    dialogueBox.classList.add("hidden");
  }

  btnNext.addEventListener("click", () => {
    if (!activeDialogue) return;
    if (lineIndex < activeDialogue.lines.length - 1) {
      lineIndex++;
      renderDialogueLine();
    } else {
      closeDialogue();
    }
  });

  canvas.addEventListener("pointerdown", (e) => {
    if (activeDialogue || SaveManager.get().act === 2) return;
    const rect = canvas.getBoundingClientRect();
    const clickRatio = Math.max(0.08, Math.min(0.92, (e.clientX - rect.left) / rect.width));

    const hit = sceneData.hotspots.find((sp) => Math.abs(sp.x - clickRatio) < 0.08);
    if (hit) {
      luna.targetXRatio = Math.max(0.1, Math.min(0.9, hit.x - 0.06));
      luna.pendingHotspot = hit;
    } else {
      luna.targetXRatio = clickRatio;
      luna.pendingHotspot = null;
    }
  });

  const joyZone = document.getElementById("joystick-zone");
  const joyKnob = document.getElementById("joystick-knob");

  joyZone.addEventListener("pointermove", (e) => {
    if (e.buttons === 0 && e.pointerType === "mouse") return;
    const rect = joyZone.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const maxR = rect.width * 0.38;
    const clamped = Math.max(-maxR, Math.min(maxR, dx));
    joyKnob.style.transform = `translate(calc(-50% + ${clamped}px), -50%)`;
    const norm = clamped / maxR;
    joyVecX = Math.abs(norm) < 0.15 ? 0 : norm;
  });

  const resetJoy = () => {
    joyVecX = 0;
    joyKnob.style.transform = "translate(-50%, -50%)";
  };
  joyZone.addEventListener("pointerup", resetJoy);
  joyZone.addEventListener("pointercancel", resetJoy);

  document.getElementById("btn-jump").addEventListener("pointerdown", () => {
    if (luna.jumpOffset === 0) {
      luna.jumpVel = -420;
      AudioEngine.jump();
    }
  });

  document.getElementById("btn-attack").addEventListener("pointerdown", () => {
    luna.attackTimer = 0.35;
    AudioEngine.slash();
  });

  const journalModal = document.getElementById("journal-modal");
  const journalList = document.getElementById("journal-list");

  document.getElementById("btn-journal").addEventListener("click", () => {
    const items = SaveManager.get().items;
    journalList.innerHTML = items.length
      ? items.map((i) => `<div class="journal-item"><strong>${i.name}</strong><br/><span>${i.desc}</span></div>`).join("")
      : `<p style="color:#93a1b8;font-size:0.85rem;">Aucun souvenir consigné pour l'instant.</p>`;
    journalModal.classList.remove("hidden");
  });

  document.getElementById("btn-close-journal").addEventListener("click", () => journalModal.classList.add("hidden"));
  document.getElementById("btn-switch-act").addEventListener("click", () => {
    const nextAct = SaveManager.get().act === 1 ? 2 : 1;
    SaveManager.update({ act: nextAct });
    journalModal.classList.add("hidden");
    syncHUD();
  });
  document.getElementById("btn-reset-save").addEventListener("click", () => {
    SaveManager.reset();
    luna.xRatio = 0.25;
    luna.targetXRatio = 0.25;
    journalModal.classList.add("hidden");
    syncHUD();
  });

  document.getElementById("btn-audio").addEventListener("click", (e) => {
    const muted = AudioEngine.toggleMute();
    e.currentTarget.textContent = muted ? "🔇" : "🔊";
  });

  let lastTime = performance.now();
  let stepSoundTimer = 0;

  function loop(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    const t = now / 1000;
    const curState = SaveManager.get();

    let moving = false;
    if (curState.act === 2 && joyVecX !== 0) {
      luna.xRatio = Math.max(0.08, Math.min(0.92, luna.xRatio + joyVecX * 0.34 * dt));
      luna.targetXRatio = luna.xRatio;
      luna.facing = joyVecX > 0 ? 1 : -1;
      moving = true;
    } else {
      const diff = luna.targetXRatio - luna.xRatio;
      if (Math.abs(diff) > 0.005) {
        const dir = Math.sign(diff);
        luna.facing = dir;
        luna.xRatio += dir * Math.min(Math.abs(diff), 0.26 * dt);
        moving = true;
      } else if (luna.pendingHotspot) {
        const spot = luna.pendingHotspot;
        luna.pendingHotspot = null;
        SaveManager.update({ lunaX: luna.xRatio });
        openDialogue(spot.dialogueId);
      }
    }

    if (luna.jumpOffset < 0 || luna.jumpVel < 0) {
      luna.jumpOffset += luna.jumpVel * dt;
      luna.jumpVel += 1180 * dt;
      if (luna.jumpOffset >= 0) {
        luna.jumpOffset = 0;
        luna.jumpVel = 0;
      }
    }

    luna.walkBlend += ((moving ? 1 : 0) - luna.walkBlend) * Math.min(1, dt * 10);
    if (moving) {
      luna.walkPhase += dt * 9.5;
      stepSoundTimer += dt;
      if (stepSoundTimer > 0.34) {
        stepSoundTimer = 0;
        AudioEngine.step();
      }
    }

    if (luna.interactTimer > 0) luna.interactTimer = Math.max(0, luna.interactTimer - dt);
    if (luna.attackTimer > 0) luna.attackTimer = Math.max(0, luna.attackTimer - dt);

    ctx.clearRect(0, 0, width, height);
    SceneRenderer.drawBackground(ctx, width, height, sceneData, t);

    if (curState.act === 1) {
      SceneRenderer.drawHotspots(ctx, width, height, sceneData.hotspots, t);
    }

    const scale = Math.max(1.25, Math.min(2.15, (height * 0.48) / 160));
    const bobY = luna.jumpOffset + Math.abs(Math.sin(luna.walkPhase)) * -4 * luna.walkBlend + Math.sin(t * 2.2) * 1.5;

    SceneRenderer.drawLuna(ctx, width * luna.xRatio, height * 0.76, scale, {
      time: t,
      act: curState.act,
      facing: luna.facing,
      walkPhase: luna.walkPhase,
      walkBlend: luna.walkBlend,
      bobY,
      jumpBend: luna.jumpOffset < -4 ? 0.55 : 0,
      interactAngle: luna.interactTimer > 0 ? -0.85 : 0,
      attackAngle: luna.attackTimer > 0 ? -Math.sin((luna.attackTimer / 0.35) * Math.PI) * 1.65 : 0,
      blinking: (t % 4.2) > 4.05
    });

    requestAnimationFrame(loop);
  }

  syncHUD();
  requestAnimationFrame(loop);
})();
                       
