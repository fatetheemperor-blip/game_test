import { Character } from '../Character.js';

/** ตัวละคร: Explorer (สืบทอดจาก Character) */
export class Explorer extends Character {
  constructor() {
    super({
        id: 'explorer',
        name: 'นักผจญภัย',
        roleEn: 'ADVENTURER',
        emoji: '🧭',
        trait: 'กล้าลุยทุกพื้นที่ ค้นพบเส้นทางใหม่',
        price: 300,
        color: '#f97316',
        borderGradient: 'linear-gradient(135deg, #fb923c, #ea580c, #fdba74)',
        cardBg: 'linear-gradient(180deg, #3d1d07 0%, #1c0d03 100%)',
        badgeBg: 'bg-orange-500/20',
        badgeBorder: 'border-orange-400/60',
        textAccent: 'text-orange-300',
        svg: `
          <svg viewBox="0 0 120 120" class="w-full h-full" xmlns="http://www.w3.org/2000/svg">
            <defs><radialGradient id="bg-exp" cx="50%" cy="40%" r="65%"><stop offset="0%" stop-color="#c2410c"/><stop offset="100%" stop-color="#431407"/></radialGradient></defs>
            <rect width="120" height="120" fill="url(#bg-exp)"/>
            <path d="M24 120 C24 88 40 82 60 82 C80 82 96 88 96 120 Z" fill="#9a3412"/>
            <path d="M44 82 Q60 95 76 82 L72 96 Q60 104 48 96 Z" fill="#f97316"/>
            <rect x="52" y="72" width="16" height="14" rx="5" fill="#fed7aa"/>
            <circle cx="60" cy="57" r="21" fill="#ffedd5"/>
            <circle cx="52" cy="57" r="2.6" fill="#0f172a"/><circle cx="68" cy="57" r="2.6" fill="#0f172a"/>
            <path d="M53 66 Q60 72 67 65" fill="none" stroke="#9a3412" stroke-width="2.4" stroke-linecap="round"/>
            <ellipse cx="60" cy="40" rx="34" ry="7" fill="#78350f"/>
            <path d="M40 39 C42 22 78 22 80 39 Z" fill="#b45309"/>
            <rect x="41" y="34" width="38" height="4" fill="#fbbf24"/>
          </svg>`
    });
  }
}
