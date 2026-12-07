import { BaseScreen } from './BaseScreen.js';
import { MAX_PLAYERS } from '../../config/constants.js';
import { $, toggle } from '../../utils/helpers.js';

/** หน้ากรอกชื่อเข้าห้อง (หรือเลือกเข้าชมถ้าเกมเริ่มไปแล้ว) */
export class JoinScreen extends BaseScreen {
  constructor(ctx) {
    super(ctx, 'join-screen');
    this.prefilled = false;
    $('join-nickname-input').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') window.joinRoom();
    });
  }

  render() {
    const { state, session } = this;
    const inLobby = state.phase === 'lobby';
    const count = state.players().length;

    toggle($('join-form-box'), inLobby);
    toggle($('join-spectator-box'), !inLobby);

    $('join-subtitle').textContent = inLobby
      ? `ตอนนี้มีผู้เล่นในห้อง ${count}/${MAX_PLAYERS} คน — ใส่ชื่อเล่นแล้วกด Login เพื่อเข้าร่วม`
      : 'ห้องนี้กำลังเล่นอยู่';

    // เติมชื่อที่เคยใช้ครั้งก่อนให้ครั้งเดียว (ไม่ทับสิ่งที่ผู้ใช้กำลังพิมพ์)
    const input = $('join-nickname-input');
    if (!this.prefilled && !input.value && session.savedName) {
      input.value = session.savedName;
      this.prefilled = true;
    }
  }
}
