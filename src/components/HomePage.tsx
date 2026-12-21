import { LogOut, MapPin, User } from 'lucide-react';
import { type CSSProperties, useMemo, useState } from 'react';
import { MOVIES, THEATER_CITY, THEATER_SCREEN } from '../data/movies';
import type { Movie } from '../types/booking';
import { BrandFooter } from './BrandFooter';
import { MovieCard } from './MovieCard';
import { PriyanLogo } from './PriyanLogo';

interface HomePageProps {
  loggedInUser: string;
  onSelectMovie: (movie: Movie) => void;
  onSignOut: () => void;
}

type LanguageFilter = 'all' | 'tamil' | 'english' | 'telugu';

const FILTERS: Array<{ id: LanguageFilter; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'tamil', label: 'Tamil' },
  { id: 'english', label: 'English' },
  { id: 'telugu', label: 'Telugu' },
];

export function HomePage({
  loggedInUser,
  onSelectMovie,
  onSignOut,
}: HomePageProps) {
  const [hoveredMovie, setHoveredMovie] = useState<Movie | null>(null);
  const [langFilter, setLangFilter] = useState<LanguageFilter>('all');

  const filteredMovies = useMemo(() => {
    if (langFilter === 'all') return MOVIES;
    return MOVIES.filter((m) => m.language.toLowerCase().includes(langFilter));
  }, [langFilter]);

  const pageStyle = {
    '--spotlight-primary': hoveredMovie?.posterAccent ?? '#D4AF37',
    '--spotlight-secondary': hoveredMovie?.posterSecondary ?? '#F2DFA0',
  } as CSSProperties;

  return (
    <div className="booking-page home-page screen-enter" style={pageStyle}>
      {/* Dynamic subtle gold ambient lighting shifting gently on movie hover */}
      <div className="home-ambient-glow" aria-hidden="true" />
      <div className="home-ambient-secondary" aria-hidden="true" />

      <header className="site-header">
        <div className="site-header-inner">
          <PriyanLogo
            variant="header"
            size={42}
            subtitle={`Your Premium Movie Destination – ${THEATER_CITY}`}
            glow
          />

          <div className="site-header-right">
            <div className="user-profile-pill" title={`Signed in as ${loggedInUser}`}>
              <User size={14} className="user-profile-icon" />
              <span className="user-profile-name">{loggedInUser}</span>
            </div>

            <button
              type="button"
              className="ghost-header-btn"
              onClick={onSignOut}
              title="Sign out"
            >
              <LogOut size={14} />
              <span className="ghost-btn-label">Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="home-main">
        <section className="home-hero-strip">
          <div className="home-hero-left">
            <div className="hero-eyebrow">
              <MapPin size={12} />
              <span>
                {THEATER_CITY.toUpperCase()} · {THEATER_SCREEN.toUpperCase()} · NOW SHOWING
              </span>
            </div>
            <h1 className="section-heading">
              THE MAGIC OF CINEMA STARTS HERE
            </h1>
            <p className="section-subheading">
              Discover. Book. Experience.
            </p>
          </div>

          <div className="home-controls-right">
            <div className="lang-filter-strip" role="tablist" aria-label="Filter movies by language">
              {FILTERS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  role="tab"
                  aria-selected={langFilter === f.id}
                  className={`lang-filter-chip ${langFilter === f.id ? 'active' : ''}`}
                  onClick={() => setLangFilter(f.id)}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <div className="hero-stats">
              <div className="hero-stat-pill">
                <span className="hero-stat-val">{filteredMovies.length}</span>
                <span className="hero-stat-lbl">Movies</span>
              </div>
              <div className="hero-stat-pill">
                <span className="hero-stat-val">3</span>
                <span className="hero-stat-lbl">Shows</span>
              </div>
              <div className="hero-stat-pill">
                <span className="hero-stat-val">3D</span>
                <span className="hero-stat-lbl">View</span>
              </div>
            </div>
          </div>
        </section>

        <section
          key={langFilter}
          className="movies-grid"
          aria-label="Now showing movies"
        >
          {filteredMovies.map((movie, idx) => (
            <MovieCard
              key={movie.id}
              movie={movie}
              index={idx}
              onBookTickets={onSelectMovie}
              onHoverChange={setHoveredMovie}
            />
          ))}
        </section>
      </main>

      <BrandFooter />
    </div>
  );
}
