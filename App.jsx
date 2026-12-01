import { memo, useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { Icon, IconLibrary } from "./Icons.jsx";
import { GameView } from "./GameView.jsx";
import { GameDialogs, Sidebar } from "./GamePanels.jsx";
import { speciesList } from "./fish.js";
import { createFishingGame } from "./game.js";
import { createSound } from "./sound.js";

const tabs = [
  ["lake", "Lake", "lake"],
  ["journal", "Fish Journal", "book"],
  ["help", "How to Play", "help"]
];

function useFullscreen() {
  const [fullscreen, setFullscreen] = useState(false);
  useEffect(() => {
    const update = () => setFullscreen(Boolean(document.fullscreenElement));
    const exitFallback = event => {
      if (event.key === "Escape" && !document.fullscreenElement && !document.querySelector("dialog[open]")) {
        setFullscreen(false);
      }
    };
    document.addEventListener("fullscreenchange", update);
    document.addEventListener("keydown", exitFallback);
    return () => {
      document.removeEventListener("fullscreenchange", update);
      document.removeEventListener("keydown", exitFallback);
    };
  }, []);

  const toggle = useCallback(async () => {
    if (document.fullscreenElement) {
      await document.exitFullscreen();
    } else if (fullscreen) {
      setFullscreen(false);
    } else {
      try {
        await document.documentElement.requestFullscreen();
      } catch {
        setFullscreen(true);
      }
    }
  }, [fullscreen]);
  return { fullscreen, toggle };
}

const Header = memo(function Header({ sound, selected, onNavigate, fullscreen, onFullscreen }) {
  const [soundOn, setSoundOn] = useState(false);
  const [changingSound, setChangingSound] = useState(false);
  async function toggleSound() {
    setChangingSound(true);
    try {
      setSoundOn(await sound.toggle());
    } finally {
      setChangingSound(false);
    }
  }
  const soundLabel = soundOn ? "Mute sound" : "Enable sound";
  const fullscreenLabel = fullscreen ? "Exit fullscreen" : "Enter fullscreen";

  return (
    <header className="topbar">
      <div className="topbar-inner">
        <a className="brand" href="#lake" aria-label="Stillwater Fishing home">
          <span className="brand-mark"><Icon name="lake" /></span>
          <span><strong>STILLWATER</strong><small>FISHING</small></span>
        </a>
        <nav className="navigation" aria-label="Game navigation">
          {tabs.map(([tab, label, icon]) => (
            <button
              className={selected === tab ? "nav-button active" : "nav-button"}
              type="button"
              key={tab}
              aria-current={selected === tab ? (tab === "lake" ? "page" : "true") : undefined}
              aria-haspopup={tab !== "lake" ? "dialog" : undefined}
              onClick={() => onNavigate(tab)}
            >
              <Icon name={icon} /><span>{label}</span>
            </button>
          ))}
        </nav>
        <div className="utility">
          <button className="icon-button" type="button" disabled={changingSound} aria-label={soundLabel} title={soundLabel} aria-pressed={soundOn} onClick={toggleSound}>
            <Icon name={soundOn ? "sound" : "muted"} />
          </button>
          <button className="icon-button" type="button" aria-label={fullscreenLabel} title={fullscreenLabel} onClick={onFullscreen}>
            <Icon name={fullscreen ? "collapse" : "expand"} />
          </button>
        </div>
      </div>
    </header>
  );
});

function LakeHeading() {
  return (
    <div className="place">
      <div>
        <div className="location"><Icon name="pin" /> NORTH RIDGE RESERVE</div>
        <h1>Pinewood Lake</h1>
        <p>Alpine freshwater <span aria-hidden="true">·</span> {speciesList.length} fish species</p>
      </div>
      <div className="weather"><Icon name="sun" /><span>Clear skies</span><strong>18°C</strong></div>
    </div>
  );
}

export default function App() {
  const [sound] = useState(createSound);
  const [game] = useState(() => createFishingGame({ playSound: sound.play }));
  const view = useSyncExternalStore(game.subscribe, game.snapshot, game.snapshot);
  const [panels, setPanels] = useState([]);
  const seenCatch = useRef(null);
  const actionRef = useRef(null);
  const focusAfterCatch = useRef(false);
  const { fullscreen, toggle } = useFullscreen();

  const open = useCallback(panel => {
    game.setPaused(true);
    setPanels(current => [...current, panel]);
  }, [game]);

  useLayoutEffect(() => {
    if (view.lastCatch && view.lastCatch !== seenCatch.current) {
      seenCatch.current = view.lastCatch;
      open({ kind: "fish", species: view.lastCatch.species, result: view.lastCatch });
    }
  }, [open, view.lastCatch]);

  useLayoutEffect(() => {
    if (panels.length) return;
    game.setPaused(false);
    if (focusAfterCatch.current) {
      actionRef.current?.focus({ preventScroll: true });
      focusAfterCatch.current = false;
    }
  }, [game, panels]);

  const dismiss = useCallback(() => {
    if (panels.at(-1)?.result) focusAfterCatch.current = true;
    setPanels(current => current.slice(0, -1));
  }, [panels]);
  const onJournal = useCallback(() => open({ kind: "journal" }), [open]);
  const onSelect = useCallback(species => open({ kind: "fish", species }), [open]);
  const navigate = useCallback(kind => {
    if (kind === "lake") {
      setPanels([]);
      actionRef.current?.focus({ preventScroll: true });
    } else {
      open({ kind });
    }
  }, [open]);

  const active = panels[0]?.kind;
  return (
    <>
      <IconLibrary />
      <div className={fullscreen ? "immersive" : undefined}>
        <Header
          sound={sound}
          selected={active === "journal" || active === "help" ? active : "lake"}
          onNavigate={navigate}
          fullscreen={fullscreen}
          onFullscreen={toggle}
        />
        <main id="lake">
          <LakeHeading />
          <div className="layout">
            <GameView game={game} view={view} actionRef={actionRef} />
            <Sidebar profile={view.profile} session={view.session} onJournal={onJournal} onSelect={onSelect} />
          </div>
          <footer>
            <Icon name="keyboard" /><span><kbd>Space</kbd> Cast, hook &amp; reel</span>
            <span className="footer-divider" /><span>Drag to aim your cast</span>
          </footer>
        </main>
        <GameDialogs panels={panels} profile={view.profile} onDismiss={dismiss} onSelect={onSelect} />
      </div>
    </>
  );
}
