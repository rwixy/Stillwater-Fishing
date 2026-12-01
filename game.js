import { speciesList } from "./fish.js";

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const saveKey = "stillwater.catches.v1";
const castPhases = new Set(["ready", "lost", "caught"]);

const screens = {
  ready: ["Ready to cast", "Cast Line", "Make your first cast", "Hold to build power, then release to bait and cast."],
  charging: ["Building cast power", "Release to Cast"],
  baiting: ["Baiting the hook", "Baiting…", "Preparing your line", "Taking a worm from the bait bucket.", "neutral"],
  casting: ["Cast in flight", "Casting…", "Watch your float", "Your line is settling on the water.", "neutral"],
  waiting: ["Waiting for a bite", "Waiting…", "Watch your float", "Press Space or tap the button as soon as a fish bites.", "neutral"],
  bite: ["A fish is biting!", "Hook Fish", "Set the hook", "Press now before the fish swims away.", "warning"],
  reeling: ["Reeling in", "Reel In"],
  stowing: ["Stowing catch", "Landing…", "Catch secured", "Putting your fish in the bucket."],
  caught: ["Fish landed", "Cast Again", "Ready for another catch?", "Hold to build power, then release to bait and cast."],
  lost: ["Fish got away", "Cast Again", "Cast another line", "", "warning"]
};

function readProfile(storage) {
  const profile = {};
  try {
    const saved = JSON.parse(storage()?.getItem(saveKey) ?? "null");
    for (const species of speciesList) {
      const entry = saved?.[species.id];
      if (Number.isSafeInteger(entry?.count) && entry.count > 0 && Number.isFinite(entry.best) && entry.best > 0) {
        profile[species.id] = { count: entry.count, best: entry.best };
      }
    }
  } catch {
    // The journal can start fresh if storage is unavailable.
  }
  return profile;
}

