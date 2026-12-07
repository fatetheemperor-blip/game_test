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
        svg: `
          <svg viewBox="0 0 120 120" class="w-full h-full" xmlns="http://www.w3.org/2000/svg">
            <defs><radialGradient id="bg-bnk" cx="50%" cy="40%" r="65%"><stop offset="0%" stop-color="#b45309"/><stop offset="100%" stop-color="#291503"/></radialGradient></defs>
            <rect width="120" height="120" fill="url(#bg-bnk)"/>
            <circle cx="24" cy="30" r="10" fill="#fbbf24" opacity="0.45"/>
            <path d="M24 120 C24 90 40 82 60 82 C80 82 96 90 96 120 Z" fill="#1e293b"/>
            <polygon points="48,83 60,108 72,83" fill="#f8fafc"/>
            <polygon points="57,86 63,86 62,106 60,110 58,106" fill="#f59e0b"/>
            <rect x="52" y="72" width="16" height="14" rx="5" fill="#fed7aa"/>
            <circle cx="60" cy="57" r="21" fill="#ffedd5"/>
            <path d="M49 66 Q55 62 60 65 Q65 62 71 66 Q65 70 60 67 Q55 70 49 66 Z" fill="#475569"/>
            <circle cx="52" cy="55" r="2.6" fill="#0f172a"/><circle cx="68" cy="55" r="2.6" fill="#0f172a"/>
            <circle cx="68" cy="55" r="7" fill="#fef08a" fill-opacity="0.25" stroke="#fbbf24" stroke-width="2"/>
            <rect x="34" y="36" width="52" height="6" rx="3" fill="#0f172a"/>
            <rect x="42" y="14" width="36" height="24" rx="4" fill="#1e293b"/>
            <rect x="42" y="31" width="36" height="5" fill="#f59e0b"/>
          </svg>`
    });
  }
}
