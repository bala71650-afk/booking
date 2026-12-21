import { THEATER_CITY, THEATER_NAME, THEATER_SCREEN, THEATER_TAGLINE } from '../data/movies';
import { PriyanLogo } from './PriyanLogo';

export function BrandFooter() {
  return (
    <footer className="pm-footer">
      <div className="pm-footer-inner">
        <PriyanLogo
          variant="primary"
          size={36}
          subtitle={`${THEATER_CITY} · ${THEATER_SCREEN}`}
        />
        <div className="pm-footer-tagline">{THEATER_TAGLINE}</div>
        <div className="pm-footer-meta">
          © {new Date().getFullYear()} {THEATER_NAME} – {THEATER_CITY}. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