export function createFishingGame({ playSound = () => {}, storage = () => globalThis.localStorage } = {}) {
  const state = { phase: "ready", elapsed: 0, animation: 0, power: 0, tension: 0, flight: 0, float: null, bucketFish: [] };
  const listeners = new Set();
  let profile = readProfile(storage);
  let session = { count: 0, best: 0 };
  let lastCatch = null;
  let scene = null;
  let view;
  let paused = false;
  let input = null;
  let castTarget;
  let biteTime = 0;
  let fishChosen;
  let retrieveDistance = 0;
  let overload = 0;
  let outcome = "";

  function updateView() {
    const { phase } = state;
    const [phaseStatus, button, title, phaseDetail, tone = ""] = screens[phase];
    const power = phase === "charging" ? Math.round(state.power * 100) : null;
    const tension = phase === "reeling" ? Math.floor(state.tension * 100) : null;
    const distance = phase === "reeling" ? Math.round(Math.max(0, retrieveDistance - 5) * 10) / 10 : null;
    const warning = tension >= 76;
    const baitAttached = phase === "baiting" && state.animation >= .74;
    const next = {
      phase, button, title, profile, session, lastCatch, power, tension, distance,
      distancePercent: distance === null ? 0 : clamp(distance / (castTarget.distance - 5) * 100, 0, 100),
      status: warning ? "Ease off the reel" : phaseStatus,
      detail: phase === "lost" ? outcome : baitAttached ? "The worm is on the hook." : phaseDetail,
      tone: warning ? "warning" : tone,
      held: input !== null,
      disabled: !castPhases.has(phase) && phase !== "charging" && phase !== "bite" && phase !== "reeling"
    };
    if (view && Object.keys(next).every(key => Object.is(next[key], view[key]))) return;
    view = next;
    for (const notify of listeners) notify();
  }

  function setPhase(phase) {
    state.phase = phase;
    state.elapsed = 0;
    state.animation = 0;
    updateView();
  }

  function startCast() {
    state.flight = 0;
    state.float = castTarget.origin;
    playSound("cast");
    setPhase("casting");
  }

  function startFight() {
    const deep = clamp((castTarget.distance - 20) / 33, 0, 1);
    const weights = [34, 38 - deep * 24, 22 + deep * 6, 5 + deep * 9, 1 + deep * 11];
    let pick = Math.random() * weights.reduce((total, weight) => total + weight, 0);
    fishChosen = speciesList.find((_, i) => (pick -= weights[i]) <= 0) || speciesList[0];
    retrieveDistance = castTarget.distance;
    overload = 0;
    state.tension = .24;
    state.fishColor = fishChosen.color;
    state.fishSize = fishChosen.id === "pike" ? 1.43 : fishChosen.id === "perch" ? .68 : 1.04;
    playSound("hook");
    setPhase("reeling");
  }

  function loseFish(reason) {
    input = null;
    state.float = null;
    state.tension = 0;
    outcome = reason;
    playSound("lost");
    setPhase("lost");
  }

  function landFish() {
    const species = fishChosen;
    const weight = Math.round((species.min + (species.max - species.min) * Math.random() ** 1.75) * 100) / 100;
    const previous = profile[species.id] || { count: 0, best: 0 };
    profile = { ...profile, [species.id]: { count: previous.count + 1, best: Math.max(previous.best, weight) } };
    try {
      storage()?.setItem(saveKey, JSON.stringify(profile));
    } catch {
      // Journal entries remain available for this visit.
    }
    session = { count: session.count + 1, best: Math.max(session.best, weight) };
    state.bucketFish.unshift({ color: state.fishColor, size: state.fishSize });
    if (state.bucketFish.length > 4) state.bucketFish.pop();
    state.float = null;
    state.tension = 0;
    lastCatch = { species, weight, record: previous.best > 0 && weight > previous.best };
    paused = true;
    playSound("caught");
    setPhase("caught");
  }

  function fightFish(dt) {
    const pull = .5 + .5 * Math.sin(state.elapsed * 2.8 + .4);
    const strong = fishChosen.id === "pike" || fishChosen.id === "golden";
    if (input !== null) {
      state.tension = Math.min(1, state.tension + dt * (.16 + pull * .24 + (strong ? .055 : 0)));
      retrieveDistance -= dt * (9.6 - pull * 2.4);
    } else {
      state.tension = Math.max(.05, state.tension - dt * .59);
      retrieveDistance = Math.min(castTarget.distance, retrieveDistance + dt * (.63 + pull * 1.05));
    }
    if (state.tension > .965) overload += dt;
    else overload = Math.max(0, overload - dt * 1.8);
    if (overload > .53) {
      loseFish("The line snapped. Release the reel when tension climbs.");
      return;
    }
    if (state.elapsed > 33) {
      loseFish("The fish shook the hook. Reel it in before it tires out the line.");
      return;
    }
    const angle = castTarget.angle + Math.sin(state.elapsed * 2.6) * .075;
    state.float = [Math.sin(angle) * retrieveDistance, 0, 4.6 - Math.cos(angle) * retrieveDistance];
    if (retrieveDistance <= 5) {
      input = null;
      setPhase("stowing");
    } else {
      updateView();
    }
  }

  function advance(dt) {
    if (paused) return;
    state.elapsed += dt;
    switch (state.phase) {
      case "charging":
        state.power = Math.min(1, .16 + state.elapsed * .65);
        updateView();
        break;
      case "baiting":
        state.animation = Math.min(1, state.elapsed / 1.72);
        if (state.animation === 1) startCast();
        else updateView();
        break;
      case "casting": {
        const p = clamp(state.elapsed / .78, 0, 1);
        state.flight = p;
        state.float = castTarget.origin.map((start, i) => start * (1 - p) + castTarget.position[i] * p);
        state.float[1] += Math.sin(p * Math.PI) * 5;
        if (p === 1) {
          biteTime = 2.5 + Math.random() * 3.4;
          playSound("splash");
          setPhase("waiting");
        }
        break;
      }
      case "waiting":
        if (state.elapsed >= biteTime) {
          playSound("bite");
          setPhase("bite");
        }
        break;
      case "bite":
        if (state.elapsed > 2.65) loseFish("The fish slipped away. Hook it as soon as the float dips.");
        break;
      case "reeling":
        fightFish(dt);
        break;
      case "stowing":
        state.animation = Math.min(1, state.elapsed / 1.12);
        if (state.animation === 1) landFish();
        break;
      default:
        break;
    }
  }

  function press(source) {
    if (!scene || paused || input !== null || view.disabled) return false;
    input = source;
    if (castPhases.has(state.phase)) {
      state.float = null;
      state.power = .16;
      setPhase("charging");
    } else if (state.phase === "bite") {
      startFight();
    } else {
      updateView();
    }
    return true;
  }

  function release(source) {
    if (input !== source) return;
    input = null;
    if (state.phase === "charging") {
      castTarget = scene.cast(13 + state.power * 40);
      setPhase("baiting");
    } else {
      updateView();
    }
  }

  function cancelPress(source = input) {
    if (input !== source) return;
    input = null;
    if (state.phase === "charging") setPhase("ready");
    else updateView();
  }

  updateView();
  return {
    advance, press, release, cancelPress,
    sceneState: () => state,
    snapshot: () => view,
    subscribe(notify) {
      listeners.add(notify);
      return () => listeners.delete(notify);
    },
    setPaused(value) {
      paused = value;
      if (paused) cancelPress();
    },
    attachScene(value) {
      scene = value;
      if (!scene) cancelPress();
    }
  };
}
