import { BaseActions } from './BaseActions.js';
import { SKILL_CARDS, drawRandomSkillCards } from '../data/skillCards.js';
import { MAX_HAND_SIZE, DRAW_CARD_COUNT, STEAL_STAFF_REQUIRED } from '../config/constants.js';
import {
  advanceTurn, eventOwnerIdOf, hasPendingEventIn, handIn, setHandIn, isCharStoppedIn,
  isValidHelperIn, cancelClosingIn
} from '../core/turnLogic.js';

const CLOSING_LOCK_MSG = 'กำลังนับถอยหลังปิดอีเวนต์อยู่ ตอนนี้ใช้ได้เฉพาะการ์ด Stop / แย่งดีล';

/**
 * การ์ดสกิลทุกใบทำงานเป็น transaction: ตรวจสิทธิ์/เงื่อนไขจากข้อมูลห้องล่าสุดบนเซิร์ฟเวอร์
 * ถ้าเงื่อนไขไม่ผ่านจะไม่เสียการ์ด และแจ้งเหตุผลให้ผู้เล่นทราบ
 */
export class SkillCardActions extends BaseActions {
  globals() {
    return {
      chooseDrawCardsInsteadOfDeal: () => this.chooseDrawCardsInsteadOfDeal(),
      useProxyCard: (cardUid) => this.useProxyCard(cardUid),
      offerProxyCard: (cardUid) => this.offerProxyCard(cardUid),
      // kind: 'char' = หยุดอาชีพถาวรของผู้เล่น (ค่าเริ่มต้น) | 'proxy' = ทำลายการ์ดตัวแทนที่วางอยู่บนโต๊ะ
      useStopCard: (cardUid, charId, targetPlayerId, kind) => this.useStopCard(cardUid, charId, targetPlayerId, kind),
      useHijackCard: (cardUid) => this.useHijackCard(cardUid),
      useStealStaffCards: (targetPlayerId, stealMode, targetValue) =>
        this.useStealStaffCards(targetPlayerId, stealMode, targetValue)
    };
  }

  /** แจ้งผลหลัง transaction: มีเหตุผลก็แจ้งเหตุผล, ไม่ commit เฉยๆ ก็แจ้งให้ลองใหม่ */
  report({ committed, errMsg }) {
    if (errMsg) this.toast.show(errMsg, 'warning');
    else if (!committed) this.toast.show('ทำรายการไม่สำเร็จ กรุณาลองใหม่', 'warning');
    return committed;
  }

  // 1) ตัวเลือกหลังทอยเต๋า: จั่วการ์ด 2 ใบแทนการดีล (ล็อกเมื่อครบ 10 ใบ)
  async chooseDrawCardsInsteadOfDeal() {
    if (!this.state.isEventOwner()) return;
    const myId = this.session.playerId;
    const myName = this.state.me()?.name || 'ผู้เล่น';
    let drawn = 0;

    try {
      const res = await this.tx((room, fail) => {
        drawn = 0;
        if (room.phase !== 'playing' || !hasPendingEventIn(room) || eventOwnerIdOf(room) !== myId) {
          return fail('ตอนนี้คุณไม่มีสิทธิ์จั่วการ์ด');
        }
        const hand = handIn(room, myId);
        if (hand.length >= MAX_HAND_SIZE) {
          return fail(`การ์ดเต็ม ${MAX_HAND_SIZE} ใบแล้ว! ตานี้ต้องทำการดีลเท่านั้น`);
        }
        const want = Math.min(DRAW_CARD_COUNT, MAX_HAND_SIZE - hand.length);
        const newCards = drawRandomSkillCards(want, room); // จั่วจากกอง 60 ใบ (การ์ดที่ใช้แล้วกลับเข้ากองแล้ว)
        if (newCards.length === 0) {
          return fail('กองการ์ดหมดแล้ว! รอให้มีคนใช้การ์ดก่อน ตานี้ต้องทำการดีลแทน');
        }
        drawn = newCards.length;
        setHandIn(room, myId, [...hand, ...newCards]);

        // ปิดอีเวนต์ + เปลี่ยนเทิร์น + สุ่มราคาตลาดใหม่ (เหมือนการข้ามเทิร์นปกติ)
        advanceTurn(room);
        room.lastSkillLog = { text: `🃏 ${myName} เลือกจั่วการ์ดสกิล ${drawn} ใบ`, timestamp: Date.now() };
        return room;
      });
      if (this.report(res)) this.toast.show(`จั่วการ์ดสกิลได้ ${drawn} ใบ`, 'success');
    } catch (err) {
      console.error('chooseDrawCardsInsteadOfDeal error:', err);
      this.toast.show('จั่วการ์ดไม่สำเร็จ', 'error');
    }
  }

