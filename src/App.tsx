import { useCallback, useEffect, useRef, useState } from 'react';
import { HomePage } from './components/HomePage';
import { LoginPage } from './components/LoginPage';
import { PriyanEmblem } from './components/PriyanLogo';
import { ShowTimingPage } from './components/ShowTimingPage';
import { Theater3DView } from './components/Theater3DView';
import { MOVIES, SHOW_TIMINGS, THEATER_NAME, THEATER_SCREEN } from './data/movies';
import type { BookingStep, Movie, ShowTiming } from './types/booking';

const STORAGE_KEY = 'priyan-movies-booking-state-v1';

interface PersistedState {
  loggedInUser: string;
  selectedMovieId: string | null;
  selectedShowTimeId: string | null;
  currentStep: BookingStep;
}

interface TransitionState {
  active: boolean;
  eyebrow: string;
  title: string;
  accent: string;
}

function loadInitialState(): {
  loggedInUser: string;
  selectedMovie: Movie | null;
  selectedShowTime: ShowTiming | null;
  currentStep: BookingStep;
} {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        loggedInUser: '',
        selectedMovie: null,
        selectedShowTime: null,
        currentStep: 'login',
      };
    }
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    const loggedInUser = typeof parsed.loggedInUser === 'string' ? parsed.loggedInUser : '';
    const selectedMovie =
      MOVIES.find((m) => m.id === parsed.selectedMovieId) ?? null;
    const selectedShowTime =
      SHOW_TIMINGS.find((t) => t.id === parsed.selectedShowTimeId) ?? null;

    let currentStep: BookingStep =
      parsed.currentStep === 'home' ||
      parsed.currentStep === 'showtimes' ||
      parsed.currentStep === 'theater'
        ? parsed.currentStep
        : 'login';

    if (!loggedInUser && currentStep !== 'login') {
      currentStep = 'login';
    } else if (currentStep === 'theater' && (!selectedMovie || !selectedShowTime)) {
      currentStep = selectedMovie ? 'showtimes' : 'home';
    } else if (currentStep === 'showtimes' && !selectedMovie) {
      currentStep = 'home';
    }

    return { loggedInUser, selectedMovie, selectedShowTime, currentStep };
  } catch {
    return {
      loggedInUser: '',
      selectedMovie: null,
      selectedShowTime: null,
      currentStep: 'login',
    };
  }
}

