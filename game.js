(() => {
  "use strict";

  const byId = id => document.getElementById(id);
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const list = [
    {
      id: "rainbow", name: "Rainbow Trout", rarity: "Common", min: .45, max: 1.9, color: 0xa48977,
      paint: ["#465b48", "#91a584", "#ddd8be", "#d795a1"],
      description: "Look for the rosy stripe along its side. Rainbow trout take a lure readily in cool, open water."
    }, {
      id: "perch", name: "Yellow Perch", rarity: "Common", min: .16, max: .78, color: 0xd5ac55,
      paint: ["#626e37", "#c3a752", "#e6d9a0", "#c58c45"],
      description: "Dark bars and orange fins give this small fish away. Short casts along the shallows are a good bet."
    }, {
      id: "bass", name: "Largemouth Bass", rarity: "Uncommon", min: .9, max: 3.8, color: 0x9f9d68,
      paint: ["#484f39", "#879565", "#d5d3a0", "#788250"],
      description: "A broad mouth and dark lateral band mark this strong fighter. Try a cast between the shore and open water."
    }, {
      id: "pike", name: "Northern Pike", rarity: "Rare", min: 2.1, max: 7.5, color: 0x9aab75,
      paint: ["#3c5842", "#708750", "#ced399", "#a97952"],
      description: "An elongated hunter with a speckled flank. It puts steady pressure on your line, so reel in short bursts."
    }, {
      id: "golden", name: "Golden Trout", rarity: "Legendary", min: .65, max: 2.7, color: 0xe9ad4f,
      paint: ["#8c7141", "#d8ad50", "#f4df95", "#d7734f"],
      description: "Its golden flanks and vermilion stripe flash in the sunlight. Long casts into the deepest water give you the best odds."
    }
  ];

  function trace(ctx, points) {
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    for (const segment of points.slice(1)) {
      if (segment.length === 2) ctx.lineTo(...segment);
      else ctx.bezierCurveTo(...segment);
    }
    ctx.closePath();
  }

  function drawFish(canvas, species) {
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const { width, height } = canvas;
    ctx.clearRect(0, 0, width, height);
    const fit = Math.min(width / 218, height / 92);
    const [back, flank, belly, fins] = species.paint;
    const pike = species.id === "pike";
    const broad = species.id === "perch" || species.id === "bass";
    const spinous = broad ? 20 : 0;
    ctx.save();
    ctx.translate((width - 214 * fit) / 2, (height - 89 * fit) / 2);
    ctx.scale(fit, fit);
    ctx.translate(0, pike ? 7 : 0);
    if (pike) ctx.scale(1, .84);
    ctx.shadowColor = "#0e1b12a0";
    ctx.shadowBlur = 7;
    ctx.shadowOffsetY = 3;

    const fillFin = points => {
      trace(ctx, points);
      const gradient = ctx.createLinearGradient(0, 6, 0, 80);
      gradient.addColorStop(0, back);
      gradient.addColorStop(.46, fins);
      gradient.addColorStop(1, back);
      ctx.fillStyle = gradient;
      ctx.fill();
      ctx.strokeStyle = "#14221b93";
      ctx.lineWidth = 1.25;
      ctx.stroke();
    };

    fillFin([[168, 44], [183, 45, 195, 28, 208, 25], [205, 34, 206, 41, 198, 47], [204, 51, 209, 59, 209, 66], [189, 62, 182, 52, 167, 53]]);
    fillFin([[pike ? 115 : 60, 32], [pike ? 130 : 67, 24 - spinous * .44], [pike ? 143 : 78, 14 - spinous * .15], [pike ? 155 : 91, broad ? 18 : 13], [pike ? 172 : 114, 34], [pike ? 153 : 84, 37]]);
    fillFin([[112, 58], [142, 56], [143, 68, 138, 75, 129, 77], [119, 69, 116, 64, 112, 58]]);
    ctx.shadowColor = "transparent";

    const shape = pike ?
      [[7, 42], [10, 37, 33, 34, 48, 33], [82, 20, 118, 26, 152, 37], [168, 42, 175, 44, 184, 43], [184, 49], [173, 51, 172, 54, 153, 56], [111, 63, 66, 68, 41, 56], [24, 55, 12, 51, 7, 48], [7, 42]] :
      [[7, 43], [12, 36, 22, 33, 42, 30], [63, broad ? 14 : 21, 94, broad ? 13 : 21, 121, 29], [144, 33, 163, 45, 181, 43], [181, 51], [164, 53, 148, 58, 129, 62], [105, 74, 61, broad ? 83 : 70, 37, 60], [25, 57, 11, 54, 7, 48], [7, 43]];
    trace(ctx, shape);
    ctx.save();
    ctx.clip();
    const body = ctx.createLinearGradient(0, 18, 0, 72);
    body.addColorStop(0, back);
    body.addColorStop(.48, flank);
    body.addColorStop(.69, belly);
    body.addColorStop(1, "#ede0b6");
    ctx.fillStyle = body;
    ctx.fillRect(0, 0, 212, 90);
    if (species.id === "perch") {
      ctx.fillStyle = "#41502fc0";
      for (let i = 0; i < 6; i++) {
        const x = 43 + i * 19;
        trace(ctx, [[x, 15], [x + 13, 18], [x + 12, 39, x + 14, 48, x + 9, 60 - i * 1.5], [x + 5, 46, x + 4, 33, x, 15]]);
        ctx.fill();
      }
    } else {
      if (species.id !== "pike") {
        ctx.strokeStyle = species.id === "bass" ? "#3d5238a8" : fins;
        ctx.globalAlpha = .78;
        ctx.lineWidth = species.id === "bass" ? 5 : 8;
        ctx.beginPath();
        ctx.moveTo(24, 47);
        ctx.bezierCurveTo(83, 52, 131, 43, 177, 46);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
      for (let i = 0; i < 56; i++) {
        const x = 35 + ((i * 43.121) % 134);
        const y = 23 + ((i * 17.838) % (pike ? 34 : 23));
        ctx.fillStyle = pike ? "#e6de9799" : "#243e31b5";
        ctx.beginPath();
        ctx.ellipse(x, y, pike ? 2.6 : 1.0 + (i % 4) * .25, pike ? 1.4 : .95, -.31, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.strokeStyle = "#ecf0c952";
    ctx.lineWidth = .65;
    for (let row = 0; row < 6; row++) {
      for (let x = 47 + (row % 2) * 3; x < 167; x += 6) {
        const y = 35 + row * 4;
        ctx.beginPath();
        ctx.arc(x, y, 2.9, -1, 1);
        ctx.stroke();
      }
    }
    ctx.restore();
    trace(ctx, shape);
    ctx.strokeStyle = "#18272092";
    ctx.lineWidth = 1.15;
    ctx.stroke();
    fillFin([[47, 52], [60, 52], [67, 62, 82, 69, 81, 73], [68, 72, 53, 66, 47, 52]]);
    ctx.strokeStyle = "#3a4736a8";
    ctx.lineWidth = 1.45;
    ctx.beginPath();
    ctx.moveTo(42, 33);
    ctx.quadraticCurveTo(53, 45, 41, 57);
    ctx.moveTo(8, 47);
    ctx.quadraticCurveTo(19, 51, pike ? 36 : 22, pike ? 47 : 46);
    ctx.stroke();
    for (const [x, y, r, tint] of [[25, 39, 4.65, "#e5ca82"], [24.6, 39.2, 3.05, "#1b2821"], [23.8, 38.2, 1.12, "#fbf7d7"]]) {
      ctx.fillStyle = tint;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  const saveKey = "stillwater.catches.v1";
  function readProfile() {
    try {
      const stored = JSON.parse(localStorage.getItem(saveKey));
      const profile = Object.create(null);
      for (const species of list) {
        const catchData = stored?.[species.id];
        if (Number.isSafeInteger(catchData?.count) && catchData.count > 0 && Number.isFinite(catchData.best) && catchData.best > 0) {
          profile[species.id] = { count: catchData.count, best: catchData.best };
        }
      }
      return profile;
    } catch {
      return Object.create(null);
    }
  }

  const profile = readProfile();
  const session = { count: 0, best: 0 };
  const weightText = weight => weight.toFixed(2) + " kg";
  const sound = createSound();
  const help = byId("help-dialog");
  const journal = byId("journal-dialog");
  const fishDialog = byId("fish-dialog");
  const dialogs = [help, journal, fishDialog];
  const action = byId("action");
  let input = null;
  let openSpeciesFrom = null;
  const state = { phase: "ready", elapsed: 0, animation: 0, power: 0, tension: 0, flight: 0, float: null, bucketFish: [] };
  let castTarget = null;
  let biteTime = 0;
  let fishChosen = null;
  let retrieveDistance = 0;
  let depthAngle = 0;
  let overload = 0;
  let outcome = "";
  let lastTime = 0;
  let time = 0;

  const scene = window.StillwaterScene(byId("view"));
  if (!scene.is3D) byId("view-label").textContent = "LAKE VIEW";
  const icon = name => '<svg class="icon" aria-hidden="true"><use href="#icon-' + name + '"/></svg>';
  const formatCount = (count, single, plural) => count + " " + (count === 1 ? single : plural);

  function makeSpeciesRow(species, expanded) {
    const known = profile[species.id];
    const row = document.createElement("button");
    row.className = "species-row";
    row.type = "button";
    row.innerHTML = '<span class="fish-plate"><canvas width="160" height="88" aria-hidden="true"></canvas></span>' +
      '<span><strong class="species-name"></strong><span class="rarity"></span></span>' +
      (expanded ? '<span class="entry-note"></span>' : '<span class="species-status" aria-hidden="true"></span>');
    row.querySelector(".species-name").textContent = species.name;
    const rarity = row.querySelector(".rarity");
    rarity.textContent = species.rarity.toUpperCase();
    rarity.classList.add(species.rarity.toLowerCase());
    row.setAttribute("aria-label", species.name + ", " + species.rarity + ", " + (known ? "discovered" : "undiscovered"));
    if (expanded) {
      row.querySelector(".entry-note").textContent = known ? weightText(known.best) : "Undiscovered";
    } else if (known) {
      const status = row.querySelector(".species-status");
      status.classList.add("found");
      status.innerHTML = icon("check");
    }
    drawFish(row.querySelector("canvas"), species);
    row.addEventListener("click", () => showFish(species, null, row));
    return row;
  }

  function updateJournal() {
    const discovered = list.filter(species => profile[species.id]).length;
    byId("species-count").textContent = discovered + " / " + list.length;
    byId("discovery").setAttribute("aria-valuenow", discovered);
    byId("discovery-fill").style.width = (discovered / list.length * 100) + "%";
    byId("journal-summary").textContent = discovered + " of " + list.length + " species discovered at Pinewood Lake";
    byId("species-list").replaceChildren(...list.map(species => makeSpeciesRow(species, false)));
    byId("journal-entries").replaceChildren(...list.map(species => makeSpeciesRow(species, true)));
    byId("caught-count").textContent = session.count;
    byId("best-catch").textContent = session.best ? weightText(session.best) : "—";
  }

  function highlightTab(id = "lake-tab") {
    for (const tab of document.querySelectorAll(".nav-button")) {
      const selected = tab.id === id;
      tab.classList.toggle("active", selected);
      if (selected) tab.setAttribute("aria-current", id === "lake-tab" ? "page" : "true");
      else tab.removeAttribute("aria-current");
    }
  }

  function openDialog(dialog, tab) {
    cancelPress();
    if (!dialog.open) dialog.showModal();
    if (tab) highlightTab(tab);
  }

  function showFish(species, landed, from = null) {
    const known = profile[species.id];
    openSpeciesFrom = from;
    byId("fish-title").textContent = species.name;
    byId("fish-subtitle").textContent = landed ?
      species.rarity + " catch" + (landed.record ? " · Personal best" : "") :
      species.rarity + " · " + (known ? "Discovered" : "Undiscovered");
    byId("fish-dialog-icon").innerHTML = icon(landed ? "trophy" : "fish");
    byId("fish-description").textContent = species.description;
    const stats = byId("fish-stats");
    stats.replaceChildren();
    const values = landed ?
      [[weightText(landed.weight), "Catch weight"], [weightText(known.best), "Personal best"]] :
      [[known ? weightText(known.best) : "—", "Personal best"], [String(known?.count || 0), "Total landed"]];
    for (const [value, label] of values) {
      const cell = document.createElement("div");
      const number = document.createElement("strong");
      const caption = document.createElement("span");
      number.textContent = value;
      caption.textContent = label;
      cell.append(number, caption);
      stats.append(cell);
    }
    drawFish(byId("fish-hero"), species);
    openDialog(fishDialog);
  }

  function createSound() {
    let ctx, master, ambient, enabled = false;
    const Context = window.AudioContext || window.webkitAudioContext;
    const resume = async () => {
      if (!Context) return false;
      try {
        if (!ctx) {
          ctx = new Context();
          master = ctx.createGain();
          master.gain.value = 0;
          master.connect(ctx.destination);
          const buffer = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate);
          const sample = buffer.getChannelData(0);
          let previous = 0;
          for (let i = 0; i < sample.length; i++) {
            previous = (previous + Math.random() * .074 - .037) * .975;
            sample[i] = previous * (.75 + .25 * Math.sin(i * 2 * Math.PI / sample.length));
          }
          ambient = ctx.createBufferSource();
          ambient.buffer = buffer;
          ambient.loop = true;
          ambient.connect(master);
          ambient.start();
        }
        await ctx.resume();
        return true;
      } catch {
        return false;
      }
    };
    return {
      async toggle() {
        if (!enabled && !await resume()) return false;
        enabled = !enabled;
        master.gain.setTargetAtTime(enabled ? .45 : 0, ctx.currentTime, .055);
        return enabled;
      },
      play(kind) {
        if (!enabled) return;
        const notes = {
          cast: [[250, .08], [390, .09]], splash: [[210, .10], [130, .13]], bite: [[690, .10], [840, .13]],
          hook: [[370, .08], [570, .10]], caught: [[392, .12], [494, .12], [587, .13], [784, .24]], lost: [[330, .15], [177, .21]]
        }[kind];
        let offset = 0;
        for (const [frequency, duration] of notes) {
          const oscillator = ctx.createOscillator();
          const tone = ctx.createGain();
          const start = ctx.currentTime + offset;
          oscillator.type = "sine";
          oscillator.frequency.value = frequency;
          tone.gain.setValueAtTime(.001, start);
          tone.gain.exponentialRampToValueAtTime(.20, start + .018);
          tone.gain.exponentialRampToValueAtTime(.001, start + duration);
          oscillator.connect(tone).connect(master);
          oscillator.start(start);
          oscillator.stop(start + duration);
          offset += duration * .74;
        }
      }
    };
  }

  const screens = {
    ready: ["Ready to cast", "Cast Line", "Make your first cast", "Hold to build power, then release to bait and cast.", ""],
    charging: ["Building cast power", "Release to Cast", "", "", ""],
    baiting: ["Baiting the hook", "Baiting…", "Preparing your line", "Taking a worm from the bait bucket.", "neutral"],
    casting: ["Cast in flight", "Casting…", "Watch your float", "Your line is settling on the water.", "neutral"],
    waiting: ["Waiting for a bite", "Waiting…", "Watch your float", "Press Space or tap the button as soon as a fish bites.", "neutral"],
    bite: ["A fish is biting!", "Hook Fish", "Set the hook", "Press now before the fish swims away.", "warning"],
    reeling: ["Reeling in", "Reel In", "", "", ""],
    stowing: ["Stowing catch", "Landing…", "Catch secured", "Putting your fish in the bucket.", ""],
    caught: ["Fish landed", "Cast Again", "Ready for another catch?", "Hold to build power, then release to bait and cast.", ""],
    lost: ["Fish got away", "Cast Again", "Cast another line", "", "warning"]
  };

  function setPhase(phase) {
    state.phase = phase;
    state.elapsed = 0;
    state.animation = 0;
    const [status, buttonText, title, detail, tone] = screens[phase];
    byId("state-label").textContent = status;
    byId("stage-state").dataset.tone = tone;
    byId("action-label").textContent = buttonText;
    byId("action-title").textContent = title;
    byId("action-detail").textContent = phase === "lost" ? outcome : detail;
    byId("bite-alert").hidden = phase !== "bite";
    action.disabled = ["baiting", "casting", "waiting", "stowing"].includes(phase);

    const showMeter = phase === "charging" || phase === "reeling";
    byId("meters").hidden = !showMeter;
    byId("action-help").hidden = showMeter;
    byId("tension-meter").hidden = phase !== "reeling";
    byId("power-label").textContent = phase === "reeling" ? "Distance left" : "Cast power";
    if (showMeter) updateMeters();
  }

  function updateMeters() {
    if (state.phase === "charging") {
      const amount = Math.round(state.power * 100);
      byId("power-fill").style.width = amount + "%";
      byId("power-value").textContent = amount + "%";
      return;
    }
    const distanceLeft = Math.max(0, retrieveDistance - 5);
    byId("power-fill").style.width = (distanceLeft / (castTarget.distance - 5) * 100) + "%";
    byId("power-value").textContent = distanceLeft.toFixed(1) + " m";
    const tension = Math.floor(state.tension * 100);
    byId("tension-fill").style.width = tension + "%";
    byId("tension-value").textContent = tension + "%";
    const warning = tension >= 76;
    byId("tension-fill").style.background = warning ? "#efa977" : "";
    const status = warning ? "Ease off the reel" : "Reeling in";
    const label = byId("state-label");
    if (label.textContent !== status) label.textContent = status;
    byId("stage-state").dataset.tone = warning ? "warning" : "";
  }

  function startBaiting() {
    castTarget = scene.cast(13 + state.power * 40);
    setPhase("baiting");
  }

  function startCast() {
    state.flight = 0;
    state.float = castTarget.origin;
    sound.play("cast");
    setPhase("casting");
  }

  function startFight() {
    const deep = clamp((castTarget.distance - 20) / 33, 0, 1);
    const weights = [34, 38 - deep * 24, 22 + deep * 6, 5 + deep * 9, 1 + deep * 11];
    let selection = Math.random() * weights.reduce((a, b) => a + b, 0);
    fishChosen = list.find((species, i) => (selection -= weights[i]) <= 0) || list[0];
    depthAngle = castTarget.angle;
    retrieveDistance = castTarget.distance;
    overload = 0;
    state.tension = .24;
    state.fishColor = fishChosen.color;
    state.fishSize = fishChosen.id === "pike" ? 1.43 : fishChosen.id === "perch" ? .68 : 1.04;
    sound.play("hook");
    setPhase("reeling");
  }

  function lost(reason) {
    input = null;
    state.float = null;
    state.tension = 0;
    outcome = reason;
    action.classList.remove("is-held");
    sound.play("lost");
    setPhase("lost");
  }

  function landFish() {
    const species = fishChosen;
    const weight = Math.round((species.min + (species.max - species.min) * Math.random() ** 1.75) * 100) / 100;
    const previous = profile[species.id] || { count: 0, best: 0 };
    profile[species.id] = { count: previous.count + 1, best: Math.max(previous.best, weight) };
    try {
      localStorage.setItem(saveKey, JSON.stringify(profile));
    } catch {
      // The journal remains available for this visit when storage is unavailable.
    }
    session.count++;
    session.best = Math.max(session.best, weight);
    state.bucketFish.unshift({ color: state.fishColor, size: state.fishSize });
    if (state.bucketFish.length > 4) state.bucketFish.pop();
    state.float = null;
    state.tension = 0;
    updateJournal();
    sound.play("caught");
    setPhase("caught");
    showFish(species, { weight, record: previous.best > 0 && weight > previous.best });
  }

  function advance(dt) {
    state.elapsed += dt;
    switch (state.phase) {
      case "charging":
        state.power = Math.min(1, .16 + state.elapsed * .65);
        updateMeters();
        break;
      case "baiting": {
        const previous = state.animation;
        state.animation = Math.min(1, state.elapsed / 1.72);
        if (previous < .74 && state.animation >= .74) {
          byId("action-detail").textContent = "The worm is on the hook.";
        }
        if (state.animation === 1) startCast();
        break;
      }
      case "casting": {
        state.flight = clamp(state.elapsed / .78, 0, 1);
        const [x, , z] = castTarget.position;
        const [fromX, fromY, fromZ] = castTarget.origin;
        const p = state.flight;
        state.float = [fromX * (1 - p) + x * p, fromY * (1 - p) + Math.sin(p * Math.PI) * 5, fromZ * (1 - p) + z * p];
        if (p === 1) {
          biteTime = 2.5 + Math.random() * 3.4;
          sound.play("splash");
          setPhase("waiting");
        }
        break;
      }
      case "waiting":
        if (state.elapsed >= biteTime) {
          sound.play("bite");
          setPhase("bite");
        }
        break;
      case "bite":
        if (state.elapsed > 2.65) lost("The fish slipped away. Hook it as soon as the float dips.");
        break;
      case "reeling": {
        const pull = .5 + .5 * Math.sin(state.elapsed * 2.8 + .4);
        const strong = fishChosen.id === "pike" || fishChosen.id === "golden";
        if (input) {
          state.tension = Math.min(1, state.tension + dt * (.16 + pull * .24 + (strong ? .055 : 0)));
          retrieveDistance -= dt * (9.6 - pull * 2.4);
        } else {
          state.tension = Math.max(.05, state.tension - dt * .59);
          retrieveDistance = Math.min(castTarget.distance, retrieveDistance + dt * (.63 + pull * 1.05));
        }
        if (state.tension > .965) overload += dt;
        else overload = Math.max(0, overload - dt * 1.8);
        if (overload > .53) {
          lost("The line snapped. Release the reel when tension climbs.");
          break;
        }
        if (state.elapsed > 33) {
          lost("The fish shook the hook. Reel it in before it tires out the line.");
          break;
        }
        const angle = depthAngle + Math.sin(state.elapsed * 2.6) * .075;
        state.float = [Math.sin(angle) * retrieveDistance, 0, 4.6 - Math.cos(angle) * retrieveDistance];
        updateMeters();
        if (retrieveDistance <= 5) {
          cancelPress();
          setPhase("stowing");
        }
        break;
      }
      case "stowing":
        state.animation = Math.min(1, state.elapsed / 1.12);
        if (state.animation === 1) landFish();
        break;
      default:
        break;
    }
  }

  function press(source) {
    if (input !== null || dialogs.some(dialog => dialog.open)) return false;
    switch (state.phase) {
      case "ready":
      case "lost":
      case "caught":
        state.float = null;
        state.power = .16;
        setPhase("charging");
        break;
      case "bite":
        startFight();
        break;
      case "reeling":
        break;
      default:
        return false;
    }
    input = source;
    action.classList.add("is-held");
    return true;
  }

  function release(source) {
    if (input !== source) return;
    input = null;
    action.classList.remove("is-held");
    if (state.phase === "charging") startBaiting();
  }

  function cancelPress() {
    input = null;
    action.classList.remove("is-held");
    if (state.phase === "charging") setPhase("ready");
  }

  action.addEventListener("pointerdown", event => {
    if (event.button !== 0 || !press(event.pointerId)) return;
    action.setPointerCapture(event.pointerId);
    event.preventDefault();
  });
  action.addEventListener("pointerup", event => release(event.pointerId));
  action.addEventListener("pointercancel", event => {
    if (input === event.pointerId) cancelPress();
  });
  action.addEventListener("lostpointercapture", event => {
    if (input === event.pointerId) cancelPress();
  });
  action.addEventListener("click", event => {
    if (event.detail === 0 && press("activation")) release("activation");
  });
  document.addEventListener("keydown", event => {
    const isSpace = event.code === "Space";
    const isEnterOnAction = event.key === "Enter" && event.target === action;
    const usingAnotherControl = event.target !== action && event.target.closest?.("button, a, input, textarea, select, [contenteditable]");
    if ((!isSpace && !isEnterOnAction) || usingAnotherControl || dialogs.some(dialog => dialog.open)) return;
    event.preventDefault();
    if (!event.repeat) press("keyboard");
  });
  document.addEventListener("keyup", event => {
    if (event.code === "Space" || (event.key === "Enter" && event.target === action)) release("keyboard");
  });
  window.addEventListener("blur", cancelPress);

  const canvas = byId("view");
  let dragPointer = null, dragX = 0, dragY = 0;
  canvas.addEventListener("pointerdown", event => {
    if (event.button !== 0 || dragPointer !== null) return;
    canvas.focus({ preventScroll: true });
    dragPointer = event.pointerId;
    dragX = event.clientX;
    dragY = event.clientY;
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener("pointermove", event => {
    if (dragPointer !== event.pointerId) return;
    scene.drag(event.clientX - dragX, event.clientY - dragY);
    dragX = event.clientX;
    dragY = event.clientY;
  });
  for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) {
    canvas.addEventListener(type, event => {
      if (dragPointer === event.pointerId) dragPointer = null;
    });
  }
  canvas.addEventListener("keydown", event => {
    const delta = { ArrowLeft: [32, 0], ArrowRight: [-32, 0], ArrowUp: [0, 24], ArrowDown: [0, -24] }[event.key];
    if (!delta) return;
    event.preventDefault();
    scene.drag(...delta);
  });
  byId("reset-view").addEventListener("click", () => scene.reset());

  byId("lake-tab").addEventListener("click", () => {
    for (const dialog of dialogs) if (dialog.open) dialog.close();
    highlightTab();
    if (!action.disabled) action.focus({ preventScroll: true });
  });
  byId("help-tab").addEventListener("click", () => openDialog(help, "help-tab"));
  byId("journal-tab").addEventListener("click", () => openDialog(journal, "journal-tab"));
  byId("journal-open").addEventListener("click", () => openDialog(journal, "journal-tab"));
  for (const dialog of dialogs) {
    for (const button of dialog.querySelectorAll(".close")) {
      button.addEventListener("click", () => dialog.close());
    }
    dialog.addEventListener("close", () => {
      if (dialog === fishDialog) {
        if (openSpeciesFrom?.isConnected) openSpeciesFrom.focus({ preventScroll: true });
        else if (!action.disabled) action.focus({ preventScroll: true });
        openSpeciesFrom = null;
      }
      highlightTab(journal.open ? "journal-tab" : help.open ? "help-tab" : "lake-tab");
    });
  }

  byId("sound").addEventListener("click", async event => {
    const button = event.currentTarget;
    const enabled = await sound.toggle();
    button.setAttribute("aria-pressed", enabled);
    button.setAttribute("aria-label", enabled ? "Mute sound" : "Enable sound");
    button.title = enabled ? "Mute sound" : "Enable sound";
    button.innerHTML = icon(enabled ? "sound" : "muted");
  });

  const full = byId("fullscreen");
  function immersed(value) {
    document.body.classList.toggle("immersive", value);
    full.innerHTML = icon(value ? "collapse" : "expand");
    full.setAttribute("aria-label", value ? "Exit fullscreen" : "Enter fullscreen");
    full.title = value ? "Exit fullscreen" : "Fullscreen";
  }
  full.addEventListener("click", async () => {
    if (document.fullscreenElement) {
      await document.exitFullscreen();
    } else if (document.body.classList.contains("immersive")) {
      immersed(false);
    } else {
      try {
        await document.documentElement.requestFullscreen();
      } catch {
        immersed(true);
      }
    }
  });
  document.addEventListener("fullscreenchange", () => immersed(Boolean(document.fullscreenElement)));
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && !document.fullscreenElement && !dialogs.some(dialog => dialog.open)) immersed(false);
  });

  function frame(now) {
    const elapsed = lastTime ? Math.min(.055, (now - lastTime) / 1000) : 0;
    lastTime = now;
    time += elapsed;
    if (!dialogs.some(dialog => dialog.open)) advance(elapsed);
    scene.draw(time, state);
    requestAnimationFrame(frame);
  }

  updateJournal();
  requestAnimationFrame(frame);
})();
