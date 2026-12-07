import { BaseActions } from './BaseActions.js';
import { getChar } from '../models/characters/index.js';
import { formatMoney } from '../utils/helpers.js';

/** ซื้อตัวละครจากตลาด */
export class MarketActions extends BaseActions {
  globals() {
    return {
      buyCharacterFromMarket: (id) => this.buyCharacterFromMarket(id)
    };
  }

  async buyCharacterFromMarket(charId) {
    if (!this.state.isMyTurn()) {
      this.toast.show('ซื้อตัวละครได้เฉพาะในเทิร์นของคุณเท่านั้น', 'warning');
      return;
    }
    const char = getChar(charId);
    const price = this.state.marketPrice(charId);
    if (!char) return;
    const myId = this.session.playerId;

    try {
      let errorMsg = null;
      await this.repo.transaction((room) => {
        if (!room || room.phase !== 'playing') return room;
        const player = room.players?.[myId];
        if (!player) return room;
        if (room.charOwners && room.charOwners[charId]) {
          errorMsg = 'การ์ดใบนี้ถูกซื้อไปแล้ว';
          return;
        }
        if ((player.money || 0) < price) {
          errorMsg = `เงินไม่พอ (ต้องการ ${formatMoney(price)})`;
          return;
        }
        player.money = (player.money || 0) - price;
        if (!room.charOwners) room.charOwners = {};
        room.charOwners[charId] = myId;
        return room;
      });

      if (errorMsg) {
        this.toast.show(errorMsg, 'warning');
      } else {
        this.toast.show(`ซื้อ ${char.emoji} ${char.name} สำเร็จ (${formatMoney(price)})!`, 'success');
      }
    } catch (err) {
      console.error('buyCharacterFromMarket error:', err);
      this.toast.show('ซื้อการ์ดไม่สำเร็จ', 'error');
    }
  }
}
