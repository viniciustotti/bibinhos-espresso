import { DEFAULT_EQUIPMENT, SEED_BEANS } from '@/data/seed';
import { clampGrind, DOSE_MAX_G, DOSE_MIN_G, roundOneDecimal } from '@/domain/espresso';
import type {
  CoffeeBean,
  EquipmentConfig,
  EspressoBackupData,
  RoastLevel,
  ShotLog,
  TasteProfile,
} from '@/types';

export const STORAGE_KEYS = {
  BEANS: 'bibinhos_espresso_beans_v1',
  SHOT_LOGS: 'bibinhos_espresso_shots_v1',
  EQUIPMENT: 'bibinhos_espresso_equipment_v1',
} as const;

export interface EspressoStorage {
  initialize(): void;
  getBeans(): CoffeeBean[];
  saveBeans(beans: CoffeeBean[]): void;
  getShotLogs(): ShotLog[];
  saveShotLogs(logs: ShotLog[]): void;
  getEquipment(): EquipmentConfig;
  saveEquipment(config: EquipmentConfig): void;
  exportBackup(): EspressoBackupData;
  importBackup(rawJson: string): EspressoBackupData;
  resetToSeed(): void;
}

const VALID_ROASTS: ReadonlySet<RoastLevel> = new Set(['clara', 'media', 'escura']);
const VALID_TASTES: ReadonlySet<TasteProfile> = new Set([
  'azedo',
  'equilibrado',
  'amargo',
  'azedo_e_amargo',
]);

