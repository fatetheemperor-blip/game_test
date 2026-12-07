import { Modal } from '../Modal.js';
import { getChar } from '../../models/characters/index.js';
import { formatMoney } from '../../utils/helpers.js';

/** หน้าต่างรับข้อเสนอดีล (แสดงบนจอเพื่อนที่เป็นเจ้าของตัวละคร) */
export class DealModal extends Modal {
  constructor(ctx) {
    super(ctx, 'deal-modal');
  }

  render() {
    const state = this.state;
    const activeDeal = state.data?.activeDeal;

    if (!(activeDeal && activeDeal.status === 'pending' && activeDeal.targetPlayerId === this.session.playerId)) {
      this.hide();
      return;
    }

    const char = getChar(activeDeal.charId);
    const tile = state.tiles[state.pendingEventTile];
    const shareAmount = Math.round(((tile?.reward || 0) * Number(activeDeal.percent || 0)) / 100);

    this.$('deal-incoming-desc').textContent =
      `${activeDeal.fromPlayerName} กำลังทำอีเวนต์ "${tile?.title || ''}" และขอยืมตัวละครของคุณ`;
    this.$('deal-incoming-char').textContent = `${char?.emoji || ''} ${char?.name || ''}`;
    this.$('deal-incoming-share').textContent = `${activeDeal.percent}% (${formatMoney(shareAmount)})`;
    this.show();
  }
}
