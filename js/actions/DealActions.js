import { BaseActions } from './BaseActions.js';

/**
 * ระบบดีลข้ามเครื่อง: ส่ง/ยกเลิก/ตอบรับข้อเสนอ
 * (ส่วน UI ของกล่องเลือกเปอร์เซ็นต์อยู่ที่ EventModal)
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
    if (!this.state.isMyTurn() || !s.pendingDealCharId || !s.pendingDealPlayerId) return;
    const me = this.state.me();
    const percent = Number(document.getElementById('deal-offer-slider').value || 20);

    try {
      await this.repo.update({
        activeDeal: {
          fromPlayerId: s.playerId,
          fromPlayerName: me?.name || 'ผู้เล่น',
          targetPlayerId: s.pendingDealPlayerId,
          charId: s.pendingDealCharId,
          percent,
          status: 'pending'
        }
      });
      document.getElementById('deal-offer-box').classList.add('hidden');
      this.toast.show('ส่งข้อเสนอดีลให้เพื่อนแล้ว!', 'info');
    } catch (err) {
      console.error('sendDealOffer error:', err);
      this.toast.show('ส่งข้อเสนอไม่สำเร็จ', 'error');
    }
  }

  async cancelDealOffer() {
    if (!this.state.isMyTurn()) return;
    try {
      await this.repo.update({ activeDeal: null });
      this.toast.show('ยกเลิกข้อเสนอดีลแล้ว', 'info');
    } catch (err) {
      console.error('cancelDealOffer error:', err);
    }
  }

  async respondToDeal(accepted) {
    const deal = this.state.data?.activeDeal;
    const myId = this.session.playerId;
    if (!deal || deal.targetPlayerId !== myId) return;
    const me = this.state.me();

    try {
      await this.repo.transaction((room) => {
        if (!room || !room.activeDeal || room.activeDeal.targetPlayerId !== myId) return room;
        if (accepted) {
          if (!room.acceptedHelpers) room.acceptedHelpers = {};
          room.acceptedHelpers[deal.charId] = {
            helperId: myId,
            helperName: me?.name || 'เพื่อน',
            percent: deal.percent
          };
        }
        room.activeDeal = null;
        return room;
      });
      this.toast.show(accepted ? 'คุณตอบตกลงดีลเรียบร้อย!' : 'คุณปฏิเสธข้อเสนอดีลแล้ว', accepted ? 'success' : 'info');
    } catch (err) {
      console.error('respondToDeal error:', err);
    }
  }
}
