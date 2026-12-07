import { View } from './View.js';

/** คลาสแม่ของ "หน้าจอเต็ม" (banned, join, lobby, game, gameover) */
export class Screen extends View {
  /** แสดงหน้าจอนี้แล้ววาดเนื้อหา */
  enter() {
    this.show();
    this.render();
  }
}
