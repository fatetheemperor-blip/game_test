import { Screen } from '../Screen.js';
import { getChar } from '../../models/characters/index.js';
import { formatMoney } from '../../utils/helpers.js';

/** หน้าจบเกม + ตารางอันดับ */
export class GameOverScreen extends Screen {
  constructor(ctx) {
    super(ctx, 'gameover-screen');
  }

  render() {
    const state = this.state;
    const reason = state.data?.gameOverReason;
    const iconEl = this.$('gameover-icon');
    const titleEl = this.$('gameover-title');
    const subEl = this.$('gameover-subtitle');

    if (reason && reason.type === 'sudden_death') {
      iconEl.textContent = '💥';
      titleEl.textContent = 'จบเกมกะทันหัน! อีเวนต์พิเศษทำงาน';
      subEl.textContent = `${reason.playerEmoji || '🎲'} ${reason.playerName} ทอยได้ ${reason.rolled} แต้ม ตอนเหลือ ${reason.unclearedCount} ช่องสุดท้าย`;
    } else {
      iconEl.textContent = '🏆';
      titleEl.textContent = 'เคลียร์อีเวนต์ครบทั้ง 36 ช่อง!';
      subEl.textContent = 'สรุปอันดับผู้ชนะเรียงตามจำนวนเงินสะสม';
    }

    const sortedPlayers = [...state.players()].sort((a, b) => (b.money || 0) - (a.money || 0));
    const medals = ['🥇', '🥈', '🥉'];

    this.$('leaderboard-list').innerHTML = sortedPlayers.map((p, idx) => {
      const owned = state.ownedCharsOf(p.id);
      const ownedEmojis = owned.map(cid => getChar(cid)?.emoji || '').join(' ');
      const rankLabel = medals[idx] || `#${idx + 1}`;

      return `
        <div class="flex items-center justify-between gap-3 bg-slate-900/85 border ${idx === 0 ? 'border-amber-400/70' : 'border-slate-700'} rounded-2xl p-3.5">
          <div class="flex items-center gap-3 min-w-0">
            <span class="text-2xl shrink-0">${rankLabel}</span>
            <span class="w-9 h-9 rounded-full flex items-center justify-center text-lg shrink-0" style="background:${p.color}">${p.emoji}</span>
            <div class="min-w-0">
              <div class="text-sm sm:text-base font-extrabold text-white truncate">${p.name}</div>
              <div class="text-xs text-slate-400 truncate">${ownedEmojis || 'ไม่มีการ์ด'}</div>
            </div>
          </div>
          <div class="text-right shrink-0">
            <div class="text-lg font-extrabold text-emerald-400">${formatMoney(p.money)}</div>
            <div class="text-[11px] text-slate-400">${owned.length} การ์ด</div>
          </div>
        </div>
      `;
    }).join('');

    this.$('gameover-reset-btn').classList.toggle('hidden', !state.isHost());
    this.$('gameover-wait-text').classList.toggle('hidden', state.isHost());
  }
}
