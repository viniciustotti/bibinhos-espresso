export type RoastLevel = 'clara' | 'media' | 'escura';

export type MilkTexture =
  | 'nenhuma'
  | 'microespuma_fina'
  | 'media'
  | 'espessa'
  | 'gelado';

export type TasteProfile =
  | 'azedo'
  | 'equilibrado'
  | 'amargo'
  | 'azedo_e_amargo';

export type TabId = 'preparar' | 'graos' | 'ajustar' | 'setup';

export interface CoffeeBean {
  id: string;
  name: string;
  roaster: string;
  roastLevel: RoastLevel;
  roastDate?: string; // YYYY-MM-DD
  grindSetting: number; // Escala 0 a 19 (ex: 3.5)
  defaultDoseG: number; // Padrão 18g para Bambino 54mm
  notes?: string;
  isActive: boolean;
  createdAt: string;
}

export interface DrinkRecipe {
  id: string;
  name: string;
  tagline: string;
  ratio: number; // Ex: 2 para proporção 1:2
  targetTimeMinSec: number; // Padrão 25
  targetTimeMaxSec: number; // Padrão 32
  milkMl: number; // 0 se não levar leite
  milkTexture: MilkTexture;
  waterMl?: number; // Para Americano / Long Black
  steps: string[]; // Passo a passo específico
}

export interface ShotLog {
  id: string;
  beanId: string;
  drinkId: string;
  grindSetting: number;
  doseG: number;
  yieldG: number;
  timeSec: number;
  taste: TasteProfile;
  date: string;
}

export interface EquipmentConfig {
  machine: string; // Padrão: "Breville Bambino (54mm)"
  grinder: string; // Padrão: "Eureka Mignon Zero 55S"
  grinderZeroPoint: number; // Ponto onde as mós encostam (Chirp point), padrão: 0.5
  defaultBasketDoseG: number; // Padrão 18
}

export type DialInStatus =
  | 'channeling'
  | 'under_extracted'
  | 'over_extracted'
  | 'ideal'
  | 'near_ideal';

export interface DialInRecommendation {
  status: DialInStatus;
  title: string;
  message: string;
  suggestedGrind: number;
  grindDelta: number;
  tone: 'success' | 'warn' | 'error';
}

export interface EspressoBackupData {
  version: 1;
  exportedAt: string;
  equipment: EquipmentConfig;
  beans: CoffeeBean[];
  shotLogs: ShotLog[];
}
