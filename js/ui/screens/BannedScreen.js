import { Screen } from '../Screen.js';

/** หน้าจอแจ้งเตือนเมื่อถูกเตะออกจากห้อง (เนื้อหาเป็น HTML คงที่ ไม่ต้องวาดเพิ่ม) */
export class BannedScreen extends Screen {
  constructor(ctx) {
    super(ctx, 'banned-screen');
  }
}
