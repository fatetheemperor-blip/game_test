import { Modal } from '../Modal.js';
import { getChar } from '../../models/characters/index.js';
import { formatMoney } from '../../utils/helpers.js';

/** หน้าต่างดูรายละเอียดช่องบนกระดาน */
export class TilePreviewModal extends Modal {
  constructor(ctx) {
    super(ctx, 'tile-preview-modal');
  }

  openFor(tileIdx) {
    const state = this.state;
    const tile = state.tiles[tileIdx];
    if (!tile) return;

    this.$('preview-tile-num').textContent = `ช่อง #${tileIdx + 1}`;
    const statusEl = this.$('preview-tile-status');
    if (tile.cleared) {
      statusEl.textContent = '✅ เคลียร์แล้ว';
      statusEl.className = 'px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-500/20 border border-emerald-400/40 text-emerald-300';
    } else {
      statusEl.textContent = `👥 ใช้ ${tile.requiredChars?.length || 1} คน`;
      statusEl.className = 'px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-500/20 border border-amber-400/40 text-amber-300';
    }

    this.$('preview-tile-title').textContent = tile.title;
    this.$('preview-tile-desc').textContent = tile.desc;
    this.$('preview-tile-reward').textContent = formatMoney(tile.reward);

    const myId = this.session.playerId;
    this.$('preview-tile-reqs').innerHTML = (tile.requiredChars || []).map(cid => {
      const c = getChar(cid);
      const owner = state.charOwnerPlayer(cid);
      const ownerBadge = owner
        ? (owner.id === myId
            ? `<span class="text-[11px] font-bold text-emerald-300">คุณถืออยู่</span>`
            : `<span class="text-[11px] font-semibold text-indigo-300">${owner.emoji} ${owner.name}</span>`)
        : `<span class="text-[11px] font-semibold text-amber-300">🛒 อยู่ในตลาด (${formatMoney(state.marketPrice(cid))})</span>`;

      return `
        <div class="flex items-center justify-between bg-slate-900/70 border border-slate-700/70 rounded-xl px-3 py-2">
          <div class="flex items-center gap-2">
            <span class="text-xl">${c?.emoji || '❓'}</span>
            <span class="text-xs font-bold text-white">${c?.name || cid}</span>
          </div>
          ${ownerBadge}
        </div>
      `;
    }).join('');

    const playersHere = state.players().filter(p => (p.position || 0) === tileIdx);
    const playersWrap = this.$('preview-tile-players-wrap');
    const playersList = this.$('preview-tile-players');
    if (playersHere.length > 0) {
      playersWrap.classList.remove('hidden');
      playersList.innerHTML = playersHere.map(p => `
        <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold text-slate-950" style="background:${p.color}">
          ${p.emoji} ${p.name}
        </span>
      `).join('');
    } else {
      playersWrap.classList.add('hidden');
    }

    this.show();
  }
}
