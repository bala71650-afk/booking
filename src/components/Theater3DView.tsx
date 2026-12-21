import { ArrowLeft, Clock, Film, Monitor } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { generateArenaData, LIGHTING_MOODS } from '../data/arenaData';
import {
  buildShowDateFromSelection,
  SHOW_TIMINGS,
  THEATER_CITY,
  THEATER_NAME,
  THEATER_SCREEN,
} from '../data/movies';
import { ArenaScene } from '../scene/ArenaScene';
import type {
  BookingConfirmation,
  CameraMode,
  HoveredInfo,
  LightingMood,
  Movie,
  SeatData,
  ShowDate,
  ShowTiming,
  TierId,
} from '../types/booking';
import { BottomActionBar } from './BottomActionBar';
import { CheckoutModal } from './CheckoutModal';
import { HudOverlay } from './HudOverlay';
import { PriyanEmblem } from './PriyanLogo';
import { SeatTooltip } from './SeatTooltip';
import { SectionDrawer } from './SectionDrawer';

interface Theater3DViewProps {
  loggedInUser: string;
  movie: Movie;
  showTiming: ShowTiming;
  onChangeShowTiming: (timing: ShowTiming) => void;
  onBackToShowTimings: () => void;
}

export function Theater3DView({
  loggedInUser,
  movie,
  showTiming,
  onChangeShowTiming,
  onBackToShowTimings,
}: Theater3DViewProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<ArenaScene | null>(null);

  const selectedShow: ShowDate = useMemo(
    () => buildShowDateFromSelection(movie, showTiming),
    [movie, showTiming]
  );

  // Build matching ShowDate entries for the 3 daily showtimes in the Explore drawer
  const availableShowDates: ShowDate[] = useMemo(
    () => SHOW_TIMINGS.map((t) => buildShowDateFromSelection(movie, t)),
    [movie]
  );

  const [mood, setMood] = useState<LightingMood>(LIGHTING_MOODS[0]);
  const [cameraMode, setCameraMode] = useState<CameraMode>('overview');
  const [activeTierFilter, setActiveTierFilter] = useState<TierId | null>(null);
  const [hoverInfo, setHoverInfo] = useState<HoveredInfo | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const [selectedSeatIds, setSelectedSeatIds] = useState<string[]>([]);
  const [focusedSeat, setFocusedSeat] = useState<SeatData | null>(null);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [confirmation, setConfirmation] = useState<BookingConfirmation | null>(null);
  const [tourIndex, setTourIndex] = useState(0);

  // Clear seat cart when the movie or showtime changes
  useEffect(() => {
    setSelectedSeatIds([]);
    setFocusedSeat(null);
    setConfirmation(null);
    setCheckoutOpen(false);
    setCameraMode('overview');
  }, [selectedShow.id]);

  // Build deterministic 558-seat theater dataset per movie + showtime
  const arenaData = useMemo(() => generateArenaData(selectedShow.seed), [selectedShow.seed]);

  const handleSeatClick = useCallback(
    (seat: SeatData, isOverviewJump: boolean) => {
      if (isOverviewJump) {
        setFocusedSeat(seat);
        sceneRef.current?.flyToSection(seat.sectionId);
        return;
      }

      setFocusedSeat(seat);
      if (seat.status === 'sold') {
        return;
      }

      setSelectedSeatIds((prev) =>
        prev.includes(seat.id) ? prev.filter((id) => id !== seat.id) : [...prev, seat.id]
      );
    },
    []
  );

  // Initialize existing Three.js ArenaScene untouched
  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const engine = new ArenaScene(host, arenaData, selectedShow, mood, {
      onHoverChange: (info) => setHoverInfo(info),
      onSeatClick: handleSeatClick,
      onCameraModeChange: (mode) => setCameraMode(mode),
    });
    sceneRef.current = engine;
    engine.setTierFilter(activeTierFilter);

    return () => {
      engine.dispose();
      sceneRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [arenaData]);

  // Sync selected seats & focus marker into 3D scene
  useEffect(() => {
    sceneRef.current?.updateSelectedSeats(new Set(selectedSeatIds), focusedSeat);
  }, [selectedSeatIds, focusedSeat]);

  // Sync tier filter into 3D scene
  useEffect(() => {
    sceneRef.current?.setTierFilter(activeTierFilter);
  }, [activeTierFilter]);

  const handleSelectMood = useCallback((nextMood: LightingMood) => {
    setMood(nextMood);
    sceneRef.current?.applyMood(nextMood);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (checkoutOpen) {
          setCheckoutOpen(false);
        } else {
          sceneRef.current?.flyToOverview();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [checkoutOpen]);

  const selectedSeats = useMemo(
    () =>
      selectedSeatIds
        .map((id) => arenaData.seats.find((s) => s.id === id))
        .filter((s): s is SeatData => Boolean(s)),
    [selectedSeatIds, arenaData.seats]
  );

  const handleSelectShowFromDrawer = (show: ShowDate) => {
    const matchingTiming = SHOW_TIMINGS.find((t) => `${movie.id}-${t.id}` === show.id);
    if (matchingTiming && matchingTiming.id !== showTiming.id) {
      onChangeShowTiming(matchingTiming);
    }
  };

  const handleViewFromSeat = () => {
    const target =
      focusedSeat ||
      selectedSeats[selectedSeats.length - 1] ||
      arenaData.defaultFeaturedSeats[0] ||
      arenaData.seats.find((s) => s.status === 'available');
    if (target) {
      setFocusedSeat(target);
      sceneRef.current?.flyToSeatView(target);
    }
  };

  const handleQuickSeatTour = () => {
    const list = arenaData.defaultFeaturedSeats;
    if (list.length === 0) return;
    const seat = list[tourIndex % list.length];
    setTourIndex((i) => i + 1);
    setFocusedSeat(seat);
    sceneRef.current?.flyToSeatView(seat);
  };

  const nextTourTier =
    arenaData.defaultFeaturedSeats.length > 0
      ? arenaData.defaultFeaturedSeats[tourIndex % arenaData.defaultFeaturedSeats.length].tier.toUpperCase()
      : 'SEAT';

  const hoveredSection = hoverInfo
    ? arenaData.sectionMap.get(hoverInfo.seat.sectionId)
    : undefined;

  const totalOpen = useMemo(
    () => arenaData.seats.filter((s) => s.status === 'available').length,
    [arenaData.seats]
  );

  return (
    <div className="theater-screen-shell">
      {/* Luxury PRIYAN MOVIES Booking Summary Header above existing 3D theater */}
      <header className="booking-summary-bar" aria-label="Booking summary">
        <div className="summary-left-group">
          <button
            type="button"
            className="summary-back-btn"
            onClick={onBackToShowTimings}
          >
            <ArrowLeft size={15} />
            <span>Back to Show Timings</span>
          </button>

          <div className="summary-brand-lockup">
            <PriyanEmblem size={30} />
            <span className="summary-brand-text">
              {THEATER_NAME} – {THEATER_CITY.toUpperCase()}
            </span>
          </div>
        </div>

        <div className="booking-summary-details">
          <div className="summary-item summary-item-movie">
            <Film size={13} className="summary-item-icon" />
            <span className="summary-label">Movie:</span>
            <strong className="summary-value">{movie.title}</strong>
          </div>

          <span className="summary-sep" aria-hidden="true">|</span>

          <div className="summary-item">
            <Clock size={13} className="summary-item-icon" />
            <span className="summary-label">Show:</span>
            <strong className="summary-value summary-value-gold">{showTiming.time}</strong>
          </div>

          <span className="summary-sep" aria-hidden="true">|</span>

          <div className="summary-item">
            <Monitor size={13} className="summary-item-icon" />
            <span className="summary-label">Screen:</span>
            <strong className="summary-value">{THEATER_SCREEN}</strong>
          </div>
        </div>
      </header>

      {/* Existing 3D Theater Interface — Preserved & Unmodified */}
      <main className="theater-stage-wrap">
        <div ref={hostRef} className="canvas-host" />
        <div className="vignette-overlay" />

        <HudOverlay
          selectedShow={selectedShow}
          totalSeats={arenaData.totalCapacity}
          openSeats={totalOpen}
          mood={mood}
          onSelectMood={handleSelectMood}
          selectedCount={selectedSeatIds.length}
          onOpenCheckout={() => {
            setConfirmation(null);
            setCheckoutOpen(true);
          }}
          cameraMode={cameraMode}
        />

        <SectionDrawer
          open={drawerOpen}
          onToggle={() => setDrawerOpen((o) => !o)}
          selectedShow={selectedShow}
          showOptions={availableShowDates}
          onSelectShow={handleSelectShowFromDrawer}
          sections={arenaData.sections}
          activeTierFilter={activeTierFilter}
          onJumpToSection={(sectionId) => {
            sceneRef.current?.flyToSection(sectionId);
          }}
          onQuickSeatTour={handleQuickSeatTour}
          tourStepLabel={`Preview ${nextTourTier} Seat View`}
          totalSeats={arenaData.totalCapacity}
        />

        <SeatTooltip
          hover={hoverInfo}
          cameraMode={cameraMode}
          isSelected={hoverInfo ? selectedSeatIds.includes(hoverInfo.seat.id) : false}
          sectionFromPrice={hoveredSection?.price}
          sectionAvail={hoveredSection?.availableCount}
        />

        <BottomActionBar
          cameraMode={cameraMode}
          activeTierFilter={activeTierFilter}
          onFilterTier={setActiveTierFilter}
          focusedSeat={focusedSeat}
          selectedSeats={selectedSeats}
          onOverview={() => sceneRef.current?.flyToOverview()}
          onStageView={() => sceneRef.current?.flyToStageView()}
          onViewFromSeat={handleViewFromSeat}
          onResetSeatAngle={() => sceneRef.current?.resetSeatViewAngle()}
          onOpenCheckout={() => {
            setConfirmation(null);
            setCheckoutOpen(true);
          }}
        />

        <CheckoutModal
          open={checkoutOpen}
          onClose={() => setCheckoutOpen(false)}
          show={selectedShow}
          defaultBuyerName={loggedInUser}
          selectedSeats={selectedSeats}
          onRemoveSeat={(id) => setSelectedSeatIds((prev) => prev.filter((x) => x !== id))}
          onPreviewSeat={(seat) => {
            setFocusedSeat(seat);
            sceneRef.current?.flyToSeatView(seat);
          }}
          onConfirmBooking={(conf) => setConfirmation(conf)}
          confirmation={confirmation}
          onDoneAfterConfirm={() => {
            setConfirmation(null);
            setSelectedSeatIds([]);
            setFocusedSeat(null);
            setCheckoutOpen(false);
            sceneRef.current?.flyToOverview();
          }}
        />
      </main>
    </div>
  );
}
