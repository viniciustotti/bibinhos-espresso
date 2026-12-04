'use client';

import { useEffect, useState } from 'react';
import { CLASSIC_DRINKS } from '@/data/seed';
import {
  computeTargetYieldG,
  evaluateDialIn,
  formatGrind,
  TASTE_LABELS,
} from '@/domain/espresso';
import type { CoffeeBean, ShotLog, TasteProfile } from '@/types';
import { AlertTriangle, CheckCircle2, Info } from 'lucide-react';

interface DialInTabProps {
  activeBean: CoffeeBean;
  shotLogs: ShotLog[];
  initialTimeSec: number | null;
  initialDrinkId: string;
  onApplyRecommendation: (params: {
    beanId: string;
    drinkId: string;
    newGrind: number;
    doseG: number;
    yieldG: number;
    timeSec: number;
    taste: TasteProfile;
  }) => void;
}

const TASTE_OPTIONS: { value: TasteProfile; label: string; hint: string }[] = [
  { value: 'azedo', label: 'Azedo / Ralo', hint: 'Ácido, sem corpo, rápido demais' },
  { value: 'equilibrado', label: 'Equilibrado / Doce', hint: 'Doçura limpa, crema firme' },
  { value: 'amargo', label: 'Amargo / Pesado', hint: 'Adstringente, seco, lento demais' },
  {
    value: 'azedo_e_amargo',
    label: 'Azedo e Amargo juntos',
    hint: 'Sabor confuso e irregular',
  },
];

