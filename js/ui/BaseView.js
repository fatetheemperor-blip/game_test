/**
 * คลาสแม่ของ View ทุกตัว (หน้าจอ / หน้าต่าง)
 * เข้าถึง ctx ผ่าน getter แบบ lazy เพราะ ctx.views ถูกสร้างหลังจาก View แต่ละตัว
 */
export class BaseView {
  constructor(ctx) {
    this.ctx = ctx;
  }

  get state() { return this.ctx.state; }
  get session() { return this.ctx.session; }
  get repo() { return this.ctx.repo; }
  get toast() { return this.ctx.toast; }
  get views() { return this.ctx.views; }
}
