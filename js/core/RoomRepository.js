import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getDatabase, ref, onValue, set, update, runTransaction } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";
import { firebaseConfig, ROOM_PATH } from '../config/firebase.js';

/**
 * ห่อการเรียก Firebase ทั้งหมดไว้ที่เดียว
 * คลาสอื่นไม่ต้องรู้ว่าข้างหลังใช้ Firebase (ถ้าจะเปลี่ยน backend แก้แค่ไฟล์นี้)
 */
export class RoomRepository {
  constructor() {
    this.app = initializeApp(firebaseConfig);
    this.db = getDatabase(this.app);
    this.roomRef = ref(this.db, ROOM_PATH);
    this.connectedRef = ref(this.db, ".info/connected");

    // ส่วนต่างระหว่างนาฬิกาเครื่องนี้กับเซิร์ฟเวอร์ Firebase (ms) — ใช้ให้ตัวนับถอยหลังของทุกคนตรงกัน
    this.serverOffset = 0;
    onValue(ref(this.db, ".info/serverTimeOffset"), snap => {
      this.serverOffset = Number(snap.val()) || 0;
    });
  }

  /** เวลาปัจจุบันตามเซิร์ฟเวอร์ (ms) */
  serverNow() {
    return Date.now() + this.serverOffset;
  }

  onConnection(callback) {
    return onValue(this.connectedRef, snap => callback(snap.val() === true));
  }

  onRoom(callback) {
    return onValue(this.roomRef, snap => callback(snap.val()));
  }

  set(data) {
    return set(this.roomRef, data);
  }

  update(patch) {
    return update(this.roomRef, patch);
  }

  updatePlayer(playerId, patch) {
    return update(ref(this.db, `${ROOM_PATH}/players/${playerId}`), patch);
  }

  transaction(updateFn) {
    return runTransaction(this.roomRef, updateFn);
  }
}
