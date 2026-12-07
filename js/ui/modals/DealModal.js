import { BaseView } from '../BaseView.js';
import { getChar } from '../../models/characters/index.js';
import { $, formatMoney } from '../../utils/helpers.js';

/** หน้าต่างที่เด้งหาเพื่อนเมื่อมีคนขอดีลด้วยอาชีพที่เราถืออยู่ */
export class DealModal extends BaseView {
  constructor(ctx) {
    super(ctx);
    this.el = $('deal-modal');
  }

  hide() {
    this.el.classList.add('hidden');
  }

  render() {
    const { state, session } = this;
    const deal = state.data?.activeDeal;
    const show = Boolean(deal) && deal.targetPlayerId === session.playerId &&
      state.phase === 'playing' && state.isInRoom() && state.hasPendingEvent();
    if (!show) {
      this.hide();
      return;
    }
    const tile = state.tiles[state.pendingEventTile];
    const ch = getChar(deal.charId);

    const place = `ช่อง #${state.pendingEventTile + 1} "${tile?.title || ''}"`;
    $('deal-incoming-desc').textContent = deal.viaProxy
      ? `${deal.fromPlayerName || 'เพื่อน'} ขอดีลกับคุณที่วางการ์ดตัวแทนเสนอไว้ เพื่อเคลียร์${place}`
      : `${deal.fromPlayerName || 'เพื่อน'} ขอยืมตัวละครของคุณเพื่อเคลียร์${place}`;
    $('deal-incoming-char').textContent = ch ? `${deal.viaProxy ? '🎭 ตัวแทน ' : ''}${ch.emoji} ${ch.name}` : deal.charId;
    $('deal-incoming-share').textContent = formatMoney(Number(deal.amount || 0));
    this.el.classList.remove('hidden');
  }
}
