import { Engineer } from './Engineer.js';
import { Banker } from './Banker.js';
import { Detective } from './Detective.js';
import { Medic } from './Medic.js';
import { Diplomat } from './Diplomat.js';
import { Explorer } from './Explorer.js';

// ลำดับในอาร์เรย์นี้คือลำดับการ์ดที่แสดงในล็อบบี้
export const CHARACTERS = [
  new Engineer(),
  new Banker(),
  new Detective(),
  new Medic(),
  new Diplomat(),
  new Explorer()
];

export function getChar(charId) {
  return CHARACTERS.find(c => c.id === charId);
}
