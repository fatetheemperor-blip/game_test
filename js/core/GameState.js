import { CHARACTERS } from '../models/characters/index.js';

/**
 * ตัวห่อข้อมูลห้อง (snapshot ล่าสุดจาก Firebase) พร้อมเมธอดอ่านข้อมูลที่ใช้บ่อย
 * ใช้ร่วมกันทั้ง Actions และ Views ผ่าน ctx.state
 */
export class GameState {
  constructor(session) {
    this.session = session;
    this.data = null;
  }

  update(data) {
    this.data = data;
  }

  get ready() { return Boolean(this.data); }
  get phase() { return this.data?.phase; }
  get tiles() { return this.data?.tiles || []; }
  get myId() { return this.session.playerId; }

  // ---- ผู้เล่น ----
  players(stateObj = this.data) {
    if (!stateObj || !stateObj.players) return [];
    return Object.values(stateObj.players).sort((a, b) => (a.joinedAt || 0) - (b.joinedAt || 0));
  }

  playerById(playerId) {
    return this.data?.players?.[playerId] || null;
  }

  me() {
    return this.playerById(this.myId);
  }

  currentPlayer() {
    const players = this.players();
    if (players.length === 0) return null;
    const idx = (this.data?.currentTurnIndex || 0) % players.length;
    return players[idx];
  }

  isMyTurn() {
    const cur = this.currentPlayer();
    return Boolean(cur && cur.id === this.myId && this.data?.phase === 'playing');
  }

  isHost() { return Boolean(this.data && this.data.hostId === this.myId); }
  isInRoom() { return Boolean(this.data?.players?.[this.myId]); }
  isBanned() { return Boolean(this.data?.bannedIds?.[this.myId]); }

  // ---- ตัวละคร / ตลาด ----
  ownedCharsOf(playerId) {
    const owners = this.data?.charOwners || {};
    return Object.keys(owners).filter(cid => owners[cid] === playerId);
  }

  charOwnerPlayer(charId) {
    const ownerId = this.data?.charOwners?.[charId];
    return ownerId ? this.playerById(ownerId) : null;
  }

  marketChars() {
    const owners = this.data?.charOwners || {};
    return CHARACTERS.filter(c => !owners[c.id]);
  }

  marketPrice(charId) {
    const price = this.data?.marketPrices?.[charId];
    return typeof price === 'number' ? price : 1500;
  }

  // ---- อีเวนต์ / ดีล ----
  get pendingEventTile() { return this.data?.pendingEventTile; }

  hasPendingEvent() {
    const t = this.data?.pendingEventTile;
    return t !== null && t !== undefined;
  }

  committedDealPercent() {
    const helpers = this.data?.acceptedHelpers || {};
    return Object.values(helpers).reduce((sum, h) => sum + Number(h.percent || 0), 0);
  }
}
