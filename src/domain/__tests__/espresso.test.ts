import { CLASSIC_DRINKS, SEED_BEANS } from '@/data/seed';
import {
  adjustGrind,
  buildBrewChecklist,
  clampGrind,
  computeTargetYieldG,
  evaluateDialIn,
  formatGrind,
  getTimerZone,
  suggestInitialGrind,
} from '@/domain/espresso';

describe('espresso domain logic', () => {
  describe('grind helpers', () => {
    it('clamps grind settings to Eureka 0..19 scale and rounds to 1 decimal', () => {
      expect(clampGrind(-1)).toBe(0);
      expect(clampGrind(21.4)).toBe(19);
      expect(clampGrind(3.56)).toBe(3.6);
      expect(clampGrind(Number.NaN)).toBe(0);
    });

    it('adjusts grind without floating-point drift', () => {
      expect(adjustGrind(0.1, 0.2)).toBe(0.3);
      expect(adjustGrind(2.5, -0.1)).toBe(2.4);
      expect(adjustGrind(2.5, 0.5)).toBe(3.0);
      expect(adjustGrind(0.2, -0.5)).toBe(0);
      expect(adjustGrind(18.8, 0.5)).toBe(19);
      expect(formatGrind(3)).toBe('3.0');
    });

    it('calculates initial starting grind from chirp zero point and roast level', () => {
      expect(suggestInitialGrind('clara', 0.5)).toBe(2.0);
      expect(suggestInitialGrind('media', 0.5)).toBe(2.5);
      expect(suggestInitialGrind('escura', 0.5)).toBe(3.0);
      expect(suggestInitialGrind('media', 1.2)).toBe(3.2);
      expect(suggestInitialGrind('escura', 18.0)).toBe(19.0);
    });
  });

  describe('yield and timer zones', () => {
    it('computes target yield from dose and ratio', () => {
      expect(computeTargetYieldG(18, 2)).toBe(36);
      expect(computeTargetYieldG(18.5, 2)).toBe(37);
    });

    it('classifies timer zones as early (<25s), ideal (25-32s), and over (>32s)', () => {
      expect(getTimerZone(0)).toBe('early');
      expect(getTimerZone(24.9)).toBe('early');
      expect(getTimerZone(25)).toBe('ideal');
      expect(getTimerZone(28.5)).toBe('ideal');
      expect(getTimerZone(32)).toBe('ideal');
      expect(getTimerZone(32.1)).toBe('over');
    });
  });

  describe('evaluateDialIn', () => {
    it('flags channeling when taste is both sour and bitter, keeping grind unchanged', () => {
      const result = evaluateDialIn({
        timeSec: 19,
        yieldG: 36,
        taste: 'azedo_e_amargo',
        currentGrind: 3.5,
      });
      expect(result.status).toBe('channeling');
      expect(result.suggestedGrind).toBe(3.5);
      expect(result.grindDelta).toBe(0);
      expect(result.tone).toBe('error');
    });

    it('recommends grinding finer (-0.5) when time < 25s or taste is sour', () => {
      const fastShot = evaluateDialIn({
        timeSec: 21,
        yieldG: 36,
        taste: 'equilibrado',
        currentGrind: 3.5,
      });
      expect(fastShot.status).toBe('under_extracted');
      expect(fastShot.suggestedGrind).toBe(3.0);
      expect(fastShot.grindDelta).toBe(-0.5);

      const sourShot = evaluateDialIn({
        timeSec: 28,
        yieldG: 36,
        taste: 'azedo',
        currentGrind: 0.2,
      });
      expect(sourShot.status).toBe('under_extracted');
      expect(sourShot.suggestedGrind).toBe(0);
    });

    it('recommends grinding coarser (+0.5) when time > 35s or taste is bitter', () => {
      const slowShot = evaluateDialIn({
        timeSec: 38,
        yieldG: 36,
        taste: 'equilibrado',
        currentGrind: 2.5,
      });
      expect(slowShot.status).toBe('over_extracted');
      expect(slowShot.suggestedGrind).toBe(3.0);
      expect(slowShot.grindDelta).toBe(0.5);

      const bitterShot = evaluateDialIn({
        timeSec: 29,
        yieldG: 36,
        taste: 'amargo',
        currentGrind: 18.8,
      });
      expect(bitterShot.status).toBe('over_extracted');
      expect(bitterShot.suggestedGrind).toBe(19.0);
    });

    it('confirms ideal extraction when 25-32s and balanced', () => {
      const ideal = evaluateDialIn({
        timeSec: 28,
        yieldG: 36,
        taste: 'equilibrado',
        currentGrind: 2.5,
      });
      expect(ideal.status).toBe('ideal');
      expect(ideal.suggestedGrind).toBe(2.5);
      expect(ideal.tone).toBe('success');
    });

    it('handles balanced 33-35s shots without recommending an aggressive swing', () => {
      const nearIdeal = evaluateDialIn({
        timeSec: 34,
        yieldG: 36,
        taste: 'equilibrado',
        currentGrind: 2.5,
      });
      expect(nearIdeal.status).toBe('near_ideal');
      expect(nearIdeal.suggestedGrind).toBe(2.5);
      expect(nearIdeal.tone).toBe('success');
    });
  });

  describe('buildBrewChecklist', () => {
    const bean = SEED_BEANS[0];

    it('includes steamed milk step for Flat White with dose and grind values', () => {
      const flatWhite = CLASSIC_DRINKS.find((d) => d.id === 'flat-white')!;
      const steps = buildBrewChecklist(bean, flatWhite);
      expect(steps).toHaveLength(6);
      expect(steps[1].label).toContain('18g');
      expect(steps[1].label).toContain('2.5');
      expect(steps[5].label).toContain('120ml');
    });

    it('includes hot water base step for Long Black', () => {
      const longBlack = CLASSIC_DRINKS.find((d) => d.id === 'long-black')!;
      const steps = buildBrewChecklist(bean, longBlack);
      expect(steps.some((s) => s.label.includes('100ml de água quente'))).toBe(true);
    });

    it('includes iced milk step for Iced Latte', () => {
      const icedLatte = CLASSIC_DRINKS.find((d) => d.id === 'iced-latte')!;
      const steps = buildBrewChecklist(bean, icedLatte);
      expect(steps.some((s) => s.label.includes('180ml de leite gelado'))).toBe(true);
    });
  });
});
