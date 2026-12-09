import { Character } from '../Character.js';

/** ตัวละคร: Engineer (สืบทอดจาก Character) */
export class Engineer extends Character {
  constructor() {
    super({
        id: 'engineer',
        name: 'วิศวกร',
        roleEn: 'ENGINEER',
        emoji: '🛠️',
        trait: 'ออกแบบและซ่อมแซมได้ทุกโครงสร้าง',
        price: 300,
        color: '#22d3ee',
        borderGradient: 'linear-gradient(135deg, #67e8f9, #0891b2, #a5f3fc)',
        cardBg: 'linear-gradient(180deg, #06323f 0%, #031a22 100%)',
        badgeBg: 'bg-cyan-500/20',
        badgeBorder: 'border-cyan-400/60',
        textAccent: 'text-cyan-300',
        svg: `<img src="eng2.jpeg" alt="วิศวกร" draggable="false"
               style="width:100%;height:100%;object-fit:cover;display:block">`
    });
  }
}
