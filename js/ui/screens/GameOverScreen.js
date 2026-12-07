import { BaseScreen } from './BaseScreen.js';
import { getChar } from '../../models/characters/index.js';
import { $, esc, formatMoney, toggle } from '../../utils/helpers.js';

const MEDALS = ['🥇', '🥈', '🥉'];

/** หน้าสรุปผลจบเกม + อันดับตามจำนวนเงิน */
export class GameOverScreen extends BaseScreen {
  constructor(ctx) {
    super(ctx, 'gameover-screen');
  }

  render() {
    const { state } = this;
    const reason = state.data?.gameOverReason || { type: 'all_cleared' };
    const total = state.tiles.length || 36;

    if (reason.type === 'sudden_death') {
      $('gameover-icon').textContent = '💥';
      $('gameover-title').textContent = 'จบเกมกะทันหัน!';
      $('gameover-subtitle').textContent =
        `${reason.playerEmoji || ''} ${reason.playerName || 'ผู้เล่น'} ทอยได้ ${reason.rolled} ตอนเหลือ ${reason.unclearedCount} ช่อง ` +
        `(ทอย 1–${reason.dangerMax} = จบเกม) — สรุปอันดับตามเงินสะสม`;
    } else {
      $('gameover-icon').textContent = '🏆';
      $('gameover-title').textContent = `เคลียร์อีเวนต์ครบทั้ง ${total} ช่อง!`;
      $('gameover-subtitle').textContent = 'สรุปอันดับผู้ชนะเรียงตามจำนวนเงินสะสม';
    }

    const ranked = [...state.players()].sort((a, b) => (b.money || 0) - (a.money || 0));
    $('leaderboard-list').innerHTML = ranked.map((p, i) => {
      const chars = state.ownedCharsOf(p.id).map(cid => getChar(cid)?.emoji || '').join(' ');
      return `
        <div class="rank-row ${i === 0 ? 'first' : ''}">
          <span class="text-2xl w-9 text-center">${MEDALS[i] || `#${i + 1}`}</span>
          <span class="text-2xl">${esc(p.emoji)}</span>
          <div class="min-w-0 flex-1">
            <div class="text-sm font-bold text-white truncate">${esc(p.name)}${p.id === this.session.playerId ? ' <span class="text-[10px] text-amber-300">(คุณ)</span>' : ''}</div>
            <div class="text-xs text-slate-400">${chars || 'ไม่มีอาชีพ'}</div>
          </div>
          <span class="text-lg font-extrabold text-emerald-400">${formatMoney(p.money)}</span>
        </div>`;
    }).join('');

    const isHost = state.isHost();
    toggle($('gameover-reset-btn'), isHost);
    toggle($('gameover-wait-text'), !isHost);
  }
}
