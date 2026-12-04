'use client';

import { useState } from 'react';
import { CLASSIC_DRINKS } from '@/data/seed';
import {
  buildBrewChecklist,
  computeTargetYieldG,
  formatGrind,
  MILK_TEXTURE_LABELS,
  ROAST_LABELS,
} from '@/domain/espresso';
import { useWakeLock } from '@/hooks/useWakeLock';
import type { CoffeeBean, DrinkRecipe } from '@/types';
import {
  ArrowLeft,
  Check,
  ChevronDown,
  ChevronUp,
  Coffee,
  Droplets,
  Milk,
  Snowflake,
  Sun,
} from 'lucide-react';
import BrewTimer from './BrewTimer';

interface PrepareTabProps {
  beans: CoffeeBean[];
  activeBean: CoffeeBean;
  selectedDrink: DrinkRecipe | null;
  onSelectBean: (beanId: string) => void;
  onSelectDrink: (drink: DrinkRecipe | null) => void;
  onGoToBeans: () => void;
  onEvaluateExtraction: (drinkId: string, elapsedSec: number) => void;
}

function DrinkIcon({ drink }: { drink: DrinkRecipe }) {
  if (drink.milkTexture === 'gelado') {
    return <Snowflake className="w-5 h-5 text-crema" />;
  }
  if (drink.waterMl) {
    return <Droplets className="w-5 h-5 text-crema" />;
  }
  if (drink.milkMl > 0) {
    return <Milk className="w-5 h-5 text-crema" />;
  }
  return <Coffee className="w-5 h-5 text-crema" />;
}

