import { BaseActions } from './BaseActions.js';
import { TileFactory } from '../core/TileFactory.js';
import { generateRandomMarketPrices } from '../core/roomFactory.js';
import { STARTING_MONEY, STARTING_HAND_SIZE, CLOSING_COUNTDOWN_MS } from '../config/constants.js';
import { formatMoney, setDice3DFace } from '../utils/helpers.js';
import { drawRandomSkillCards } from '../data/skillCards.js';
import {
  advanceTurn, eventOwnerIdOf, hasPendingEventIn, isValidHelperIn,
  missingCharsIn, closingCountdownRequired
} from '../core/turnLogic.js';

const DICE_FACES = ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];

/** เริ่มเกม, ทอยลูกเต๋า, เดินหมาก, เคลียร์/ข้ามอีเวนต์, เปลี่ยนเทิร์น */
export class GameActions extends BaseActions {
  globals() {
    return {
      startGame: () => this.startGame(),
      rollDice: () => this.rollDice(),
      completePendingEvent: () => this.completePendingEvent(),
      skipPendingEvent: () => this.skipPendingEvent()
    };
  }

  // ---------- เริ่มเกม ----------
  async startGame() {
    if (!this.state.isHost()) return;
    if (this.state.phase !== 'lobby') return; // กันกดซ้ำแล้วสร้างกระดานใหม่ทับเกมที่กำลังเล่น
    const players = this.state.players();
    if (players.length < 1) {
      this.toast.show('ต้องมีผู้เล่นอย่างน้อย 1 คนเพื่อเริ่มเกม', 'warning');
      return;
    }
    const allPicked = players.every(p => this.state.ownedCharsOf(p.id).length === 1);
    if (!allPicked) {
      this.toast.show('กรุณารอให้ผู้เล่นทุกคนเลือกการ์ดตัวละครให้ครบก่อน', 'warning');
      return;
    }

    const tiles = TileFactory.generate();

    // รีเซ็ตเงิน, ตำแหน่งผู้เล่น และแจกการ์ดสกิลเริ่มต้นคนละ 5 ใบ
    const updatedPlayers = {};
    const playerHands = {};
    players.forEach(p => {
      updatedPlayers[p.id] = { ...p, money: STARTING_MONEY, position: 0 };
      // ส่ง { playerHands } ที่แจกไปแล้วเข้าไป เพื่อไม่ให้แจกเกินจำนวนในกอง 60 ใบ
      playerHands[p.id] = drawRandomSkillCards(STARTING_HAND_SIZE, { playerHands });
    });

    try {
      await this.repo.update({
        phase: 'playing',
        players: updatedPlayers,
        playerHands,
        tiles,
        marketPrices: generateRandomMarketPrices(),
        currentTurnIndex: 0,
        lastDice: '🎲',
        pendingEventTile: null,
        eventOwnerId: null,
        acceptedHelpers: {},
        activeDeal: null,
        usedProxyChars: {},
        proxyOffers: {},
        stoppedChars: {},
        closing: null,
        lastSkillLog: null,
        gameOverReason: null
      });
      this.toast.show('เริ่มเกมแล้ว! แจกการ์ดสกิลคนละ 5 ใบ ทอยลูกเต๋าได้เลย', 'success');
    } catch (err) {
      console.error('startGame error:', err);
      this.toast.show('เริ่มเกมไม่สำเร็จ', 'error');
    }
  }

  // ---------- ทอยลูกเต๋า & เดินหมาก ----------
  async rollDice() {
    if (!this.state.isMyTurn() || this.session.isRolling) return;
    if (this.state.hasPendingEvent()) {
      this.toast.show('กรุณาจัดการอีเวนต์ปัจจุบันให้เสร็จก่อน', 'warning');
      return;
    }

    this.session.isRolling = true;
    const diceCube = document.getElementById('dice-cube');
    const diceShadow = document.getElementById('dice-shadow');
    const diceLabel = document.getElementById('dice-result-label');

    if (diceCube) diceCube.classList.add('rolling');
    if (diceShadow) diceShadow.classList.add('rolling');
    if (diceLabel) diceLabel.textContent = 'กำลังทอย...';

    const rollBtn = document.getElementById('roll-dice-btn');
    if (rollBtn) rollBtn.disabled = true;

    this.repo.update({ lastDice: 'rolling' }).catch(() => {});

    setTimeout(() => {
      this.finishDiceRoll();
    }, 800);
  }

