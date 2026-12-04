'use client';

import { useEffect, useState } from 'react';
import { CLASSIC_DRINKS, DEFAULT_EQUIPMENT, SEED_BEANS } from '@/data/seed';
import { formatGrind } from '@/domain/espresso';
import { usePwaInstall } from '@/hooks/usePwaInstall';
import { storageService } from '@/services/storageService';
import type {
  CoffeeBean,
  DrinkRecipe,
  EquipmentConfig,
  ShotLog,
  TabId,
  TasteProfile,
} from '@/types';
import { Download } from 'lucide-react';
import BeansTab from './BeansTab';
import BottomNav from './BottomNav';
import DialInTab from './DialInTab';
import PrepareTab from './PrepareTab';
import SetupTab from './SetupTab';

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || '';

function makeId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export default function EspressoApp() {
  const [activeTab, setActiveTab] = useState<TabId>('preparar');
  const [beans, setBeans] = useState<CoffeeBean[]>(SEED_BEANS);
  const [shotLogs, setShotLogs] = useState<ShotLog[]>([]);
  const [equipment, setEquipment] = useState<EquipmentConfig>(DEFAULT_EQUIPMENT);
  const [selectedDrink, setSelectedDrink] = useState<DrinkRecipe | null>(null);
  const [lastTimerSec, setLastTimerSec] = useState<number | null>(null);
  const [lastDrinkId, setLastDrinkId] = useState<string>(CLASSIC_DRINKS[0].id);
  const [toast, setToast] = useState<string | null>(null);

  const { canPromptInstall, isInstalled, isIos, triggerInstall } = usePwaInstall();

  useEffect(() => {
    storageService.initialize();
    setBeans(storageService.getBeans());
    setShotLogs(storageService.getShotLogs());
    setEquipment(storageService.getEquipment());
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timeout = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  const activeBean = beans.find((b) => b.isActive) ?? beans[0] ?? SEED_BEANS[0];

  const handleSelectBean = (beanId: string) => {
    const next = beans.map((b) => ({ ...b, isActive: b.id === beanId }));
    setBeans(next);
    storageService.saveBeans(next);
  };

  const handleUpdateGrind = (beanId: string, nextGrind: number) => {
    const next = beans.map((b) => (b.id === beanId ? { ...b, grindSetting: nextGrind } : b));
    setBeans(next);
    storageService.saveBeans(next);
  };

  const handleAddBean = (input: Omit<CoffeeBean, 'id' | 'isActive' | 'createdAt'>) => {
    const created: CoffeeBean = {
      ...input,
      id: makeId('bean'),
      isActive: true,
      createdAt: new Date().toISOString(),
    };
    const next = [created, ...beans.map((b) => ({ ...b, isActive: false }))];
    setBeans(next);
    storageService.saveBeans(next);
    setToast(`${created.name} ativado na Eureka ${formatGrind(created.grindSetting)}.`);
  };

  const handleDeleteBean = (beanId: string) => {
    if (beans.length <= 1) return;
    const remaining = beans.filter((b) => b.id !== beanId);
    const hasActive = remaining.some((b) => b.isActive);
    const normalized = hasActive
      ? remaining
      : remaining.map((b, idx) => ({ ...b, isActive: idx === 0 }));
    setBeans(normalized);
    storageService.saveBeans(normalized);
    setToast('Grão removido.');
  };

  const handleEvaluateFromTimer = (drinkId: string, elapsedSec: number) => {
    setLastDrinkId(drinkId);
    setLastTimerSec(elapsedSec);
    setSelectedDrink(null);
    setActiveTab('ajustar');
  };

  const handleApplyRecommendation = (params: {
    beanId: string;
    drinkId: string;
    newGrind: number;
    doseG: number;
    yieldG: number;
    timeSec: number;
    taste: TasteProfile;
  }) => {
    const updatedBeans = beans.map((b) =>
      b.id === params.beanId ? { ...b, grindSetting: params.newGrind } : b,
    );
    const newLog: ShotLog = {
      id: makeId('shot'),
      beanId: params.beanId,
      drinkId: params.drinkId,
      grindSetting: params.newGrind,
      doseG: params.doseG,
      yieldG: params.yieldG,
      timeSec: params.timeSec,
      taste: params.taste,
      date: new Date().toISOString(),
    };
    const nextLogs = [newLog, ...shotLogs];
    setBeans(updatedBeans);
    setShotLogs(nextLogs);
    storageService.saveBeans(updatedBeans);
    storageService.saveShotLogs(nextLogs);
    setToast(`Salvo! Eureka em ${formatGrind(params.newGrind)} e extração registrada.`);
  };

  const handleSaveEquipment = (next: EquipmentConfig) => {
    setEquipment(next);
    storageService.saveEquipment(next);
    setToast('Setup atualizado.');
  };

  const handleExportBackup = () => {
    const backup = storageService.exportBackup();
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `bibinhos-espresso-backup-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    setToast('Backup JSON exportado.');
  };

  const handleImportBackup = (rawJson: string) => {
    const restored = storageService.importBackup(rawJson);
    setEquipment(restored.equipment);
    setBeans(restored.beans);
    setShotLogs(restored.shotLogs);
    setSelectedDrink(null);
    setToast(`Backup restaurado (${restored.beans.length} grão(s)).`);
  };

  const handleResetToSeed = () => {
    storageService.resetToSeed();
    setEquipment(storageService.getEquipment());
    setBeans(storageService.getBeans());
    setShotLogs(storageService.getShotLogs());
    setSelectedDrink(null);
    setToast('Dados iniciais restaurados.');
  };

  const handleTabChange = (tab: TabId) => {
    if (tab !== 'preparar') {
      setSelectedDrink(null);
    }
    setActiveTab(tab);
  };

  return (
    <div className="min-h-screen bg-canvas text-roast">
      {/* Cabeçalho discreto com a logo oficial */}
      <header className="sticky top-0 z-20 bg-canvas/95 backdrop-blur border-b border-line/80">
        <div className="mx-auto max-w-md px-4 h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`${BASE_PATH}/icons/icon-192.png`}
              alt="Logo Bibinho's Espresso"
              width={36}
              height={36}
              className="w-9 h-9 rounded-xl border border-line/60 flex-shrink-0"
            />
            <div className="min-w-0">
              <h1 className="text-sm font-semibold tracking-tight text-roast truncate">
                Bibinho&apos;s Espresso
              </h1>
              <p className="text-[11px] text-roast-subtle truncate">
                Guia diário de espresso para Bambino e Eureka
              </p>
            </div>
          </div>

          {canPromptInstall && (
            <button
              type="button"
              onClick={() => void triggerInstall()}
              className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg bg-crema-soft border border-crema/40 text-crema-dark text-xs font-medium flex-shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              Instalar
            </button>
          )}
        </div>
      </header>

      {/* Conteúdo principal (landmark único <main>, folga pb-24 para a barra inferior) */}
      <main className="mx-auto max-w-md px-4 pt-5 pb-24">
        {toast && (
          <div
            role="status"
            aria-live="polite"
            className="mb-4 px-3.5 py-2.5 rounded-xl bg-roast-badge text-canvas text-xs font-medium"
          >
            {toast}
          </div>
        )}

        {activeTab === 'preparar' && (
          <PrepareTab
            beans={beans}
            activeBean={activeBean}
            selectedDrink={selectedDrink}
            onSelectBean={handleSelectBean}
            onSelectDrink={setSelectedDrink}
            onGoToBeans={() => setActiveTab('graos')}
            onEvaluateExtraction={handleEvaluateFromTimer}
          />
        )}

        {activeTab === 'graos' && (
          <BeansTab
            beans={beans}
            activeBean={activeBean}
            equipment={equipment}
            onActivateBean={handleSelectBean}
            onUpdateGrind={handleUpdateGrind}
            onAddBean={handleAddBean}
            onDeleteBean={handleDeleteBean}
          />
        )}

        {activeTab === 'ajustar' && (
          <DialInTab
            activeBean={activeBean}
            shotLogs={shotLogs}
            initialTimeSec={lastTimerSec}
            initialDrinkId={lastDrinkId}
            onApplyRecommendation={handleApplyRecommendation}
          />
        )}

        {activeTab === 'setup' && (
          <SetupTab
            key={`${equipment.machine}-${equipment.grinder}-${equipment.grinderZeroPoint}-${equipment.defaultBasketDoseG}`}
            equipment={equipment}
            canPromptInstall={canPromptInstall}
            isInstalled={isInstalled}
            isIos={isIos}
            onTriggerInstall={triggerInstall}
            onSaveEquipment={handleSaveEquipment}
            onExportBackup={handleExportBackup}
            onImportBackup={handleImportBackup}
            onResetToSeed={handleResetToSeed}
          />
        )}
      </main>

      <BottomNav activeTab={activeTab} onSelectTab={handleTabChange} />
    </div>
  );
}
