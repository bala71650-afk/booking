import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  MapPin,
  Monitor,
  Star,
  User,
} from 'lucide-react';
import type { CSSProperties } from 'react';
import {
  SHOW_TIMINGS,
  THEATER_CITY,
  THEATER_NAME,
  THEATER_SCREEN,
} from '../data/movies';
import type { Movie, ShowTiming } from '../types/booking';
import { BrandFooter } from './BrandFooter';
import { MoviePoster } from './MoviePoster';
import { PriyanLogo } from './PriyanLogo';

interface ShowTimingPageProps {
  loggedInUser: string;
  movie: Movie;
  selectedTiming: ShowTiming | null;
  onSelectTiming: (timing: ShowTiming) => void;
  onContinueToTheater: () => void;
  onBackToMovies: () => void;
}

export function ShowTimingPage({
  loggedInUser,
  movie,
  selectedTiming,
  onSelectTiming,
  onContinueToTheater,
  onBackToMovies,
}: ShowTimingPageProps) {
  const pageStyle = {
    '--detail-accent': movie.posterAccent,
    '--detail-secondary': movie.posterSecondary,
  } as CSSProperties;

  return (
    <div className="booking-page showtimes-page screen-enter" style={pageStyle}>
      {/* Blurred full-bleed cinematic movie poster backdrop */}
      <div className="detail-backdrop-wrap" aria-hidden="true">
        <img src={movie.posterUrl} alt="" className="detail-backdrop-img" />
        <div className="detail-backdrop-scrim" />
      </div>

      <header className="site-header">
        <div className="site-header-inner">
          <PriyanLogo
            variant="header"
            size={40}
            subtitle={`${THEATER_CITY} · ${THEATER_SCREEN.toUpperCase()}`}
          />

          <div className="site-header-right">
            <div className="user-profile-pill">
              <User size={14} className="user-profile-icon" />
              <span className="user-profile-name">{loggedInUser}</span>
            </div>
          </div>
        </div>
      </header>

      <main className="showtimes-main">
        <button
          type="button"
          className="back-nav-btn"
          onClick={onBackToMovies}
        >
          <ArrowLeft size={15} />
          <span>Back to Movies</span>
        </button>

        <section className="movie-detail-card detail-reveal">
          <div className="movie-detail-poster">
            <MoviePoster movie={movie} size="detail" />
          </div>

          <div className="movie-detail-info">
            <div className="movie-card-badges">
              <span className="badge badge-genre">{movie.genre}</span>
              <span className="badge badge-lang">{movie.language}</span>
              <span className="badge badge-rating">
                <Star size={11} fill="currentColor" />
                {movie.rating.replace('★ ', '')}
              </span>
              <span className="badge badge-format">{movie.certificate}</span>
            </div>

            <h1 className="detail-title">{movie.title}</h1>
            <p className="detail-description">{movie.description}</p>

            <div className="detail-venue-box">
              <div className="detail-venue-item">
                <MapPin size={16} className="detail-icon" />
                <div>
                  <div className="detail-venue-label">Venue</div>
                  <div className="detail-venue-value">
                    {THEATER_NAME} – {THEATER_CITY.toUpperCase()}
                  </div>
                </div>
              </div>
              <div className="detail-venue-item">
                <Monitor size={16} className="detail-icon" />
                <div>
                  <div className="detail-venue-label">Auditorium</div>
                  <div className="detail-venue-value">{THEATER_SCREEN.toUpperCase()}</div>
                </div>
              </div>
              <div className="detail-venue-item">
                <Clock size={16} className="detail-icon" />
                <div>
                  <div className="detail-venue-label">Duration</div>
                  <div className="detail-venue-value">{movie.duration}</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="timings-section detail-reveal detail-reveal-delay">
          <div className="timings-header">
            <div>
              <div className="timings-eyebrow">
                {THEATER_NAME} – {THEATER_CITY.toUpperCase()} &nbsp;·&nbsp; {THEATER_SCREEN.toUpperCase()}
              </div>
              <h2 className="timings-title">Select Show Timing</h2>
              <p className="timings-subtitle">{movie.format}</p>
            </div>
          </div>

          <div className="timings-grid" role="radiogroup" aria-label="Select a show timing">
            {SHOW_TIMINGS.map((timing, idx) => {
              const isSelected = selectedTiming?.id === timing.id;
              return (
                <button
                  key={timing.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  style={{ '--card-idx': idx } as CSSProperties}
                  className={`timing-card ${isSelected ? 'selected' : ''}`}
                  onClick={() => onSelectTiming(timing)}
                >
                  <div className="timing-card-top">
                    <span className="timing-category">{timing.category}</span>
                    {isSelected && (
                      <CheckCircle2 size={18} className="timing-check-icon" />
                    )}
                  </div>
                  <div className="timing-time">{timing.time}</div>
                  <div className="timing-meta">
                    <span className="timing-screen">{timing.screen.toUpperCase()}</span>
                    <span
                      className={`timing-status ${
                        timing.status === 'Available' ? 'avail' : 'filling'
                      }`}
                    >
                      {timing.status}
                    </span>
                  </div>
                  <div className="timing-doors">Doors open at {timing.doors}</div>
                </button>
              );
            })}
          </div>

          <div className="timings-action-bar">
            <div className="timings-selection-summary">
              {selectedTiming ? (
                <>
                  <span className="summary-pill-label">Selected:</span>
                  <strong>
                    {movie.title} · {selectedTiming.time} · {THEATER_SCREEN}
                  </strong>
                </>
              ) : (
                <span className="summary-pill-label">
                  Select one show timing above to enter the 3D theater view.
                </span>
              )}
            </div>

            <button
              type="button"
              className="gold-primary-btn continue-btn"
              disabled={!selectedTiming}
              onClick={onContinueToTheater}
            >
              <span>Continue to Seat Selection</span>
              <ArrowRight size={17} />
            </button>
          </div>
        </section>
      </main>

      <BrandFooter />
    </div>
  );
}
