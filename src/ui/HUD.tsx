import { getBlockDef } from '../game/world/blocks/blockRegistry';
import { useGameStore } from '../game/state/useGameStore';

interface HUDProps {
  onEnter: () => void;
  onSave: () => void;
  onReset: () => void;
}

function percent(value: number): string {
  return `${Math.round(value)}%`;
}

export function HUD({ onEnter, onSave, onReset }: HUDProps) {
  const pointerLocked = useGameStore((state) => state.pointerLocked);
  const player = useGameStore((state) => state.player);
  const survival = useGameStore((state) => state.survival);
  const debug = useGameStore((state) => state.debug);
  const hotbar = useGameStore((state) => state.hotbar);
  const selectedSlot = useGameStore((state) => state.selectedSlot);
  const target = useGameStore((state) => state.target);
  const notice = useGameStore((state) => state.notice);
  const targetName = target ? getBlockDef(target.blockId).name : '';

  return (
    <div className="hud" aria-label="Game HUD">
      <div className="hud-top">
        <section className="status-panel" aria-label="Player status">
          <div className="brand-line">
            <h1>Voxel Survival</h1>
            <span>{survival.health <= 0 ? 'Down' : 'Alive'}</span>
          </div>
          <div className="meter-stack">
            <div className="meter-row">
              <span>Health</span>
              <div className="meter-track">
                <div className="meter-fill health" style={{ width: percent(survival.health) }} />
              </div>
              <span>{Math.round(survival.health)}</span>
            </div>
            <div className="meter-row">
              <span>Hunger</span>
              <div className="meter-track">
                <div className="meter-fill hunger" style={{ width: percent(survival.hunger) }} />
              </div>
              <span>{Math.round(survival.hunger)}</span>
            </div>
            <div className="meter-row">
              <span>Day</span>
              <div className="meter-track">
                <div className="meter-fill day" style={{ width: percent(survival.dayTime * 100) }} />
              </div>
              <span>{Math.round(survival.dayTime * 24)}</span>
            </div>
          </div>
        </section>

        <section className="debug-panel" aria-label="Debug stats">
          <div>FPS {debug.fps}</div>
          <div>Chunks {debug.chunkCount}</div>
          <div>Faces {debug.meshFaces}</div>
          <div>
            Pos {player.position.map((value) => value.toFixed(1)).join(' ')}
          </div>
        </section>

        <div className="save-panel" aria-label="World actions">
          <button type="button" onClick={onSave}>
            Save
          </button>
          <button type="button" onClick={onReset}>
            Reset
          </button>
        </div>
      </div>

      <div>
        <div className="crosshair" aria-hidden="true" />
        <div className="target-label">{targetName}</div>
      </div>

      <div className="hud-bottom">
        <div className="hotbar" aria-label="Hotbar">
          {hotbar.map((slot, index) => {
            const block = getBlockDef(slot.blockId);
            return (
              <div
                className={`hotbar-slot${index === selectedSlot ? ' active' : ''}`}
                key={block.key}
                title={block.name}
              >
                <span className="hotbar-swatch" style={{ background: block.texture.color }} />
                <span className="hotbar-index">{index + 1}</span>
                <span className="hotbar-count">{slot.count}</span>
              </div>
            );
          })}
        </div>
        <div className="notice-line">{notice}</div>
      </div>

      {!pointerLocked && (
        <div className="enter-panel">
          <button type="button" onClick={onEnter}>
            Enter world
          </button>
        </div>
      )}
    </div>
  );
}
