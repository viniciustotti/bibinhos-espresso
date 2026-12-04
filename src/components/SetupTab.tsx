'use client';

import { useRef, useState } from 'react';
import {
  adjustGrind,
  DOSE_MAX_G,
  DOSE_MIN_G,
  formatGrind,
  suggestInitialGrind,
} from '@/domain/espresso';
import type { EquipmentConfig } from '@/types';
import { Download, RotateCcw, Smartphone, Upload } from 'lucide-react';

interface SetupTabProps {
  equipment: EquipmentConfig;
  canPromptInstall: boolean;
  isInstalled: boolean;
  isIos: boolean;
  onTriggerInstall: () => Promise<boolean>;
  onSaveEquipment: (next: EquipmentConfig) => void;
  onExportBackup: () => void;
  onImportBackup: (rawJson: string) => void;
  onResetToSeed: () => void;
}

export default function SetupTab({
  equipment,
  canPromptInstall,
  isInstalled,
  isIos,
  onTriggerInstall,
  onSaveEquipment,
  onExportBackup,
  onImportBackup,
  onResetToSeed,
}: SetupTabProps) {
  const [machine, setMachine] = useState(equipment.machine);
  const [grinder, setGrinder] = useState(equipment.grinder);
  const [zeroPoint, setZeroPoint] = useState(equipment.grinderZeroPoint);
  const [doseG, setDoseG] = useState(equipment.defaultBasketDoseG);
  const [importError, setImportError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleSave = (event: React.FormEvent) => {
    event.preventDefault();
    onSaveEquipment({
      machine: machine.trim() || equipment.machine,
      grinder: grinder.trim() || equipment.grinder,
      grinderZeroPoint: zeroPoint,
      defaultBasketDoseG: Math.min(DOSE_MAX_G, Math.max(DOSE_MIN_G, doseG)),
    });
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    setImportError(null);
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      setImportError('Arquivo muito grande (máximo 2 MB).');
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }
    try {
      const text = await file.text();
      onImportBackup(text);
    } catch (error) {
      setImportError(
        error instanceof Error ? error.message : 'Não foi possível importar o backup.',
      );
    } finally {
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleReset = () => {
    if (
      window.confirm(
        'Restaurar os dados iniciais de fábrica? Seus grãos e histórico locais serão substituídos.',
      )
    ) {
      onResetToSeed();
    }
  };

  return (
    <div className="space-y-5">
      <header className="space-y-1">
        <h2 className="text-xl font-semibold tracking-tight text-roast">Setup & Calibração</h2>
        <p className="text-xs text-roast-subtle">
          Parâmetros da sua máquina, moedor e backup local
        </p>
      </header>

      {/* Equipamento e Chirp Point */}
      <form
        onSubmit={handleSave}
        aria-label="Configuração de equipamento"
        className="bg-surface border border-line rounded-2xl p-4 space-y-4"
      >
        <div>
          <label htmlFor="setup-machine" className="block text-xs font-medium text-roast-muted mb-1">
            Máquina de espresso
          </label>
          <input
            id="setup-machine"
            type="text"
            value={machine}
            onChange={(e) => setMachine(e.target.value)}
            className="w-full h-11 px-3 rounded-xl border border-line bg-canvas text-sm text-roast"
          />
        </div>

        <div>
          <label htmlFor="setup-grinder" className="block text-xs font-medium text-roast-muted mb-1">
            Moedor
          </label>
          <input
            id="setup-grinder"
            type="text"
            value={grinder}
            onChange={(e) => setGrinder(e.target.value)}
            className="w-full h-11 px-3 rounded-xl border border-line bg-canvas text-sm text-roast"
          />
        </div>

        <div className="rounded-xl bg-well p-3.5 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <div className="text-xs font-medium text-roast">Zero Real (Chirp Point)</div>
              <div className="text-[11px] text-roast-subtle">
                Ponto no dial onde as mós encostam suavemente
              </div>
            </div>
            <span
              data-testid="setup-zero-point"
              className="font-mono tabular-nums text-2xl font-bold text-crema-dark"
            >
              {formatGrind(zeroPoint)}
            </span>
          </div>

          <div className="grid grid-cols-4 gap-2">
            {[-0.5, -0.1, 0.1, 0.5].map((delta) => (
              <button
                key={delta}
                type="button"
                aria-label={`Ajustar zero real em ${delta > 0 ? `+${delta}` : delta}`}
                onClick={() => setZeroPoint((z) => adjustGrind(z, delta))}
                className="h-10 rounded-lg bg-surface border border-line font-mono text-xs font-semibold text-roast hover:border-crema transition-colors"
              >
                {delta > 0 ? `+${delta}` : `${delta}`}
              </button>
            ))}
          </div>

          <div className="text-[11px] text-roast-muted pt-1 border-t border-line/70 font-mono tabular-nums">
            Sugestões iniciais: Clara {formatGrind(suggestInitialGrind('clara', zeroPoint))} ·
            Média {formatGrind(suggestInitialGrind('media', zeroPoint))} · Escura{' '}
            {formatGrind(suggestInitialGrind('escura', zeroPoint))}
          </div>
        </div>

        <div>
          <label htmlFor="setup-dose" className="block text-xs font-medium text-roast-muted mb-1">
            Dose padrão do cesto (g)
          </label>
          <input
            id="setup-dose"
            type="number"
            min={DOSE_MIN_G}
            max={DOSE_MAX_G}
            step="0.5"
            value={doseG}
            onChange={(e) => setDoseG(Number(e.target.value))}
            className="w-full h-11 px-3 rounded-xl border border-line bg-canvas font-mono text-sm text-roast"
          />
        </div>

        <button
          type="submit"
          className="w-full h-12 rounded-xl bg-roast text-canvas text-sm font-medium hover:bg-roast-badge transition-colors"
        >
          Salvar setup
        </button>
      </form>

      {/* Instalação PWA */}
      <section
        aria-label="Instalar aplicativo"
        className="bg-surface border border-line rounded-2xl p-4 space-y-2.5"
      >
        <div className="flex items-center gap-2">
          <Smartphone className="w-4 h-4 text-crema" />
          <h3 className="text-sm font-semibold text-roast">Instalar no celular (PWA)</h3>
        </div>

        {isInstalled ? (
          <p className="text-xs text-feedback-success font-medium">
            Bibinho&apos;s Espresso já está instalado e pronto para uso offline.
          </p>
        ) : canPromptInstall ? (
          <div className="space-y-2">
            <p className="text-xs text-roast-muted">
              Instale na tela inicial para abrir em tela cheia e funcionar 100% offline.
            </p>
            <button
              type="button"
              onClick={() => void onTriggerInstall()}
              className="w-full h-11 rounded-xl bg-crema text-white text-sm font-medium hover:bg-crema-dark transition-colors"
            >
              Instalar Bibinho&apos;s Espresso
            </button>
          </div>
        ) : isIos ? (
          <p className="text-xs text-roast-muted leading-relaxed">
            No Safari do iPhone: toque no botão <strong>Compartilhar</strong> na barra inferior e
            escolha <strong>Adicionar à Tela de Início</strong>.
          </p>
        ) : (
          <p className="text-xs text-roast-muted leading-relaxed">
            Para instalar, abra o menu do navegador e selecione{' '}
            <strong>Instalar aplicativo</strong> ou <strong>Adicionar à tela inicial</strong>.
            Funciona 100% offline após o primeiro acesso.
          </p>
        )}
      </section>

      {/* Backup e Restauração JSON */}
      <section
        aria-label="Backup e restauração"
        className="bg-surface border border-line rounded-2xl p-4 space-y-3"
      >
        <h3 className="text-sm font-semibold text-roast">Backup e restauração (JSON)</h3>
        <p className="text-xs text-roast-subtle">
          Seus grãos, extrações e setup ficam salvos localmente neste dispositivo.
        </p>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={onExportBackup}
            className="h-11 px-3 rounded-xl border border-line bg-canvas text-xs font-medium text-roast flex items-center justify-center gap-1.5 hover:bg-well transition-colors"
          >
            <Download className="w-4 h-4 text-crema" />
            Exportar JSON
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="h-11 px-3 rounded-xl border border-line bg-canvas text-xs font-medium text-roast flex items-center justify-center gap-1.5 hover:bg-well transition-colors"
          >
            <Upload className="w-4 h-4 text-crema" />
            Importar JSON
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={(e) => void handleFileChange(e)}
            className="hidden"
            aria-label="Selecionar arquivo de backup JSON"
          />
        </div>

        {importError && (
          <p role="alert" className="text-xs font-medium text-feedback-error">
            {importError}
          </p>
        )}

        <button
          type="button"
          onClick={handleReset}
          className="w-full h-10 rounded-xl border border-line text-xs font-medium text-roast-subtle hover:text-feedback-error hover:border-feedback-error/40 flex items-center justify-center gap-1.5 transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Restaurar dados iniciais
        </button>
      </section>
    </div>
  );
}