export default function PrepareTab({
  beans,
  activeBean,
  selectedDrink,
  onSelectBean,
  onSelectDrink,
  onGoToBeans,
  onEvaluateExtraction,
}: PrepareTabProps) {
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const [checkedSteps, setCheckedSteps] = useState<Record<string, boolean>>({});

  // Mantém a tela acesa enquanto o usuário está no preparo guiado
  const { isLocked } = useWakeLock(Boolean(selectedDrink));

  const handleOpenDrink = (drink: DrinkRecipe) => {
    setCheckedSteps({});
    onSelectDrink(drink);
  };

  const toggleStep = (stepId: string) => {
    setCheckedSteps((prev) => ({ ...prev, [stepId]: !prev[stepId] }));
  };

  if (selectedDrink) {
    const targetYieldG = computeTargetYieldG(activeBean.defaultDoseG, selectedDrink.ratio);
    const checklist = buildBrewChecklist(activeBean, selectedDrink);
    const completedCount = checklist.filter((s) => checkedSteps[s.id]).length;

    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => onSelectDrink(null)}
            className="inline-flex items-center gap-1.5 h-10 px-3 -ml-2 rounded-xl text-sm font-medium text-roast-muted hover:text-roast hover:bg-well transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Bebidas
          </button>

          {isLocked && (
            <span
              data-testid="wake-lock-badge"
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-feedback-success-soft text-feedback-success text-xs font-medium"
            >
              <Sun className="w-3.5 h-3.5" />
              Tela ativa
            </span>
          )}
        </div>

        <header className="space-y-1">
          <h2 className="text-2xl font-semibold tracking-tight text-roast">
            {selectedDrink.name}
          </h2>
          <p className="text-sm text-roast-muted">
            {activeBean.name} ({ROAST_LABELS[activeBean.roastLevel]})
          </p>
        </header>

        {/* Faixa de parâmetros de precisão */}
        <section
          aria-label="Parâmetros da receita"
          className="bg-roast-badge text-canvas rounded-2xl p-4 grid grid-cols-4 gap-2 text-center"
        >
          <div>
            <div className="text-[11px] text-canvas/65">Dose</div>
            <div className="font-mono tabular-nums text-base font-semibold mt-0.5">
              {activeBean.defaultDoseG}g
            </div>
          </div>
          <div className="border-x border-white/10">
            <div className="text-[11px] text-canvas/65">Eureka</div>
            <div
              data-testid="brew-grind-value"
              className="font-mono tabular-nums text-lg font-bold text-crema mt-0.5"
            >
              {formatGrind(activeBean.grindSetting)}
            </div>
          </div>
          <div className="border-r border-white/10">
            <div className="text-[11px] text-canvas/65">Alvo</div>
            <div className="font-mono tabular-nums text-base font-semibold mt-0.5">
              {targetYieldG}g
            </div>
          </div>
          <div>
            <div className="text-[11px] text-canvas/65">
              {selectedDrink.milkMl > 0
                ? 'Leite'
                : selectedDrink.waterMl
                  ? 'Água'
                  : 'Tempo'}
            </div>
            <div className="font-mono tabular-nums text-base font-semibold mt-0.5">
              {selectedDrink.milkMl > 0
                ? `${selectedDrink.milkMl}ml`
                : selectedDrink.waterMl
                  ? `${selectedDrink.waterMl}ml`
                  : `${selectedDrink.targetTimeMinSec}–${selectedDrink.targetTimeMaxSec}s`}
            </div>
          </div>
        </section>

        {(selectedDrink.milkMl > 0 || selectedDrink.waterMl) && (
          <div className="flex items-center justify-between text-xs text-roast-muted px-1">
            <span>
              Tempo alvo:{' '}
              <strong className="font-mono text-roast">
                {selectedDrink.targetTimeMinSec}–{selectedDrink.targetTimeMaxSec}s
              </strong>
            </span>
            <span>
              {selectedDrink.milkMl > 0
                ? MILK_TEXTURE_LABELS[selectedDrink.milkTexture]
                : `Água quente na base (${selectedDrink.waterMl}ml)`}
            </span>
          </div>
        )}

        {/* Cronômetro integrado */}
        <BrewTimer
          targetMinSec={selectedDrink.targetTimeMinSec}
          targetMaxSec={selectedDrink.targetTimeMaxSec}
          onEvaluateExtraction={(sec) => onEvaluateExtraction(selectedDrink.id, sec)}
        />

        {/* Checklist interativo */}
        <section
          aria-label="Passo a passo do preparo"
          className="bg-surface border border-line rounded-2xl p-4 space-y-3"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-roast">Passo a passo</h3>
            <span className="font-mono text-xs text-roast-subtle">
              {completedCount}/{checklist.length}
            </span>
          </div>

          <ol className="space-y-2">
            {checklist.map((step, idx) => {
              const checked = Boolean(checkedSteps[step.id]);
              return (
                <li key={step.id}>
                  <button
                    type="button"
                    onClick={() => toggleStep(step.id)}
                    aria-pressed={checked}
                    className={`w-full text-left flex items-start gap-3 p-3 rounded-xl border transition-colors ${
                      checked
                        ? 'bg-well/70 border-line text-roast-subtle'
                        : 'bg-canvas/50 border-line/80 text-roast hover:bg-well/50'
                    }`}
                  >
                    <span
                      className={`mt-0.5 flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-xs font-mono font-semibold border transition-colors ${
                        checked
                          ? 'bg-feedback-success border-feedback-success text-white'
                          : 'bg-surface border-line text-roast-muted'
                      }`}
                    >
                      {checked ? <Check className="w-3.5 h-3.5" /> : idx + 1}
                    </span>
                    <span
                      className={`text-sm leading-snug ${checked ? 'line-through' : ''}`}
                    >
                      {step.label}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </section>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Card de Grão Ativo + Dial da Eureka em destaque gigante */}
      <section
        aria-label="Grão ativo"
        className="bg-surface border border-line rounded-2xl p-4 space-y-3"
      >
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex items-center gap-2">
              <span className="inline-block w-2 h-2 rounded-full bg-crema" aria-hidden="true" />
              <span className="text-xs font-medium text-roast-muted">Grão ativo</span>
            </div>
            <h2
              data-testid="active-bean-name"
              className="text-lg font-semibold text-roast truncate"
            >
              {activeBean.name}
            </h2>
            <p className="text-xs text-roast-subtle truncate">
              {activeBean.roaster ? `${activeBean.roaster} · ` : ''}
              {ROAST_LABELS[activeBean.roastLevel]} · {activeBean.defaultDoseG}g
            </p>
          </div>

          <div
            aria-label={`Regulagem do moedor Eureka ${formatGrind(activeBean.grindSetting)}`}
            className="flex-shrink-0 bg-roast-badge text-canvas rounded-xl px-4 py-2.5 text-center min-w-[96px]"
          >
            <div className="text-[11px] font-medium text-canvas/70">Eureka</div>
            <div
              data-testid="active-bean-grind"
              className="font-mono tabular-nums text-3xl font-bold leading-none text-crema mt-1"
            >
              {formatGrind(activeBean.grindSetting)}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-line/70">
          {beans.length > 1 ? (
            <button
              type="button"
              onClick={() => setSwitcherOpen((v) => !v)}
              aria-expanded={switcherOpen}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-crema-dark hover:text-crema py-1"
            >
              Trocar grão ativo ({beans.length})
              {switcherOpen ? (
                <ChevronUp className="w-3.5 h-3.5" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" />
              )}
            </button>
          ) : (
            <button
              type="button"
              onClick={onGoToBeans}
              className="text-xs font-medium text-crema-dark hover:text-crema py-1"
            >
              Cadastrar outro grão
            </button>
          )}

          <button
            type="button"
            onClick={onGoToBeans}
            className="text-xs font-medium text-roast-subtle hover:text-roast py-1"
          >
            Ajustar moagem
          </button>
        </div>

        {switcherOpen && beans.length > 1 && (
          <div className="pt-2 space-y-1.5" role="list" aria-label="Alternar grão">
            {beans.map((bean) => {
              const selected = bean.id === activeBean.id;
              return (
                <button
                  key={bean.id}
                  type="button"
                  onClick={() => {
                    onSelectBean(bean.id);
                    setSwitcherOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl border text-left transition-colors ${
                    selected
                      ? 'bg-crema-soft border-crema/40 text-roast'
                      : 'bg-canvas border-line text-roast-muted hover:bg-well'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-roast truncate">{bean.name}</div>
                    <div className="text-xs text-roast-subtle">
                      {ROAST_LABELS[bean.roastLevel]} · {bean.defaultDoseG}g
                    </div>
                  </div>
                  <span className="font-mono tabular-nums text-sm font-semibold text-crema-dark ml-3">
                    {formatGrind(bean.grindSetting)}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Grid de Bebidas Clássicas */}
      <section aria-label="Bebidas clássicas" className="space-y-3">
        <div className="flex items-baseline justify-between">
          <h2 className="text-base font-semibold text-roast">Bebidas clássicas</h2>
          <span className="text-xs text-roast-subtle">Toque para iniciar o guia</span>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {CLASSIC_DRINKS.map((drink) => {
            const targetYieldG = computeTargetYieldG(activeBean.defaultDoseG, drink.ratio);
            return (
              <button
                key={drink.id}
                type="button"
                onClick={() => handleOpenDrink(drink)}
                className="group bg-surface border border-line rounded-2xl p-4 text-left flex flex-col justify-between gap-3 min-h-[128px] hover:border-crema/60 active:scale-[0.99] transition-all"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="w-9 h-9 rounded-xl bg-crema-soft flex items-center justify-center flex-shrink-0">
                    <DrinkIcon drink={drink} />
                  </div>
                  <span className="font-mono tabular-nums text-xs text-roast-subtle">
                    1:{drink.ratio}
                  </span>
                </div>

                <div>
                  <div className="text-sm font-semibold text-roast group-hover:text-crema-dark transition-colors">
                    {drink.name}
                  </div>
                  <div className="text-xs text-roast-subtle mt-1 font-mono tabular-nums">
                    {targetYieldG}g
                    {drink.milkMl > 0
                      ? ` · ${drink.milkMl}ml leite`
                      : drink.waterMl
                        ? ` · ${drink.waterMl}ml água`
                        : ' · puro'}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
