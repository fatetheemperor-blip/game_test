export const PLAYER_COLORS = ['#38bdf8', '#f59e0b', '#a855f7', '#10b981', '#f43f5e', '#fb923c'];
export const PLAYER_EMOJIS = ['🦊', '🐼', '🦁', '🐸', '🐙', '🦄'];

export const TOTAL_TILES = 36;
export const MAX_PLAYERS = 6;
export const STARTING_MONEY = 500;

export const CHAR_PRICE_MIN = 1000;
export const CHAR_PRICE_MAX = 2000;
export const CHAR_PRICE_STEP = 100;

export const STORAGE_KEYS = {
  playerId: 'deal_dice_player_id',
  playerName: 'deal_dice_player_name'
};

export const STARTING_HAND_SIZE = 5; // เริ่มเกมแจกคนละ 5 ใบ
export const MAX_HAND_SIZE = 10;     // ถือได้สูงสุด 10 ใบ (ครบ 10 ใบล็อกไม่ให้จั่ว)
export const DRAW_CARD_COUNT = 2;    // เลือกจั่วแทนดีลได้ครั้งละ 2 ใบ
export const STEAL_STAFF_REQUIRED = 3; // ต้องใช้การ์ดขโมยพนักงาน 3 ใบ

// เวลานับถอยหลัง (มิลลิวินาที) ก่อนเจ้าของอีเวนต์เคลียร์อีเวนต์ได้จริง
// ระหว่างนี้ทุกคนยังใช้การ์ด Stop / แย่งดีล ขัดได้ — ปรับตัวเลขตรงนี้ที่เดียว (เช่น 8000 = 8 วินาที)
export const CLOSING_COUNTDOWN_MS = 10000;