  async finishDiceRoll() {
    const session = this.session;
    const diceCube = document.getElementById('dice-cube');
    const diceShadow = document.getElementById('dice-shadow');
    if (diceCube) diceCube.classList.remove('rolling');
    if (diceShadow) diceShadow.classList.remove('rolling');

    const rolled = Math.floor(Math.random() * 6) + 1;
    const diceFace = DICE_FACES[rolled - 1];
    setDice3DFace(rolled);

    const me = this.state.me();
    const tiles = this.state.tiles;
    if (!me || tiles.length === 0) {
      session.isRolling = false;
      return;
    }

    // ตรวจสอบว่ายังมีช่องที่ยังไม่เคลียร์เหลืออยู่หรือไม่
    const unclearedCount = tiles.filter(t => !t.cleared).length;
    if (unclearedCount === 0) {
      await this.repo.update({ phase: 'gameover', gameOverReason: { type: 'all_cleared' } });
      session.isRolling = false;
      return;
    }

    // อีเวนต์พิเศษช่วงท้ายเกม (เหลือ 2-6 ช่อง):
    // เหลือ 6 ช่อง ทอยได้ 1 จบเกม | เหลือ 5 ช่อง ทอยได้ 1-2 จบเกม | ... | เหลือ 2 ช่อง ทอยได้ 1-5 จบเกม
    if (unclearedCount >= 2 && unclearedCount <= 6) {
      const dangerMax = 7 - unclearedCount;
      if (rolled <= dangerMax) {
        try {
          await this.repo.update({
            phase: 'gameover',
            lastDice: `${diceFace} (${rolled})`,
            pendingEventTile: null,
            eventOwnerId: null,
            acceptedHelpers: {},
            activeDeal: null,
            usedProxyChars: {},
            proxyOffers: {},
            stoppedChars: {},
            gameOverReason: {
              type: 'sudden_death',
              playerName: me.name,
              playerEmoji: me.emoji,
              rolled,
              unclearedCount,
              dangerMax
            }
          });
          this.toast.show(`💥 อีเวนต์พิเศษทำงาน! ทอยได้ ${rolled} ตอนเหลือ ${unclearedCount} ช่อง — จบเกมทันที!`, 'error');
        } catch (err) {
          console.error('sudden death update error:', err);
        } finally {
          session.isRolling = false;
        }
        return;
      }
    }

    // เดินไปข้างหน้าตามแต้มลูกเต๋า (ข้ามช่องที่เคลียร์ไปแล้ว)
    let pos = me.position || 0;
    if (unclearedCount === 1) {
      // เหลือช่องสุดท้าย 1 ช่อง -> เดินไปลงช่องสุดท้ายทันทีไม่ว่าจะทอยได้เลขอะไร
      pos = tiles.findIndex(t => !t.cleared);
    } else {
      let stepsLeft = ((rolled - 1) % unclearedCount) + 1;
      let guard = 0;
      while (stepsLeft > 0 && guard < tiles.length * 2) {
        pos = (pos + 1) % tiles.length;
        guard++;
        if (!tiles[pos].cleared) {
          stepsLeft--;
        }
      }
    }

    try {
      await this.repo.update({
        [`players/${session.playerId}/position`]: pos,
        lastDice: `${diceFace} (${rolled})`,
        pendingEventTile: pos,
        eventOwnerId: session.playerId,
        acceptedHelpers: {},
        activeDeal: null,
        usedProxyChars: {},
        proxyOffers: {},
        stoppedChars: {},
        closing: null
      });
      this.toast.show(
        unclearedCount === 1
          ? `ทอยได้ ${rolled} แต้ม! เดินตรงสู่ช่องสุดท้าย #${pos + 1}`
          : `ทอยได้ ${rolled} แต้ม! เดินไปช่อง #${pos + 1}`,
        'info'
      );
    } catch (err) {
      console.error('finishDiceRoll update error:', err);
      this.toast.show('เกิดข้อผิดพลาดในการเดินหมาก', 'error');
    } finally {
      session.isRolling = false;
    }
  }

