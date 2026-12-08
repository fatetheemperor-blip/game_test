import { BaseActions } from './BaseActions.js';
import {
  eventOwnerIdOf, hasPendingEventIn, committedAmountIn, isCharStoppedIn,
  isValidHelperIn, validProxyOfferIn, maxDealTotal
} from '../core/turnLogic.js';
import { formatMoney } from '../utils/helpers.js';

// ส่วนแบ่งขั้นต่ำต่อดีล (฿) — เจ้าของอีเวนต์ต้องเหลืออย่างน้อย 5% ของรางวัลเสมอ (ดู maxDealTotal)
const MIN_AMOUNT = 1;

/**
 * ระบบดีลข้ามเครื่อง: ส่ง/ยกเลิก/ตอบรับข้อเสนอ
 * (ส่วน UI ของกล่องเลือกเปอร์เซ็นต์อยู่ที่ EventModal)
 * ตรวจสิทธิ์และเงื่อนไขทั้งหมดใน transaction จากข้อมูลห้องล่าสุด
 */
export class DealActions extends BaseActions {
  globals() {
    return {
      sendDealOffer: () => this.sendDealOffer(),
      cancelDealOffer: () => this.cancelDealOffer(),
      respondToDeal: (accepted) => this.respondToDeal(accepted)
    };
  }

  async sendDealOffer() {
    const s = this.session;
    // ใช้ isEventOwner (ไม่ใช่ isMyTurn) เพื่อรองรับการ์ดแย่งดีล
    if (!this.state.isEventOwner() || !s.pendingDealCharId || !s.pendingDealPlayerId) return;

    const myId = s.playerId;
    const myName = this.state.me()?.name || 'ผู้เล่น';
    const charId = s.pendingDealCharId;
    const targetId = s.pendingDealPlayerId;
    const viaProxy = Boolean(s.pendingDealViaCard); // true = ขอดีลกับผู้ที่วางการ์ดตัวแทนเสนอไว้
    // จำนวนเงินที่เจ้าของอีเวนต์พิมพ์เอง (฿) ต้องเป็นจำนวนเต็มตั้งแต่ ฿1 ขึ้นไป
    const raw = Number(String(document.getElementById('deal-offer-amount').value).replace(/,/g, '').trim());
    if (!Number.isFinite(raw) || raw < MIN_AMOUNT) {
      this.toast.show(`กรุณาใส่จำนวนเงินที่จะแบ่งให้เพื่อน (ตั้งแต่ ${formatMoney(MIN_AMOUNT)} ขึ้นไป)`, 'warning');
      return;
    }
    const amount = Math.floor(raw);

    try {
      const { committed, errMsg } = await this.tx((room, fail) => {
        if (room.phase !== 'playing' || !hasPendingEventIn(room) || eventOwnerIdOf(room) !== myId) {
          return fail('ตอนนี้คุณไม่มีสิทธิ์เสนอดีล');
        }
        if (room.closing) return fail('กำลังนับถอยหลังปิดอีเวนต์อยู่ เสนอดีลเพิ่มไม่ได้แล้ว');
        if (room.activeDeal) return fail('มีข้อเสนอดีลค้างอยู่ กรุณายกเลิกข้อเสนอเดิมก่อน');

        const tile = room.tiles?.[room.pendingEventTile];
        if (!tile?.requiredChars?.includes(charId)) return fail('อีเวนต์นี้ไม่ได้ต้องการอาชีพนี้');
        if (!targetId || targetId === myId || !room.players?.[targetId]) return fail('ไม่พบเพื่อนที่จะเสนอดีล');
        if (viaProxy) {
          if (!validProxyOfferIn(room, charId, targetId)) return fail('เพื่อนคนนี้ไม่ได้วางการ์ดตัวแทนเสนอไว้แล้ว');
          if (room.charOwners?.[charId] === myId && !isCharStoppedIn(room, charId, myId)) {
            return fail('คุณมีอาชีพนี้อยู่แล้ว ไม่ต้องใช้การ์ดตัวแทน');
          }
        } else {
          if (room.charOwners?.[charId] !== targetId) return fail('เพื่อนคนนี้ไม่ได้ถืออาชีพนี้แล้ว');
          if (isCharStoppedIn(room, charId, targetId)) return fail('อาชีพนี้ถูกการ์ด Stop หยุดอยู่');
        }
        if (isValidHelperIn(room, charId)) return fail('อาชีพนี้มีเพื่อนตกลงดีลไว้แล้ว');
        const maxTotal = maxDealTotal(tile.reward);
        if (committedAmountIn(room) + amount > maxTotal) {
          const left = Math.max(0, maxTotal - committedAmountIn(room));
          return fail(`ส่วนแบ่งรวมทุกดีลต้องไม่เกิน ${formatMoney(maxTotal)} (เหลือเสนอได้อีก ${formatMoney(left)})`);
        }

        room.activeDeal = {
          fromPlayerId: myId,
          fromPlayerName: myName,
          targetPlayerId: targetId,
          charId,
          amount,
          status: 'pending',
          ...(viaProxy ? { viaProxy: true } : {})
        };
        return room;
      });

      if (errMsg) {
        this.toast.show(errMsg, 'warning');
      } else if (committed) {
        document.getElementById('deal-offer-box').classList.add('hidden');
        this.toast.show('ส่งข้อเสนอดีลให้เพื่อนแล้ว!', 'info');
      } else {
        this.toast.show('ส่งข้อเสนอไม่สำเร็จ', 'error');
      }
    } catch (err) {
      console.error('sendDealOffer error:', err);
      this.toast.show('ส่งข้อเสนอไม่สำเร็จ', 'error');
    }
  }

