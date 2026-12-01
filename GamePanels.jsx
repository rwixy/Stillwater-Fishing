import { memo, useLayoutEffect, useRef } from "react";
import { drawFish, speciesList } from "./fish.js";
import { Icon } from "./Icons.jsx";

const weightText = weight => weight.toFixed(2) + " kg";
const discoveredCount = profile => speciesList.filter(species => profile[species.id]).length;

const FishArt = memo(function FishArt({ species, wide = false }) {
  const canvas = useRef(null);
  useLayoutEffect(() => drawFish(canvas.current, species), [species]);
  return <canvas ref={canvas} className={wide ? "fish-hero" : undefined} width={wide ? 540 : 160} height={wide ? 190 : 88} aria-hidden="true" />;
});

function SpeciesRows({ profile, onSelect, expanded = false }) {
  return speciesList.map(species => {
    const record = profile[species.id];
    return (
      <button
        className="species-row"
        type="button"
        key={species.id}
        aria-label={species.name + ", " + species.rarity + ", " + (record ? "discovered" : "undiscovered")}
        onClick={() => onSelect(species)}
      >
        <span className="fish-plate"><FishArt species={species} /></span>
        <span>
          <strong className="species-name">{species.name}</strong>
          <span className={"rarity " + species.rarity.toLowerCase()}>{species.rarity.toUpperCase()}</span>
        </span>
        {expanded ? (
          <span className="entry-note">{record ? weightText(record.best) : "Undiscovered"}</span>
        ) : (
          <span className={record ? "species-status found" : "species-status"} aria-hidden="true">
            {record && <Icon name="check" />}
          </span>
        )}
      </button>
    );
  });
}

function Stats({ entries, detail = false }) {
  return (
    <div className={detail ? "stats detail-stats" : "stats"}>
      {entries.map(([value, caption]) => (
        <div key={caption}><strong>{value}</strong><span>{caption}</span></div>
      ))}
    </div>
  );
}

export const Sidebar = memo(function Sidebar({ profile, session, onJournal, onSelect }) {
  const discovered = discoveredCount(profile);
  return (
    <aside className="sidebar" aria-label="Fishing journal and session">
      <section className="panel journal" aria-labelledby="journal-heading">
        <div className="panel-title">
          <h2 id="journal-heading"><Icon name="book" /> Fish Journal</h2>
          <span className="count">{discovered} / {speciesList.length}</span>
        </div>
        <div className="discovery">
          <span>Species discovered</span>
          <div className="track" role="progressbar" aria-label="Species discovered" aria-valuemin={0} aria-valuemax={speciesList.length} aria-valuenow={discovered}>
            <span style={{ width: discovered / speciesList.length * 100 + "%" }} />
          </div>
        </div>
        <div className="species-list"><SpeciesRows profile={profile} onSelect={onSelect} /></div>
        <button className="journal-link" type="button" aria-haspopup="dialog" onClick={onJournal}>Open Fish Journal</button>
      </section>
      <section className="panel session" aria-labelledby="session-heading">
        <div className="panel-title"><h2 id="session-heading"><Icon name="trophy" /> Session Stats</h2></div>
        <Stats entries={[[session.count, "Fish caught"], [session.best ? weightText(session.best) : "—", "Best catch"]]} />
      </section>
    </aside>
  );
});

function Modal({ id, title, icon, closeLabel, onDismiss, children }) {
  const element = useRef(null);
  const titleId = id + "-heading";
  useLayoutEffect(() => {
    const dialog = element.current;
    dialog.showModal();
    return () => { if (dialog.open) dialog.close(); };
  }, []);

  return (
    <dialog
      id={id}
      ref={element}
      aria-labelledby={titleId}
      onCancel={event => {
        event.preventDefault();
        onDismiss();
      }}
    >
      <div className="dialog-head">
        <span className="dialog-icon"><Icon name={icon} /></span>
        <button className="icon-button close" type="button" aria-label={closeLabel} onClick={onDismiss}><Icon name="close" /></button>
      </div>
      <h2 id={titleId}>{title}</h2>
      {children}
    </dialog>
  );
}

function BackButton({ onDismiss }) {
  return <button className="dialog-action close" type="button" onClick={onDismiss}>Back to the lake</button>;
}

function HelpDialog({ onDismiss }) {
  return (
    <Modal id="help-dialog" title="How to play" icon="help" closeLabel="Close help" onDismiss={onDismiss}>
      <ol className="instructions">
        <li><strong>Cast your line</strong><p>Drag the lake to aim, or focus it and use the arrow keys. Hold Space or the cast button to build power. Release to bait the hook and cast.</p></li>
        <li><strong>Set the hook</strong><p>Watch your float. When a fish bites, press Space or tap Hook Fish before it swims away.</p></li>
        <li><strong>Reel it in</strong><p>Hold Space or Reel In. Release when line tension climbs, then resume once it drops. Landed fish go into the fish bucket.</p></li>
      </ol>
      <BackButton onDismiss={onDismiss} />
    </Modal>
  );
}

function JournalDialog({ profile, onSelect, onDismiss }) {
  return (
    <Modal id="journal-dialog" title="Fish Journal" icon="book" closeLabel="Close journal" onDismiss={onDismiss}>
      <p className="dialog-subtitle">{discoveredCount(profile)} of {speciesList.length} species discovered at Pinewood Lake</p>
      <div className="journal-entries"><SpeciesRows profile={profile} onSelect={onSelect} expanded /></div>
    </Modal>
  );
}

function FishDialog({ species, result, record, onDismiss }) {
  const subtitle = result
    ? species.rarity + " catch" + (result.record ? " · Personal best" : "")
    : species.rarity + " · " + (record ? "Discovered" : "Undiscovered");
  const best = record ? weightText(record.best) : "—";
  const stats = result
    ? [[weightText(result.weight), "Catch weight"], [best, "Personal best"]]
    : [[best, "Personal best"], [record?.count || 0, "Total landed"]];

  return (
    <Modal id="fish-dialog" title={species.name} icon={result ? "trophy" : "fish"} closeLabel="Close fish details" onDismiss={onDismiss}>
      <p className="dialog-subtitle">{subtitle}</p>
      <FishArt species={species} wide />
      <p id="fish-description">{species.description}</p>
      <Stats entries={stats} detail />
      <BackButton onDismiss={onDismiss} />
    </Modal>
  );
}

export function GameDialogs({ panels, profile, onDismiss, onSelect }) {
  return panels.map(panel => {
    if (panel.kind === "help") return <HelpDialog key={panel.kind} onDismiss={onDismiss} />;
    if (panel.kind === "journal") {
      return <JournalDialog key={panel.kind} profile={profile} onSelect={onSelect} onDismiss={onDismiss} />;
    }
    return (
      <FishDialog
        key={panel.kind}
        species={panel.species}
        result={panel.result}
        record={profile[panel.species.id]}
        onDismiss={onDismiss}
      />
    );
  });
}
