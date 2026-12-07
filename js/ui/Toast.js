/** แจ้งเตือนสั้นๆ มุมบนของหน้าจอ (ซ้อนได้สูงสุด 4 อัน) */
export class Toast {
  constructor() {
    this.el = document.getElementById('toast-container');
  }

  /** type: 'success' | 'warning' | 'error' | 'info' */
  show(message, type = 'info', duration = 3200) {
    if (!this.el) return;
    const div = document.createElement('div');
    div.className = `toast ${type}`;
    div.textContent = message; // ใช้ textContent เสมอ กัน HTML จากชื่อผู้เล่น
    this.el.appendChild(div);
    while (this.el.children.length > 4) this.el.firstChild.remove();

    setTimeout(() => {
      div.classList.add('toast-out');
      setTimeout(() => div.remove(), 260);
    }, duration);
  }
}
