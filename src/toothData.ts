export interface ToothAnatomicalMeta {
  number: number;
  name: string;
  category: 'molar' | 'premolar' | 'canine' | 'incisor';
  arch: 'upper' | 'lower';
}

export const FDI_TOOTH_NAMES: Record<number, string> = {
  // Upper Right (Q1)
  18: '18 Maxillary Right Third Molar',
  17: '17 Maxillary Right Second Molar',
  16: '16 Maxillary Right First Molar',
  15: '15 Maxillary Right Second Premolar',
  14: '14 Maxillary Right First Premolar',
  13: '13 Maxillary Right Canine',
  12: '12 Maxillary Right Lateral Incisor',
  11: '11 Maxillary Right Central Incisor',
  // Upper Left (Q2)
  21: '21 Maxillary Left Central Incisor',
  22: '22 Maxillary Left Lateral Incisor',
  23: '23 Maxillary Left Canine',
  24: '24 Maxillary Left First Premolar',
  25: '25 Maxillary Left Second Premolar',
  26: '26 Maxillary Left First Molar',
  27: '27 Maxillary Left Second Molar',
  28: '28 Maxillary Left Third Molar',
  // Lower Left (Q3)
  31: '31 Mandibular Left Central Incisor',
  32: '32 Mandibular Left Lateral Incisor',
  33: '33 Mandibular Left Canine',
  34: '34 Mandibular Left First Premolar',
  35: '35 Mandibular Left Second Premolar',
  36: '36 Mandibular Left First Molar',
  37: '37 Mandibular Left Second Molar',
  38: '38 Mandibular Left Third Molar',
  // Lower Right (Q4)
  41: '41 Mandibular Right Central Incisor',
  42: '42 Mandibular Right Lateral Incisor',
  43: '43 Mandibular Right Canine',
  44: '44 Mandibular Right First Premolar',
  45: '45 Mandibular Right Second Premolar',
  46: '46 Mandibular Right First Molar',
  47: '47 Mandibular Right Second Molar',
  48: '48 Mandibular Right Third Molar',
};

export function getToothCategory(num: number): 'molar' | 'premolar' | 'canine' | 'incisor' {
  const pos = num % 10;
  if (pos >= 6) return 'molar';
  if (pos >= 4) return 'premolar';
  if (pos === 3) return 'canine';
  return 'incisor';
}

export interface ArchToothPlacement {
  number: number;
  x: number;
  y: number;
  labelX: number;
  labelY: number;
  angleDeg: number;
  category: 'molar' | 'premolar' | 'canine' | 'incisor';
  arch: 'upper' | 'lower';
}

// Compute smooth anatomical horseshoe arch coordinates inside a 520 x 560 SVG viewBox
const UPPER_ORDER = [18, 17, 16, 15, 14, 13, 12, 11, 21, 22, 23, 24, 25, 26, 27, 28];
const LOWER_ORDER = [48, 47, 46, 45, 44, 43, 42, 41, 31, 32, 33, 34, 35, 36, 37, 38];

export function buildHorseshoeArchPlacements(): ArchToothPlacement[] {
  const cx = 260;
  const rx = 175;

  const upperCy = 238;
  const upperRy = 182;

  const lowerCy = 322;
  const lowerRy = 182;

  const placements: ArchToothPlacement[] = [];

  // Upper arch: theta goes from ~186 deg (right 18) up through 90 deg (front 11/21) to ~ -6 deg (left 28)
  UPPER_ORDER.forEach((num, idx) => {
    const t = idx / (UPPER_ORDER.length - 1); // 0 -> 1
    // slight extra gap at midline between idx 7 and 8
    const angleDeg = 186 - t * 192;
    const rad = (angleDeg * Math.PI) / 180;
    const x = cx + rx * Math.cos(rad);
    const y = upperCy - upperRy * Math.sin(rad);
    const labelX = cx + (rx + 36) * Math.cos(rad);
    const labelY = upperCy - (upperRy + 36) * Math.sin(rad);
    const tangentDeg = 90 - angleDeg;

    placements.push({
      number: num,
      x,
      y,
      labelX,
      labelY,
      angleDeg: tangentDeg,
      category: getToothCategory(num),
      arch: 'upper',
    });
  });

  // Lower arch: theta goes from ~174 deg (right 48) down through 270 deg (front 41/31) to ~366 deg (left 38)
  LOWER_ORDER.forEach((num, idx) => {
    const t = idx / (LOWER_ORDER.length - 1);
    const angleDeg = 174 + t * 192;
    const rad = (angleDeg * Math.PI) / 180;
    const x = cx + rx * Math.cos(rad);
    const y = lowerCy - lowerRy * Math.sin(rad);
    const labelX = cx + (rx + 36) * Math.cos(rad);
    const labelY = lowerCy - (lowerRy + 36) * Math.sin(rad);
    const tangentDeg = 270 - angleDeg;

    placements.push({
      number: num,
      x,
      y,
      labelX,
      labelY,
      angleDeg: tangentDeg,
      category: getToothCategory(num),
      arch: 'lower',
    });
  });

  return placements;
}

export const HORSESHOE_PLACEMENTS = buildHorseshoeArchPlacements();
