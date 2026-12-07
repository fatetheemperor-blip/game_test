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

  /**
   * รัน transaction บนห้อง โดยให้ builder(room, fail) แก้ room แล้วคืน room
   *  - เรียก `return fail('ข้อความ')` เพื่อยกเลิกพร้อมบอกเหตุผล
   *  - คืน { committed, errMsg } โดย committed เป็น true เฉพาะเมื่อ builder ทำสำเร็จจริง
   *    (กัน toast "สำเร็จ" ทั้งที่ไม่ได้เปลี่ยนอะไร)
   */
  async tx(builder) {
    let errMsg = null;
    let applied = false;
    const fail = (msg) => { errMsg = msg; return undefined; };

    const result = await this.repo.transaction((room) => {
      errMsg = null;
      applied = false;
      if (!room) return room;
      const out = builder(room, fail);
      applied = out !== undefined;
      return out;
    });

    return { committed: Boolean(result?.committed) && applied && !errMsg, errMsg };
  }
}
