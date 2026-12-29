export const ENEMY = {
  runner: { name: 'רץ', icon: '🏃', hp: 36, speed: 1.4, reward: 4, lives: 1, color: '#f5f5f5', r: 15, trait: 'מהיר', badge: '💨', counter: 'קרח / קיפאון להאטה' },
  swarm: { name: 'נחיל', icon: '🐜', hp: 14, speed: 1.0, reward: 2, lives: 1, color: '#b8e986', r: 11, trait: 'רבים וחלשים', badge: '🐜', counter: 'התפרצות / שרשרת (אזורי)' },
  armored: { name: 'משוריין', icon: '🛡️', hp: 140, speed: .65, reward: 10, lives: 2, armor: 3, color: '#9aa7b8', r: 17, trait: 'שריון 3', badge: '🛡️', counter: 'מכות גדולות: פלזמה / ריסוק' },
  healer: { name: 'מרפא', icon: '✚', hp: 80, speed: .8, reward: 12, lives: 1, color: '#7be495', r: 15, trait: 'מרפא סביבו', badge: '💚', counter: 'להרוג ראשון: פלזמה / מיקוד' },
  flyer: { name: 'מעופף', icon: '🦇', hp: 50, speed: 1.1, reward: 7, lives: 1, fly: 1, color: '#c39bff', r: 14, trait: 'מעופף', badge: '🪽', counter: 'ברק / שרשרת — התפרצות מפספסת' },
  splitter: { name: 'מתפצל', icon: '🫧', hp: 70, speed: .9, reward: 6, lives: 1, color: '#6fe3c1', r: 16, trait: 'מתפצל ל־2 נחיל', badge: '🫧', counter: 'נזק אזורי מוכן מאחוריו' },
  regen: { name: 'מתחדש', icon: '♻️', hp: 110, speed: .85, reward: 11, lives: 1, color: '#5fd35f', r: 16, trait: 'מתחדש אם לא בוער', badge: '♻️', counter: 'שריפה: אש / אד' },
  cloaked: { name: 'מוסווה', icon: '👻', hp: 60, speed: 1.2, reward: 9, lives: 1, cloak: 1, color: '#cfd8ff', r: 15, trait: 'מוסווה', badge: '🌫️', counter: 'אד / שרשרת חושפים אותו' },
  boss: { name: 'בוס', icon: '👹', hp: 1800, speed: .45, reward: 150, lives: 5, armor: 4, color: '#ff5a5a', r: 25, trait: 'בוס · שריון 4 · עמיד האטה', badge: '👑', counter: 'האטה+ריסוק, להרוג מרפאים קודם' },
};
