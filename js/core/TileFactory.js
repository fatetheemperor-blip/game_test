import { CHARACTERS } from '../models/characters/index.js';
import { EVENT_TEMPLATES } from '../data/events.js';
import { TOTAL_TILES } from '../config/constants.js';
import { shuffleArray } from '../utils/helpers.js';

// เรียงจากจำนวนคนน้อยไปมาก เพื่อให้กระจายทุกอาชีพได้สมดุล (ต่างกันไม่เกิน ±1)
// 1 คน: 8 ช่อง, 2 คน: 9 ช่อง, 3 คน: 7 ช่อง, 4 คน: 5 ช่อง, 5 คน: 4 ช่อง, 6 คน: 3 ช่อง (รวม 36 ช่อง)
const REQ_COUNT_LIST = [
  1, 1, 1, 1, 1, 1, 1, 1,
  2, 2, 2, 2, 2, 2, 2, 2, 2,
  3, 3, 3, 3, 3, 3, 3,
  4, 4, 4, 4, 4,
  5, 5, 5, 5,
  6, 6, 6
];

const REWARD_RANGES = {
  1: [250, 300, 350],
  2: [1000, 1200, 1500, 1800],
  3: [2000, 2500, 3000, 3500],
  4: [4000, 4500, 5000, 5500],
  5: [6000, 6500, 7000, 7500],
  6: [8000, 8500, 9000]
};

/** สร้างช่องอีเวนต์ทั้งหมดของกระดาน */
export class TileFactory {
  static generate() {
    const charIds = CHARACTERS.map(c => c.id);
    const charUsageCount = {};
    charIds.forEach(cid => { charUsageCount[cid] = 0; });

    const rawTiles = [];

    for (let i = 0; i < TOTAL_TILES; i++) {
      const reqCount = REQ_COUNT_LIST[i];
      // สุ่มลำดับก่อนแล้วเรียงตามจำนวนครั้งที่ถูกใช้ (น้อยไปมาก) เพื่อเฉลี่ยให้ทุกอาชีพเท่าๆ กัน
      const balancedPool = shuffleArray(charIds).sort((a, b) => charUsageCount[a] - charUsageCount[b]);
      const chosenChars = balancedPool.slice(0, reqCount);
      chosenChars.forEach(cid => { charUsageCount[cid]++; });

      const tpl = EVENT_TEMPLATES[i % EVENT_TEMPLATES.length];
      const rewards = REWARD_RANGES[reqCount];
      const reward = rewards[Math.floor(Math.random() * rewards.length)];

      rawTiles.push({
        title: reqCount === 6 ? `🌟 มหาภารกิจ: ${tpl.title}` : tpl.title,
        desc: tpl.desc,
        reward,
        requiredChars: chosenChars,
        cleared: false
      });
    }

    // สลับตำแหน่งช่องทั้งหมดบนกระดานให้กระจายแบบสุ่ม แล้วกำหนด id 0..35
    return shuffleArray(rawTiles).map((t, idx) => ({ ...t, id: idx }));
  }
}
