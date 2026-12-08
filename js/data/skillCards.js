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

// ถ่วงน้ำหนักโอกาสสุ่มออก (ปรับเพิ่ม-ลดได้ตามความสมดุลที่ต้องการ)
const DRAW_POOL = [
  'proxy_engineer', 'proxy_banker', 'proxy_detective',
  'proxy_medic', 'proxy_diplomat', 'proxy_explorer',
  'stop', 'stop',
  'hijack', 'hijack',
  'steal_staff', 'steal_staff', 'steal_staff'
];

export function drawRandomSkillCards(count = 1) {
  const cards = [];
  for (let i = 0; i < count; i++) {
    const type = DRAW_POOL[Math.floor(Math.random() * DRAW_POOL.length)];
    const def = SKILL_CARDS[type];
    cards.push({
      uid: 'c_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7),
      type: def.type,
      charId: def.charId || null
    });
  }
  return cards;
}
