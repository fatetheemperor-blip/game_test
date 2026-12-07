import { Screen } from '../Screen.js';
import { getChar } from '../../models/characters/index.js';
import { TOTAL_TILES } from '../../config/constants.js';
import { formatMoney } from '../../utils/helpers.js';

/** หน้ากระดานเกม: HUD ผู้เล่น + กระดาน + สถานะกลางกระดาน + โมดอลที่เกี่ยวข้อง */
export class GameScreen extends Screen {
  constructor(ctx) {
    super(ctx, 'game-screen');
  }

  render() {
    const state = this.state;
    const session = this.session;
    const views = this.ctx.views;
    const curPlayer = state.currentPlayer();
    const tiles = state.tiles;

    this.$('spectator-banner').classList.toggle('hidden', state.isInRoom());

    this.renderPlayersBar(state.players(), curPlayer);

    // วาดกระดาน 36 ช่อง
    views.board.render();

    // สถานะตรงกลางกระดาน
    const clearedCount = tiles.filter(t => t.cleared).length;
    const totalCount = tiles.length || TOTAL_TILES;
    const unclearedCount = totalCount - clearedCount;

    this.$('progress-text').textContent = `${clearedCount} / ${totalCount}`;
    this.$('progress-bar').style.width = `${Math.round((clearedCount / totalCount) * 100)}%`;

    this.renderEndgameWarning(unclearedCount);

    if (curPlayer) {
      this.$('current-turn-badge').innerHTML = `${curPlayer.emoji} เทิร์นของ ${curPlayer.name}`;
    }

    if (!session.isRolling) {
      this.$('dice-box').textContent = state.data?.lastDice || '🎲';
    }

    this.$('roll-dice-btn').disabled =
      !state.isMyTurn() || session.isRolling || state.hasPendingEvent();

    this.$('market-count-badge').textContent = String(state.marketChars().length);

    // หน้าต่างอีเวนต์ / ดีล / ตลาด
    views.eventModal.render();
    views.dealModal.render();
    views.marketModal.renderIfOpen();
  }

  // แถบข้อมูลผู้เล่นด้านบน (แสดงเงินเฉพาะตัวเอง + ไฟวิ่งวนรอบกรอบผู้เล่นที่ถึงเทิร์น)
  renderPlayersBar(players, curPlayer) {
    const state = this.state;
    const myId = this.session.playerId;

    this.$('players-status-bar').innerHTML = players.map(p => {
      const isTurn = curPlayer && curPlayer.id === p.id;
      const isMe = p.id === myId;
      const ownedIds = state.ownedCharsOf(p.id);
      const ownedEmojis = ownedIds.map(cid => getChar(cid)?.emoji || '').join(' ');
      const moneyHtml = isMe
        ? `<div class="text-sm sm:text-base font-extrabold text-emerald-400">${formatMoney(p.money)}</div>`
        : `<div class="text-[11px] sm:text-xs font-semibold text-slate-400">🔒 ซ่อนยอดเงิน</div>`;

      const kickBtn = (state.isHost() && !isMe)
        ? `<button onclick="openKickConfirmModal('${p.id}')" class="px-1.5 py-0.5 rounded bg-rose-500/20 hover:bg-rose-500/40 text-rose-300 text-[10px] font-bold">เตะ</button>`
        : '';

      const cardContent = `
        <div class="p-2.5 sm:p-3 flex flex-col justify-between gap-1.5 ${isTurn ? 'turn-glow-inner' : 'bg-slate-800/90 border border-slate-700/80 rounded-2xl h-full'}">
          <div class="flex items-center justify-between gap-1.5">
            <div class="flex items-center gap-1.5 min-w-0">
              <span class="w-6 h-6 sm:w-7 sm:h-7 rounded-full flex items-center justify-center text-xs sm:text-sm shrink-0" style="background:${p.color}">${p.emoji}</span>
              <span class="text-xs sm:text-sm font-bold text-white truncate">${p.name}</span>
            </div>
            ${kickBtn}
          </div>
          <div class="flex items-center justify-between gap-1 pt-1 border-t border-slate-700/60">
            ${moneyHtml}
            <div class="text-base sm:text-xl leading-none" title="การ์ดตัวละครที่ถืออยู่">${ownedEmojis || '—'}</div>
          </div>
        </div>
      `;

      return isTurn
        ? `<div class="turn-glow-wrap">${cardContent}</div>`
        : `<div>${cardContent}</div>`;
    }).join('');
  }

  // แบนเนอร์แจ้งเตือนอีเวนต์พิเศษช่วงท้ายเกม (เหลือ 2-6 ช่อง)
  renderEndgameWarning(unclearedCount) {
    const banner = this.$('endgame-warning-banner');
    if (unclearedCount >= 2 && unclearedCount <= 6) {
      const dangerMax = 7 - unclearedCount;
      const dangerNums = Array.from({ length: dangerMax }, (_, idx) => idx + 1).join(', ');
      banner.classList.remove('hidden');
      banner.textContent = `⚠️ เหลือ ${unclearedCount} ช่อง: ทอยได้ ${dangerNums} จบเกมทันที!`;
    } else {
      banner.classList.add('hidden');
    }
  }
}
