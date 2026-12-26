// 偽 3D 像素操場卡丁車｜3 大盃賽 × 12 條台灣主題賽道 ＋ 無盡隨機賽道產生器 ＋ 永久改裝＆成就庫

export const TRACK_THEMES = {
  campus_blue: {
    bg: '#166534', bgPattern: '#15803D', road: '#2563EB', roadLine: '#E0F2FE',
    kerbA: '#EF4444', kerbB: '#F8FAFC', prop: 'palm', landmark: 'stage', grip: 1.0
  },
  campus_brick: {
    bg: '#3F6212', bgPattern: '#365314', road: '#9A3412', roadLine: '#FED7AA',
    kerbA: '#FACC15', kerbB: '#1E293B', prop: 'cone', landmark: 'stage', grip: 1.0
  },
  campus_sand: {
    bg: '#D97706', bgPattern: '#B45309', road: '#78350F', roadLine: '#FDE68A',
    kerbA: '#F59E0B', kerbB: '#FFFBEB', prop: 'palm', landmark: 'cone', grip: 0.94
  },
  campus_palm: {
    bg: '#14532D', bgPattern: '#064E3B', road: '#334155', roadLine: '#4ADE80',
    kerbA: '#22C55E', kerbB: '#F8FAFC', prop: 'palm', landmark: 'stage', grip: 1.0
  },
  night_market: {
    bg: '#1E1B4B', bgPattern: '#0F172A', road: '#312E81', roadLine: '#F472B6',
    kerbA: '#EC4899', kerbB: '#38BDF8', prop: 'lantern', landmark: 'lantern', grip: 1.02
  },
  tamsui_sunset: {
    bg: '#0369A1', bgPattern: '#0284C7', road: '#92400E', roadLine: '#FEF08A',
    kerbA: '#F97316', kerbB: '#FEF3C7', prop: 'palm', landmark: 'lantern', grip: 1.0
  },
  alishan_forest: {
    bg: '#064E3B', bgPattern: '#022C22', road: '#475569', roadLine: '#FDE047',
    kerbA: '#DC2626', kerbB: '#F8FAFC', prop: 'pine', landmark: 'pine', grip: 0.98
  },
  kenting_beach: {
    bg: '#0EA5E9', bgPattern: '#38BDF8', road: '#F59E0B', roadLine: '#FFFBEB',
    kerbA: '#06B6D4', kerbB: '#FEF08A', prop: 'palm', landmark: 'palm', grip: 0.96
  },
  ice_palace: {
    bg: '#0C4A6E', bgPattern: '#082F49', road: '#7DD3FC', roadLine: '#FFFFFF',
    kerbA: '#38BDF8', kerbB: '#E0F2FE', prop: 'crystal', landmark: 'crystal', grip: 0.78
  },
  lava_gym: {
    bg: '#450A0A', bgPattern: '#7F1D1D', road: '#292524', roadLine: '#F97316',
    kerbA: '#EF4444', kerbB: '#FACC15', prop: 'lava_pillar', landmark: 'lava_pillar', grip: 1.03
  },
  rainbow_sky: {
    bg: '#1D4ED8', bgPattern: '#2563EB', road: '#6D28D9', roadLine: '#FDE047',
    kerbA: '#FACC15', kerbB: '#EC4899', prop: 'crystal', landmark: 'stage', grip: 1.04
  },
  principal_warp: {
    bg: '#090D16', bgPattern: '#1E1B4B', road: '#1E293B', roadLine: '#FACC15',
    kerbA: '#FACC15', kerbB: '#A855F7', prop: 'lantern', landmark: 'stage', grip: 1.05
  }
};

export const CUPS = [
  { id: 'cup1', name: '🏫 陽光校園盃', badge: '初級～中級', color: '#38BDF8' },
  { id: 'cup2', name: '🇹🇼 台灣下課盃', badge: '中級～進階', color: '#F97316' },
  { id: 'cup3', name: '🌌 傳說校長盃', badge: '專家～無雙', color: '#A855F7' }
];