  // 2) ใช้การ์ดตัวแทนอาชีพ "ของเจ้าของอีเวนต์เอง": ใช้แล้วเสียการ์ดทันที อาชีพนั้นครบโดยไม่ต้องแบ่งเงิน
  //    (ถ้าเป็นการ์ดของเพื่อน ให้ใช้ offerProxyCard แทน)
  async useProxyCard(cardUid) {
    const myId = this.session.playerId;
    const myName = this.state.me()?.name || 'ผู้เล่น';

    try {
      this.report(await this.tx((room, fail) => {
        if (room.phase !== 'playing' || !hasPendingEventIn(room)) {
          return fail('ใช้การ์ดตัวแทนได้เมื่อมีอีเวนต์กำลังเปิดอยู่เท่านั้น');
        }
        if (room.closing) return fail(CLOSING_LOCK_MSG);
        if (!room.players?.[myId]) return fail('คุณไม่ได้อยู่ในเกมนี้');
        const ownerId = eventOwnerIdOf(room);
        if (ownerId !== myId) return fail('ใช้การ์ดตัวแทนตรงๆ ได้เฉพาะเจ้าของอีเวนต์ (เพื่อนให้ใช้ "วางเสนอ")');
        const hand = handIn(room, myId);
        const idx = hand.findIndex(c => c.uid === cardUid);
        if (idx === -1) return fail('ไม่พบการ์ดใบนี้ในมือ');

        const def = SKILL_CARDS[hand[idx].type];
        if (!def || def.category !== 'proxy') return fail('การ์ดใบนี้ไม่ใช่การ์ดตัวแทน');

        const tile = room.tiles?.[room.pendingEventTile];
        if (!tile?.requiredChars?.includes(def.charId)) return fail('อีเวนต์นี้ไม่ได้ต้องการอาชีพนี้');

        // กันเผาการ์ดทิ้งโดยไม่จำเป็น: อาชีพนี้ครบอยู่แล้วหรือไม่ (ดูจากฝั่งเจ้าของอีเวนต์)
        const hasPermanent = room.charOwners?.[def.charId] === ownerId && !isCharStoppedIn(room, def.charId, ownerId);
        if (hasPermanent) return fail('คุณมีอาชีพนี้อยู่แล้ว ไม่ต้องใช้การ์ดตัวแทน');
        if (room.usedProxyChars?.[def.charId]) return fail('อาชีพนี้ถูกเติมด้วยการ์ดตัวแทนแล้ว');
        if (isValidHelperIn(room, def.charId)) return fail('อาชีพนี้มีเพื่อนตกลงดีลไว้แล้ว');

        hand.splice(idx, 1);
        setHandIn(room, myId, hand);

        if (!room.usedProxyChars) room.usedProxyChars = {};
        room.usedProxyChars[def.charId] = { usedBy: myId, usedByName: myName };
        room.lastSkillLog = { text: `🎭 ${myName} ใช้การ์ด "${def.name}" เข้าช่วยในอีเวนต์นี้!`, timestamp: Date.now() };
        return room;
      }));
    } catch (err) {
      console.error('useProxyCard error:', err);
      this.toast.show('ใช้การ์ดไม่สำเร็จ', 'error');
    }
  }

