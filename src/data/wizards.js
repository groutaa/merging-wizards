export const WIZ = {
  fire: { name: 'אש', icon: '🔥', color: '#ff7a45', dmg: 12, rate: .8, range: 2.2 },
  ice: { name: 'קרח', icon: '❄️', color: '#7fd4ff', dmg: 5, rate: 1, range: 2.4 },
  lightning: { name: 'ברק', icon: '⚡', color: '#ffe066', dmg: 8, rate: 1.2, range: 2.6 },
  eruption: { name: 'התפרצות', icon: '🌋', color: '#ff4d2e', dmg: 30, rate: .5, range: 2.0, merged: 1 },
  freeze: { name: 'קיפאון', icon: '🥶', color: '#bdefff', dmg: 8, rate: .7, range: 2.4, merged: 1 },
  chain: { name: 'שרשרת', icon: '⛓️', color: '#fff3a0', dmg: 10, rate: .9, range: 2.6, merged: 1 },
  steam: { name: 'אד', icon: '💨', color: '#ffb3a0', dmg: 4, rate: .8, range: 2.3, merged: 1 },
  plasma: { name: 'פלזמה', icon: '☄️', color: '#ff9de2', dmg: 45, rate: .4, range: 1.8, merged: 1 },
  shatter: { name: 'ריסוק', icon: '💎', color: '#9df2ff', dmg: 14, rate: .8, range: 2.5, merged: 1 },
};

export const MERGE = {
  'fire+fire': 'eruption',
  'ice+ice': 'freeze',
  'lightning+lightning': 'chain',
  'fire+ice': 'steam',
  'ice+fire': 'steam',
  'fire+lightning': 'plasma',
  'lightning+fire': 'plasma',
  'ice+lightning': 'shatter',
  'lightning+ice': 'shatter',
};

export const MERGE_INFO = {
  eruption: 'רווח: נזק אזורי ודחיפה · ויתור: אטי, קצר, מפספס מעופפים',
  freeze: 'רווח: הקפאה 0.7 שנ׳ · ויתור: נזק נמוך, חסינות 2.5 שנ׳ למטרה',
  chain: 'רווח: פוגע ב־4 מטרות · ויתור: חלש מול משוריין יחיד',
  steam: 'רווח: שריפה+האטה וחשיפת מוסווים · ויתור: נזק מיידי נמוך',
  plasma: 'רווח: פרץ 45 למטרה · ויתור: הכי קצר ואטי',
  shatter: 'רווח: +50% נגד מואט/קפוא · ויתור: תלוי בהכנת קרח',
};
