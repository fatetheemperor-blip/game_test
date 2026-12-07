/**
 * คลาสแม่ของ UI ทุกส่วน (หน้าจอ, หน้าต่างโมดอล, กระดาน)
 * ผูกกับ element หนึ่งตัวด้วย id และมีเมธอดพื้นฐาน show/hide/render
 */
export class View {
  constructor(ctx, rootId) {
    this.ctx = ctx;
    this.rootId = rootId;
  }

  get root() { return document.getElementById(this.rootId); }
  get state() { return this.ctx.state; }
  get session() { return this.ctx.session; }

  $(id) { return document.getElementById(id); }

  show() { this.root.classList.remove('hidden'); }
  hide() { this.root.classList.add('hidden'); }
  get isHidden() { return this.root.classList.contains('hidden'); }

  /** คลาสลูก override เพื่อวาดเนื้อหาของตัวเอง */
  render() {}
}
