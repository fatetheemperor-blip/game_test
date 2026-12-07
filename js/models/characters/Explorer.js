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
        svg: `
          <svg viewBox="0 0 120 120" class="w-full h-full" xmlns="http://www.w3.org/2000/svg">
            <defs><radialGradient id="bg-exp" cx="50%" cy="40%" r="65%"><stop offset="0%" stop-color="#c2410c"/><stop offset="100%" stop-color="#3b1204"/></radialGradient></defs>
            <rect width="120" height="120" fill="url(#bg-exp)"/>
            <path d="M0 96 L26 66 L44 88 L66 58 L92 90 L120 70 L120 120 L0 120 Z" fill="#7c2d12" opacity="0.55"/>
            <path d="M24 120 C24 90 40 82 60 82 C80 82 96 90 96 120 Z" fill="#a16207"/>
            <path d="M40 84 L34 120" stroke="#451a03" stroke-width="5" stroke-linecap="round"/>
            <path d="M80 84 L86 120" stroke="#451a03" stroke-width="5" stroke-linecap="round"/>
            <rect x="52" y="72" width="16" height="14" rx="5" fill="#fed7aa"/>
            <circle cx="60" cy="57" r="21" fill="#ffedd5"/>
            <circle cx="52" cy="58" r="2.6" fill="#0f172a"/><circle cx="68" cy="58" r="2.6" fill="#0f172a"/>
            <path d="M52 66 Q60 73 68 66" fill="none" stroke="#7c2d12" stroke-width="2.4" stroke-linecap="round"/>
            <ellipse cx="60" cy="42" rx="34" ry="7" fill="#ca8a04"/>
            <path d="M40 41 C42 22 78 22 80 41 Z" fill="#eab308"/>
            <rect x="41" y="34" width="38" height="5" fill="#78350f"/>
            <circle cx="90" cy="100" r="11" fill="#fef3c7" stroke="#92400e" stroke-width="3"/>
            <polygon points="90,91 93,100 90,109 87,100" fill="#dc2626"/>
            <polygon points="90,109 93,100 90,100 87,100" fill="#334155"/>
          </svg>`
    });
  }
}
