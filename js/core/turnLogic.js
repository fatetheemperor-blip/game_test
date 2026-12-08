import { generateRandomMarketPrices } from './roomFactory.js';

/**
 * ฟังก์ชันช่วยที่ทำงานกับ "ข้อมูลห้องดิบ" (room) ภายใน transaction
 * ใช้ร่วมกันโดย Actions ทุกกลุ่ม เพื่อให้กติกาตรงกันและตรวจสอบสิทธิ์จากข้อมูลล่าสุดบนเซิร์ฟเวอร์
 * (ไม่พึ่ง state ฝั่ง client ที่อาจเก่า)
 */

export function sortedPlayers(room) {
  return Object.values(room?.players || {}).sort((a, b) => (a.joinedAt || 0) - (b.joinedAt || 0));
}

export function currentPlayerOf(room) {
  const ps = sortedPlayers(room);
  if (ps.length === 0) return null;
  return ps[(room.currentTurnIndex || 0) % ps.length];
}

export function hasPendingEventIn(room) {
  return room.pendingEventTile !== null && room.pendingEventTile !== undefined;
}

/** เจ้าของอีเวนต์ปัจจุบัน (เปลี่ยนได้ด้วยการ์ดแย่งดีล) */
export function eventOwnerIdOf(room) {
  return room.eventOwnerId || currentPlayerOf(room)?.id || null;
}

/** ผลรวมเงิน (฿) ที่เจ้าของอีเวนต์ตกลงจะแบ่งให้เพื่อนไว้แล้ว */
export function committedAmountIn(room) {
  return Object.values(room.acceptedHelpers || {}).reduce((sum, h) => sum + Number(h.amount || 0), 0);
}

/** เจ้าของอีเวนต์ต้องเหลือเงินอย่างน้อย 5% ของรางวัลเสมอ → ยอดแบ่งรวมทุกดีลสูงสุด 95% ของรางวัล */
export const DEAL_MAX_TOTAL_PERCENT = 95;
export function maxDealTotal(reward) {
  return Math.floor((Number(reward) || 0) * DEAL_MAX_TOTAL_PERCENT / 100);
}

export function isCharStoppedIn(room, charId, playerId) {
  return room.stoppedChars?.[charId]?.targetPlayerId === playerId;
}

/** การ์ดบนมือเป็น array ใหม่เสมอ (Firebase อาจคืนค่าเป็น null/object) */
export function handIn(room, playerId) {
  const h = room.playerHands?.[playerId];
  if (Array.isArray(h)) return h.slice();
  return h ? Object.values(h) : [];
}

export function setHandIn(room, playerId, hand) {
  if (!room.playerHands) room.playerHands = {};
  room.playerHands[playerId] = hand;
}

/** ข้อเสนอลงการ์ดตัวแทนของผู้เล่นสำหรับอาชีพนี้ (การ์ดถูกใช้ไปแล้วตั้งแต่ตอนวาง) คืน null ถ้าไม่มี */
export function validProxyOfferIn(room, charId, playerId) {
  const offer = room.proxyOffers?.[charId]?.[playerId];
  return offer && room.players?.[playerId] ? offer : null;
}

/**
 * เพื่อนที่ตกลงดีลไว้ยังใช้ได้อยู่หรือไม่
 *  - ดีลด้วยตัวละคร: ต้องยังถืออาชีพนั้นและไม่โดน Stop
 *  - ดีลด้วยการ์ดตัวแทน (viaProxy): การ์ดถูกใช้ไปแล้ว แค่ต้องยังอยู่ในห้อง
 */
export function isValidHelperIn(room, charId) {
  const h = room.acceptedHelpers?.[charId];
  if (!h || !room.players?.[h.helperId]) return false;
  if (h.viaProxy) return true;
  return room.charOwners?.[charId] === h.helperId && !isCharStoppedIn(room, charId, h.helperId);
}

/** อาชีพที่อีเวนต์ปัจจุบันยังขาดอยู่ (มองจากเจ้าของอีเวนต์) — ว่าง = ครบแล้ว */
export function missingCharsIn(room, ownerId) {
  const tile = room.tiles?.[room.pendingEventTile];
  return (tile?.requiredChars || []).filter(cid => {
    const hasPermanent = room.charOwners?.[cid] === ownerId && !isCharStoppedIn(room, cid, ownerId);
    return !(hasPermanent || isValidHelperIn(room, cid) || room.usedProxyChars?.[cid]);
  });
}

/**
 * ต้องมีช่วงนับถอยหลังก่อนเคลียร์อีเวนต์หรือไม่
 * = มีผู้เล่นคนอื่นอยู่ในห้อง (ที่อาจถือ Stop / แย่งดีล) ถ้าเล่นคนเดียวก็เคลียร์ทันที
 */
