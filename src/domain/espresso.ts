import type {
  CoffeeBean,
  DialInRecommendation,
  DrinkRecipe,
  MilkTexture,
  RoastLevel,
  TasteProfile,
} from '@/types';

export const GRIND_MIN = 0;
export const GRIND_MAX = 19;
export const DOSE_MIN_G = 7;
export const DOSE_MAX_G = 24;

export const ROAST_LABELS: Record<RoastLevel, string> = {
  clara: 'Torra Clara',
  media: 'Torra Média',
  escura: 'Torra Escura',
};

export const MILK_TEXTURE_LABELS: Record<MilkTexture, string> = {
  nenhuma: 'Sem leite',
  microespuma_fina: 'Microespuma fina',
  media: 'Espuma média',
  espessa: 'Espuma espessa',
  gelado: 'Leite gelado com gelo',
};

export const TASTE_LABELS: Record<TasteProfile, string> = {
  azedo: 'Azedo / Ralo',
  equilibrado: 'Equilibrado / Doce',
  amargo: 'Amargo / Pesado',
  azedo_e_amargo: 'Azedo e Amargo juntos',
};

export function roundOneDecimal(value: number): number {
  return Math.round(value * 10) / 10;
}

export function clampGrind(value: number): number {
  if (!Number.isFinite(value)) return GRIND_MIN;
  const clamped = Math.min(GRIND_MAX, Math.max(GRIND_MIN, value));
  return roundOneDecimal(clamped);
}

export function adjustGrind(current: number, delta: number): number {
  return clampGrind(current + delta);
}

export function formatGrind(value: number): string {
  return clampGrind(value).toFixed(1);
}

/**
 * Sugere a regulagem inicial na Eureka Mignon Zero 55S a partir do Zero Real (Chirp Point):
 * - Torra Clara: zeroPoint + 1.5
 * - Torra Média: zeroPoint + 2.0
 * - Torra Escura: zeroPoint + 2.5
 */
export function suggestInitialGrind(
  roastLevel: RoastLevel,
  grinderZeroPoint: number,
): number {
  const offsets: Record<RoastLevel, number> = {
    clara: 1.5,
    media: 2.0,
    escura: 2.5,
  };
  return clampGrind(grinderZeroPoint + offsets[roastLevel]);
}

export function computeTargetYieldG(doseG: number, ratio: number): number {
  return Math.round(doseG * ratio);
}

export type TimerZone = 'early' | 'ideal' | 'over';

/**
 * Cor do cronômetro:
 * - cinza: < targetMinSec (padrão 25s)
 * - verde: targetMinSec até targetMaxSec (padrão 25s–32s)
 * - laranja: > targetMaxSec (padrão >32s)
 */
export function getTimerZone(
  elapsedSec: number,
  targetMinSec = 25,
  targetMaxSec = 32,
): TimerZone {
  if (elapsedSec < targetMinSec) return 'early';
  if (elapsedSec <= targetMaxSec) return 'ideal';
  return 'over';
}

export interface DialInInput {
  timeSec: number;
  yieldG: number;
  taste: TasteProfile;
  currentGrind: number;
  targetMinSec?: number;
  targetMaxSec?: number;
}

/**
 * Regras de decisão do assistente de Dial-in (spec §4 Aba 3):
 * 1. Azedo e Amargo juntos -> Canalização (mantém moagem, foca em puck prep)
 * 2. Tempo < 25s OU Sabor Azedo -> Subextraído (-0.5 na Eureka)
 * 3. Tempo > 35s OU Sabor Amargo -> Superextraído (+0.5 na Eureka)
 * 4. Tempo 25-32s E Equilibrado -> Extração Ideal (mantém)
 * 5. Tempo 33-35s E Equilibrado -> Muito próximo da janela ideal (mantém ou +0.1 opcional)
 */
