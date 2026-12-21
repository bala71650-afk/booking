import { ShoppingBag } from 'lucide-react';
import { LIGHTING_MOODS } from '../data/arenaData';
import type { CameraMode, LightingMood, ShowDate } from '../types/booking';

interface HudOverlayProps {
  selectedShow: ShowDate;
  totalSeats: number;
  openSeats: number;
  mood: LightingMood;
  onSelectMood: (mood: LightingMood) => void;
  selectedCount: number;
  onOpenCheckout: () => void;
  cameraMode: CameraMode;
}

export function HudOverlay({
  selectedShow,
  totalSeats,
  openSeats,
  mood,
  onSelectMood,
  selectedCount,
  onOpenCheckout,
  cameraMode,
}: HudOverlayProps) {
  return (
    <>
      <header className="hud-top">
        <div className="hud-brand">
          <div className="hud-eyebrow">
            <span
              className="live-dot"
              style={{ background: mood.primary, boxShadow: `0 0 10px ${mood.primary}` }}
            />
            <span>
              {selectedShow.area.toUpperCase()} · INTERACTIVE 3D VIEW
            </span>
          </div>
          <div className="hud-subtitle">
            {openSeats}/{totalSeats} seats open &nbsp;·&nbsp; Click a block or seat to select
          </div>
        </div>

        <div className="hud-top-right">
          <div className="mood-switcher" aria-label="Lighting mood">
            {LIGHTING_MOODS.map((m) => (
              <button
                key={m.id}
                type="button"
                className={`mood-dot-btn ${mood.id === m.id ? 'active' : ''}`}
                onClick={() => onSelectMood(m)}
                title={`Theater lighting: ${m.name}`}
              >
                <span className="mood-swatch" style={{ background: m.primary }} />
                {m.name}
              </button>
            ))}
          </div>

          <button
            type="button"
            className={`glass-pill ${selectedCount > 0 ? 'accent' : ''}`}
            onClick={onOpenCheckout}
          >
            <ShoppingBag size={14} />
            <span>Tickets</span>
            <span className="cart-badge">{selectedCount}</span>
          </button>
        </div>
      </header>

      {cameraMode === 'seat' && (
        <div className="fp-hint">
          Drag to look around · Scroll to zoom screen · Press Esc for overview
        </div>
      )}
    </>
  );
}
