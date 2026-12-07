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
        svg: `
          <svg viewBox="0 0 120 120" class="w-full h-full" xmlns="http://www.w3.org/2000/svg">
            <defs><radialGradient id="bg-det" cx="50%" cy="40%" r="65%"><stop offset="0%" stop-color="#6d28d9"/><stop offset="100%" stop-color="#1e1b4b"/></radialGradient></defs>
            <rect width="120" height="120" fill="url(#bg-det)"/>
            <path d="M24 120 C24 88 40 80 60 80 C80 80 96 88 96 120 Z" fill="#4c1d95"/>
            <path d="M38 82 L54 104 L60 94 L66 104 L82 82" fill="#7c3aed"/>
            <rect x="52" y="72" width="16" height="14" rx="5" fill="#fed7aa"/>
            <circle cx="60" cy="57" r="21" fill="#ffedd5"/>
            <circle cx="52" cy="57" r="2.6" fill="#0f172a"/><circle cx="68" cy="57" r="2.6" fill="#0f172a"/>
            <line x1="47" y1="51" x2="56" y2="53" stroke="#312e81" stroke-width="2.2" stroke-linecap="round"/>
            <line x1="73" y1="51" x2="64" y2="53" stroke="#312e81" stroke-width="2.2" stroke-linecap="round"/>
            <path d="M55 66 Q60 68 66 65" fill="none" stroke="#7c2d12" stroke-width="2" stroke-linecap="round"/>
            <ellipse cx="60" cy="40" rx="31" ry="6" fill="#312e81"/>
            <path d="M40 39 C42 20 78 20 80 39 Z" fill="#4338ca"/>
            <rect x="41" y="34" width="38" height="4" fill="#c084fc"/>
            <line x1="89" y1="90" x2="103" y2="104" stroke="#cbd5e1" stroke-width="5" stroke-linecap="round"/>
            <circle cx="83" cy="83" r="10" fill="#e0e7ff" fill-opacity="0.35" stroke="#e2e8f0" stroke-width="3"/>
          </svg>`
    });
  }
}
