const COLOR_MAP = {
  info: 'bg-slate-800/95 border-slate-600 text-white',
  success: 'bg-emerald-900/95 border-emerald-400/70 text-emerald-100',
  warning: 'bg-amber-900/95 border-amber-400/70 text-amber-100',
  error: 'bg-rose-900/95 border-rose-400/70 text-rose-100'
};

/** แจ้งเตือนมุมบนจอ */
export class Toast {
  constructor(containerId = 'toast-container') {
    this.containerId = containerId;
  }

  show(message, type = 'info') {
    const container = document.getElementById(this.containerId);
    const el = document.createElement('div');
    el.className = `px-4 py-2.5 rounded-2xl border shadow-xl text-xs sm:text-sm font-semibold text-center transition-all duration-300 ${COLOR_MAP[type] || COLOR_MAP.info}`;
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(-8px)';
      setTimeout(() => el.remove(), 300);
    }, 2800);
  }
}
