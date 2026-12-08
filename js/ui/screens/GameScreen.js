import { BaseScreen } from './BaseScreen.js';
import { getChar } from '../../models/characters/index.js';
import { MAX_HAND_SIZE } from '../../config/constants.js';
import { $, esc, formatMoney, setDice3DFace, toggle } from '../../utils/helpers.js';

/** หน้ากระดานเกม: HUD ผู้เล่น, กระดาน, ลูกเต๋า, แถบการ์ดสกิล และหน้าต่างต่างๆ ที่เกี่ยวข้อง */
export class GameScreen extends BaseScreen {
  constructor(ctx) {
    super(ctx, 'game-screen');

    // ปุ่มเตะผู้เล่นใน HUD (Host เท่านั้น)
    $('players-status-bar').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-kick]');
      if (btn) window.openKickConfirmModal(btn.dataset.kick);
    });
  }

  enter() {
    super.enter();
  }

  hide() {
    super.hide();
    const v = this.views;
    v.eventModal.hide();
    v.dealModal.hide();
    v.marketModal.hide();
    v.tilePreview.close();
    v.skillTarget.close();
    v.skillHand.hide();
    v.closingBanner.hide();
  }

  render() {
    const { state, session, views } = this;
    toggle($('spectator-banner'), !state.isInRoom());

    this.renderHud();
    this.renderCenter();
    views.board.render();
    views.skillHand.render();

    views.eventModal.render();
    views.dealModal.render();
    views.marketModal.render();
    views.tilePreview.render();
    views.skillTarget.render();
    views.closingBanner.render();
  }

  // ---------- แถบผู้เล่นด้านบน ----------
  renderHud() {
    const { state, session } = this;
    const players = state.players();
    const turnId = state.currentPlayer()?.id;
    const isHost = state.isHost();

    $('players-status-bar').innerHTML = players.map(p => {
      const owned = state.ownedCharsOf(p.id).map(cid => {
        const c = getChar(cid);
        if (!c) return '';
        const stopped = state.isCharStopped(cid, p.id);
        return `<span class="${stopped ? 'stopped' : ''}" title="${esc(c.name)}${stopped ? ' (ถูก Stop)' : ''}">${c.emoji}</span>`;
      }).join('') || '<span class="text-slate-500 text-[11px]">ไม่มีอาชีพ</span>';

      const kick = isHost && p.id !== session.playerId
        ? `<button type="button" data-kick="${esc(p.id)}" title="เชิญออกจากห้อง" class="absolute top-1 right-1 w-5 h-5 rounded-full bg-rose-500/20 hover:bg-rose-500/40 text-rose-300 text-[10px] font-bold leading-none">✕</button>`
        : '';

      return `
        <div class="player-card ${p.id === turnId ? 'turn' : ''}" style="--c:${esc(p.color)}">
          ${kick}
          <div class="flex items-center gap-1.5 pr-5">
            <span class="text-lg leading-none">${esc(p.emoji)}</span>
            <span class="text-xs font-bold text-white truncate">${esc(p.name)}</span>
            ${state.data.hostId === p.id ? '<span class="text-[11px]" title="หัวหน้าห้อง">👑</span>' : ''}
          </div>
          ${p.id === session.playerId
            ? `<div class="text-sm font-extrabold text-emerald-400 mt-0.5">${formatMoney(p.money)}</div>`
            : '<div class="text-sm font-extrabold text-slate-500 mt-0.5" title="เงินของผู้เล่นอื่นถูกซ่อนไว้">฿ ???</div>'}
          <div class="flex items-center justify-between mt-0.5 text-sm">
            <span class="flex gap-0.5">${owned}</span>
            <span class="text-[11px] text-indigo-300 font-bold" title="การ์ดสกิลบนมือ">🃏${state.handOf(p.id).length}/${MAX_HAND_SIZE}</span>
          </div>
          ${p.id === session.playerId ? '<div class="text-[10px] text-amber-300 font-semibold">คุณ</div>' : ''}
        </div>`;
    }).join('');
  }

  // ---------- กลางกระดาน: ความคืบหน้า / เทิร์น / ลูกเต๋า ----------
  renderCenter() {
    const { state, session } = this;
    const tiles = state.tiles;
    const cleared = tiles.filter(t => t.cleared).length;
    const total = tiles.length || 36;
    const uncleared = total - cleared;

    $('progress-text').textContent = `${cleared} / ${total}`;
    $('progress-bar').style.width = `${Math.round((cleared / total) * 100)}%`;

    // เตือนอีเวนต์พิเศษช่วงท้ายเกม (เหลือ 2-6 ช่อง ทอยเลขต่ำแล้วจบเกมทันที)
    const warn = $('endgame-warning-banner');
    if (uncleared >= 2 && uncleared <= 6) {
      const dangerMax = 7 - uncleared;
      warn.textContent = `⚠️ เหลือ ${uncleared} ช่อง! ทอยได้ 1${dangerMax > 1 ? `–${dangerMax}` : ''} = จบเกมทันที`;
      toggle(warn, true);
    } else if (uncleared === 1) {
      warn.textContent = '🏁 ช่องสุดท้าย! เดินตรงไปเคลียร์เพื่อจบเกม';
      toggle(warn, true);
    } else {
      toggle(warn, false);
    }

    // ป้ายเทิร์น
    const cur = state.currentPlayer();
    let badge = cur ? `${esc(cur.emoji)} ตาของ ${esc(cur.name)}${cur.id === session.playerId ? ' (คุณ)' : ''}` : '—';
    if (state.hasPendingEvent()) {
      const ownerId = state.data.eventOwnerId || cur?.id;
      const owner = state.playerById(ownerId);
      badge = `⚡ ${esc(owner?.name || '...')} กำลังจัดการอีเวนต์ #${state.pendingEventTile + 1}`;
      const missingIds = state.missingEventChars();
      const missing = missingIds.map(cid => getChar(cid)?.emoji || '').join('');
      const offerCount = missingIds.reduce((n, cid) => n + state.proxyOffersFor(cid).length, 0);
      badge += missing ? ` · ขาด ${missing}${offerCount ? ` · 🎭×${offerCount}` : ''}`
        : state.closingInfo() ? ' · ⏳ กำลังนับถอยหลังเคลียร์' : ' · ครบแล้ว ✅';
    }
    $('current-turn-badge').innerHTML = badge;

    this.syncDice();

    const rolling = state.data?.lastDice === 'rolling';
    $('roll-dice-btn').disabled = !(state.isMyTurn() && !state.hasPendingEvent() && !rolling && !session.isRolling);
    $('market-count-badge').textContent = String(state.marketChars().length);
  }

  /** ลูกเต๋าของทุกคนต้องตรงกัน: อ่านผลและสถานะ "กำลังทอย" จาก lastDice ในห้อง */
  syncDice() {
    const last = this.state.data?.lastDice;
    const rolling = last === 'rolling';
    const cube = $('dice-cube');
    const shadow = $('dice-shadow');
    const label = $('dice-result-label');

    cube.classList.toggle('rolling', rolling);
    shadow.classList.toggle('rolling', rolling);

    if (rolling) {
      label.textContent = 'กำลังทอย...';
      return;
    }
    const m = /\((\d)\)/.exec(last || '');
    if (m) {
      setDice3DFace(Number(m[1]));
      label.textContent = `ทอยได้ ${m[1]}`;
    } else {
      label.textContent = 'พร้อมทอย';
    }
  }
}
