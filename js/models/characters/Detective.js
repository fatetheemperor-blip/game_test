import { Character } from '../Character.js';

/** ตัวละคร: Detective (สืบทอดจาก Character) */
export class Detective extends Character {
  constructor() {
    super({
        id: 'detective',
        name: 'นักสืบ',
        roleEn: 'DETECTIVE',
        emoji: '🔍',
        trait: 'สายตาเฉียบคม แกะรอยทุกปริศนา',
        price: 300,
        color: '#a855f7',
        borderGradient: 'linear-gradient(135deg, #c084fc, #6366f1, #e879f9)',
        cardBg: 'linear-gradient(180deg, #271547 0%, #120924 100%)',
        badgeBg: 'bg-purple-500/20',
        badgeBorder: 'border-purple-400/60',
        textAccent: 'text-purple-300',
        svg: `<img src="detective.jpg" alt="นักเจรจา" draggable="false"
               style="width:100%;height:100%;object-fit:cover;display:block">`
    });
  }
}
