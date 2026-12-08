import { CHARACTERS } from '../models/characters/index.js';
import { maxDealTotal, closingCountdownRequired } from './turnLogic.js';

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

  /** เงิน (฿) ที่ตกลงแบ่งให้เพื่อนไว้แล้วในอีเวนต์นี้ */
  committedDealAmount() {
    const helpers = this.data?.acceptedHelpers || {};
    return Object.values(helpers).reduce((sum, h) => sum + Number(h.amount || 0), 0);
  }

  /** ยอดเงินสูงสุดที่ยังเสนอดีลเพิ่มได้ (เจ้าของอีเวนต์ต้องเหลืออย่างน้อย 5% ของรางวัล) */
  maxNewDealAmount() {
    const reward = Number(this.tiles[this.pendingEventTile]?.reward || 0);
    return Math.max(0, maxDealTotal(reward) - this.committedDealAmount());
  }
  // การ์ดบนมือของผู้เล่น
  handOf(playerId) {
    const hand = this.data?.playerHands?.[playerId];
    return Array.isArray(hand) ? hand : [];
  }

  myHand() {
    return this.handOf(this.session.playerId);
  }

  // ตรวจสอบว่าเราเป็นเจ้าของอีเวนต์ปัจจุบันหรือไม่ (รองรับการ์ดแย่งดีล)
  isEventOwner() {
    if (this.phase !== 'playing' || !this.hasPendingEvent()) return false;
    const ownerId = this.data?.eventOwnerId || this.currentPlayer()?.id;
    return ownerId === this.session.playerId;
  }

  /** id ของเจ้าของอีเวนต์ปัจจุบัน (เปลี่ยนได้จากการ์ดแย่งดีล) */
  eventOwnerId() {
    if (!this.hasPendingEvent()) return null;
    return this.data?.eventOwnerId || this.currentPlayer()?.id || null;
  }

  /** เพื่อนที่ตกลงดีลไว้สำหรับอาชีพนี้ ยังใช้ได้อยู่หรือไม่ (ถือตัวละครอยู่ หรือเป็นผู้วางการ์ดตัวแทน) */
  isHelperValid(charId) {
    const d = this.data;
    const h = d?.acceptedHelpers?.[charId];
    if (!h || !this.playerById(h.helperId)) return false;
    if (h.viaProxy) return true;
    return d.charOwners?.[charId] === h.helperId && !this.isCharStopped(charId, h.helperId);
  }

  /** ผู้เล่นที่วางการ์ดตัวแทนเสนอช่วยอาชีพนี้ในอีเวนต์ปัจจุบัน (การ์ดถูกใช้ไปแล้วตั้งแต่ตอนวาง) */
  proxyOffersFor(charId) {
    if (!this.hasPendingEvent()) return [];
    const offers = this.data?.proxyOffers?.[charId] || {};
    return Object.keys(offers)
      .filter(pid => this.playerById(pid))
      .map(pid => ({ playerId: pid, name: this.playerById(pid).name }));
  }

  /** อาชีพนี้ในอีเวนต์ปัจจุบัน "ครบแล้ว" หรือยัง (ตัวเจ้าของเอง / การ์ดตัวแทนของเจ้าของ / เพื่อนที่ตกลงดีล) */
  isEventCharCovered(charId) {
    const d = this.data;
    const ownerId = this.eventOwnerId();
    if (!d || !ownerId) return false;
    if (d.charOwners?.[charId] === ownerId && !this.isCharStopped(charId, ownerId)) return true;
    if (d.usedProxyChars?.[charId]) return true;
    return this.isHelperValid(charId);
  }

  /** รายการ charId ที่อีเวนต์ปัจจุบันยังขาดอยู่ */
  missingEventChars() {
    if (!this.hasPendingEvent()) return [];
    const tile = this.tiles[this.pendingEventTile];
    return (tile?.requiredChars || []).filter(cid => !this.isEventCharCovered(cid));
  }

  /** ข้อมูลการนับถอยหลังก่อนปิดอีเวนต์ { byPlayerId, startedAt, endsAt } หรือ null ถ้าไม่ได้นับอยู่ */
  closingInfo() {
    const c = this.data?.closing;
    if (this.phase !== 'playing' || !this.hasPendingEvent() || !c || !c.endsAt) return null;
    return c;
  }

  /** เคลียร์อีเวนต์ครั้งนี้ต้องผ่านช่วงนับถอยหลังหรือไม่ (มีผู้เล่นคนอื่นในห้อง) */
  closingRequired() {
    const ownerId = this.eventOwnerId();
    return Boolean(this.data && ownerId && closingCountdownRequired(this.data, ownerId));
  }

  // ตรวจสอบว่าอาชีพถาวรของผู้เล่นคนนี้โดน Stop อยู่หรือไม่
  isCharStopped(charId, ownerPlayerId) {
    const stopped = this.data?.stoppedChars?.[charId];
    return Boolean(stopped && stopped.targetPlayerId === ownerPlayerId);
  }
}
