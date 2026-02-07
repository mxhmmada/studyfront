import { useState, useEffect, useCallback, useRef } from 'react';
import { Play, Pause, SkipForward, RotateCcw, Timer } from 'lucide-react';
import { cn } from '@/lib/utils';

type Phase = 'focus' | 'short-break' | 'long-break';

interface PomodoroStats {
  completedPomodoros: number;
  totalFocusSeconds: number;
  sessionCount: number;
}

const PHASE_DURATIONS: Record<Phase, number> = {
  'focus': 25 * 60,
  'short-break': 5 * 60,
  'long-break': 15 * 60,
};

const PHASE_LABELS: Record<Phase, string> = {
  'focus': 'Focus',
  'short-break': 'Short Break',
  'long-break': 'Long Break',
};

const POMODOROS_BEFORE_LONG_BREAK = 4;

export function PomodoroPage() {
  const [phase, setPhase] = useState<Phase>('focus');
  const [timeLeft, setTimeLeft] = useState(PHASE_DURATIONS['focus']);
  const [isRunning, setIsRunning] = useState(false);
  const [stats, setStats] = useState<PomodoroStats>({ completedPomodoros: 0, totalFocusSeconds: 0, sessionCount: 0 });
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const focusElapsedRef = useRef(0);

  // Tick
  useEffect(() => {
    if (!isRunning) return;
    intervalRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(intervalRef.current!);
          handlePhaseComplete();
          return 0;
        }
        if (phase === 'focus') focusElapsedRef.current += 1;
        return prev - 1;
      });
    }, 1000);
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [isRunning, phase]);

  const handlePhaseComplete = useCallback(() => {
    setIsRunning(false);
    if (phase === 'focus') {
      const newCompleted = stats.completedPomodoros + 1;
      setStats(prev => ({
        ...prev,
        completedPomodoros: newCompleted,
        totalFocusSeconds: prev.totalFocusSeconds + focusElapsedRef.current,
        sessionCount: prev.sessionCount + 1,
      }));
      focusElapsedRef.current = 0;
      // Next phase
      const nextPhase = newCompleted % POMODOROS_BEFORE_LONG_BREAK === 0 ? 'long-break' : 'short-break';
      setPhase(nextPhase);
      setTimeLeft(PHASE_DURATIONS[nextPhase]);
    } else {
      setPhase('focus');
      setTimeLeft(PHASE_DURATIONS['focus']);
    }
  }, [phase, stats]);

  const skip = () => {
    // Skip does NOT count toward stats
    setIsRunning(false);
    focusElapsedRef.current = 0;
    if (phase === 'focus') {
      const nextPhase = (stats.completedPomodoros + 1) % POMODOROS_BEFORE_LONG_BREAK === 0 ? 'long-break' : 'short-break';
      setPhase(nextPhase);
      setTimeLeft(PHASE_DURATIONS[nextPhase]);
    } else {
      setPhase('focus');
      setTimeLeft(PHASE_DURATIONS['focus']);
    }
  };

  const restartPhase = () => {
    setIsRunning(false);
    focusElapsedRef.current = 0;
    setTimeLeft(PHASE_DURATIONS[phase]);
  };

  const restartSession = () => {
    setIsRunning(false);
    focusElapsedRef.current = 0;
    setPhase('focus');
    setTimeLeft(PHASE_DURATIONS['focus']);
    setStats({ completedPomodoros: 0, totalFocusSeconds: 0, sessionCount: 0 });
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const formatTotalTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    if (h > 0) return `${h}h ${m}m`;
    return `${m}m`;
  };

  const progress = 1 - timeLeft / PHASE_DURATIONS[phase];
  const circumference = 2 * Math.PI * 120;
  const strokeDashoffset = circumference * (1 - progress);

  return (
    <div className="flex-1 flex flex-col items-center justify-center bg-background p-8">
      {/* Phase indicator */}
      <div className="flex items-center gap-2 mb-8">
        {(['focus', 'short-break', 'long-break'] as Phase[]).map(p => (
          <button
            key={p}
            onClick={() => { setPhase(p); setTimeLeft(PHASE_DURATIONS[p]); setIsRunning(false); focusElapsedRef.current = 0; }}
            className={cn(
              "px-4 py-1.5 rounded-full text-sm font-medium transition-colors",
              phase === p
                ? p === 'focus' ? "bg-primary/15 text-primary" : "bg-accent text-accent-foreground"
                : "text-muted-foreground hover:bg-[hsl(var(--notion-hover))]"
            )}
          >
            {PHASE_LABELS[p]}
          </button>
        ))}
      </div>

      {/* Circular timer */}
      <div className="relative w-64 h-64 mb-8">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 260 260">
          <circle cx="130" cy="130" r="120" fill="none" stroke="hsl(var(--border))" strokeWidth="6" />
          <circle
            cx="130" cy="130" r="120" fill="none"
            stroke="hsl(var(--primary))"
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            className="transition-all duration-1000 ease-linear"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-5xl font-bold text-foreground tabular-nums">{formatTime(timeLeft)}</span>
          <span className="text-sm text-muted-foreground mt-1">{PHASE_LABELS[phase]}</span>
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-3 mb-10">
        <button
          onClick={restartPhase}
          className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-[hsl(var(--notion-hover))] transition-colors"
          title="Restart phase"
        >
          <RotateCcw className="w-5 h-5 text-muted-foreground" />
        </button>

        <button
          onClick={() => setIsRunning(!isRunning)}
          className={cn(
            "w-14 h-14 flex items-center justify-center rounded-full transition-colors",
            "bg-primary text-primary-foreground hover:bg-primary/90"
          )}
        >
          {isRunning ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6 ml-0.5" />}
        </button>

        <button
          onClick={skip}
          className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-[hsl(var(--notion-hover))] transition-colors"
          title="Skip (doesn't count)"
        >
          <SkipForward className="w-5 h-5 text-muted-foreground" />
        </button>
      </div>

      {/* Stats */}
      <div className="flex items-center gap-8 text-center">
        <div>
          <div className="text-2xl font-bold text-foreground">{stats.completedPomodoros}</div>
          <div className="text-xs text-muted-foreground">Pomodoros</div>
        </div>
        <div className="w-px h-8 bg-border" />
        <div>
          <div className="text-2xl font-bold text-foreground">{formatTotalTime(stats.totalFocusSeconds)}</div>
          <div className="text-xs text-muted-foreground">Focus Time</div>
        </div>
        <div className="w-px h-8 bg-border" />
        <div>
          <div className="text-2xl font-bold text-foreground">{stats.sessionCount}</div>
          <div className="text-xs text-muted-foreground">Sessions</div>
        </div>
      </div>

      {/* Restart session */}
      <button
        onClick={restartSession}
        className="mt-6 text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        Reset entire session
      </button>
    </div>
  );
}
