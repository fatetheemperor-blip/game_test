import { Character } from '../Character.js';

/** ตัวละคร: Explorer (สืบทอดจาก Character) */
export class Explorer extends Character {
  constructor() {
    super({
        id: 'explorer',
        name: 'นักผจญภัย',
        roleEn: 'EXPLORER',
        emoji: '🧭',
        trait: 'บุกเบิกเส้นทางใหม่ ไม่กลัวทุกอุปสรรค',
        price: 300,
        color: '#fb923c',
        borderGradient: 'linear-gradient(135deg, #fdba74, #ea580c, #fed7aa)',
        cardBg: 'linear-gradient(180deg, #3d1c06 0%, #1d0d03 100%)',
        badgeBg: 'bg-orange-500/20',
        badgeBorder: 'border-orange-400/60',
        textAccent: 'text-orange-300',
        svg: `<img src="f.jpg" alt="นักผจญภัย" draggable="false"
               style="width:100%;height:100%;object-fit:cover;object-position:center 70%;display:block">`
    });
  }
}
