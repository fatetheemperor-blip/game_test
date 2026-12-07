/**
 * คลาสแม่ของตัวละครทุกตัว
 * ตัวละครแต่ละอาชีพ (Engineer, Banker, ...) สืบทอดจากคลาสนี้ด้วย `extends`
 * และส่งข้อมูลของตัวเองเข้ามาทาง super({...})
 */
export class Character {
  constructor({
    id, name, roleEn, emoji, trait, price,
    color, borderGradient, cardBg,
    badgeBg, badgeBorder, textAccent, svg
  }) {
    this.id = id;
    this.name = name;
    this.roleEn = roleEn;
    this.emoji = emoji;
    this.trait = trait;
    this.price = price;
    this.color = color;
    this.borderGradient = borderGradient;
    this.cardBg = cardBg;
    this.badgeBg = badgeBg;
    this.badgeBorder = badgeBorder;
    this.textAccent = textAccent;
    this.svg = svg;
  }

  /** ข้อความสั้นสำหรับแสดงผล เช่น "🛠️ วิศวกร" */
  get label() {
    return `${this.emoji} ${this.name}`;
  }
}
