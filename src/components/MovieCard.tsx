import { ArrowRight } from 'lucide-react';
import type { CSSProperties } from 'react';
import type { Movie } from '../types/booking';
import { MoviePoster } from './MoviePoster';

interface MovieCardProps {
  movie: Movie;
  index: number;
  onBookTickets: (movie: Movie) => void;
  onHoverChange?: (movie: Movie | null) => void;
}

export function MovieCard({
  movie,
  index,
  onBookTickets,
  onHoverChange,
}: MovieCardProps) {
  const style = {
    '--card-idx': index,
    '--card-accent': movie.posterAccent,
  } as CSSProperties;

  return (
    <article
      className="movie-card"
      style={style}
      onMouseEnter={() => onHoverChange?.(movie)}
      onMouseLeave={() => onHoverChange?.(null)}
    >
      <div
        className="movie-card-poster-wrap"
        onClick={() => onBookTickets(movie)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onBookTickets(movie);
          }
        }}
        aria-label={`View show timings for ${movie.title}`}
      >
        <MoviePoster movie={movie} showRatingBadge />
      </div>

      <div className="movie-card-body">
        <h3 className="movie-card-title" title={movie.title}>
          {movie.title}
        </h3>
        <div className="movie-card-meta-row">
          <span className="movie-meta-genre">{movie.genre}</span>
          <span className="movie-meta-dot">•</span>
          <span className="movie-meta-lang">{movie.language}</span>
        </div>

        <button
          type="button"
          className="gold-primary-btn movie-card-cta"
          onClick={() => onBookTickets(movie)}
        >
          <span>Book Tickets</span>
          <ArrowRight size={14} />
        </button>
      </div>
    </article>
  );
}