  async cancelDealOffer() {
    if (!this.state.isEventOwner()) return;
    const myId = this.session.playerId;
    try {
      const { committed } = await this.tx((room) => {
        if (!room.activeDeal || room.activeDeal.fromPlayerId !== myId) return room; // ไม่มีอะไรต้องยกเลิก
        room.activeDeal = null;
        return room;
      });
      if (committed) this.toast.show('ยกเลิกข้อเสนอดีลแล้ว', 'info');
    } catch (err) {
      console.error('cancelDealOffer error:', err);
    }
  }

  async respondToDeal(accepted) {
    const myId = this.session.playerId;
    if (this.state.data?.activeDeal?.targetPlayerId !== myId) return;
    const myName = this.state.me()?.name || 'เพื่อน';
    let invalidReason = null;

    try {
      const { committed, errMsg } = await this.tx((room, fail) => {
        invalidReason = null;
        // ใช้ข้อมูลดีลจากห้องล่าสุดเท่านั้น (ไม่ใช้ค่าที่อ่านไว้ฝั่ง client)
        const deal = room.activeDeal;
        if (!deal || deal.targetPlayerId !== myId) return fail('ข้อเสนอดีลนี้ไม่มีอยู่แล้ว');

        if (accepted) {
          const reason = this.dealInvalidReason(room, deal, myId);
          if (reason) {
            room.activeDeal = null; // ข้อเสนอใช้ไม่ได้แล้ว ล้างทิ้ง
            invalidReason = reason;
            return room;
          }
          if (!room.acceptedHelpers) room.acceptedHelpers = {};
          room.acceptedHelpers[deal.charId] = {
            helperId: myId,
            helperName: myName,
            amount: deal.amount,
            ...(deal.viaProxy ? { viaProxy: true } : {})
          };
        }
        room.activeDeal = null;
        return room;
      });

      if (errMsg) {
        this.toast.show(errMsg, 'warning');
      } else if (!committed) {
        this.toast.show('ตอบรับดีลไม่สำเร็จ', 'error');
      } else if (invalidReason) {
        this.toast.show(invalidReason, 'warning');
      } else {
        this.toast.show(accepted ? 'คุณตอบตกลงดีลเรียบร้อย!' : 'คุณปฏิเสธข้อเสนอดีลแล้ว', accepted ? 'success' : 'info');
      }
    } catch (err) {
      console.error('respondToDeal error:', err);
    }
  }

  /** เหตุผลที่ดีลนี้ตอบรับไม่ได้แล้ว (คืน null ถ้ายังใช้ได้) */
  dealInvalidReason(room, deal, myId) {
    if (room.phase !== 'playing' || !hasPendingEventIn(room)) return 'อีเวนต์นี้จบไปแล้ว ข้อเสนอดีลถูกยกเลิก';
    if (deal.viaProxy) {
      if (!validProxyOfferIn(room, deal.charId, myId)) return 'ข้อเสนอการ์ดตัวแทนของคุณไม่อยู่แล้ว ข้อเสนอดีลถูกยกเลิก';
      const ownerId = eventOwnerIdOf(room);
      if (room.charOwners?.[deal.charId] === ownerId && !isCharStoppedIn(room, deal.charId, ownerId)) {
        return 'เจ้าของอีเวนต์มีอาชีพนี้เองแล้ว ข้อเสนอดีลถูกยกเลิก';
      }
    } else {
      if (room.charOwners?.[deal.charId] !== myId) return 'คุณไม่ได้ถืออาชีพนี้แล้ว ข้อเสนอดีลถูกยกเลิก';
      if (isCharStoppedIn(room, deal.charId, myId)) return 'อาชีพของคุณถูก Stop อยู่ ข้อเสนอดีลถูกยกเลิก';
    }
    if (isValidHelperIn(room, deal.charId)) return 'อาชีพนี้มีคนตกลงดีลไปแล้ว ข้อเสนอดีลถูกยกเลิก';
    const tile = room.tiles?.[room.pendingEventTile];
    if (committedAmountIn(room) + Number(deal.amount || 0) > maxDealTotal(tile?.reward)) {
      return 'ส่วนแบ่งรวมเกินกำหนด ข้อเสนอดีลถูกยกเลิก';
    }
    return null;
  }
}
