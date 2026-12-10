import { Character } from '../Character.js';

/** ตัวละคร: Banker (สืบทอดจาก Character) */
export class Banker extends Character {
  constructor() {
    super({
        id: 'banker',
        name: 'นายธนาคาร',
        roleEn: 'BANKER',
        emoji: '💰',
        trait: 'จ้าวแห่งการเงินและการลงทุนระยะยาว',
        price: 300,
        color: '#f59e0b',
        borderGradient: 'linear-gradient(135deg, #fde047, #d97706, #fef08a)',
        cardBg: 'linear-gradient(180deg, #3b2606 0%, #1c1204 100%)',
        badgeBg: 'bg-amber-500/20',
        badgeBorder: 'border-amber-400/60',
        textAccent: 'text-amber-300',
        svg: `<img src="b.jpg" alt="นายธนาคาร" draggable="false"
               style="width:100%;height:100%;object-fit:cover;object-position:center 75%;display:block">`
    });
  }
}