// 12 條完整手工設計封閉賽道（控制點座標系以 0,0 為中心，範圍約 ±750px！）
export const TRACK_CATALOG = [
  // === 盃賽一：🏫 陽光校園盃 ===
  {
    id: 'c1_track', cup: 'cup1', index: 1, emoji: '🏃', name: '藍跑道操場衝刺',
    desc: '經典 200m 藍色 PU 操場，寬敞大彎最適合練習甩尾小渦輪！',
    theme: 'campus_blue', laps: 2, width: 146, aiSkill: 0.82, parSec: 36,
    points: [
      [-420, -240], [0, -270], [420, -240], [560, 0],
      [420, 240], [60, 210], [-120, 270], [-440, 230], [-560, 0]
    ]
  },
  {
    id: 'c1_brick', cup: 'cup1', index: 2, emoji: '🧱', name: '紅磚走廊急彎賽',
    desc: '圍繞校園紅磚教室的直角＋髮夾彎道，善用甩尾切內線！',
    theme: 'campus_brick', laps: 2, width: 138, aiSkill: 0.86, parSec: 40,
    points: [
      [-480, -300], [180, -310], [500, -220], [520, 40],
      [220, 80], [260, 310], [-120, 340], [-480, 260], [-520, -40]
    ]
  },
  {
    id: 'c1_sand', cup: 'cup1', index: 3, emoji: '🏖️', name: '沙坑單槓越野場',
    desc: '黃土沙坑搭配跳躍斜坡與雙加速帶，暴龍越野車主場！',
    theme: 'campus_sand', laps: 2, width: 142, aiSkill: 0.89, parSec: 42,
    points: [
      [-500, -220], [-120, -340], [320, -280], [580, -60],
      [460, 240], [120, 140], [-80, 320], [-460, 280], [-600, 40]
    ]
  },
  {
    id: 'c1_palm', cup: 'cup1', index: 4, emoji: '🌴', name: '大王椰子雨林環道',
    desc: '連續 S 型大王椰子大道，考驗連甩噴橘火的節奏感！',
    theme: 'campus_palm', laps: 3, width: 134, aiSkill: 0.92, parSec: 60,
    points: [
      [-520, -280], [-160, -160], [160, -340], [540, -200],
      [580, 120], [240, 310], [-80, 170], [-360, 330], [-600, 80]
    ]
  },

  // === 盃賽二：🇹🇼 台灣下課盃 ===
  {
    id: 'c2_night', cup: 'cup2', index: 5, emoji: '🏮', name: '夜市彈珠台霓虹道',
    desc: '滿天紅燈籠與霓虹跑道，高速連彎像在夜市裡飆彈珠！',
    theme: 'night_market', laps: 3, width: 132, aiSkill: 0.95, parSec: 62,
    points: [
      [-540, -300], [-60, -340], [280, -160], [580, -260],
      [620, 140], [260, 330], [-60, 200], [-380, 340], [-620, 60]
    ]
  },
  {
    id: 'c2_tamsui', cup: 'cup2', index: 6, emoji: '🌅', name: '淡水夕陽漁人碼頭',
    desc: '夕陽映照海面木棧道，超大弧形情人橋大甩尾超爽快！',
    theme: 'tamsui_sunset', laps: 3, width: 136, aiSkill: 0.97, parSec: 64,
    points: [
      [-560, -200], [-240, -380], [260, -380], [600, -140],
      [520, 220], [180, 340], [-180, 220], [-480, 320], [-640, 40]
    ]
  },
  {
    id: 'c2_alishan', cup: 'cup2', index: 7, emoji: '🌲', name: '阿里山小火車髮夾彎',
    desc: '神木林中的 Z 字連續髮夾彎，甩尾高手的神級修羅場！',
    theme: 'alishan_forest', laps: 3, width: 128, aiSkill: 1.0, parSec: 68,
    points: [
      [-580, -320], [-140, -360], [-80, -120], [320, -320],
      [620, -140], [480, 160], [120, 60], [180, 340],
      [-280, 360], [-580, 180], [-420, -40]
    ]
  },
  {
    id: 'c2_kenting', cup: 'cup2', index: 8, emoji: '🏄', name: '墾丁沙灘衝浪公路',
    desc: '碧海藍天與連環飛天大跳台，飛起來越過對手頭頂！',
    theme: 'kenting_beach', laps: 3, width: 138, aiSkill: 1.02, parSec: 62,
    points: [
      [-560, -240], [-160, -360], [280, -300], [620, -80],
      [560, 260], [140, 340], [-200, 260], [-560, 300], [-640, 20]
    ]
  },

  // === 盃賽三：🌌 傳說校長盃 ===
  {
    id: 'c3_ice', cup: 'cup3', index: 9, emoji: '❄️', name: '福利社冰淇淋冰宮',
    desc: '超滑冰晶賽道！甩尾滑行距離超長，提早打方向盤超關鍵！',
    theme: 'ice_palace', laps: 3, width: 136, aiSkill: 1.04, parSec: 66,
    points: [
      [-560, -300], [0, -380], [520, -280], [620, 40],
      [340, 280], [0, 140], [-260, 340], [-580, 200], [-620, -60]
    ]
  },
  {
    id: 'c3_lava', cup: 'cup3', index: 10, emoji: '🌋', name: '地心熔岩體育館',
    desc: '熔岩環繞的黑曜石極速賽道，踩滿加速帶衝破音速！',
    theme: 'lava_gym', laps: 3, width: 126, aiSkill: 1.07, parSec: 65,
    points: [
      [-600, -280], [-180, -380], [220, -220], [580, -320],
      [640, 100], [340, 340], [-40, 220], [-360, 360], [-640, 100]
    ]
  },
  {
    id: 'c3_rainbow', cup: 'cup3', index: 11, emoji: '🌈', name: '彩虹雲端天空跑道',
    desc: '高空七彩星雲環道，高速大彎與連環道具箱大亂鬥！',
    theme: 'rainbow_sky', laps: 3, width: 130, aiSkill: 1.1, parSec: 67,
    points: [
      [-580, -320], [-80, -400], [420, -320], [640, -20],
      [480, 320], [80, 200], [-180, 380], [-560, 260], [-640, -40]
    ]
  },
  {
    id: 'c3_boss', cup: 'cup3', index: 12, emoji: '🕶️', name: '校長室時空終極環道',
    desc: '最終傳說賽道！擊敗 🕶️ 倔強體育老師墨鏡神車奪下大獎盃！',
    theme: 'principal_warp', laps: 3, width: 124, aiSkill: 1.14, parSec: 70,
    points: [
      [-620, -340], [-180, -400], [120, -180], [480, -360],
      [660, -60], [520, 280], [140, 360], [-120, 160],
      [-420, 360], [-660, 120]
    ]
  }
];

