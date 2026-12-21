import { useState } from 'react';
import { Star } from 'lucide-react';
import type { Movie } from '../types/booking';

interface MoviePosterProps {
  movie: Movie;
  size?: 'card' | 'detail';
  showRatingBadge?: boolean;
}

export function MoviePoster({
  movie,
  size = 'card',
  showRatingBadge = false,
}: MoviePosterProps) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div
      className={`movie-poster ${size === 'detail' ? 'movie-poster-detail' : 'movie-poster-card'}`}
      style={{ background: movie.posterGradient }}
      aria-label={`${movie.title} poster`}
    >
      {!imgFailed ? (
        <img
          src={movie.posterUrl}
          alt={`${movie.title} theatrical poster`}
          className="poster-img"
          loading={size === 'detail' ? 'eager' : 'lazy'}
          decoding="async"
          onError={() => setImgFailed(true)}
        />
      ) : (
        <>
          <span
            className="poster-orb poster-orb-primary"
            style={{ background: movie.posterAccent }}
          />
          <span
            className="poster-orb poster-orb-secondary"
            style={{ background: movie.posterSecondary }}
          />
          <div className="poster-fallback-title">{movie.title}</div>
        </>
      )}

      {/* Soft cinematic readability vignette */}
      <div className="poster-vignette" />

      {/* Top badge strip */}
      <div className="poster-top-row">
        <span
          className="poster-kicker"
          style={{
            borderColor: `${movie.posterAccent}88`,
            color: '#fff',
            background: `${movie.posterAccent}33`,
          }}
        >
          {movie.posterBadge}
        </span>
        <span className="poster-cert">{movie.certificate}</span>
      </div>

      {/* Bottom rating bar (BookMyShow-style sleek strip on card posters) */}
      {showRatingBadge && (
        <div className="poster-bottom-bar">
          <span className="poster-rating-chip">
            <Star size={11} fill="currentColor" />
            <span>{movie.rating.replace('★ ', '')}/10</span>
          </span>
          <span className="poster-duration-chip">{movie.duration}</span>
        </div>
      )}
    </div>
  );
}
