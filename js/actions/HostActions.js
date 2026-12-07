import { BaseActions } from './BaseActions.js';
import { createEmptyRoomData } from '../core/roomFactory.js';
import { removePlayerFromRoom } from '../core/turnLogic.js';

/** สิทธิ์ของหัวหน้าห้อง: เตะผู้เล่น / รีเซ็ตห้อง */
export class HostActions extends BaseActions {
  globals() {
    return {
      confirmKickPlayer: () => this.confirmKickPlayer(),
      confirmResetRoom: () => this.confirmResetRoom()
    };
  }

  async confirmKickPlayer() {
    const { kickModal } = this.ctx.views;
    const targetId = this.session.pendingKickPlayerId;
    if (!this.state.isHost() || !targetId) return;
    kickModal.close();

    try {
      await this.repo.transaction((room) => {
        if (!room) return room;
        if (!room.bannedIds) room.bannedIds = {};
        room.bannedIds[targetId] = true;
        // ลบผู้เล่น + ปรับเทิร์น + ปิดอีเวนต์ที่ค้างอยู่ (ถ้าเป็นเจ้าของ) ในที่เดียว
        removePlayerFromRoom(room, targetId);
        return room;
      });
      this.toast.show('เชิญผู้เล่นออกจากห้องแล้ว', 'info');
    } catch (err) {
      console.error('confirmKickPlayer error:', err);
    }
  }

  async confirmResetRoom() {
    if (!this.state.isHost()) return;
    this.ctx.views.resetModal.close();
    try {
      await this.repo.set(createEmptyRoomData());
      this.toast.show('รีเซ็ตห้องเรียบร้อยแล้ว!', 'success');
    } catch (err) {
      console.error('confirmResetRoom error:', err);
      this.toast.show('รีเซ็ตห้องไม่สำเร็จ', 'error');
    }
  }
}