export function closingCountdownRequired(room, ownerId) {
  return sortedPlayers(room).some(p => p.id !== ownerId);
}

/** ยกเลิกการนับถอยหลัง (คืน true ถ้าเดิมกำลังนับอยู่) */
export function cancelClosingIn(room) {
  const wasClosing = Boolean(room.closing);
  room.closing = null;
  return wasClosing;
}

/** ล้างสถานะของอีเวนต์ที่กำลังเปิดอยู่ */
export function clearEventState(room) {
  room.pendingEventTile = null;
  room.eventOwnerId = null;
  room.acceptedHelpers = {};
  room.activeDeal = null;
  room.usedProxyChars = {};
  room.proxyOffers = {};
  room.stoppedChars = {};
  room.closing = null;
}

/** ปิดอีเวนต์ + เปลี่ยนเทิร์น + สุ่มราคาตลาดใหม่ (หรือจบเกมถ้าเคลียร์ครบทุกช่อง) */
export function advanceTurn(room) {
  const ps = sortedPlayers(room);
  const tiles = room.tiles || [];
  clearEventState(room);

  if (tiles.length > 0 && tiles.every(t => t.cleared)) {
    room.phase = 'gameover';
    room.gameOverReason = { type: 'all_cleared' };
    return;
  }
  if (ps.length > 0) {
    room.currentTurnIndex = ((room.currentTurnIndex || 0) + 1) % ps.length;
  }
  room.marketPrices = generateRandomMarketPrices();
}

/**
 * นำผู้เล่นออกจากห้อง (ใช้ทั้งตอนเตะและตอนออกเอง) โดยดูแลสถานะที่เกี่ยวข้องให้ครบ:
 *  - ลบผู้เล่น/ตัวละคร/การ์ดบนมือ/ดีลที่เกี่ยวข้อง
 *  - ปรับ currentTurnIndex ให้ยังชี้ถูกคน
 *  - ถ้าผู้ถูกนำออกเป็นเจ้าของอีเวนต์ที่เปิดอยู่ ให้ปิดอีเวนต์ (กันเกมค้าง)
 *  - ถ้าเป็น Host ให้โอน Host ให้คนที่เหลือ
 */
export function removePlayerFromRoom(room, targetId) {
  const before = sortedPlayers(room);
  const curPos = before.length > 0 ? (room.currentTurnIndex || 0) % before.length : 0;
  const removedIdx = before.findIndex(p => p.id === targetId);
  const ownerId = hasPendingEventIn(room) ? eventOwnerIdOf(room) : null;

  if (room.players) delete room.players[targetId];
  if (room.playerHands) delete room.playerHands[targetId];
  if (room.charOwners) {
    Object.keys(room.charOwners).forEach(cid => {
      if (room.charOwners[cid] === targetId) delete room.charOwners[cid];
    });
  }
  if (room.acceptedHelpers) {
    Object.keys(room.acceptedHelpers).forEach(cid => {
      if (room.acceptedHelpers[cid]?.helperId === targetId) delete room.acceptedHelpers[cid];
    });
  }
  if (room.proxyOffers) {
    Object.keys(room.proxyOffers).forEach(cid => {
      if (room.proxyOffers[cid]) delete room.proxyOffers[cid][targetId];
    });
  }
  if (room.stoppedChars) {
    Object.keys(room.stoppedChars).forEach(cid => {
      if (room.stoppedChars[cid]?.targetPlayerId === targetId) delete room.stoppedChars[cid];
    });
  }
  if (room.activeDeal &&
      (room.activeDeal.fromPlayerId === targetId || room.activeDeal.targetPlayerId === targetId)) {
    room.activeDeal = null;
  }
  // มีคนหายไปกลางอีเวนต์ = สถานะครบ/ไม่ครบอาจเปลี่ยน ให้ยกเลิกการนับถอยหลัง (เจ้าของกดเริ่มใหม่ได้)
  cancelClosingIn(room);

  const remaining = sortedPlayers(room);
  const n = remaining.length;

  let idx = curPos;
  if (removedIdx !== -1 && removedIdx < curPos) idx = curPos - 1;
  if (ownerId === targetId) {
    clearEventState(room);
    // ถ้าคนที่หายไปไม่ใช่คนถือเทิร์น (เช่นถูกแย่งดีลมา) ให้ข้ามตาคนทอยไปด้วย
    if (removedIdx !== curPos) idx += 1;
  }
  room.currentTurnIndex = n > 0 ? ((idx % n) + n) % n : 0;

  if (room.hostId === targetId) {
    room.hostId = n > 0 ? remaining[0].id : null;
  }
}
