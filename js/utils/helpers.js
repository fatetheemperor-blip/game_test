export function formatMoney(amount) {
  return '฿' + Number(amount || 0).toLocaleString('th-TH');
}

export function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// คำนวณตำแหน่งแถว/คอลัมน์บนตาราง 10x10 สำหรับช่อง 0..35 ตามเข็มนาฬิกา
export function getTileGridPosition(idx) {
  if (idx < 10) return { row: 1, col: idx + 1 };           // แถวบน ซ้าย -> ขวา (0..9)
  if (idx < 18) return { row: idx - 8, col: 10 };          // แถวขวา บน -> ล่าง (10..17)
  if (idx < 28) return { row: 10, col: 28 - idx };         // แถวล่าง ขวา -> ซ้าย (18..27)
  return { row: 37 - idx, col: 1 };                        // แถวซ้าย ล่าง -> บน (28..35)
}
