import { DEFAULT_EQUIPMENT, SEED_BEANS } from '@/data/seed';
import {
  localStorageService,
  parseAndValidateBackup,
  STORAGE_KEYS,
} from '@/services/storageService';

describe('storageService', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('seeds default equipment and initial bean idempotently', () => {
    localStorageService.initialize();

    expect(localStorageService.getEquipment()).toEqual(DEFAULT_EQUIPMENT);
    expect(localStorageService.getBeans()).toHaveLength(1);
    expect(localStorageService.getBeans()[0].name).toBe('Grão Exemplo');
    expect(localStorageService.getBeans()[0].grindSetting).toBe(2.5);

    const customBeans = [
      {
        ...SEED_BEANS[0],
        grindSetting: 4.0,
      },
    ];
    localStorageService.saveBeans(customBeans);
    localStorageService.initialize();

    expect(localStorageService.getBeans()[0].grindSetting).toBe(4.0);
  });

  it('exports and imports a full JSON backup cleanly', () => {
    localStorageService.initialize();
    localStorageService.saveEquipment({
      ...DEFAULT_EQUIPMENT,
      grinderZeroPoint: 1.0,
    });
    localStorageService.saveShotLogs([
      {
        id: 'shot-1',
        beanId: SEED_BEANS[0].id,
        drinkId: 'flat-white',
        grindSetting: 2.5,
        doseG: 18,
        yieldG: 36,
        timeSec: 28,
        taste: 'equilibrado',
        date: '2026-12-04T08:00:00.000Z',
      },
    ]);

    const backup = localStorageService.exportBackup();
    window.localStorage.clear();

    const restored = localStorageService.importBackup(JSON.stringify(backup));
    expect(restored.equipment.grinderZeroPoint).toBe(1.0);
    expect(restored.beans).toHaveLength(1);
    expect(restored.shotLogs).toHaveLength(1);
    expect(localStorageService.getShotLogs()[0].timeSec).toBe(28);
  });

  it('rejects malformed or out-of-range backup JSON without corrupting existing data', () => {
    localStorageService.initialize();
    const initialRaw = window.localStorage.getItem(STORAGE_KEYS.BEANS);

    expect(() => parseAndValidateBackup('{not-json')).toThrow('Arquivo JSON inválido');
    expect(() => parseAndValidateBackup(JSON.stringify({ version: 2 }))).toThrow(
      'Versão de backup não suportada',
    );
    expect(() =>
      parseAndValidateBackup(
        JSON.stringify({
          version: 1,
          equipment: DEFAULT_EQUIPMENT,
          beans: [],
          shotLogs: [],
        }),
      ),
    ).toThrow('ao menos um grão');
    expect(() =>
      localStorageService.importBackup(
        JSON.stringify({
          version: 1,
          equipment: DEFAULT_EQUIPMENT,
          beans: [{ ...SEED_BEANS[0], grindSetting: 25 }],
          shotLogs: [],
        }),
      ),
    ).toThrow('Moagem inválida');

    expect(window.localStorage.getItem(STORAGE_KEYS.BEANS)).toBe(initialRaw);
  });

  it('resets local storage back to seed defaults', () => {
    localStorageService.initialize();
    localStorageService.saveEquipment({ ...DEFAULT_EQUIPMENT, grinderZeroPoint: 2.0 });
    localStorageService.resetToSeed();

    expect(localStorageService.getEquipment().grinderZeroPoint).toBe(0.5);
    expect(localStorageService.getBeans()[0].grindSetting).toBe(2.5);
    expect(localStorageService.getShotLogs()).toEqual([]);
  });
});
