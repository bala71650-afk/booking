import { ArrowRight, MapPin, User } from 'lucide-react';
import { useState } from 'react';
import { THEATER_CITY, THEATER_NAME, THEATER_SCREEN } from '../data/movies';
import { PriyanLogo } from './PriyanLogo';

interface LoginPageProps {
  initialUser: string;
  onLogin: (userName: string) => void;
}

export function LoginPage({ initialUser, onLogin }: LoginPageProps) {
  const [identifier, setIdentifier] = useState(initialUser);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = identifier.trim();
    const resolvedName = trimmed.includes('@')
      ? trimmed.split('@')[0]
      : trimmed || 'Guest';
    onLogin(resolvedName);
  };

  return (
    <div className="booking-page login-page">
      <div className="login-ambient-gold" aria-hidden="true" />
      <div className="login-ambient-champagne" aria-hidden="true" />

      <div className="login-card">
        <PriyanLogo
          variant="hero"
          size={92}
          glow
        />

        <div className="login-location-row">
          <span className="login-location-pill">
            <MapPin size={11} />
            <span>{THEATER_CITY.toUpperCase()} · {THEATER_SCREEN.toUpperCase()}</span>
          </span>
        </div>

        <div className="login-headings">
          <h1 className="login-title">WELCOME TO {THEATER_NAME}</h1>
          <p className="login-subtitle">Experience Cinema Beyond Imagination.</p>
        </div>

        <form className="login-form" onSubmit={handleSubmit}>
          <div className="login-field">
            <label htmlFor="user-identifier">Name, Phone Number, or Email</label>
            <div className="login-input-wrap">
              <User size={16} className="login-input-icon" />
              <input
                id="user-identifier"
                type="text"
                className="login-input"
                placeholder="Enter your name, phone, or email"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                autoComplete="name"
                autoFocus
              />
            </div>
          </div>

          <button type="submit" className="gold-primary-btn login-submit-btn">
            <span>Login</span>
            <ArrowRight size={17} />
          </button>

          <p className="login-helper-note">
            Quick guest entry — enter any name or tap Login to explore Now Showing.
          </p>
        </form>

        <div className="login-features">
          <span>558 Plush Seats</span>
          <span>•</span>
          <span>4K Laser</span>
          <span>•</span>
          <span>Dolby Atmos</span>
          <span>•</span>
          <span>3D Seat View</span>
        </div>
      </div>
    </div>
  );
}