  // 2.1) เพื่อน "วางการ์ดตัวแทนเสนอช่วย" อีเวนต์ของเจ้าของ
  //      การ์ดถูกใช้ไปทันทีที่วาง (ไม่ว่าเจ้าของจะเลือกขอดีลกับเราหรือไม่ และไม่ว่าเราจะตอบรับดีลหรือไม่) ถอนคืนไม่ได้
  //      หลายคนวางพร้อมกันได้ เจ้าของจะคุยนอกเกมแล้วเลือกขอดีล (DealActions) กับคนที่ต้องการ
  async offerProxyCard(cardUid) {
    const myId = this.session.playerId;
    const myName = this.state.me()?.name || 'ผู้เล่น';

    try {
      this.report(await this.tx((room, fail) => {
        if (room.phase !== 'playing' || !hasPendingEventIn(room)) {
          return fail('วางการ์ดเสนอช่วยได้เมื่อมีอีเวนต์กำลังเปิดอยู่เท่านั้น');
        }
        if (room.closing) return fail(CLOSING_LOCK_MSG);
        if (!room.players?.[myId]) return fail('คุณไม่ได้อยู่ในเกมนี้');
        const ownerId = eventOwnerIdOf(room);
        if (ownerId === myId) return fail('คุณเป็นเจ้าของอีเวนต์ ใช้การ์ดตัวแทนของตัวเองได้เลย');

        const hand = handIn(room, myId);
        const idx = hand.findIndex(c => c.uid === cardUid);
        if (idx === -1) return fail('ไม่พบการ์ดใบนี้ในมือ');
        const def = SKILL_CARDS[hand[idx].type];
        if (!def || def.category !== 'proxy') return fail('การ์ดใบนี้ไม่ใช่การ์ดตัวแทน');

        const charId = def.charId;
        const tile = room.tiles?.[room.pendingEventTile];
        if (!tile?.requiredChars?.includes(charId)) return fail('อีเวนต์นี้ไม่ได้ต้องการอาชีพนี้');
        if (room.charOwners?.[charId] === ownerId && !isCharStoppedIn(room, charId, ownerId)) {
          return fail('เจ้าของอีเวนต์มีอาชีพนี้อยู่แล้ว');
        }
        if (room.usedProxyChars?.[charId]) return fail('อาชีพนี้ถูกเติมด้วยการ์ดตัวแทนแล้ว');
        if (isValidHelperIn(room, charId)) return fail('อาชีพนี้มีเพื่อนตกลงดีลไว้แล้ว');
        if (room.proxyOffers?.[charId]?.[myId]) return fail('คุณวางการ์ดอาชีพนี้เสนอไปแล้ว');

        // ใช้การ์ดทันที
        hand.splice(idx, 1);
        setHandIn(room, myId, hand);

        if (!room.proxyOffers) room.proxyOffers = {};
        if (!room.proxyOffers[charId]) room.proxyOffers[charId] = {};
        room.proxyOffers[charId][myId] = { playerName: myName, cardType: def.type };

        const ownerName = room.players[ownerId]?.name || 'เจ้าของอีเวนต์';
        room.lastSkillLog = { text: `🎭 ${myName} วางการ์ด "${def.name}" เสนอช่วย ${ownerName}`, timestamp: Date.now() };
        return room;
      }));
    } catch (err) {
      console.error('offerProxyCard error:', err);
      this.toast.show('วางการ์ดไม่สำเร็จ', 'error');
    }
  }