export function App() {
  const initial = loadInitialState();

  const [loggedInUser, setLoggedInUser] = useState<string>(initial.loggedInUser);
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(initial.selectedMovie);
  const [selectedShowTime, setSelectedShowTime] = useState<ShowTiming | null>(
    initial.selectedShowTime
  );
  const selectedScreen = THEATER_SCREEN; // "Screen 1"
  const [currentStep, setCurrentStep] = useState<BookingStep>(initial.currentStep);

  const [transition, setTransition] = useState<TransitionState>({
    active: false,
    eyebrow: '',
    title: '',
    accent: '#D4AF37',
  });
  const timerRef = useRef<number | null>(null);
  const endTimerRef = useRef<number | null>(null);

  const navigateWithTransition = useCallback(
    (
      nextAction: () => void,
      meta: { eyebrow: string; title: string; accent?: string }
    ) => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
      if (endTimerRef.current) window.clearTimeout(endTimerRef.current);

      setTransition({
        active: true,
        eyebrow: meta.eyebrow,
        title: meta.title,
        accent: meta.accent ?? '#D4AF37',
      });

      timerRef.current = window.setTimeout(() => {
        nextAction();
        window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      }, 220);

      endTimerRef.current = window.setTimeout(() => {
        setTransition((t) => ({ ...t, active: false }));
      }, 540);
    },
    []
  );

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
      if (endTimerRef.current) window.clearTimeout(endTimerRef.current);
    };
  }, []);

  useEffect(() => {
    try {
      const payload: PersistedState = {
        loggedInUser,
        selectedMovieId: selectedMovie?.id ?? null,
        selectedShowTimeId: selectedShowTime?.id ?? null,
        currentStep,
      };
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage errors
    }
  }, [loggedInUser, selectedMovie, selectedShowTime, currentStep]);

  useEffect(() => {
    if (currentStep === 'theater' && (!selectedMovie || !selectedShowTime)) {
      setCurrentStep(selectedMovie ? 'showtimes' : 'home');
    } else if (currentStep === 'showtimes' && !selectedMovie) {
      setCurrentStep('home');
    }
  }, [currentStep, selectedMovie, selectedShowTime]);

  const handleLogin = (userName: string) => {
    navigateWithTransition(
      () => {
        setLoggedInUser(userName || 'Guest');
        setCurrentStep('home');
      },
      { eyebrow: THEATER_NAME, title: 'Now Showing', accent: '#D4AF37' }
    );
  };

  const handleSignOut = () => {
    setLoggedInUser('');
    setSelectedMovie(null);
    setSelectedShowTime(null);
    setCurrentStep('login');
  };

  const handleSelectMovie = (movie: Movie) => {
    navigateWithTransition(
      () => {
        if (selectedMovie?.id !== movie.id) {
          setSelectedShowTime(null);
        }
        setSelectedMovie(movie);
        setCurrentStep('showtimes');
      },
      { eyebrow: 'SELECT SHOW TIMING', title: movie.title, accent: '#D4AF37' }
    );
  };

  const handleContinueToTheater = () => {
    if (!selectedMovie || !selectedShowTime) return;
    navigateWithTransition(
      () => setCurrentStep('theater'),
      {
        eyebrow: `${selectedScreen.toUpperCase()} · ${selectedShowTime.time}`,
        title: selectedMovie.title,
        accent: '#F2DFA0',
      }
    );
  };

  const handleBackToShowTimings = () => {
    if (!selectedMovie) {
      setCurrentStep('home');
      return;
    }
    navigateWithTransition(
      () => setCurrentStep('showtimes'),
      { eyebrow: 'SHOW TIMINGS', title: selectedMovie.title, accent: '#D4AF37' }
    );
  };

  const handleBackToMovies = () => {
    navigateWithTransition(
      () => setCurrentStep('home'),
      { eyebrow: THEATER_NAME, title: 'Now Showing', accent: '#D4AF37' }
    );
  };

  return (
    <>
      {currentStep === 'login' && (
        <LoginPage
          initialUser={loggedInUser}
          onLogin={handleLogin}
        />
      )}

      {currentStep === 'home' && (
        <HomePage
          loggedInUser={loggedInUser || 'Guest'}
          onSelectMovie={handleSelectMovie}
          onSignOut={handleSignOut}
        />
      )}

      {currentStep === 'showtimes' && selectedMovie && (
        <ShowTimingPage
          loggedInUser={loggedInUser || 'Guest'}
          movie={selectedMovie}
          selectedTiming={selectedShowTime}
          onSelectTiming={setSelectedShowTime}
          onContinueToTheater={handleContinueToTheater}
          onBackToMovies={handleBackToMovies}
        />
      )}

      {currentStep === 'theater' && selectedMovie && selectedShowTime && selectedScreen && (
        <div className="theater-enter">
          <Theater3DView
            loggedInUser={loggedInUser || 'Guest'}
            movie={selectedMovie}
            showTiming={selectedShowTime}
            onChangeShowTiming={setSelectedShowTime}
            onBackToShowTimings={handleBackToShowTimings}
          />
        </div>
      )}

      {/* Luxury PRIYAN MOVIES Transition Curtain */}
      <div
        className={`cinema-transition-overlay ${transition.active ? 'active' : ''}`}
        aria-hidden="true"
      >
        <PriyanEmblem size={64} glow className="pm-transition-emblem" />
        <div
          className="cinema-transition-bar"
          style={{ background: transition.accent, boxShadow: `0 0 28px ${transition.accent}` }}
        />
        <div className="cinema-transition-content">
          <span
            className="cinema-transition-eyebrow"
            style={{ color: transition.accent }}
          >
            {transition.eyebrow}
          </span>
          <div className="cinema-transition-title">{transition.title}</div>
        </div>
      </div>
    </>
  );
}

export default App;
