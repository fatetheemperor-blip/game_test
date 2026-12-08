import { CHARACTERS } from '../models/characters/index.js';
import { CHAR_PRICE_MIN, CHAR_PRICE_MAX, CHAR_PRICE_STEP } from '../config/constants.js';

export function createEmptyRoomData() {
  return {
    phase: 'lobby',
    hostId: null,
    players: {},
    charOwners: {},
    marketPrices: {},
    bannedIds: {},
    tiles: [],
    currentTurnIndex: 0,
    lastDice: '🎲',
    pendingEventTile: null,
    acceptedHelpers: {},
    activeDeal: null,
    gameOverReason: null,

    playerHands: {},      // { [playerId]: [{ uid, type, charId? }, ...] }
    eventOwnerId: null,   // ID ผู้มีสิทธิ์จัดการอีเวนต์/ดีลปัจจุบัน (เปลี่ยนได้ด้วยการ์ด "แย่งดีล")
    proxyOffers: {},      // { [charId]: { [playerId]: { cardUid, playerName } } } ผู้เล่นที่วางการ์ดตัวแทนเสนอช่วยในอีเวนต์นี้
    usedProxyChars: {},   // { [charId]: { usedBy, usedByName } } การ์ดตัวแทนที่ใช้ในอีเวนต์นี้ (ใช้แล้วทิ้ง)
    stoppedChars: {},     // { [charId]: { targetPlayerId, byPlayerName } } อาชีพถาวรที่โดน Stop ในอีเวนต์นี้
    closing: null,        // { byPlayerId, startedAt, endsAt } ช่วงนับถอยหลังก่อนเคลียร์อีเวนต์ (null = ไม่ได้นับ) — Stop/แย่งดีลยกเลิกได้
    lastSkillLog: null    // { text, timestamp } ไว้เด้ง Toast แจ้งเตือนทุกคนเมื่อมีคนใช้การ์ด
  };
}

// สุ่มราคาตัวละครทั้งหมดในช่วง ฿1,000 - ฿2,000 (ขั้นละ ฿100) สำหรับแต่ละตา
export function generateRandomMarketPrices() {
  const prices = {};
  const steps = Math.floor((CHAR_PRICE_MAX - CHAR_PRICE_MIN) / CHAR_PRICE_STEP) + 1;
  CHARACTERS.forEach(c => {
    prices[c.id] = CHAR_PRICE_MIN + Math.floor(Math.random() * steps) * CHAR_PRICE_STEP;
  });
  return prices;
}
