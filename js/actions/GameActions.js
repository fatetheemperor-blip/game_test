import { BaseActions } from './BaseActions.js';
import { TileFactory } from '../core/TileFactory.js';
import { generateRandomMarketPrices } from '../core/roomFactory.js';
import { STARTING_MONEY } from '../config/constants.js';
import { formatMoney } from '../utils/helpers.js';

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

    // รีเซ็ตเงินและตำแหน่งผู้เล่นทุกคนไปที่ช่อง 0
    const updatedPlayers = {};
    players.forEach(p => {
      updatedPlayers[p.id] = { ...p, money: STARTING_MONEY, position: 0 };
    });

    try {
      await this.repo.update({
        phase: 'playing',
        players: updatedPlayers,
        tiles,
        marketPrices: generateRandomMarketPrices(),
        currentTurnIndex: 0,
        lastDice: '🎲',
        pendingEventTile: null,
        acceptedHelpers: {},
        activeDeal: null,
        gameOverReason: null
      });
      this.toast.show('เริ่มเกมแล้ว! ทอยลูกเต๋าเพื่อเริ่มออกเดินทาง', 'success');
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
    const diceBox = document.getElementById('dice-box');
    const rollBtn = document.getElementById('roll-dice-btn');
    rollBtn.disabled = true;
    diceBox.classList.add('rolling');

    let ticks = 0;
    const rollInterval = setInterval(() => {
      diceBox.textContent = DICE_FACES[Math.floor(Math.random() * 6)];
      ticks++;
      if (ticks >= 10) {
        clearInterval(rollInterval);
        this.finishDiceRoll();
      }
    }, 70);
  }

  async finishDiceRoll() {
    const session = this.session;
    const diceBox = document.getElementById('dice-box');
    diceBox.classList.remove('rolling');

    const rolled = Math.floor(Math.random() * 6) + 1;
    const diceFace = DICE_FACES[rolled - 1];
    diceBox.textContent = diceFace;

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
            acceptedHelpers: {},
            activeDeal: null,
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
        acceptedHelpers: {},
        activeDeal: null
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

  // เปลี่ยนเทิร์นถัดไป + สุ่มราคาตัวละครในตลาดใหม่สำหรับตาถัดไป
  async advanceToNextTurn(updatedTiles = null, updatedPlayers = null) {
    const players = this.state.players();
    if (players.length === 0) return;

    const tiles = updatedTiles || this.state.tiles;
    const allCleared = tiles.length > 0 && tiles.every(t => t.cleared);

    if (allCleared) {
      const payload = {
        phase: 'gameover',
        pendingEventTile: null,
        acceptedHelpers: {},
        activeDeal: null,
        gameOverReason: { type: 'all_cleared' }
      };
      if (updatedTiles) payload.tiles = updatedTiles;
      if (updatedPlayers) payload.players = updatedPlayers;
      await this.repo.update(payload);
      return;
    }

    const nextTurnIndex = ((this.state.data?.currentTurnIndex || 0) + 1) % players.length;
    const payload = {
      currentTurnIndex: nextTurnIndex,
      marketPrices: generateRandomMarketPrices(),
      pendingEventTile: null,
      acceptedHelpers: {},
      activeDeal: null
    };
    if (updatedTiles) payload.tiles = updatedTiles;
    if (updatedPlayers) payload.players = updatedPlayers;

    await this.repo.update(payload);
  }

  // ---------- เคลียร์ / ข้ามอีเวนต์ ----------
  async completePendingEvent() {
    if (!this.state.isMyTurn()) return;
    const tileIdx = this.state.pendingEventTile;
    if (tileIdx === null || tileIdx === undefined) return;

    const myId = this.session.playerId;
    const tiles = [...this.state.tiles];
    const tile = tiles[tileIdx];
    if (!tile || tile.cleared) return;

    const myChars = this.state.ownedCharsOf(myId);
    const helpers = this.state.data?.acceptedHelpers || {};

    // ตรวจสอบว่ามีตัวละครครบทุกตัวที่อีเวนต์ต้องการ
    const hasAll = (tile.requiredChars || []).every(cid => myChars.includes(cid) || Boolean(helpers[cid]));
    if (!hasAll) {
      this.toast.show('ยังขาดตัวละครที่จำเป็นสำหรับอีเวนต์นี้', 'warning');
      return;
    }

    const playersCopy = JSON.parse(JSON.stringify(this.state.data?.players || {}));
    const totalReward = Number(tile.reward || 0);
    let sharedTotal = 0;

    // แบ่งเงินรางวัลให้เพื่อนที่ตกลงดีลไว้
    Object.values(helpers).forEach(h => {
      const share = Math.round((totalReward * Number(h.percent || 0)) / 100);
      sharedTotal += share;
      if (playersCopy[h.helperId]) {
        playersCopy[h.helperId].money = Number(playersCopy[h.helperId].money || 0) + share;
      }
    });

    const myNetReward = Math.max(0, totalReward - sharedTotal);
    if (playersCopy[myId]) {
      playersCopy[myId].money = Number(playersCopy[myId].money || 0) + myNetReward;
    }

    tiles[tileIdx] = { ...tile, cleared: true };

    try {
      await this.advanceToNextTurn(tiles, playersCopy);
      this.toast.show(`เคลียร์อีเวนต์สำเร็จ! คุณได้รับสุทธิ ${formatMoney(myNetReward)}`, 'success');
    } catch (err) {
      console.error('completePendingEvent error:', err);
      this.toast.show('เกิดข้อผิดพลาดในการเคลียร์อีเวนต์', 'error');
    }
  }

  async skipPendingEvent() {
    if (!this.state.isMyTurn()) return;
    try {
      await this.advanceToNextTurn();
      this.toast.show('ข้ามเทิร์นไปยังผู้เล่นคนถัดไป', 'info');
    } catch (err) {
      console.error('skipPendingEvent error:', err);
    }
  }
}
