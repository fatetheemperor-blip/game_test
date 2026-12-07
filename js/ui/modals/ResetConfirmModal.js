import { BaseView } from '../BaseView.js';
import { $ } from '../../utils/helpers.js';

/** ยืนยันการรีเซ็ตห้อง (Host) */
export class ResetConfirmModal extends BaseView {
  constructor(ctx) {
    super(ctx);
    this.el = $('reset-confirm-modal');
  }

  open() {
    if (!this.state.isHost()) return;
    this.el.classList.remove('hidden');
  }

  close() {
    this.el.classList.add('hidden');
  }
}
