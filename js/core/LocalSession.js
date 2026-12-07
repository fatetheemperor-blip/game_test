import { STORAGE_KEYS } from '../config/constants.js';

/** สถานะที่อยู่เฉพาะในเครื่องของผู้เล่นคนนี้ (ไม่ส่งขึ้น Firebase) */
export class LocalSession {
  constructor() {
    let id = localStorage.getItem(STORAGE_KEYS.playerId);
    if (!id) {
      id = 'p_' + Math.random().toString(36).slice(2, 11);
      localStorage.setItem(STORAGE_KEYS.playerId, id);
    }
    this.playerId = id;
    this.savedName = localStorage.getItem(STORAGE_KEYS.playerName) || '';

    this.isSpectator = false;
    this.isRolling = false;
    this.pendingKickPlayerId = null;
    this.pendingDealCharId = null;
    this.pendingDealPlayerId = null;
    this.pendingDealViaCard = false; // true = ดีลนี้ขอใช้ "การ์ดตัวแทน" ที่เพื่อนวางเสนอไว้
    this.nicknameDebounceTimer = null;
  }

  saveName(name) {
    this.savedName = name;
    localStorage.setItem(STORAGE_KEYS.playerName, name);
  }
}
