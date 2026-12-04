'use client';

import { useEffect, useRef, useState } from 'react';
import { getTimerZone } from '@/domain/espresso';
import { Pause, Play, RotateCcw, SlidersHorizontal } from 'lucide-react';

interface BrewTimerProps {
  targetMinSec: number;
  targetMaxSec: number;
  onEvaluateExtraction: (elapsedSec: number) => void;
}

const RING_RADIUS = 88;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;
const MAX_RING_SEC = 40;

export default function BrewTimer({
  targetMinSec,
  targetMaxSec,
  onEvaluateExtraction,
}: BrewTimerProps) {
  const [elapsedMs, setElapsedMs] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const startedAtRef = useRef<number | null>(null);
  const accumulatedRef = useRef(0);

  useEffect(() => {
    if (!isRunning) return;

    startedAtRef.current = performance.now();
    const interval = window.setInterval(() => {
      if (startedAtRef.current !== null) {
        setElapsedMs(accumulatedRef.current + (performance.now() - startedAtRef.current));
      }
    }, 100);

    return () => {
      window.clearInterval(interval);
    };
  }, [isRunning]);

  const toggleTimer = () => {
    if (isRunning) {
      if (startedAtRef.current !== null) {
        const total = accumulatedRef.current + (performance.now() - startedAtRef.current);
        accumulatedRef.current = total;
        setElapsedMs(total);
      }
      startedAtRef.current = null;
      setIsRunning(false);
    } else {
      setIsRunning(true);
    }
  };

  const resetTimer = () => {
    setIsRunning(false);
    startedAtRef.current = null;
    accumulatedRef.current = 0;
    setElapsedMs(0);
  };

  const elapsedSec = elapsedMs / 1000;
  const roundedSec = Math.round(elapsedSec);
  const zone = getTimerZone(elapsedSec, targetMinSec, targetMaxSec);

  const progress = Math.min(1, elapsedSec / MAX_RING_SEC);
  const strokeDashoffset = RING_CIRCUMFERENCE * (1 - progress);

  const zoneStyles = {
    early: {
      ring: '#78716C',
      bg: 'bg-well',
      border: 'border-line',
      text: 'text-roast',
      badge: 'text-roast-muted',
      hint: elapsedMs === 0 ? 'Toque para iniciar' : `Alvo: ${targetMinSec}–${targetMaxSec}s`,
    },
    ideal: {
      ring: '#2E7D5B',
      bg: 'bg-feedback-success-soft',
      border: 'border-feedback-success/40',
      text: 'text-feedback-success',
      badge: 'text-feedback-success',
      hint: 'Janela ideal (25–32s)',
    },
    over: {
      ring: '#D97706',
      bg: 'bg-feedback-warn-soft',
      border: 'border-feedback-warn/40',
      text: 'text-feedback-warn',
      badge: 'text-feedback-warn',
      hint: `Acima de ${targetMaxSec}s`,
    },
  }[zone];

  const handleEvaluate = () => {
    let finalSec = roundedSec;
    if (isRunning && startedAtRef.current !== null) {
      const total = accumulatedRef.current + (performance.now() - startedAtRef.current);
      accumulatedRef.current = total;
      setElapsedMs(total);
      startedAtRef.current = null;
      setIsRunning(false);
      finalSec = Math.round(total / 1000);
    }
    onEvaluateExtraction(finalSec > 0 ? finalSec : 28);
  };

  return (
    <section
      aria-label="Cronômetro de extração"
      className="bg-surface border border-line rounded-2xl p-5 flex flex-col items-center gap-4"
    >
      <div className="relative w-52 h-52 flex items-center justify-center">
        <svg
          className="absolute inset-0 w-full h-full -rotate-90"
          viewBox="0 0 208 208"
          aria-hidden="true"
        >
          <circle
            cx="104"
            cy="104"
            r={RING_RADIUS}
            fill="none"
            stroke="#EAE4DC"
            strokeWidth="8"
          />
          <circle
            cx="104"
            cy="104"
            r={RING_RADIUS}
            fill="none"
            stroke={zoneStyles.ring}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={RING_CIRCUMFERENCE}
            strokeDashoffset={strokeDashoffset}
            className="transition-[stroke-dashoffset,stroke] duration-150"
          />
        </svg>

        <button
          type="button"
          onClick={toggleTimer}
          data-testid="brew-timer-button"
          data-timer-zone={zone}
          aria-label={isRunning ? 'Pausar cronômetro' : 'Iniciar cronômetro'}
          className={`relative z-10 w-40 h-40 rounded-full border ${zoneStyles.bg} ${zoneStyles.border} flex flex-col items-center justify-center gap-1 transition-colors active:scale-[0.98]`}
        >
          <span
            data-testid="brew-timer-display"
            className={`font-mono tabular-nums text-4xl font-semibold tracking-tight ${zoneStyles.text}`}
          >
            {elapsedSec.toFixed(1)}s
          </span>
          <span className={`text-xs font-medium flex items-center gap-1 ${zoneStyles.badge}`}>
            {isRunning ? (
              <>
                <Pause className="w-3.5 h-3.5" /> Pausar
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5" /> {elapsedMs > 0 ? 'Continuar' : 'Iniciar'}
              </>
            )}
          </span>
          <span className="text-[11px] text-roast-subtle mt-0.5">{zoneStyles.hint}</span>
        </button>
      </div>

      <div className="w-full flex items-center gap-2.5">
        <button
          type="button"
          onClick={resetTimer}
          disabled={elapsedMs === 0 && !isRunning}
          className="h-12 px-4 rounded-xl border border-line bg-canvas text-roast-muted text-sm font-medium flex items-center justify-center gap-1.5 disabled:opacity-40 hover:bg-well transition-colors"
        >
          <RotateCcw className="w-4 h-4" />
          Zerar
        </button>
        <button
          type="button"
          onClick={handleEvaluate}
          className="flex-1 h-12 px-4 rounded-xl bg-roast text-canvas text-sm font-medium flex items-center justify-center gap-2 hover:bg-roast-badge transition-colors"
        >
          <SlidersHorizontal className="w-4 h-4 text-crema" />
          Avaliar e Ajustar Extração
        </button>
      </div>
    </section>
  );
}