  // ---------- เคลียร์ / ข้ามอีเวนต์ (ทำเป็น transaction เดียว: จ่ายเงิน + ปิดช่อง + เปลี่ยนเทิร์น) ----------
  //
  // ปุ่ม "เคลียร์อีเวนต์" เรียกเมธอดนี้ และมี 2 จังหวะเมื่อในห้องมีผู้เล่นคนอื่น:
  //   1) กดครั้งแรก (อาชีพครบ) → เริ่มนับถอยหลัง CLOSING_COUNTDOWN_MS (บันทึก room.closing ทุกคนเห็นตัวนับ)
  //      ระหว่างนับ คนอื่นใช้การ์ด Stop / แย่งดีล ขัดได้ — ถ้าสำเร็จ การนับจะถูกยกเลิก
  //   2) เมื่อครบเวลา ฝั่งเจ้าของอีเวนต์เรียกเมธอดนี้อีกครั้งอัตโนมัติ (ClosingBanner) → จ่ายเงิน + ปิดช่องจริง
  // ถ้าเล่นคนเดียวในห้อง (ไม่มีใครขัดได้) จะเคลียร์ทันทีโดยไม่นับ
  async completePendingEvent() {
    // เช็กเบื้องต้นฝั่ง client (รองรับกรณีโดนการ์ด "แย่งดีล") แล้วตรวจซ้ำใน transaction
    if (!this.state.isEventOwner()) return;
    const myId = this.session.playerId;
    let netReward = 0;
    let outcome = 'done';   // 'done' = เคลียร์แล้ว | 'started' = เริ่มนับถอยหลัง | 'invalid' = อาชีพไม่ครบแล้ว ยกเลิกการนับ
    let note = null;

    try {
      const { committed, errMsg } = await this.tx((room, fail) => {
        netReward = 0;
        outcome = 'done';
        note = null;
        if (room.phase !== 'playing' || !hasPendingEventIn(room) || eventOwnerIdOf(room) !== myId) {
          return fail('สถานะอีเวนต์เปลี่ยนไปแล้ว กรุณาตรวจสอบอีกครั้ง');
        }
        const tileIdx = room.pendingEventTile;
        const tile = room.tiles?.[tileIdx];
        if (!tile || tile.cleared) return fail('อีเวนต์ช่องนี้ถูกเคลียร์ไปแล้ว');

        const helpers = room.acceptedHelpers || {};

        // เพื่อนที่ตกลงดีลไว้ ต้องยังอยู่ในห้อง และ (ยังถืออาชีพนั้นโดยไม่โดน Stop) หรือ (เป็นผู้วางการ์ดตัวแทนเสนอไว้)
        const validHelper = (cid) => isValidHelperIn(room, cid);

        if (missingCharsIn(room, myId).length > 0) {
          if (room.closing) {
            // กำลังนับอยู่แต่ของครบไม่แล้ว (เช่น มีผู้เล่นหลุดออกจากห้อง) → ยกเลิกการนับ ไม่ให้ค้าง
            room.closing = null;
            outcome = 'invalid';
            note = 'อาชีพไม่ครบแล้ว การนับถอยหลังถูกยกเลิก';
            return room;
          }
          return fail('ยังขาดตัวละครที่จำเป็นสำหรับอีเวนต์นี้');
        }

        if (closingCountdownRequired(room, myId)) {
          const now = this.repo.serverNow();
          const closing = room.closing;
          if (!closing || closing.byPlayerId !== myId) {
            if (room.activeDeal) return fail('มีข้อเสนอดีลค้างอยู่ กรุณารอเพื่อนตอบหรือยกเลิกก่อนจึงจะเคลียร์ได้');
            room.closing = { byPlayerId: myId, startedAt: now, endsAt: now + CLOSING_COUNTDOWN_MS };
            outcome = 'started';
            return room;
          }
          if (now < closing.endsAt) return fail('กำลังนับถอยหลัง รอให้ครบเวลาก่อน');
        }

        // แบ่งเงินรางวัลให้เพื่อนที่ช่วยจริงเท่านั้น
        const totalReward = Number(tile.reward || 0);
        let sharedTotal = 0;
        const payouts = [];
        (tile.requiredChars || []).forEach(cid => {
          if (!validHelper(cid)) return;
          const h = helpers[cid];
          const share = Math.max(0, Math.round(Number(h.amount || 0)));
          sharedTotal += share;
          payouts.push([h.helperId, share]);
        });
        if (sharedTotal > totalReward) return fail('ส่วนแบ่งรวมเกินเงินรางวัล ไม่สามารถเคลียร์ได้');

        payouts.forEach(([pid, share]) => {
          room.players[pid].money = Number(room.players[pid].money || 0) + share;
        });
        netReward = totalReward - sharedTotal;
        room.players[myId].money = Number(room.players[myId].money || 0) + netReward;
        room.tiles[tileIdx].cleared = true;

        advanceTurn(room); 
        return room;
      });

      if (errMsg) this.toast.show(errMsg, 'warning');
      else if (!committed) this.toast.show('เกิดข้อผิดพลาดในการเคลียร์อีเวนต์', 'error');
      else if (outcome === 'started') this.toast.show('เริ่มนับถอยหลังเคลียร์อีเวนต์ — เพื่อนๆ ยังใช้ Stop ขัดได้', 'info');
      else if (outcome === 'invalid') this.toast.show(note, 'warning');
      else this.toast.show(`เคลียร์อีเวนต์สำเร็จ! คุณได้รับสุทธิ ${formatMoney(netReward)}`, 'success');
    } catch (err) {
      console.error('completePendingEvent error:', err);
      this.toast.show('เกิดข้อผิดพลาดในการเคลียร์อีเวนต์', 'error');
    }
  }

  async skipPendingEvent() {
    if (!this.state.isEventOwner()) return;
    const myId = this.session.playerId;
    try {
      const { committed, errMsg } = await this.tx((room, fail) => {
        if (room.phase !== 'playing' || !hasPendingEventIn(room) || eventOwnerIdOf(room) !== myId) {
          return fail('สถานะอีเวนต์เปลี่ยนไปแล้ว กรุณาตรวจสอบอีกครั้ง');
        }
        advanceTurn(room);
        return room;
      });
      if (errMsg) this.toast.show(errMsg, 'warning');
      else if (committed) this.toast.show('ข้ามเทิร์นไปยังผู้เล่นคนถัดไป', 'info');
    } catch (err) {
      console.error('skipPendingEvent error:', err);
    }
  }
}
