import { View } from './View.js';

/** คลาสแม่ของหน้าต่างป๊อปอัป (modal) ทุกตัว */
export class Modal extends View {
  open() {
    this.show();
    this.render();
  }

  close() {
    this.hide();
  }

  /** วาดใหม่เฉพาะตอนที่หน้าต่างเปิดอยู่ (ใช้ตอนข้อมูลห้องเปลี่ยน) */
  renderIfOpen() {
    if (!this.isHidden) this.render();
  }
}
