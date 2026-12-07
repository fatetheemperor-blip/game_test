import { BaseActions } from './BaseActions.js';
import { getChar } from '../models/characters/index.js';
import { formatMoney } from '../utils/helpers.js';
import { currentPlayerOf } from '../core/turnLogic.js';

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
    if (!char) return;
    const myId = this.session.playerId;
    let paid = 0;

    try {
      const { committed, errMsg } = await this.tx((room, fail) => {
        paid = 0;
        if (room.phase !== 'playing') return fail('ตอนนี้ยังซื้อตัวละครไม่ได้');
        // ตรวจเทิร์นและราคาจากข้อมูลห้องล่าสุด ไม่เชื่อค่าจากฝั่ง client
        if (currentPlayerOf(room)?.id !== myId) return fail('ซื้อตัวละครได้เฉพาะในเทิร์นของคุณเท่านั้น');
        const player = room.players?.[myId];
        if (!player) return fail('ไม่พบข้อมูลผู้เล่นของคุณในห้อง');
        if (room.charOwners?.[charId]) return fail('การ์ดใบนี้ถูกซื้อไปแล้ว');

        const rawPrice = Number(room.marketPrices?.[charId]);
        const price = Number.isFinite(rawPrice) ? rawPrice : 1500; // ค่าเริ่มต้นเดียวกับ GameState.marketPrice
        if ((player.money || 0) < price) return fail(`เงินไม่พอ (ต้องการ ${formatMoney(price)})`);

        player.money = (player.money || 0) - price;
        if (!room.charOwners) room.charOwners = {};
        room.charOwners[charId] = myId;
        paid = price;
        return room;
      });

      if (errMsg) this.toast.show(errMsg, 'warning');
      else if (committed) this.toast.show(`ซื้อ ${char.emoji} ${char.name} สำเร็จ (${formatMoney(paid)})!`, 'success');
      else this.toast.show('ซื้อการ์ดไม่สำเร็จ', 'error');
    } catch (err) {
      console.error('buyCharacterFromMarket error:', err);
      this.toast.show('ซื้อการ์ดไม่สำเร็จ', 'error');
    }
  }
}