  // 3) การ์ด Stop ใช้ได้ทุกเมื่อที่มีอีเวนต์ (รวมถึงช่วงนับถอยหลังก่อนเคลียร์ — Stop สำเร็จจะยกเลิกการนับ)
  //    kind = 'char'  : หยุดอาชีพถาวรของผู้เล่นเป้าหมาย (อาชีพนั้นช่วยดีลไม่ได้ในตานี้)
  //    kind = 'proxy' : ทำลายการ์ดตัวแทนของเป้าหมายที่วางอยู่บนโต๊ะ (ข้อเสนอที่วางไว้ หรือที่เจ้าของอีเวนต์ใช้เอง)
  //                     การ์ดตัวแทนนั้นหายไปเลย ไม่คืนให้ใคร (เจ้าของการ์ดเสียไปแล้วตั้งแต่ตอนวาง) แต่วางใบใหม่ซ้ำได้
  async useStopCard(cardUid, charId, targetPlayerId, kind = 'char') {
    const myId = this.session.playerId;
    const myName = this.state.me()?.name || 'ผู้เล่น';

    try {
      this.report(await this.tx((room, fail) => {
        if (room.phase !== 'playing' || !hasPendingEventIn(room)) {
          return fail('ใช้การ์ด Stop ได้เมื่อมีอีเวนต์กำลังเปิดอยู่เท่านั้น');
        }
        if (kind !== 'char' && kind !== 'proxy') return fail('รูปแบบการ Stop ไม่ถูกต้อง');
        if (!targetPlayerId || targetPlayerId === myId) return fail('ไม่สามารถ Stop ตัวเองได้');
        if (!room.players?.[targetPlayerId]) return fail('ไม่พบผู้เล่นเป้าหมาย');
        if (kind === 'char' && room.charOwners?.[charId] !== targetPlayerId) return fail('เป้าหมายไม่ได้ถืออาชีพนี้');

        const tile = room.tiles?.[room.pendingEventTile];
        if (!tile?.requiredChars?.includes(charId)) return fail('อีเวนต์นี้ไม่ได้ต้องการอาชีพนี้');

        if (kind === 'proxy') {
          const hasOffer = Boolean(room.proxyOffers?.[charId]?.[targetPlayerId]);
          const hasUsed = room.usedProxyChars?.[charId]?.usedBy === targetPlayerId;
          if (!hasOffer && !hasUsed) return fail('ไม่พบการ์ดตัวแทนของเป้าหมายในอีเวนต์นี้');
        } else if (room.stoppedChars?.[charId]) {
          return fail('อาชีพนี้ถูก Stop ไปแล้ว');
        }

        const hand = handIn(room, myId);
        const idx = hand.findIndex(c => c.uid === cardUid && c.type === 'stop');
        if (idx === -1) return fail('ไม่พบการ์ด Stop');
        hand.splice(idx, 1);
        setHandIn(room, myId, hand);

        const targetName = room.players[targetPlayerId].name || 'ผู้เล่น';
        const helper = room.acceptedHelpers?.[charId];
        const deal = room.activeDeal;
        let text;

        if (kind === 'proxy') {
          // ทำลายการ์ดตัวแทน + ยกเลิกดีลที่ผูกกับการ์ดใบนั้น
          if (room.proxyOffers?.[charId]) delete room.proxyOffers[charId][targetPlayerId];
          if (room.usedProxyChars?.[charId]?.usedBy === targetPlayerId) delete room.usedProxyChars[charId];
          if (helper && helper.helperId === targetPlayerId && helper.viaProxy) delete room.acceptedHelpers[charId];
          if (deal && deal.charId === charId && deal.targetPlayerId === targetPlayerId && deal.viaProxy) room.activeDeal = null;
          text = `🛑 ${myName} ใช้การ์ด Stop ทำลายการ์ดตัวแทนของ ${targetName}!`;
        } else {
          if (!room.stoppedChars) room.stoppedChars = {};
          room.stoppedChars[charId] = { targetPlayerId, byPlayerName: myName };
          // ถ้าเป้าหมายเคยตกลงดีลด้วย "ตัวละคร" นี้ไว้แล้ว ให้ยกเลิกสิทธิ์ช่วยนั้นออก
          // (ดีลที่ใช้การ์ดตัวแทนไม่เกี่ยวกับตัวละครถาวร จึงไม่ถูกกระทบ)
          if (helper && helper.helperId === targetPlayerId && !helper.viaProxy) delete room.acceptedHelpers[charId];
          if (deal && deal.charId === charId && deal.targetPlayerId === targetPlayerId && !deal.viaProxy) room.activeDeal = null;
          text = `🛑 ${myName} ใช้การ์ด Stop หยุดอาชีพของ ${targetName}!`;
        }

        // Stop สำเร็จ = ขัดจังหวะ ยกเลิกการนับถอยหลังปิดอีเวนต์ (ถ้ามี)
        if (cancelClosingIn(room)) text += ' — ยกเลิกการนับถอยหลัง';
        room.lastSkillLog = { text, timestamp: Date.now() };
        return room;
      }));
    } catch (err) {
      console.error('useStopCard error:', err);
      this.toast.show('ใช้การ์ดไม่สำเร็จ', 'error');
    }
  }

  // 4) การ์ดแย่งดีล: ย้ายสิทธิ์อีเวนต์ปัจจุบันมาเป็นของผู้ใช้การ์ดทันที (ใช้ซ้อนกันได้)
  async useHijackCard(cardUid) {
    const myId = this.session.playerId;
    const myName = this.state.me()?.name || 'ผู้เล่น';

    try {
      this.report(await this.tx((room, fail) => {
        if (room.phase !== 'playing' || !hasPendingEventIn(room)) {
          return fail('ใช้การ์ดแย่งดีลได้เมื่อมีอีเวนต์กำลังดำเนินอยู่เท่านั้น');
        }
        if (!room.players?.[myId]) return fail('คุณไม่ได้อยู่ในเกมนี้');
        if (eventOwnerIdOf(room) === myId) return fail('คุณเป็นเจ้าของอีเวนต์นี้อยู่แล้ว');

        const hand = handIn(room, myId);
        const idx = hand.findIndex(c => c.uid === cardUid && c.type === 'hijack');
        if (idx === -1) return fail('ไม่พบการ์ดแย่งดีล');
        hand.splice(idx, 1);
        setHandIn(room, myId, hand);

        // เปลี่ยนเจ้าของอีเวนต์ และล้างดีลเดิมที่ค้างอยู่
        room.eventOwnerId = myId;
        room.acceptedHelpers = {};
        room.proxyOffers = {};
        room.activeDeal = null;
        cancelClosingIn(room); // เจ้าของเปลี่ยน → การนับถอยหลังของเจ้าของเดิมเป็นโมฆะ
        room.lastSkillLog = { text: `⚡ ${myName} ใช้การ์ดแย่งดีล! ยึดอีเวนต์นี้ไปครองทันที!`, timestamp: Date.now() };
        return room;
      }));
    } catch (err) {
      console.error('useHijackCard error:', err);
      this.toast.show('ใช้การ์ดไม่สำเร็จ', 'error');
    }
  }

