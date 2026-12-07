import { Character } from '../Character.js';

/** ตัวละคร: Medic (สืบทอดจาก Character) */
export class Medic extends Character {
  constructor() {
    super({
        id: 'medic',
        name: 'หมอ',
        roleEn: 'DOCTOR',
        emoji: '🩺',
        trait: 'ผู้พิทักษ์ชีวิตและกู้วิกฤตฉุกเฉิน',
        price: 300,
        color: '#10b981',
        borderGradient: 'linear-gradient(135deg, #34d399, #0d9488, #6ee7b7)',
        cardBg: 'linear-gradient(180deg, #09332b 0%, #041a16 100%)',
        badgeBg: 'bg-emerald-500/20',
        badgeBorder: 'border-emerald-400/60',
        textAccent: 'text-emerald-300',
        svg: `<img src="doctor.jpg" alt="หมอ" class="w-full h-full object-cover object-top">`
    });
  }
}
