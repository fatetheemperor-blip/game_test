import { Character } from '../Character.js';

/** ตัวละคร: Medic (สืบทอดจาก Character) */
export class Medic extends Character {
  constructor() {
    super({
        id: 'medic',
        name: 'หมอ',
        roleEn: 'MEDIC',
        emoji: '🩺',
        trait: 'รักษาทุกชีวิต ใจเย็นในทุกวิกฤต',
        price: 300,
        color: '#10b981',
        borderGradient: 'linear-gradient(135deg, #6ee7b7, #059669, #a7f3d0)',
        cardBg: 'linear-gradient(180deg, #06382b 0%, #031c15 100%)',
        badgeBg: 'bg-emerald-500/20',
        badgeBorder: 'border-emerald-400/60',
        textAccent: 'text-emerald-300',
        svg: `<img src="doctor.jpg" alt="หมอ" draggable="false"
               style="width:100%;height:100%;object-fit:cover;display:block">`
    });
  }
}