  // 5) การ์ดขโมยพนักงาน (ใช้พร้อมกัน 3 ใบ): ขโมยตัวละครถาวร หรือ การ์ดตัวแทนจากมืออีกคน
  // stealMode = 'permanent' (targetValue = charId) | 'proxy' (targetValue = targetCardUid)
  async useStealStaffCards(targetPlayerId, stealMode, targetValue) {
    const myId = this.session.playerId;
    const myName = this.state.me()?.name || 'ผู้เล่น';

    try {
      this.report(await this.tx((room, fail) => {
        if (room.phase !== 'playing') return fail('ใช้การ์ดได้เฉพาะระหว่างเล่นเกม');
        if (!room.players?.[myId]) return fail('คุณไม่ได้อยู่ในเกมนี้');
        if (stealMode !== 'permanent' && stealMode !== 'proxy') return fail('รูปแบบการขโมยไม่ถูกต้อง');
        if (!targetPlayerId || targetPlayerId === myId) return fail('ไม่สามารถขโมยจากตัวเองได้');
        if (!room.players[targetPlayerId]) return fail('ไม่พบผู้เล่นเป้าหมาย');

        const myHand = handIn(room, myId);
        if (myHand.filter(c => c.type === 'steal_staff').length < STEAL_STAFF_REQUIRED) {
          return fail(`ต้องมีการ์ดขโมยพนักงานครบ ${STEAL_STAFF_REQUIRED} ใบ!`);
        }

        let stolenCard = null;
        let closingCancelled = false;
        if (stealMode === 'permanent') {
          if (room.charOwners?.[targetValue] !== targetPlayerId) return fail('เป้าหมายไม่ได้ถือตัวละครนี้แล้ว');
          room.charOwners[targetValue] = myId;

          // เพื่อนที่เคยตกลงช่วยด้วย "ตัวละคร" นี้ ไม่ได้เป็นเจ้าของแล้ว ให้ถอนออก (ดีลที่ใช้การ์ดตัวแทนไม่เกี่ยว)
          const helper = room.acceptedHelpers?.[targetValue];
          if (helper && helper.helperId === targetPlayerId && !helper.viaProxy) {
            delete room.acceptedHelpers[targetValue];
          }
          const deal = room.activeDeal;
          if (deal && deal.charId === targetValue && deal.targetPlayerId === targetPlayerId && !deal.viaProxy) {
            room.activeDeal = null;
          }
          // ผู้ถือตัวละครเปลี่ยนมือกลางอีเวนต์ → ยกเลิกการนับถอยหลัง
          closingCancelled = cancelClosingIn(room);
        } else {
          const targetHand = handIn(room, targetPlayerId);
          const tIdx = targetHand.findIndex(c => c.uid === targetValue && SKILL_CARDS[c.type]?.category === 'proxy');
          if (tIdx === -1) return fail('ไม่พบการ์ดตัวแทนใบนี้ในมือเป้าหมาย');
          [stolenCard] = targetHand.splice(tIdx, 1);
          setHandIn(room, targetPlayerId, targetHand);
        }

        // หักการ์ดขโมยพนักงานออก 3 ใบ แล้วใส่การ์ดที่ขโมยมา (ถ้ามี)
        let removed = 0;
        const rest = myHand.filter(c => {
          if (c.type === 'steal_staff' && removed < STEAL_STAFF_REQUIRED) { removed++; return false; }
          return true;
        });
        if (stolenCard) rest.push(stolenCard);
        setHandIn(room, myId, rest);

        const targetName = room.players[targetPlayerId].name || 'ผู้เล่น';
        room.lastSkillLog = {
          text: `🕵️ ${myName} ใช้การ์ดขโมยพนักงาน ${STEAL_STAFF_REQUIRED} ใบ ขโมย${stealMode === 'permanent' ? 'ตัวละครถาวร' : 'การ์ดตัวแทน'}จาก ${targetName}!${closingCancelled ? ' — ยกเลิกการนับถอยหลัง' : ''}`,
          timestamp: Date.now()
        };
        return room;
      }));
    } catch (err) {
      console.error('useStealStaffCards error:', err);
      this.toast.show('ใช้การ์ดไม่สำเร็จ', 'error');
    }
  }
}