export default function DialInTab({
  activeBean,
  shotLogs,
  initialTimeSec,
  initialDrinkId,
  onApplyRecommendation,
}: DialInTabProps) {
  const [drinkId, setDrinkId] = useState(initialDrinkId || CLASSIC_DRINKS[0].id);
  const selectedDrink = CLASSIC_DRINKS.find((d) => d.id === drinkId) ?? CLASSIC_DRINKS[0];
  const defaultYieldG = computeTargetYieldG(activeBean.defaultDoseG, selectedDrink.ratio);

  const [timeSec, setTimeSec] = useState<number>(initialTimeSec ?? 28);
  const [yieldG, setYieldG] = useState<number>(defaultYieldG);
  const [taste, setTaste] = useState<TasteProfile>('equilibrado');

  useEffect(() => {
    if (initialTimeSec !== null) {
      setTimeSec(initialTimeSec);
    }
  }, [initialTimeSec]);

  useEffect(() => {
    if (initialDrinkId) {
      setDrinkId(initialDrinkId);
    }
  }, [initialDrinkId]);

  useEffect(() => {
    setYieldG(computeTargetYieldG(activeBean.defaultDoseG, selectedDrink.ratio));
  }, [activeBean.defaultDoseG, selectedDrink.ratio]);

  const recommendation = evaluateDialIn({
    timeSec,
    yieldG,
    taste,
    currentGrind: activeBean.grindSetting,
    targetMinSec: selectedDrink.targetTimeMinSec,
    targetMaxSec: selectedDrink.targetTimeMaxSec,
  });

  const beanLogs = shotLogs
    .filter((log) => log.beanId === activeBean.id)
    .slice(0, 5);

  const toneStyles = {
    success: {
      box: 'bg-feedback-success-soft border-feedback-success/40 text-feedback-success',
      icon: CheckCircle2,
    },
    warn: {
      box: 'bg-feedback-warn-soft border-feedback-warn/40 text-feedback-warn',
      icon: AlertTriangle,
    },
    error: {
      box: 'bg-feedback-error-soft border-feedback-error/40 text-feedback-error',
      icon: Info,
    },
  }[recommendation.tone];

  const ToneIcon = toneStyles.icon;
  const grindChanged = recommendation.grindDelta !== 0;

  return (
    <div className="space-y-5">
      <header className="space-y-1">
        <h2 className="text-xl font-semibold tracking-tight text-roast">
          Ajustar Extração (Dial-in)
        </h2>
        <p className="text-xs text-roast-subtle">
          Grão ativo: <strong className="text-roast">{activeBean.name}</strong> · Eureka atual{' '}
          <strong className="font-mono text-crema-dark">
            {formatGrind(activeBean.grindSetting)}
          </strong>
        </p>
      </header>

      <section className="bg-surface border border-line rounded-2xl p-4 space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="dialin-time"
              className="block text-xs font-medium text-roast-muted mb-1"
            >
              1. Tempo (segundos)
            </label>
            <input
              id="dialin-time"
              type="number"
              min={1}
              max={120}
              value={timeSec}
              onChange={(e) => setTimeSec(Math.max(1, Number(e.target.value) || 0))}
              className="w-full h-12 px-3 rounded-xl border border-line bg-canvas font-mono text-base font-semibold text-roast"
            />
          </div>

          <div>
            <label
              htmlFor="dialin-yield"
              className="block text-xs font-medium text-roast-muted mb-1"
            >
              2. Rendimento (g)
            </label>
            <input
              id="dialin-yield"
              type="number"
              min={5}
              max={120}
              value={yieldG}
              onChange={(e) => setYieldG(Math.max(1, Number(e.target.value) || 0))}
              className="w-full h-12 px-3 rounded-xl border border-line bg-canvas font-mono text-base font-semibold text-roast"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="dialin-drink"
            className="block text-xs font-medium text-roast-muted mb-1"
          >
            Bebida preparada
          </label>
          <select
            id="dialin-drink"
            value={drinkId}
            onChange={(e) => setDrinkId(e.target.value)}
            className="w-full h-11 px-3 rounded-xl border border-line bg-canvas text-sm text-roast"
          >
            {CLASSIC_DRINKS.map((drink) => (
              <option key={drink.id} value={drink.id}>
                {drink.name}
              </option>
            ))}
          </select>
        </div>

        <fieldset className="space-y-2">
          <legend className="text-xs font-medium text-roast-muted">3. Como ficou o sabor?</legend>
          <div className="grid grid-cols-2 gap-2">
            {TASTE_OPTIONS.map((opt) => {
              const selected = taste === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setTaste(opt.value)}
                  aria-pressed={selected}
                  className={`p-3 rounded-xl border text-left transition-colors ${
                    selected
                      ? 'bg-roast-badge text-canvas border-roast-badge'
                      : 'bg-canvas text-roast border-line hover:bg-well'
                  }`}
                >
                  <div className="text-xs font-semibold leading-snug">{opt.label}</div>
                  <div
                    className={`text-[11px] mt-0.5 leading-tight ${
                      selected ? 'text-canvas/70' : 'text-roast-subtle'
                    }`}
                  >
                    {opt.hint}
                  </div>
                </button>
              );
            })}
          </div>
        </fieldset>
      </section>

      {/* Cartão de diagnóstico e recomendação */}
      <section
        aria-label="Recomendação de ajuste"
        data-testid="dialin-recommendation"
        className={`rounded-2xl border p-4 space-y-3 ${toneStyles.box}`}
      >
        <div className="flex items-start gap-2.5">
          <ToneIcon className="w-5 h-5 flex-shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h3 className="text-sm font-semibold">{recommendation.title}</h3>
            <p className="text-sm leading-snug text-roast">{recommendation.message}</p>
          </div>
        </div>

        <div className="flex items-center justify-between bg-surface/80 rounded-xl px-3.5 py-2.5 border border-line/60">
          <span className="text-xs text-roast-muted">Nova regulagem sugerida</span>
          <span
            data-testid="dialin-suggested-grind"
            className="font-mono tabular-nums text-lg font-bold text-roast"
          >
            {formatGrind(activeBean.grindSetting)}
            {grindChanged && (
              <span className="text-crema-dark">
                {' '}
                → {formatGrind(recommendation.suggestedGrind)}
              </span>
            )}
          </span>
        </div>

        <button
          type="button"
          onClick={() =>
            onApplyRecommendation({
              beanId: activeBean.id,
              drinkId,
              newGrind: recommendation.suggestedGrind,
              doseG: activeBean.defaultDoseG,
              yieldG,
              timeSec,
              taste,
            })
          }
          className="w-full h-12 rounded-xl bg-roast text-canvas text-sm font-medium hover:bg-roast-badge transition-colors"
        >
          {grindChanged
            ? `Atualizar moagem para ${formatGrind(recommendation.suggestedGrind)} e registrar`
            : 'Registrar extração no histórico'}
        </button>
      </section>

      {/* Histórico recente do grão ativo */}
      {beanLogs.length > 0 && (
        <section aria-label="Histórico recente" className="space-y-2">
          <h3 className="text-sm font-semibold text-roast-muted">
            Últimas extrações ({activeBean.name})
          </h3>
          <ul className="space-y-2">
            {beanLogs.map((log) => {
              const drinkName =
                CLASSIC_DRINKS.find((d) => d.id === log.drinkId)?.name ?? 'Espresso';
              return (
                <li
                  key={log.id}
                  className="bg-surface border border-line rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs"
                >
                  <div>
                    <div className="font-medium text-roast">{drinkName}</div>
                    <div className="text-roast-subtle">{TASTE_LABELS[log.taste]}</div>
                  </div>
                  <div className="font-mono tabular-nums text-right text-roast-muted">
                    <div>
                      Eureka <strong className="text-roast">{formatGrind(log.grindSetting)}</strong>
                    </div>
                    <div>
                      {log.doseG}g → {log.yieldG}g · {log.timeSec}s
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </div>
  );
}