export function evaluateDialIn(input: DialInInput): DialInRecommendation {
  const {
    timeSec,
    taste,
    currentGrind,
    targetMinSec = 25,
    targetMaxSec = 32,
  } = input;

  const baseGrind = clampGrind(currentGrind);

  if (taste === 'azedo_e_amargo') {
    return {
      status: 'channeling',
      title: 'Possível canalização (channeling)',
      message:
        'Azedo e amargo juntos indicam água passando desigual pelo bolo de café. Mantenha a moagem igual e foque na distribuição (WDT) e em um tamping firme e nivelado.',
      suggestedGrind: baseGrind,
      grindDelta: 0,
      tone: 'error',
    };
  }

  if (timeSec < targetMinSec || taste === 'azedo') {
    const nextGrind = adjustGrind(baseGrind, -0.5);
    const delta = roundOneDecimal(nextGrind - baseGrind);
    return {
      status: 'under_extracted',
      title: 'Subextraído',
      message:
        'Moa mais fino. Gire o dial da Eureka 0.5 número para baixo.',
      suggestedGrind: nextGrind,
      grindDelta: delta,
      tone: 'warn',
    };
  }

  if (timeSec > 35 || taste === 'amargo') {
    const nextGrind = adjustGrind(baseGrind, 0.5);
    const delta = roundOneDecimal(nextGrind - baseGrind);
    return {
      status: 'over_extracted',
      title: 'Superextraído',
      message:
        'Moa mais grosso. Gire o dial da Eureka 0.5 número para cima.',
      suggestedGrind: nextGrind,
      grindDelta: delta,
      tone: 'warn',
    };
  }

  if (timeSec >= targetMinSec && timeSec <= targetMaxSec && taste === 'equilibrado') {
    return {
      status: 'ideal',
      title: 'Extração ideal',
      message: 'Ótimo! Mantenha essa regulagem.',
      suggestedGrind: baseGrind,
      grindDelta: 0,
      tone: 'success',
    };
  }

  return {
    status: 'near_ideal',
    title: 'Equilibrado (levemente lento)',
    message:
      'O sabor está equilibrado e apenas um pouco acima de 32s. Mantenha essa regulagem ou abra +0.1 se quiser encurtar a extração.',
    suggestedGrind: baseGrind,
    grindDelta: 0,
    tone: 'success',
  };
}

export interface BrewStep {
  id: string;
  label: string;
}

export function buildBrewChecklist(
  bean: CoffeeBean,
  drink: DrinkRecipe,
): BrewStep[] {
  const grindStr = formatGrind(bean.grindSetting);
  const targetYieldG = computeTargetYieldG(bean.defaultDoseG, drink.ratio);

  const baseSteps: BrewStep[] = [
    {
      id: 'preheat',
      label:
        'Passe água quente no grupo (sem o porta-filtro) para aquecer e seque bem o cesto de 54mm.',
    },
    {
      id: 'dose-grind',
      label: `Pese ${bean.defaultDoseG}g de ${bean.name} e ajuste a Eureka Zero 55S para ${grindStr}.`,
    },
    {
      id: 'puck-prep',
      label: 'Moa, distribua o café uniformemente no cesto e faça o tamp firme e nivelado.',
    },
    {
      id: 'tare',
      label: drink.waterMl
        ? `Coloque ${drink.waterMl}ml de água quente na xícara, encaixe o porta-filtro, apoie na balança e aperte Tara (0.0g).`
        : 'Encaixe o porta-filtro, coloque a xícara na balança e aperte Tara (0.0g).',
    },
    {
      id: 'extract',
      label: `Inicie a extração na Bambino e o cronômetro ao mesmo tempo mirando ${targetYieldG}g entre ${drink.targetTimeMinSec}s e ${drink.targetTimeMaxSec}s.`,
    },
  ];

  if (drink.milkMl > 0) {
    if (drink.milkTexture === 'gelado') {
      baseSteps.push({
        id: 'milk',
        label: `Prepare o copo com gelo e ${drink.milkMl}ml de leite gelado, depois despeje o espresso por cima.`,
      });
    } else {
      const textureText = MILK_TEXTURE_LABELS[drink.milkTexture].toLowerCase();
      baseSteps.push({
        id: 'milk',
        label: `Vaporize ${drink.milkMl}ml de leite (${textureText}) e limpe o bico vaporizador em seguida.`,
      });
    }
  } else if (drink.steps.length > 0 && !drink.waterMl) {
    baseSteps.push({
      id: 'finish',
      label: drink.steps[0],
    });
  }

  return baseSteps;
}
