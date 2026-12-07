import { Screen } from '../Screen.js';

/** หน้ากรอกชื่อเข้าห้อง / เลือกโหมดผู้ชมเมื่อเกมเริ่มไปแล้ว */
export class JoinScreen extends Screen {
  constructor(ctx) {
    super(ctx, 'join-screen');
  }

  render() {
    const inputEl = this.$('join-nickname-input');
    if (!inputEl.value && this.session.savedName) {
      inputEl.value = this.session.savedName;
    }

    const isLobby = this.state.phase === 'lobby';
    this.$('join-form-box').classList.toggle('hidden', !isLobby);
    this.$('join-spectator-box').classList.toggle('hidden', isLobby);
  }
}
