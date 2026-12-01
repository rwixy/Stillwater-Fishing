import { memo, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Icon } from "./Icons.jsx";
import { createLakeScene } from "./lake.js";

const aimKeys = {
  ArrowLeft: [32, 0], ArrowRight: [-32, 0],
  ArrowUp: [0, 24], ArrowDown: [0, -24]
};

const LakeStage = memo(function LakeStage({ game, status, tone, bite }) {
  const webglCanvas = useRef(null);
  const fallbackCanvas = useRef(null);
  const renderer = useRef(null);
  const pointer = useRef(null);
  const [is3D, setIs3D] = useState(true);

  useLayoutEffect(() => {
    const scene = createLakeScene(webglCanvas.current, fallbackCanvas.current);
    renderer.current = scene;
    game.attachScene(scene);
    setIs3D(scene.is3D);

    let lastFrame = null;
    let time = 0;
    let request;
    function frame(now) {
      const elapsed = lastFrame === null ? 0 : Math.min(.055, (now - lastFrame) / 1000);
      lastFrame = now;
      time += elapsed;
      game.advance(elapsed);
      scene.draw(time, game.sceneState());
      request = requestAnimationFrame(frame);
    }
    request = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(request);
      game.attachScene(null);
      renderer.current = null;
      scene.dispose?.();
    };
  }, [game]);

  function finishDrag(event) {
    if (pointer.current?.id === event.pointerId) pointer.current = null;
  }

  const viewProps = {
    className: "lake-view",
    tabIndex: 0,
    "aria-label": "View from the boat with a bait bucket and fish bucket. Drag or use the arrow keys to aim.",
    onPointerDown(event) {
      if (event.button !== 0 || pointer.current) return;
      event.currentTarget.focus({ preventScroll: true });
      event.currentTarget.setPointerCapture(event.pointerId);
      pointer.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
    },
    onPointerMove(event) {
      const track = pointer.current;
      if (track?.id !== event.pointerId) return;
      renderer.current?.drag(event.clientX - track.x, event.clientY - track.y);
      track.x = event.clientX;
      track.y = event.clientY;
    },
    onPointerUp: finishDrag,
    onPointerCancel: finishDrag,
    onLostPointerCapture: finishDrag,
    onKeyDown(event) {
      const delta = aimKeys[event.key];
      if (!delta) return;
      event.preventDefault();
      renderer.current?.drag(...delta);
    }
  };

  return (
    <div className="stage" id="stage">
      <canvas ref={webglCanvas} {...viewProps} hidden={!is3D} />
      <canvas ref={fallbackCanvas} {...viewProps} hidden={is3D} />
      <div className="stage-shade" aria-hidden="true" />
      <div className="scene-badge"><Icon name="target" /><span>{is3D ? "3D LAKE VIEW" : "LAKE VIEW"}</span></div>
      <div className="bite-alert" hidden={!bite}><Icon name="hook" /> Fish on the line!</div>
      <div className="stage-state" data-tone={tone} aria-live="polite">
        <span className="state-dot" /><span>{status}</span>
      </div>
      <button className="look-hint" type="button" title="Reset camera view" onClick={() => renderer.current?.reset()}>
        <Icon name="move" /><span>Drag to look around</span>
      </button>
    </div>
  );
});

function useFishingKeys(game, actionRef) {
  useEffect(() => {
    function keyDown(event) {
      const space = event.code === "Space";
      const enter = event.key === "Enter" && event.target === actionRef.current;
      const otherControl = event.target !== actionRef.current &&
        event.target.closest?.("button, a, input, textarea, select, [contenteditable]");
      if ((!space && !enter) || otherControl || document.querySelector("dialog[open]")) return;
      event.preventDefault();
      if (!event.repeat) game.press(space ? "space" : "enter");
    }

    function keyUp(event) {
      if (event.code === "Space") game.release("space");
      if (event.key === "Enter") game.release("enter");
    }

    const cancel = () => game.cancelPress();
    document.addEventListener("keydown", keyDown);
    document.addEventListener("keyup", keyUp);
    window.addEventListener("blur", cancel);
    return () => {
      document.removeEventListener("keydown", keyDown);
      document.removeEventListener("keyup", keyUp);
      window.removeEventListener("blur", cancel);
    };
  }, [game, actionRef]);
}

function Meter({ label, value, percent, warning }) {
  return (
    <div className="meter">
      <div><span>{label}</span><strong>{value}</strong></div>
      <div className="track"><span style={{ width: percent + "%", background: warning ? "#efa977" : undefined }} /></div>
    </div>
  );
}

function FishingControls({ game, view, actionRef }) {
  function pointerDown(event) {
    if (event.button !== 0 || !game.press(event.pointerId)) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    event.preventDefault();
  }

  const charging = view.power !== null;
  const reeling = view.tension !== null;
  return (
    <div className="action-bar">
      <button
        ref={actionRef}
        className={view.held ? "cast-button is-held" : "cast-button"}
        id="action"
        type="button"
        disabled={view.disabled}
        onPointerDown={pointerDown}
        onPointerUp={event => game.release(event.pointerId)}
        onPointerCancel={event => game.cancelPress(event.pointerId)}
        onLostPointerCapture={event => game.cancelPress(event.pointerId)}
        onClick={event => {
          if (event.detail === 0 && game.press("activation")) game.release("activation");
        }}
      >
        <Icon name="hook" /><span>{view.button}</span><kbd>Space</kbd>
      </button>
      <div className="action-info">
        {charging || reeling ? (
          <div className="meters">
            {charging && <Meter label="Cast power" value={view.power + "%"} percent={view.power} />}
            {reeling && (
              <>
                <Meter label="Distance left" value={view.distance.toFixed(1) + " m"} percent={view.distancePercent} />
                <Meter label="Line tension" value={view.tension + "%"} percent={view.tension} warning={view.tone === "warning"} />
              </>
            )}
          </div>
        ) : (
          <div className="action-help"><strong>{view.title}</strong><span>{view.detail}</span></div>
        )}
      </div>
    </div>
  );
}

export function GameView({ game, view, actionRef }) {
  useFishingKeys(game, actionRef);
  return (
    <section className="game" id="game" aria-label="Fishing game">
      <LakeStage game={game} status={view.status} tone={view.tone} bite={view.phase === "bite"} />
      <FishingControls game={game} view={view} actionRef={actionRef} />
    </section>
  );
}
