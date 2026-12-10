export const SKILL_CARDS = {
  // การ์ดตัวแทนทั้ง 6 อาชีพ (ใช้แทนอาชีพในอีเวนต์ได้ 1 ครั้ง แล้วทิ้ง)
  proxy_engineer:  { type: 'proxy_engineer',  category: 'proxy', charId: 'engineer',  name: 'ตัวแทน: วิศวกร',    emoji: '🛠️', color: 'cyan',   desc: 'ใช้แทนวิศวกร ใช้เอง หรือวางเสนอช่วยเพื่อน (ถูก Stop ทำลายได้)' },
  proxy_banker:    { type: 'proxy_banker',    category: 'proxy', charId: 'banker',    name: 'ตัวแทน: นายธนาคาร', emoji: '💰', color: 'amber',  desc: 'ใช้แทนนายธนาคาร ใช้เอง หรือวางเสนอช่วยเพื่อน (ถูก Stop ทำลายได้)' },
  proxy_detective: { type: 'proxy_detective', category: 'proxy', charId: 'detective', name: 'ตัวแทน: นักสืบ',    emoji: '🔍', color: 'purple', desc: 'ใช้แทนนักสืบ ใช้เอง หรือวางเสนอช่วยเพื่อน (ถูก Stop ทำลายได้)' },
  proxy_medic:     { type: 'proxy_medic',     category: 'proxy', charId: 'medic',     name: 'ตัวแทน: หมอ',      emoji: '🩺', color: 'emerald',desc: 'ใช้แทนหมอ ใช้เอง หรือวางเสนอช่วยเพื่อน (ถูก Stop ทำลายได้)' },
  proxy_diplomat:  { type: 'proxy_diplomat',  category: 'proxy', charId: 'diplomat',  name: 'ตัวแทน: นักเจรจา',  emoji: '🤝', color: 'rose',   desc: 'ใช้แทนนักเจรจา ใช้เอง หรือวางเสนอช่วยเพื่อน (ถูก Stop ทำลายได้)' },
  proxy_explorer:  { type: 'proxy_explorer',  category: 'proxy', charId: 'explorer',  name: 'ตัวแทน: นักผจญภัย', emoji: '🧭', color: 'orange', desc: 'ใช้แทนนักผจญภัย ใช้เอง หรือวางเสนอช่วยเพื่อน (ถูก Stop ทำลายได้)' },

  // การ์ดแอคชันพิเศษ 3 แบบ
  stop: {
    type: 'stop', category: 'action', name: 'การ์ด Stop', emoji: '🛑', color: 'red',
    desc: 'หยุดอาชีพถาวร หรือทำลายการ์ดตัวแทนที่วางบนโต๊ะ ไม่ให้ร่วมดีลตานี้'
  },
  hijack: {
    type: 'hijack', category: 'action', name: 'การ์ดแย่งดีล', emoji: '⚡', color: 'yellow',
    desc: 'แย่งสิทธิ์จัดการอีเวนต์และเงินรางวัลของตานี้มาเป็นของคุณทันที!'
  },
  steal_staff: {
    type: 'steal_staff', category: 'steal', name: 'ขโมยพนักงาน', emoji: '🕵️', color: 'violet',
    desc: 'สะสมครบ 3 ใบ เพื่อขโมยตัวละคร/พนักงานถาวร หรือการ์ดตัวแทนอาชีพจากมือผู้เล่นอื่น 1 ใบ'
  }
};

/**
 * กองการ์ดสกิลทั้งหมด 60 ใบ
 *  - การ์ดตัวแทน 6 อาชีพ × 5 ใบ = 30
 *  - Stop 10 | ขโมยพนักงาน 15 | แย่งดีล 5
 * การ์ดที่ใช้แล้ว (หรือถูกทำลาย / ผู้เล่นออกจากห้อง) จะกลับเข้ากองอัตโนมัติ
 * เพราะกองคำนวณจาก "60 ใบ − การ์ดที่อยู่บนมือทุกคน − การ์ดตัวแทนที่วางอยู่บนโต๊ะ"
 */
export const DECK_COMPOSITION = {
  proxy_engineer: 5,
  proxy_banker: 5,
  proxy_detective: 5,
  proxy_medic: 5,
  proxy_diplomat: 5,
  proxy_explorer: 5,
  stop: 10,
  steal_staff: 15,
  hijack: 5
};
export const DECK_SIZE = Object.values(DECK_COMPOSITION).reduce((a, b) => a + b, 0); // 60

/** นับการ์ดแต่ละชนิดที่ยังอยู่ในเกม (บนมือทุกคน + การ์ดตัวแทนที่วางเสนออยู่) */
function countCardsInPlay(room) {
  const counts = {};
  const add = (type) => { if (type) counts[type] = (counts[type] || 0) + 1; };
  Object.values(room?.playerHands || {}).forEach(hand => {
    (Array.isArray(hand) ? hand : Object.values(hand || {})).forEach(c => add(c?.type));
  });
  Object.values(room?.proxyOffers || {}).forEach(byPlayer => {
    Object.values(byPlayer || {}).forEach(o => add(o?.cardType));
  });
  return counts;
}

/** การ์ดที่ยังเหลือในกอง (array ของ type) */
function remainingDeck(room) {
  const inPlay = countCardsInPlay(room);
  const deck = [];
  Object.entries(DECK_COMPOSITION).forEach(([type, total]) => {
    const left = Math.max(0, total - (inPlay[type] || 0));
    for (let i = 0; i < left; i++) deck.push(type);
  });
  return deck;
}

/** จำนวนการ์ดที่เหลือในกอง (ไว้แสดงผลได้) */
export function deckRemainingCount(room) {
  return remainingDeck(room).length;
}

/**
 * จั่วการ์ดจากกองแบบสุ่ม (ไม่คืนกองระหว่างจั่ว) ส่ง room เข้ามาเพื่อหักการ์ดที่อยู่ในเกมแล้ว
 * ถ้ากองเหลือไม่พอจะได้การ์ดน้อยกว่าที่ขอ (หรือ [] ถ้ากองหมด)
 */
export function drawRandomSkillCards(count = 1, room = null) {
  const deck = remainingDeck(room);
  const cards = [];
  for (let i = 0; i < count && deck.length > 0; i++) {
    const [type] = deck.splice(Math.floor(Math.random() * deck.length), 1);
    const def = SKILL_CARDS[type];
    cards.push({
      uid: 'c_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7),
      type: def.type,
      charId: def.charId || null
    });
  }
  return cards;
}
