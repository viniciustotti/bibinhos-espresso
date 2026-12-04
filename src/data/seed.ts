import type { CoffeeBean, DrinkRecipe, EquipmentConfig } from '@/types';

export const DEFAULT_EQUIPMENT: EquipmentConfig = {
  machine: 'Breville Bambino (54mm)',
  grinder: 'Eureka Mignon Zero 55S',
  grinderZeroPoint: 0.5,
  defaultBasketDoseG: 18,
};

export const SEED_BEANS: CoffeeBean[] = [
  {
    id: 'bean-seed-media',
    name: 'Grão Exemplo',
    roaster: 'Torrefação Exemplo',
    roastLevel: 'media',
    grindSetting: 2.5,
    defaultDoseG: 18,
    notes: 'Ponto de partida calculado com zero real em 0.5 (+2.0 para torra média).',
    isActive: true,
    createdAt: '2026-01-01T08:00:00.000Z',
  },
];

export const CLASSIC_DRINKS: DrinkRecipe[] = [
  {
    id: 'flat-white',
    name: 'Flat White',
    tagline: 'Espresso encorpado com microespuma fina e sedosa',
    ratio: 2,
    targetTimeMinSec: 25,
    targetTimeMaxSec: 32,
    milkMl: 120,
    milkTexture: 'microespuma_fina',
    steps: [
      'Vaporize 120 ml de leite com pouca aeração (2–3s) até textura brilhante e sedosa, depois limpe e purgue o bico vaporizador.',
      'Despeje o leite em movimento circular constante sobre o espresso para integrar a crema.',
    ],
  },
  {
    id: 'espresso-duplo',
    name: 'Espresso Duplo',
    tagline: 'Extração pura 1:2 para sentir todas as notas do grão',
    ratio: 2,
    targetTimeMinSec: 25,
    targetTimeMaxSec: 32,
    milkMl: 0,
    milkTexture: 'nenhuma',
    steps: [
      'Aqueça a xícara de espresso antes da extração e mexa levemente com uma colher antes de provar.',
    ],
  },
  {
    id: 'cortado',
    name: 'Cortado',
    tagline: 'Equilíbrio direto entre espresso duplo e pouco leite',
    ratio: 2,
    targetTimeMinSec: 25,
    targetTimeMaxSec: 32,
    milkMl: 45,
    milkTexture: 'microespuma_fina',
    steps: [
      'Vaporize 45 ml de leite com espuma fina e delicada e limpe o bico vaporizador em seguida.',
      'Sirva em copo baixo (120–150 ml) completando o espresso com o leite vaporizado.',
    ],
  },
  {
    id: 'latte',
    name: 'Latte',
    tagline: 'Bebida cremosa e suave para xícara grande',
    ratio: 2,
    targetTimeMinSec: 25,
    targetTimeMaxSec: 32,
    milkMl: 200,
    milkTexture: 'media',
    steps: [
      'Vaporize 200 ml de leite formando espuma média (~1 cm) até cerca de 60°C e limpe o bico vaporizador.',
      'Despeje o leite sobre o espresso finalizando com uma camada macia de espuma.',
    ],
  },
  {
    id: 'long-black',
    name: 'Long Black',
    tagline: 'Água quente na base e espresso extraído por cima',
    ratio: 2,
    targetTimeMinSec: 25,
    targetTimeMaxSec: 32,
    milkMl: 0,
    milkTexture: 'nenhuma',
    waterMl: 100,
    steps: [
      'Coloque 100 ml de água quente (~90°C) na xícara antes de iniciar a extração.',
      'Extraia o espresso diretamente sobre a água quente para preservar a camada intacta de crema.',
    ],
  },
  {
    id: 'iced-latte',
    name: 'Iced Latte',
    tagline: 'Refrescante com leite gelado e pedras de gelo',
    ratio: 2,
    targetTimeMinSec: 25,
    targetTimeMaxSec: 32,
    milkMl: 180,
    milkTexture: 'gelado',
    steps: [
      'Coloque pedras de gelo e 180 ml de leite gelado em um copo alto antes da extração.',
      'Despeje o espresso recém-extraído por cima do leite gelado e misture antes de beber.',
    ],
  },
];
