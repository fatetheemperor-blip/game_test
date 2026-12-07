import { Character } from '../Character.js';

/** ตัวละคร: Diplomat (สืบทอดจาก Character) */
export class Diplomat extends Character {
  constructor() {
    super({
        id: 'diplomat',
        name: 'นักเจรจา',
        roleEn: 'NEGOTIATOR',
        emoji: '🤝',
        trait: 'วาทศิลป์เป็นเลิศ ปิดทุกดีลสำคัญ',
        price: 300,
        color: '#f43f5e',
        borderGradient: 'linear-gradient(135deg, #fb7185, #e11d48, #fda4af)',
        cardBg: 'linear-gradient(180deg, #3f1021 0%, #1f0710 100%)',
        badgeBg: 'bg-rose-500/20',
        badgeBorder: 'border-rose-400/60',
        textAccent: 'text-rose-300',
        svg: `
          <svg viewBox="0 0 120 120" class="w-full h-full" xmlns="http://www.w3.org/2000/svg">
            <defs><radialGradient id="bg-dip" cx="50%" cy="40%" r="65%"><stop offset="0%" stop-color="#be123c"/><stop offset="100%" stop-color="#4c0519"/></radialGradient></defs>
            <rect width="120" height="120" fill="url(#bg-dip)"/>
            <path d="M24 120 C24 88 40 82 60 82 C80 82 96 88 96 120 Z" fill="#881337"/>
            <polygon points="48,82 60,104 72,82" fill="#fff1f2"/>
            <path d="M55 88 L65 88 L60 97 Z" fill="#fb7185"/>
            <rect x="52" y="72" width="16" height="14" rx="5" fill="#fed7aa"/>
            <circle cx="60" cy="56" r="21" fill="#ffedd5"/>
            <path d="M38 56 C36 28 84 28 82 56 C78 40 42 40 38 56 Z" fill="#27272a"/>
            <circle cx="52" cy="56" r="2.6" fill="#0f172a"/><circle cx="68" cy="56" r="2.6" fill="#0f172a"/>
            <path d="M52 65 Q60 72 68 65" fill="none" stroke="#be123c" stroke-width="2.4" stroke-linecap="round"/>
            <circle cx="77" cy="98" r="5" fill="#f43f5e"/><circle cx="77" cy="98" r="2.2" fill="#ffe4e6"/>
          </svg>`
    });
  }
}
