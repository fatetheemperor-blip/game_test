/**
 * คลาสแม่ของ Actions ทุกกลุ่ม
 * เก็บ ctx (repo, state, session, toast, render) ให้คลาสลูกใช้ร่วมกัน
 */
export class BaseActions {
  constructor(ctx) {
    this.ctx = ctx;
  }

  get repo() { return this.ctx.repo; }
  get state() { return this.ctx.state; }
  get session() { return this.ctx.session; }
  get toast() { return this.ctx.toast; }

  /** สั่งวาดหน้าจอใหม่ */
  render() { this.ctx.render(); }

  /** คืนเมธอดทั้งหมดที่ HTML (onclick="...") เรียกใช้ผ่าน window */
  globals() { return {}; }
}
