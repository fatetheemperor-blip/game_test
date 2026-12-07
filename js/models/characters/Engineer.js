import { Character } from '../Character.js';

/** ตัวละคร: Engineer (สืบทอดจาก Character) */
export class Engineer extends Character {
  constructor() {
    super({
        id: 'engineer',
        name: 'วิศวกร',
        roleEn: 'ENGINEER',
        emoji: '🛠️',
        trait: 'ผู้เชี่ยวชาญโครงสร้างและระบบจักรกล',
        price: 300,
        color: '#06b6d4',
        borderGradient: 'linear-gradient(135deg, #38bdf8, #0284c7, #67e8f9)',
        cardBg: 'linear-gradient(180deg, #0f2942 0%, #0a1929 100%)',
        badgeBg: 'bg-cyan-500/20',
        badgeBorder: 'border-cyan-400/60',
        textAccent: 'text-cyan-300',
        svg: `
          <svg viewBox="0 0 120 120" class="w-full h-full" xmlns="http://www.w3.org/2000/svg">
            <defs><radialGradient id="bg-eng" cx="50%" cy="40%" r="65%"><stop offset="0%" stop-color="#0284c7"/><stop offset="100%" stop-color="#082f49"/></radialGradient></defs>
            <rect width="120" height="120" fill="url(#bg-eng)"/>
            <circle cx="96" cy="28" r="14" fill="none" stroke="#38bdf8" stroke-width="4" stroke-dasharray="5 3" opacity="0.45"/>
            <path d="M26 120 C26 90 40 82 60 82 C80 82 94 90 94 120 Z" fill="#0369a1"/>
            <path d="M44 84 L60 102 L76 84 L76 120 L44 120 Z" fill="#0ea5e9"/>
            <rect x="52" y="72" width="16" height="14" rx="5" fill="#fed7aa"/>
            <circle cx="60" cy="56" r="22" fill="#ffedd5"/>
            <circle cx="52" cy="56" r="2.8" fill="#0f172a"/><circle cx="68" cy="56" r="2.8" fill="#0f172a"/>
            <path d="M53 65 Q60 71 67 65" fill="none" stroke="#9a3412" stroke-width="2.5" stroke-linecap="round"/>
            <rect x="42" y="45" width="16" height="8" rx="3" fill="#38bdf8" opacity="0.55" stroke="#e0f2fe" stroke-width="1.5"/>
            <rect x="62" y="45" width="16" height="8" rx="3" fill="#38bdf8" opacity="0.55" stroke="#e0f2fe" stroke-width="1.5"/>
            <path d="M35 45 C35 25 85 25 85 45 Z" fill="#facc15"/>
            <rect x="31" y="42" width="58" height="6" rx="3" fill="#eab308"/>
            <path d="M90 88 L104 74" stroke="#cbd5e1" stroke-width="6" stroke-linecap="round"/>
            <circle cx="105" cy="73" r="6" fill="#e2e8f0"/><circle cx="107" cy="71" r="2.5" fill="#082f49"/>
          </svg>`
    });
  }
}