export const TRACK_BY_ID = new Map(TRACK_CATALOG.map((t) => [t.id, t]));

// 5 項永久改裝廠升級（花金幣 🪙 永久變快！）
export const GARAGE_UPGRADES = [
  { id: 'engine', emoji: '🔥', name: '渦輪噴射引擎', desc: '全賽車最高極速永久 +6%', baseCost: 45, stepCost: 40, maxLv: 5 },
  { id: 'drift_kit', emoji: '⚡', name: '甩尾小渦輪套件', desc: '甩尾集氣速度與噴射推力 +12%', baseCost: 45, stepCost: 40, maxLv: 5 },
  { id: 'tires', emoji: '🛞', name: '校園防滑神胎', desc: '過彎抓地力＋沙坑／冰面減速大幅減輕', baseCost: 40, stepCost: 35, maxLv: 5 },
  { id: 'item_luck', emoji: '🎁', name: '道具幸運星', desc: '提高抽到麥香紅茶、追蹤躲避球與無敵護盾機率', baseCost: 50, stepCost: 45, maxLv: 5 },
  { id: 'coin_boost', emoji: '🪙', name: '福利社贊助貼紙', desc: '每場比賽與無盡連勝金幣獎勵 +18%', baseCost: 50, stepCost: 45, maxLv: 5 }
];

