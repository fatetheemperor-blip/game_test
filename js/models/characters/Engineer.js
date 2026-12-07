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
        svg: `
          <svg viewBox="0 0 120 120" class="w-full h-full" xmlns="http://www.w3.org/2000/svg">
            <defs><radialGradient id="bg-eng" cx="50%" cy="40%" r="65%"><stop offset="0%" stop-color="#0e7490"/><stop offset="100%" stop-color="#042f3a"/></radialGradient></defs>
            <rect width="120" height="120" fill="url(#bg-eng)"/>
            <circle cx="95" cy="26" r="9" fill="#67e8f9" opacity="0.35"/>
            <path d="M24 120 C24 90 40 82 60 82 C80 82 96 90 96 120 Z" fill="#f97316"/>
            <rect x="38" y="96" width="44" height="5" fill="#fef9c3" opacity="0.9"/>
            <rect x="38" y="106" width="44" height="5" fill="#fef9c3" opacity="0.9"/>
            <rect x="52" y="72" width="16" height="14" rx="5" fill="#fed7aa"/>
            <circle cx="60" cy="57" r="21" fill="#ffedd5"/>
            <circle cx="52" cy="57" r="2.6" fill="#0f172a"/><circle cx="68" cy="57" r="2.6" fill="#0f172a"/>
            <path d="M53 66 Q60 71 67 66" fill="none" stroke="#7c2d12" stroke-width="2.2" stroke-linecap="round"/>
            <path d="M37 46 C37 18 83 18 83 46 Z" fill="#facc15"/>
            <rect x="31" y="44" width="58" height="7" rx="3.5" fill="#eab308"/>
            <rect x="56" y="22" width="8" height="22" rx="2" fill="#fde047"/>
            <line x1="92" y1="84" x2="104" y2="106" stroke="#cbd5e1" stroke-width="5" stroke-linecap="round"/>
            <circle cx="90" cy="80" r="8" fill="none" stroke="#e2e8f0" stroke-width="5"/>
          </svg>`
    });
  }
}
