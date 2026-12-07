import { Engineer } from './Engineer.js';
import { Banker } from './Banker.js';
import { Detective } from './Detective.js';
import { Medic } from './Medic.js';
import { Diplomat } from './Diplomat.js';
import { Explorer } from './Explorer.js';

/** ตัวละครทั้ง 6 อาชีพ (ลำดับเดียวกับการ์ดตัวแทนใน data/skillCards.js) */
export const CHARACTERS = [
  new Engineer(),
  new Banker(),
  new Detective(),
  new Medic(),
  new Diplomat(),
  new Explorer()
];

/** หาตัวละครจาก id (คืน undefined ถ้าไม่พบ) */
export function getChar(id) {
  return CHARACTERS.find(c => c.id === id);
}
