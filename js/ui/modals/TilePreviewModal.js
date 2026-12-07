import { BaseView } from '../BaseView.js';
import { getChar } from '../../models/characters/index.js';
import { $, esc, formatMoney } from '../../utils/helpers.js';

/** ดูรายละเอียดช่องบนกระดาน (แตะช่องใดก็ได้) */
export class TilePreviewModal extends BaseView {
  constructor(ctx) {
    super(ctx);
    this.el = $('tile-preview-modal');
    this.idx = null;
  }

  openFor(idx) {
    if (!this.state.tiles[idx]) return;
    this.idx = idx;
    this.render();
  }

  close() {
    this.idx = null;
    this.el.classList.add('hidden');
  }

  render() {
    if (this.idx === null) return;
    const { state, session } = this;
    const tile = state.tiles[this.idx];
    if (!tile) { this.close(); return; }
    const idx = this.idx;
    this.el.classList.remove('hidden');

    $('preview-tile-num').textContent = `ช่อง #${idx + 1}`;
    $('preview-tile-title').textContent = tile.title;
    $('preview-tile-desc').textContent = tile.desc;
    $('preview-tile-reward').textContent = formatMoney(tile.reward);

    const status = $('preview-tile-status');
    const pending = state.hasPendingEvent() && state.pendingEventTile === idx;
    if (tile.cleared) {
      status.textContent = '✅ เคลียร์แล้ว';
      status.className = 'px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-500/20 border border-emerald-400/40 text-emerald-300';
    } else if (pending) {
      status.textContent = '⚡ กำลังดำเนินอยู่';
      status.className = 'px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-500/20 border border-amber-400/40 text-amber-300';
    } else {
      status.textContent = '⏳ ยังไม่เคลียร์';
      status.className = 'px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-700 border border-slate-500 text-slate-300';
    }

    // ตัวละครที่ต้องใช้ + ใครถืออยู่
    $('preview-tile-reqs').innerHTML = (tile.requiredChars || []).map(cid => {
      const ch = getChar(cid);
      if (!ch) return '';
      const owner = state.charOwnerPlayer(cid);
      const who = owner
        ? `${esc(owner.emoji)} ${esc(owner.name)}${owner.id === session.playerId ? ' (คุณ)' : ''}`
        : 'ในตลาด';
      return `
        <div class="flex items-center justify-between rounded-xl bg-slate-900/70 border border-slate-700 px-3 py-1.5">
          <span class="text-sm font-bold text-white">${ch.emoji} ${esc(ch.name)}</span>
          <span class="text-[11px] ${owner ? 'text-amber-300' : 'text-slate-400'}">${who}</span>
        </div>`;
    }).join('');

    // ผู้เล่นที่ยืนอยู่ในช่องนี้
    const here = state.players().filter(p => (p.position || 0) === idx);
    $('preview-tile-players-wrap').classList.toggle('hidden', here.length === 0);
    $('preview-tile-players').innerHTML = here.map(p =>
      `<span class="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold text-white border" style="border-color:${esc(p.color)};background:rgba(15,23,42,.8)">${esc(p.emoji)} ${esc(p.name)}</span>`
    ).join('');
  }
}
