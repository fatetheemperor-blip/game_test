import { Character } from '../Character.js';

/** ตัวละคร: Diplomat (สืบทอดจาก Character) */
export class Diplomat extends Character {
  constructor() {
    super({
        id: 'diplomat',
        name: 'นักเจรจา',
        roleEn: 'NEGOTIATOR',
        emoji: '🤝',
        trait: 'วาทศิลป์เป็นเลิศ ปิดทุกดีลสำคัญ',
        price: 300,
        color: '#f43f5e',
        borderGradient: 'linear-gradient(135deg, #fb7185, #e11d48, #fda4af)',
        cardBg: 'linear-gradient(180deg, #3f1021 0%, #1f0710 100%)',
        badgeBg: 'bg-rose-500/20',
        badgeBorder: 'border-rose-400/60',
        textAccent: 'text-rose-300',
        svg: `<img src="lawyer2.jpeg" alt="นักเจรจา" draggable="false"
               style="width:100%;height:100%;object-fit:cover;display:block">`
    });
  }
}
