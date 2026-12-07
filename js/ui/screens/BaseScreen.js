import { BaseView } from '../BaseView.js';

/** คลาสแม่ของหน้าจอหลัก: enter() = แสดงพร้อมวาดข้อมูล, hide() = ซ่อน */
export class BaseScreen extends BaseView {
  constructor(ctx, elementId) {
    super(ctx);
    this.el = document.getElementById(elementId);
  }

  enter() {
    this.el.classList.remove('hidden');
    this.render();
  }

  hide() {
    this.el.classList.add('hidden');
  }

  render() {}
}
