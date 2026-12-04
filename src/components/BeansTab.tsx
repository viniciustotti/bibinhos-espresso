'use client';

import { useState } from 'react';
import {
  adjustGrind,
  DOSE_MAX_G,
  DOSE_MIN_G,
  formatGrind,
  ROAST_LABELS,
  suggestInitialGrind,
} from '@/domain/espresso';
import type { CoffeeBean, EquipmentConfig, RoastLevel } from '@/types';
import { Check, Plus, Trash2, X } from 'lucide-react';

interface BeansTabProps {
  beans: CoffeeBean[];
  activeBean: CoffeeBean;
  equipment: EquipmentConfig;
  onActivateBean: (beanId: string) => void;
  onUpdateGrind: (beanId: string, nextGrind: number) => void;
  onAddBean: (bean: Omit<CoffeeBean, 'id' | 'isActive' | 'createdAt'>) => void;
  onDeleteBean: (beanId: string) => void;
}

const ROAST_OPTIONS: { value: RoastLevel; label: string; offset: string }[] = [
  { value: 'clara', label: 'Clara', offset: '+1.5' },
  { value: 'media', label: 'Média', offset: '+2.0' },
  { value: 'escura', label: 'Escura', offset: '+2.5' },
];

export default function BeansTab({
  beans,
  activeBean,
  equipment,
  onActivateBean,
  onUpdateGrind,
  onAddBean,
  onDeleteBean,
}: BeansTabProps) {
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState('');
  const [roaster, setRoaster] = useState('');
  const [roastLevel, setRoastLevel] = useState<RoastLevel>('media');
  const [roastDate, setRoastDate] = useState('');
  const [defaultDoseG, setDefaultDoseG] = useState(equipment.defaultBasketDoseG);
  const [notes, setNotes] = useState('');
  const [customGrind, setCustomGrind] = useState<number | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const suggestedGrind = suggestInitialGrind(roastLevel, equipment.grinderZeroPoint);
  const currentFormGrind = customGrind ?? suggestedGrind;

  const resetForm = () => {
    setName('');
    setRoaster('');
    setRoastLevel('media');
    setRoastDate('');
    setDefaultDoseG(equipment.defaultBasketDoseG);
    setNotes('');
    setCustomGrind(null);
    setFormError(null);
  };

  const handleOpenForm = () => {
    resetForm();
    setShowForm(true);
  };

  const handleRoastChange = (nextRoast: RoastLevel) => {
    setRoastLevel(nextRoast);
    setCustomGrind(null);
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      setFormError('Informe o nome do grão.');
      return;
    }
    if (defaultDoseG < DOSE_MIN_G || defaultDoseG > DOSE_MAX_G) {
      setFormError(`A dose padrão deve ficar entre ${DOSE_MIN_G}g e ${DOSE_MAX_G}g.`);
      return;
    }

    onAddBean({
      name: trimmedName,
      roaster: roaster.trim(),
      roastLevel,
      roastDate: roastDate || undefined,
      grindSetting: currentFormGrind,
      defaultDoseG,
      notes: notes.trim() || undefined,
    });
    resetForm();
    setShowForm(false);
  };

  const handleDelete = (bean: CoffeeBean) => {
    if (beans.length <= 1) return;
    if (window.confirm(`Remover "${bean.name}" da sua lista de grãos?`)) {
      onDeleteBean(bean.id);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-roast">Meus Grãos</h2>
          <p className="text-xs text-roast-subtle">
            Regulagem salva na Eureka (escala 0 a 19)
          </p>
        </div>

        <button
          type="button"
          onClick={showForm ? () => setShowForm(false) : handleOpenForm}
          className="inline-flex items-center gap-1.5 h-10 px-3.5 rounded-xl bg-crema text-white text-sm font-medium hover:bg-crema-dark transition-colors"
        >
          {showForm ? (
            <>
              <X className="w-4 h-4" />
              Fechar
            </>
          ) : (
            <>
              <Plus className="w-4 h-4" />
              Novo Grão
            </>
          )}
        </button>
      </div>

      {/* Formulário + Novo Grão */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          aria-label="Cadastrar novo grão"
          className="bg-surface border border-crema/40 rounded-2xl p-4 space-y-4"
        >
          <h3 className="text-sm font-semibold text-roast">Cadastrar novo grão</h3>

          <div className="space-y-3">
            <div>
              <label htmlFor="bean-name" className="block text-xs font-medium text-roast-muted mb-1">
                Nome do café
              </label>
              <input
                id="bean-name"
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setFormError(null);
                }}
                placeholder="Ex: Catuaí Vermelho"
                className="w-full h-11 px-3 rounded-xl border border-line bg-canvas text-sm text-roast"
              />
            </div>

            <div>
              <label
                htmlFor="bean-roaster"
                className="block text-xs font-medium text-roast-muted mb-1"
              >
                Torrefação
              </label>
              <input
                id="bean-roaster"
                type="text"
                value={roaster}
                onChange={(e) => setRoaster(e.target.value)}
                placeholder="Ex: Five Roasters"
                className="w-full h-11 px-3 rounded-xl border border-line bg-canvas text-sm text-roast"
              />
            </div>

            <div>
              <span className="block text-xs font-medium text-roast-muted mb-1.5">
                Nível de torra
              </span>
              <div className="grid grid-cols-3 gap-2">
                {ROAST_OPTIONS.map((opt) => {
                  const selected = roastLevel === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => handleRoastChange(opt.value)}
                      aria-pressed={selected}
                      className={`h-11 rounded-xl border text-xs font-medium transition-colors ${
                        selected
                          ? 'bg-roast-badge text-canvas border-roast-badge'
                          : 'bg-canvas text-roast-muted border-line hover:bg-well'
                      }`}
                    >
                      {opt.label} ({opt.offset})
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="bean-roast-date"
                  className="block text-xs font-medium text-roast-muted mb-1"
                >
                  Data de torra (opcional)
                </label>
                <input
                  id="bean-roast-date"
                  type="date"
                  value={roastDate}
                  onChange={(e) => setRoastDate(e.target.value)}
                  className="w-full h-11 px-3 rounded-xl border border-line bg-canvas text-sm text-roast"
                />
              </div>

              <div>
                <label
                  htmlFor="bean-dose"
                  className="block text-xs font-medium text-roast-muted mb-1"
                >
                  Dose padrão (g)
                </label>
                <input
                  id="bean-dose"
                  type="number"
                  min={DOSE_MIN_G}
                  max={DOSE_MAX_G}
                  step="0.5"
                  value={defaultDoseG}
                  onChange={(e) => setDefaultDoseG(Number(e.target.value))}
                  className="w-full h-11 px-3 rounded-xl border border-line bg-canvas font-mono text-sm text-roast"
                />
              </div>
            </div>

            {/* Cálculo automático do ponto de partida */}
            <div className="rounded-xl bg-well p-3.5 space-y-2.5">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs font-medium text-roast">Ponto de partida na Eureka</div>
                  <div className="text-[11px] text-roast-subtle">
                    Zero real ({formatGrind(equipment.grinderZeroPoint)}) +{' '}
                    {ROAST_LABELS[roastLevel].toLowerCase()} ={' '}
                    <span className="font-mono font-semibold text-roast">
                      {formatGrind(suggestedGrind)}
                    </span>
                  </div>
                </div>
                <span
                  data-testid="new-bean-grind-preview"
                  className="font-mono tabular-nums text-2xl font-bold text-crema-dark"
                >
                  {formatGrind(currentFormGrind)}
                </span>
              </div>

              <div className="grid grid-cols-4 gap-2">
                {[-0.5, -0.1, 0.1, 0.5].map((delta) => (
                  <button
                    key={delta}
                    type="button"
                    onClick={() => setCustomGrind(adjustGrind(currentFormGrind, delta))}
                    className="h-10 rounded-lg bg-surface border border-line font-mono text-xs font-semibold text-roast hover:border-crema transition-colors"
                  >
                    {delta > 0 ? `+${delta}` : `${delta}`}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label
                htmlFor="bean-notes"
                className="block text-xs font-medium text-roast-muted mb-1"
              >
                Notas (opcional)
              </label>
              <input
                id="bean-notes"
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Ex: Chocolate, avelã, bom no Flat White"
                className="w-full h-11 px-3 rounded-xl border border-line bg-canvas text-sm text-roast"
              />
            </div>
          </div>

          {formError && (
            <p role="alert" className="text-xs font-medium text-feedback-error">
              {formError}
            </p>
          )}

          <button
            type="submit"
            className="w-full h-12 rounded-xl bg-roast text-canvas text-sm font-medium hover:bg-roast-badge transition-colors"
          >
            Salvar grão e ativar
          </button>
        </form>
      )}

      {/* Grão ativo com ajuste fino rápido */}
      <section
        aria-label="Ajuste rápido do grão ativo"
        className="bg-surface border border-crema/50 rounded-2xl p-4 space-y-3"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-crema-soft text-crema-dark text-[11px] font-medium">
              <Check className="w-3 h-3" /> Em uso
            </span>
            <h3 className="text-base font-semibold text-roast mt-1.5 truncate">
              {activeBean.name}
            </h3>
            <p className="text-xs text-roast-subtle">
              {activeBean.roaster ? `${activeBean.roaster} · ` : ''}
              {ROAST_LABELS[activeBean.roastLevel]} · {activeBean.defaultDoseG}g
              {activeBean.roastDate ? ` · Torra ${activeBean.roastDate}` : ''}
            </p>
          </div>
          <div className="bg-roast-badge text-canvas rounded-xl px-3.5 py-2 text-center min-w-[84px]">
            <div className="text-[10px] text-canvas/65">Eureka</div>
            <div
              data-testid="beans-active-grind"
              className="font-mono tabular-nums text-2xl font-bold text-crema"
            >
              {formatGrind(activeBean.grindSetting)}
            </div>
          </div>
        </div>

        {activeBean.notes && (
          <p className="text-xs text-roast-muted bg-canvas rounded-xl px-3 py-2 border border-line/60">
            {activeBean.notes}
          </p>
        )}

        <div className="grid grid-cols-4 gap-2 pt-1">
          {[-0.5, -0.1, 0.1, 0.5].map((delta) => (
            <button
              key={delta}
              type="button"
              aria-label={`Ajustar moagem em ${delta > 0 ? `+${delta}` : delta}`}
              onClick={() =>
                onUpdateGrind(activeBean.id, adjustGrind(activeBean.grindSetting, delta))
              }
              className="h-11 rounded-xl border border-line bg-canvas font-mono text-sm font-semibold text-roast hover:border-crema hover:bg-crema-soft/50 transition-colors"
            >
              {delta > 0 ? `+${delta}` : `${delta}`}
            </button>
          ))}
        </div>
      </section>

      {/* Demais grãos cadastrados */}
      {beans.length > 1 && (
        <section aria-label="Outros grãos cadastrados" className="space-y-2.5">
          <h3 className="text-sm font-semibold text-roast-muted">Outros grãos</h3>
          <div className="space-y-2.5">
            {beans
              .filter((b) => b.id !== activeBean.id)
              .map((bean) => (
                <div
                  key={bean.id}
                  className="bg-surface border border-line rounded-2xl p-4 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-semibold text-roast truncate">{bean.name}</div>
                    <div className="text-xs text-roast-subtle">
                      {bean.roaster ? `${bean.roaster} · ` : ''}
                      {ROAST_LABELS[bean.roastLevel]} · Eureka{' '}
                      <span className="font-mono font-semibold text-roast">
                        {formatGrind(bean.grindSetting)}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 flex-shrink-0">
                    <button
                      type="button"
                      onClick={() => onActivateBean(bean.id)}
                      className="h-9 px-3 rounded-xl border border-crema/50 bg-crema-soft text-crema-dark text-xs font-medium hover:bg-crema hover:text-white transition-colors"
                    >
                      Ativar
                    </button>
                    <button
                      type="button"
                      aria-label={`Excluir ${bean.name}`}
                      onClick={() => handleDelete(bean)}
                      className="h-9 w-9 rounded-xl border border-line text-roast-subtle hover:text-feedback-error hover:border-feedback-error/40 flex items-center justify-center transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
          </div>
        </section>
      )}
    </div>
  );
}