// 12 項車神成就（自動解鎖自動發獎金 🪙！）
export const KART_ACHIEVEMENTS = [
  { id: 'first_win', emoji: '🏆', name: '操場初奪冠', desc: '在任意賽道拿下第 1 名', reward: 35, check: (s) => s.totalWins >= 1 },
  { id: 'wins_5', emoji: '🥇', name: '常勝車神', desc: '累計拿下 5 次冠軍', reward: 65, check: (s) => s.totalWins >= 5 },
  { id: 'cup1_clear', emoji: '🏫', name: '陽光校園霸主', desc: '在陽光校園盃 4 條賽道全奪冠', reward: 70, check: (s) => s.cup1Wins >= 4 },
  { id: 'cup2_clear', emoji: '🇹🇼', name: '環島飆風王', desc: '在台灣下課盃 4 條賽道全奪冠', reward: 90, check: (s) => s.cup2Wins >= 4 },
  { id: 'cup3_clear', emoji: '🌌', name: '校長盃終極傳說', desc: '在傳說校長盃 4 條賽道全奪冠', reward: 150, check: (s) => s.cup3Wins >= 4 },
  { id: 'drift_10', emoji: '🔥', name: '甩尾小旋風', desc: '累計觸發 10 次甩尾小渦輪', reward: 40, check: (s) => s.totalDrifts >= 10 },
  { id: 'drift_40', emoji: '💜', name: '頭文字校車', desc: '累計觸發 40 次甩尾小渦輪', reward: 80, check: (s) => s.totalDrifts >= 40 },
  { id: 'item_hits_5', emoji: '🏀', name: '躲避球神射手', desc: '用道具命中對手累計 5 次', reward: 45, check: (s) => s.totalHits >= 5 },
  { id: 'endless_3', emoji: '🎲', name: '無盡賽道探險家', desc: '在無盡隨機模式連勝 3 場', reward: 75, check: (s) => s.bestEndlessStreak >= 3 },
  { id: 'cc150_win', emoji: '⚡', name: '150cc 光速魔人', desc: '在 150cc 瘋狂速度拿下第 1 名', reward: 85, check: (s) => s.cc150Wins >= 1 },
  { id: 'karts_4', emoji: '🏎️', name: '偽3D車庫收藏家', desc: '扭蛋解鎖 4 台偽 3D 賽車', reward: 55, check: (s) => s.kartCount >= 4 },
  { id: 'upg_6', emoji: '🔧', name: '改裝達人', desc: '永久改裝總等級達到 6 級', reward: 60, check: (s) => s.upgradeTotalLv >= 6 }
];

// =========================================================
// Catmull-Rom 封閉平滑曲線取樣器 ＋ 賽道加速帶／跳台／道具箱／3D景物自動配置
// =========================================================
function catmullRom(p0, p1, p2, p3, t) {
  const t2 = t * t;
  const t3 = t2 * t;
  return [
    0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
    0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)
  ];
}

export function buildTrackGeometry(trackDef) {
  const pts = trackDef.points;
  const n = pts.length;
  const subSteps = 22;
  const samples = [];

  for (let i = 0; i < n; i += 1) {
    const p0 = pts[(i - 1 + n) % n];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % n];
    const p3 = pts[(i + 2) % n];
    for (let s = 0; s < subSteps; s += 1) {
      const [x, y] = catmullRom(p0, p1, p2, p3, s / subSteps);
      samples.push({ x, y });
    }
  }

  // 計算每個節點的切線角度與法向量
  const total = samples.length;
  for (let i = 0; i < total; i += 1) {
    const prev = samples[(i - 1 + total) % total];
    const next = samples[(i + 1) % total];
    const dx = next.x - prev.x;
    const dy = next.y - prev.y;
    const len = Math.hypot(dx, dy) || 1;
    samples[i].tx = dx / len;
    samples[i].ty = dy / len;
    samples[i].nx = -dy / len;
    samples[i].ny = dx / len;
    samples[i].angle = Math.atan2(dy, dx);
  }

  const theme = TRACK_THEMES[trackDef.theme] || TRACK_THEMES.campus_blue;
  const halfW = (trackDef.width || 136) / 2;

  // 在賽道上平均配置：⚡ 加速帶、🛫 跳躍斜坡、❓ 3D 旋轉道具箱排！
  const boosts = [];
  const ramps = [];
  const itemBoxes = [];
  const boostSlots = [0.16, 0.44, 0.72, 0.9];
  boostSlots.forEach((frac) => {
    const idx = Math.floor(frac * total) % total;
    const sp = samples[idx];
    boosts.push({ x: sp.x, y: sp.y, angle: sp.angle, radius: 34 });
  });

  [0.31, 0.63].forEach((frac) => {
    const idx = Math.floor(frac * total) % total;
    const sp = samples[idx];
    ramps.push({ x: sp.x, y: sp.y, angle: sp.angle, radius: 34 });
  });

  [0.24, 0.54, 0.82].forEach((frac) => {
    const idx = Math.floor(frac * total) % total;
    const sp = samples[idx];
    [-34, 0, 34].forEach((lat) => {
      itemBoxes.push({
        x: sp.x + sp.nx * lat,
        y: sp.y + sp.ny * lat,
        respawn: 0
      });
    });
  });

  // 自動配置賽道兩旁的偽 3D 體素景物（確保絕不擋在馬路正中間！）
  const props = [];
  const isNearRoad = (x, y, margin) => {
    for (let i = 0; i < total; i += 3) {
      if (Math.hypot(x - samples[i].x, y - samples[i].y) < halfW + margin) return true;
    }
    return false;
  };

  // 起終點旁放一座經典 3D 台灣校園司令台／主題地標！
  const startPt = samples[0];
  for (const side of [-1, 1]) {
    const lx = startPt.x + startPt.nx * side * (halfW + 68);
    const ly = startPt.y + startPt.ny * side * (halfW + 68);
    if (!isNearRoad(lx, ly, 36)) {
      props.push({ type: theme.landmark, x: lx, y: ly, angle: startPt.angle, scale: 2.3 });
      break;
    }
  }

  for (let i = 6; i < total; i += 9) {
    const sp = samples[i];
    const side = (i % 18 === 0) ? 1 : -1;
    const dist = halfW + 44 + ((i * 17) % 36);
    const px = sp.x + sp.nx * side * dist;
    const py = sp.y + sp.ny * side * dist;
    if (!isNearRoad(px, py, 24)) {
      props.push({
        type: (i % 27 === 0) ? 'cone' : theme.prop,
        x: px,
        y: py,
        angle: (i * 0.7) % (Math.PI * 2),
        scale: (i % 27 === 0) ? 1.8 : 2.15
      });
    }
  }

  return {
    ...trackDef,
    themeObj: theme,
    samples,
    halfW,
    boosts,
    ramps,
    itemBoxes,
    props
  };
}

