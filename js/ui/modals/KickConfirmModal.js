import { BaseView } from '../BaseView.js';
import { $ } from '../../utils/helpers.js';

/** ยืนยันการเชิญผู้เล่นออกจากห้อง (Host) */
export class KickConfirmModal extends BaseView {
  constructor(ctx) {
    super(ctx);
    this.el = $('kick-confirm-modal');
  }

  openFor(playerId) {
    const p = this.state.playerById(playerId);
    if (!p || !this.state.isHost()) return;
    this.session.pendingKickPlayerId = playerId;
    $('kick-confirm-text').textContent =
      `ต้องการเชิญ "${p.name}" ออกจากห้องหรือไม่? ผู้เล่นคนนี้จะกลับเข้าห้องไม่ได้จนกว่าจะรีเซ็ตห้อง`;
    this.el.classList.remove('hidden');
  }

  close() {
    this.session.pendingKickPlayerId = null;
    this.el.classList.add('hidden');
  }
}