function isBrowserStorageAvailable(): boolean {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

function readJson<T>(key: string): T | null {
  if (!isBrowserStorageAvailable()) return null;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function writeJson(key: string, value: unknown): void {
  if (!isBrowserStorageAvailable()) return;
  window.localStorage.setItem(key, JSON.stringify(value));
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function validateEquipment(raw: unknown): EquipmentConfig {
  if (!isObject(raw)) {
    throw new Error('Configuração de equipamento inválida no backup.');
  }
  const machine = typeof raw.machine === 'string' && raw.machine.trim() ? raw.machine.trim() : '';
  const grinder = typeof raw.grinder === 'string' && raw.grinder.trim() ? raw.grinder.trim() : '';
  const grinderZeroPoint = Number(raw.grinderZeroPoint);
  const defaultBasketDoseG = Number(raw.defaultBasketDoseG);

  if (!machine || !grinder) {
    throw new Error('Nome da máquina e do moedor são obrigatórios no backup.');
  }
  if (!Number.isFinite(grinderZeroPoint) || grinderZeroPoint < 0 || grinderZeroPoint > 19) {
    throw new Error('Zero real do moedor inválido no backup (use entre 0 e 19).');
  }
  if (
    !Number.isFinite(defaultBasketDoseG) ||
    defaultBasketDoseG < DOSE_MIN_G ||
    defaultBasketDoseG > DOSE_MAX_G
  ) {
    throw new Error(`Dose padrão inválida no backup (use entre ${DOSE_MIN_G}g e ${DOSE_MAX_G}g).`);
  }

  return {
    machine,
    grinder,
    grinderZeroPoint: clampGrind(grinderZeroPoint),
    defaultBasketDoseG: roundOneDecimal(defaultBasketDoseG),
  };
}

function validateBean(raw: unknown, index: number): CoffeeBean {
  if (!isObject(raw)) {
    throw new Error(`Grão #${index + 1} inválido no backup.`);
  }
  const id = typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim() : '';
  const name = typeof raw.name === 'string' && raw.name.trim() ? raw.name.trim() : '';
  const roaster = typeof raw.roaster === 'string' ? raw.roaster.trim() : '';
  const roastLevel = raw.roastLevel as RoastLevel;
  const grindSetting = Number(raw.grindSetting);
  const defaultDoseG = Number(raw.defaultDoseG);
  const createdAt =
    typeof raw.createdAt === 'string' && raw.createdAt.trim()
      ? raw.createdAt
      : new Date().toISOString();

  if (!id || !name) {
    throw new Error(`Grão #${index + 1} sem identificador ou nome válido.`);
  }
  if (!VALID_ROASTS.has(roastLevel)) {
    throw new Error(`Nível de torra inválido no grão "${name}".`);
  }
  if (!Number.isFinite(grindSetting) || grindSetting < 0 || grindSetting > 19) {
    throw new Error(`Moagem inválida no grão "${name}" (use entre 0 e 19).`);
  }
  if (!Number.isFinite(defaultDoseG) || defaultDoseG < DOSE_MIN_G || defaultDoseG > DOSE_MAX_G) {
    throw new Error(`Dose inválida no grão "${name}".`);
  }

  const bean: CoffeeBean = {
    id,
    name,
    roaster,
    roastLevel,
    grindSetting: clampGrind(grindSetting),
    defaultDoseG: roundOneDecimal(defaultDoseG),
    isActive: Boolean(raw.isActive),
    createdAt,
  };

  if (typeof raw.roastDate === 'string' && raw.roastDate.trim()) {
    bean.roastDate = raw.roastDate.trim();
  }
  if (typeof raw.notes === 'string' && raw.notes.trim()) {
    bean.notes = raw.notes.trim();
  }

  return bean;
}

function validateShotLog(raw: unknown, index: number): ShotLog {
  if (!isObject(raw)) {
    throw new Error(`Registro de extração #${index + 1} inválido no backup.`);
  }
  const id = typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim() : '';
  const beanId = typeof raw.beanId === 'string' && raw.beanId.trim() ? raw.beanId.trim() : '';
  const drinkId = typeof raw.drinkId === 'string' && raw.drinkId.trim() ? raw.drinkId.trim() : '';
  const grindSetting = Number(raw.grindSetting);
  const doseG = Number(raw.doseG);
  const yieldG = Number(raw.yieldG);
  const timeSec = Number(raw.timeSec);
  const taste = raw.taste as TasteProfile;
  const date = typeof raw.date === 'string' && raw.date.trim() ? raw.date : new Date().toISOString();

  if (!id || !beanId || !drinkId) {
    throw new Error(`Registro de extração #${index + 1} incompleto.`);
  }
  if (
    !Number.isFinite(grindSetting) ||
    !Number.isFinite(doseG) ||
    !Number.isFinite(yieldG) ||
    !Number.isFinite(timeSec) ||
    timeSec < 0 ||
    yieldG < 0
  ) {
    throw new Error(`Valores numéricos inválidos no registro de extração #${index + 1}.`);
  }
  if (!VALID_TASTES.has(taste)) {
    throw new Error(`Sabor inválido no registro de extração #${index + 1}.`);
  }

  return {
    id,
    beanId,
    drinkId,
    grindSetting: clampGrind(grindSetting),
    doseG: roundOneDecimal(doseG),
    yieldG: roundOneDecimal(yieldG),
    timeSec: Math.round(timeSec),
    taste,
    date,
  };
}

export function parseAndValidateBackup(rawJson: string): EspressoBackupData {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    throw new Error('Arquivo JSON inválido. Verifique o arquivo selecionado.');
  }

  if (!isObject(parsed)) {
    throw new Error('Estrutura de backup inválida.');
  }
  if (parsed.version !== 1) {
    throw new Error('Versão de backup não suportada.');
  }
  if (!Array.isArray(parsed.beans) || parsed.beans.length === 0) {
    throw new Error('O backup precisa conter ao menos um grão.');
  }
  if (!Array.isArray(parsed.shotLogs)) {
    throw new Error('Lista de extrações inválida no backup.');
  }

  const equipment = validateEquipment(parsed.equipment);
  const beans = parsed.beans.map(validateBean);
  // Garante exatamente um grão ativo
  const activeIdx = beans.findIndex((b) => b.isActive);
  const normalizedBeans = beans.map((b, idx) => ({
    ...b,
    isActive: activeIdx === -1 ? idx === 0 : idx === activeIdx,
  }));
  const shotLogs = parsed.shotLogs.map(validateShotLog);

  return {
    version: 1,
    exportedAt:
      typeof parsed.exportedAt === 'string' && parsed.exportedAt
        ? parsed.exportedAt
        : new Date().toISOString(),
    equipment,
    beans: normalizedBeans,
    shotLogs,
  };
}

export const localStorageService: EspressoStorage = {
  initialize() {
    if (!isBrowserStorageAvailable()) return;
    if (!window.localStorage.getItem(STORAGE_KEYS.EQUIPMENT)) {
      writeJson(STORAGE_KEYS.EQUIPMENT, DEFAULT_EQUIPMENT);
    }
    if (!window.localStorage.getItem(STORAGE_KEYS.BEANS)) {
      writeJson(STORAGE_KEYS.BEANS, SEED_BEANS);
    }
    if (!window.localStorage.getItem(STORAGE_KEYS.SHOT_LOGS)) {
      writeJson(STORAGE_KEYS.SHOT_LOGS, []);
    }
  },

  getBeans(): CoffeeBean[] {
    const stored = readJson<CoffeeBean[]>(STORAGE_KEYS.BEANS);
    if (!Array.isArray(stored) || stored.length === 0) {
      return SEED_BEANS.map((b) => ({ ...b }));
    }
    const hasActive = stored.some((b) => b.isActive);
    if (!hasActive) {
      return stored.map((b, idx) => ({ ...b, isActive: idx === 0 }));
    }
    return stored;
  },

  saveBeans(beans: CoffeeBean[]) {
    writeJson(STORAGE_KEYS.BEANS, beans);
  },

  getShotLogs(): ShotLog[] {
    const stored = readJson<ShotLog[]>(STORAGE_KEYS.SHOT_LOGS);
    return Array.isArray(stored) ? stored : [];
  },

  saveShotLogs(logs: ShotLog[]) {
    writeJson(STORAGE_KEYS.SHOT_LOGS, logs);
  },

  getEquipment(): EquipmentConfig {
    const stored = readJson<EquipmentConfig>(STORAGE_KEYS.EQUIPMENT);
    if (!stored || !stored.machine || !stored.grinder) {
      return { ...DEFAULT_EQUIPMENT };
    }
    return stored;
  },

  saveEquipment(config: EquipmentConfig) {
    writeJson(STORAGE_KEYS.EQUIPMENT, config);
  },

  exportBackup(): EspressoBackupData {
    return {
      version: 1,
      exportedAt: new Date().toISOString(),
      equipment: this.getEquipment(),
      beans: this.getBeans(),
      shotLogs: this.getShotLogs(),
    };
  },

  importBackup(rawJson: string): EspressoBackupData {
    const validated = parseAndValidateBackup(rawJson);
    this.saveEquipment(validated.equipment);
    this.saveBeans(validated.beans);
    this.saveShotLogs(validated.shotLogs);
    return validated;
  },

  resetToSeed() {
    this.saveEquipment({ ...DEFAULT_EQUIPMENT });
    this.saveBeans(SEED_BEANS.map((b) => ({ ...b })));
    this.saveShotLogs([]);
  },
};

// Ponto único de abstração: futura migração (ex: Supabase) troca apenas esta exportação.
export const storageService: EspressoStorage = localStorageService;