// 🎲 無盡隨機賽道產生器（利用諧波極座標保證封閉、順暢、永不自交，每次都是新賽道！）
export function generateRandomTrack(roundNum = 1) {
  const themeKeys = Object.keys(TRACK_THEMES);
  const themeKey = themeKeys[Math.floor(Math.random() * themeKeys.length)];
  const names = [
    '神祕平行操場', '霓虹極速環道', '下課暴走祕徑', '彩虹雲端彎道',
    '巨型躲避球競技場', '時空穿越校慶道', '奇幻跳繩迴旋路', '星空大隊接力道'
  ];
  const emojis = ['🎲', '🌀', '⚡', '🌈', '🔥', '🚀'];

  const numCtrl = 10;
  const f1 = 2 + Math.floor(Math.random() * 2); // 2 or 3 lobes
  const f2 = 3 + Math.floor(Math.random() * 3); // 3, 4 or 5 sub-waves
  const a1 = 110 + Math.random() * 110;
  const a2 = 55 + Math.random() * 75;
  const ph1 = Math.random() * Math.PI * 2;
  const ph2 = Math.random() * Math.PI * 2;
  const stretchX = 1.15 + Math.random() * 0.25;
  const stretchY = 0.78 + Math.random() * 0.22;

  const points = [];
  for (let i = 0; i < numCtrl; i += 1) {
    const theta = (i / numCtrl) * Math.PI * 2;
    const r = 470 + Math.cos(theta * f1 + ph1) * a1 + Math.sin(theta * f2 + ph2) * a2;
    points.push([
      Math.round(Math.cos(theta) * r * stretchX),
      Math.round(Math.sin(theta) * r * stretchY)
    ]);
  }

  return {
    id: `endless_${roundNum}_${Date.now()}`,
    cup: 'endless',
    index: roundNum,
    emoji: emojis[roundNum % emojis.length],
    name: `無盡第 ${roundNum} 關・${names[Math.floor(Math.random() * names.length)]}`,
    desc: `系統即時生成的獨一無二隨機賽道！連勝越多金幣加成越狂！`,
    theme: themeKey,
    laps: roundNum >= 3 ? 3 : 2,
    width: Math.max(122, 138 - Math.min(14, roundNum * 2)),
    aiSkill: Math.min(1.18, 0.88 + roundNum * 0.04),
    parSec: 55,
    points
  };
}
