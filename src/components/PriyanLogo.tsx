import { useId } from 'react';

export type PriyanLogoVariant = 'primary' | 'compact' | 'header' | 'hero' | 'mobile';

interface PriyanLogoProps {
  variant?: PriyanLogoVariant;
  size?: number;
  subtitle?: string;
  showWordmark?: boolean;
  className?: string;
  glow?: boolean;
}

/**
 * Custom vector circular PM monogram emblem for PRIYAN MOVIES.
 * Features a double-bevel brushed gold rim, obsidian dial, cardinal diamond pips,
 * and an interconnected geometric P + M serif monogram.
 */
export function PriyanEmblem({
  size = 48,
  className = '',
  glow = false,
}: {
  size?: number;
  className?: string;
  glow?: boolean;
}) {
  const uid = useId().replace(/:/g, '');
  const ringId = `pm-ring-${uid}`;
  const inkId = `pm-ink-${uid}`;
  const dialId = `pm-dial-${uid}`;
  const sheenId = `pm-sheen-${uid}`;

  return (
    <span
      className={`pm-emblem-wrap ${glow ? 'pm-emblem-glow' : ''} ${className}`}
      style={{ width: size, height: size }}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 120 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="Priyan Movies PM monogram emblem"
        className="pm-emblem-svg"
      >
        <defs>
          <linearGradient id={ringId} x1="12" y1="10" x2="108" y2="110" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#8C6A1D" />
            <stop offset="26%" stopColor="#F2DFA0" />
            <stop offset="50%" stopColor="#D4AF37" />
            <stop offset="76%" stopColor="#7C5B14" />
            <stop offset="100%" stopColor="#F6E6B0" />
          </linearGradient>

          <linearGradient id={inkId} x1="26" y1="30" x2="94" y2="88" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F6E7B6" />
            <stop offset="36%" stopColor="#D4AF37" />
            <stop offset="70%" stopColor="#B38B24" />
            <stop offset="100%" stopColor="#F2DFA0" />
          </linearGradient>

          <radialGradient id={dialId} cx="50%" cy="32%" r="68%">
            <stop offset="0%" stopColor="#262219" />
            <stop offset="56%" stopColor="#0C0C0B" />
            <stop offset="100%" stopColor="#040404" />
          </radialGradient>

          <linearGradient id={sheenId} x1="60" y1="6" x2="60" y2="62" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Outer metallic bevel circle & deep obsidian dial */}
        <circle cx="60" cy="60" r="55" fill={`url(#${dialId})`} stroke={`url(#${ringId})`} strokeWidth="3.6" />

        {/* Subtle upper specular glass sheen */}
        <path
          d="M14 55 C20 22 42 8 60 8 C78 8 100 22 106 55 C88 45 72 42 60 42 C48 42 32 45 14 55 Z"
          fill={`url(#${sheenId})`}
        />

        {/* Delicate inner champagne pinstripe ring */}
        <circle cx="60" cy="60" r="47.5" stroke={`url(#${ringId})`} strokeWidth="0.95" opacity="0.62" />

        {/* Cardinal precision diamond pips */}
        <polygon points="60,10.5 62.6,13 60,15.5 57.4,13" fill="#F2DFA0" />
        <polygon points="60,104.5 62.6,107 60,109.5 57.4,107" fill="#D4AF37" />
        <polygon points="10.5,60 13,62.6 15.5,60 13,57.4" fill="#D4AF37" />
        <polygon points="104.5,60 107,62.6 109.5,60 107,57.4" fill="#D4AF37" />

        {/* P Bowl sweeping right and interlocking under M diagonal */}
        <path
          d="M32 39 H49.5 C63.5 39 69.5 45.2 69.5 52.8 C69.5 60.6 63.2 66.2 49.5 66.2 H32"
          stroke={`url(#${inkId})`}
          strokeWidth="6.2"
          strokeLinecap="square"
          strokeLinejoin="round"
        />

        {/* Clean dark under-cut where M diagonal weaves over the P bowl */}
        <path
          d="M33.5 39 L60 77.5"
          stroke="#080808"
          strokeWidth="10.6"
          strokeLinecap="round"
        />

        {/* Interlocking M diagonal V + right vertical stem */}
        <path
          d="M32 39 L60 78.5 L88 39 V81.5"
          stroke={`url(#${inkId})`}
          strokeWidth="6.2"
          strokeLinecap="butt"
          strokeLinejoin="miter"
          strokeMiterlimit="10"
        />

        {/* Shared left vertical pillar */}
        <path
          d="M32 39 V81.5"
          stroke={`url(#${inkId})`}
          strokeWidth="6.4"
          strokeLinecap="butt"
        />

        {/* Luxury chamfered serif caps */}
        <line x1="24.5" y1="39" x2="38.5" y2="39" stroke={`url(#${ringId})`} strokeWidth="2.4" strokeLinecap="round" />
        <line x1="24.5" y1="81.5" x2="39.5" y2="81.5" stroke={`url(#${ringId})`} strokeWidth="2.4" strokeLinecap="round" />
        <line x1="81.5" y1="39" x2="95.5" y2="39" stroke={`url(#${ringId})`} strokeWidth="2.4" strokeLinecap="round" />
        <line x1="80.5" y1="81.5" x2="95.5" y2="81.5" stroke={`url(#${ringId})`} strokeWidth="2.4" strokeLinecap="round" />

        {/* Subtle diamond crest above M vertex */}
        <polygon points="60,25.5 63.1,29 60,32.5 56.9,29" fill="#F2DFA0" />
      </svg>
    </span>
  );
}

export function PriyanLogo({
  variant = 'primary',
  size,
  subtitle,
  showWordmark = true,
  className = '',
  glow = false,
}: PriyanLogoProps) {
  const resolvedSize =
    size ??
    (variant === 'hero'
      ? 92
      : variant === 'compact'
        ? 40
        : variant === 'mobile'
          ? 34
          : variant === 'header'
            ? 42
            : 48);

  if (variant === 'compact' || !showWordmark) {
    return <PriyanEmblem size={resolvedSize} className={className} glow={glow} />;
  }

  if (variant === 'hero') {
    return (
      <div className={`pm-logo-hero ${className}`}>
        <PriyanEmblem size={resolvedSize} glow={glow} className="pm-logo-entrance" />
        <div className="pm-wordmark-stack">
          <span className="pm-wordmark-hero">PRIYAN MOVIES</span>
          {subtitle && <span className="pm-wordmark-hero-sub">{subtitle}</span>}
        </div>
      </div>
    );
  }

  return (
    <div className={`pm-logo-lockup pm-logo-${variant} ${className}`}>
      <PriyanEmblem size={resolvedSize} glow={glow} />
      <div className="pm-wordmark-col">
        <span className="pm-wordmark-main">PRIYAN MOVIES</span>
        {subtitle && <span className="pm-wordmark-sub">{subtitle}</span>}
      </div>
    </div>
  );
}
