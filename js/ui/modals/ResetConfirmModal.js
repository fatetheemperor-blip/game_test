import { Modal } from '../Modal.js';

/** หน้าต่างยืนยันรีเซ็ตห้อง (เฉพาะ Host) */
export class ResetConfirmModal extends Modal {
  constructor(ctx) {
    super(ctx, 'reset-confirm-modal');
  }

  open() {
    if (!this.state.isHost()) return;
    super.open();
  }
}
