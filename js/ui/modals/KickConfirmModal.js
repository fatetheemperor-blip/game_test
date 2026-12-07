import { Modal } from '../Modal.js';

/** หน้าต่างยืนยันเตะผู้เล่น (เฉพาะ Host) */
export class KickConfirmModal extends Modal {
  constructor(ctx) {
    super(ctx, 'kick-confirm-modal');
  }

  openFor(playerId) {
    if (!this.state.isHost() || playerId === this.session.playerId) return;
    const target = this.state.playerById(playerId);
    if (!target) return;
    this.session.pendingKickPlayerId = playerId;
    this.$('kick-confirm-text').textContent =
      `ต้องการเชิญ ${target.emoji} ${target.name} ออกจากห้องใช่หรือไม่? (การ์ดของผู้เล่นนี้จะถูกคืนเข้าตลาด)`;
    this.show();
  }

  close() {
    this.session.pendingKickPlayerId = null;
    super.close();
  }
}
