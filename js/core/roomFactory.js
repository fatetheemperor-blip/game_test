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
    gameOverReason: null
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
