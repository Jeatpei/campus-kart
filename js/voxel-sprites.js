// 真正 Sprite-Stacking 偽 3D 360° 像素體素引擎！
// 每台卡丁車、車手、大王椰子樹、司令台、夜市燈籠與旋轉問號箱都由 8~14 層 2D 像素切片垂直堆疊而成，
// 只要旋轉角度，就會在純 2D Canvas 呈現超立體 360° 偽 3D 像素視覺！

export const KART_CATALOG = [
  {
    id: 'pe_red',
    name: '紅白躲避球號',
    rarity: 'N',
    emoji: '🏎️',
    desc: '經典操場紅黃賽車，過彎穩健好上手！',
    bonus: '全能平衡型',
    stats: { speed: 1.0, accel: 1.0, turn: 1.0, drift: 1.0, offroad: 1.0, coinMult: 1.0 },
    palette: {
      body: '#EF4444', bodyDark: '#B91C1C', stripe: '#FACC15', wing: '#F59E0B',
      shirt: '#F8FAFC', skin: '#FFD6A5', hat: '#FACC15', visor: '#1E293B', style: 'kart'
    }
  },
  {
    id: 'school_bus',
    name: '暴衝黃色校車',
    rarity: 'R',
    emoji: '🚌',
    desc: '雙層立體方形黃校車，撞開對手毫不手軟！',
    bonus: '撞擊防禦強化＋高極速',
    stats: { speed: 1.05, accel: 0.96, turn: 0.95, drift: 1.0, offroad: 1.08, coinMult: 1.0 },
    palette: {
      body: '#FACC15', bodyDark: '#CA8A04', stripe: '#1E293B', wing: '#EF4444',
      shirt: '#2563EB', skin: '#FFD6A5', hat: '#1E3A8A', visor: '#38BDF8', style: 'bus'
    }
  },
  {
    id: 'dino_jeep',
    name: '綠色暴龍越野車',
    rarity: 'R',
    emoji: '🦖',
    desc: '背鰭會發光的恐龍吉普，衝進沙坑草地照樣飆！',
    bonus: '沙坑／草地越野不減速',
    stats: { speed: 1.01, accel: 1.04, turn: 1.02, drift: 1.02, offroad: 1.38, coinMult: 1.0 },
    palette: {
      body: '#22C55E', bodyDark: '#15803D', stripe: '#FEF08A', wing: '#F97316',
      shirt: '#16A34A', skin: '#FFD6A5', hat: '#15803D', visor: '#FEF08A', style: 'dino'
    }
  },
  {
    id: 'shiba_gt',
    name: '忠犬柴柴甩尾王',
    rarity: 'SR',
    emoji: '🐕',
    desc: '兩隻立體柴犬耳朵隨風擺動，甩尾集氣超快！',
    bonus: '甩尾小渦輪集氣 +28%',
    stats: { speed: 1.04, accel: 1.06, turn: 1.1, drift: 1.28, offroad: 1.05, coinMult: 1.05 },
    palette: {
      body: '#F59E0B', bodyDark: '#B45309', stripe: '#FFFBEB', wing: '#EF4444',
      shirt: '#DC2626', skin: '#FDE68A', hat: '#D97706', visor: '#1E1B4B', style: 'shiba'
    }
  },
  {
    id: 'tw_bear_tank',
    name: '台灣黑熊重機戰車',
    rarity: 'SR',
    emoji: '🐻',
    desc: '車頭印著霸氣白色 V 字，過彎如履平地！',
    bonus: '穩定高極速＋加速 +10%',
    stats: { speed: 1.08, accel: 1.1, turn: 1.04, drift: 1.08, offroad: 1.16, coinMult: 1.08 },
    palette: {
      body: '#1F2937', bodyDark: '#0F172A', stripe: '#FFFFFF', wing: '#38BDF8',
      shirt: '#111827', skin: '#E5E7EB', hat: '#111827', visor: '#38BDF8', style: 'bear'
    }
  },
  {
    id: 'ninja_f1',
    name: '暗影忍者 F1 超跑',
    rarity: 'SR',
    emoji: '🥷',
    desc: '低趴寬尾翼霓虹紫戰車，彎道切內線像瞬移！',
    bonus: '極致轉向＋最高過彎速度',
    stats: { speed: 1.1, accel: 1.08, turn: 1.18, drift: 1.18, offroad: 0.98, coinMult: 1.1 },
    palette: {
      body: '#4F46E5', bodyDark: '#312E81', stripe: '#38BDF8', wing: '#EC4899',
      shirt: '#1E1B4B', skin: '#FFD6A5', hat: '#0F172A', visor: '#38BDF8', style: 'f1'
    }
  },
  {
    id: 'gold_formula',
    name: '黃金跳繩傳奇號',
    rarity: 'SSR',
    emoji: '👑',
    desc: '全身 24K 像素金漆加上皇冠車手，跑完金幣狂噴！',
    bonus: '賽後金幣獎勵 +35%！',
    stats: { speed: 1.12, accel: 1.12, turn: 1.12, drift: 1.16, offroad: 1.12, coinMult: 1.35 },
    palette: {
      body: '#FACC15', bodyDark: '#B45309', stripe: '#FEF9C3', wing: '#F97316',
      shirt: '#F59E0B', skin: '#FFE4C4', hat: '#FACC15', visor: '#FFFFFF', style: 'crown'
    }
  },
  {
    id: 'pe_teacher_ssr',
    name: '倔強體育老師墨鏡神車',
    rarity: 'SSR',
    emoji: '🕶️',
    desc: '終極隱藏版！反光墨鏡＋車頂黃金哨，全場立正敬禮！',
    bonus: '傳說全能力爆表＋金幣 +25%！',
    stats: { speed: 1.16, accel: 1.16, turn: 1.16, drift: 1.25, offroad: 1.2, coinMult: 1.25 },
    palette: {
      body: '#0EA5E9', bodyDark: '#0369A1', stripe: '#FACC15', wing: '#FACC15',
      shirt: '#0284C7', skin: '#F5CBA7', hat: '#0F172A', visor: '#09090B', style: 'teacher'
    }
  }
];

export const KART_BY_ID = new Map(KART_CATALOG.map((k) => [k.id, k]));

// 建立單張像素切片離屏畫布
function makeSlice(w, h, drawFn) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  drawFn(ctx, w, h);
  return c;
}

function px(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

// =========================================================
// 預先生成 8 台卡丁車的 13 層偽 3D 像素切片堆疊（車頭朝右 +X！）
// 畫布大小 26x18，中心在 (13, 9)
// =========================================================
const kartStackCache = new Map();

export function getKartVoxelStack(kartId) {
  if (kartStackCache.has(kartId)) return kartStackCache.get(kartId);
  const def = KART_BY_ID.get(kartId) || KART_CATALOG[0];
  const p = def.palette;
  const W = 26;
  const H = 18;
  const isBus = p.style === 'bus';
  const isF1 = p.style === 'f1' || p.style === 'crown';

  const layers = [];

  // Layer 0: 輪胎底面與排氣管
  layers.push(makeSlice(W, H, (ctx) => {
    // 四顆粗獷黑輪胎（前右、前左、後右、後左）
    px(ctx, 16, 1, 5, 3, '#0F172A');
    px(ctx, 16, 14, 5, 3, '#0F172A');
    px(ctx, 4, 1, 6, 3, '#0F172A');
    px(ctx, 4, 14, 6, 3, '#0F172A');
    // 底盤中軸
    px(ctx, 5, 4, 16, 10, '#1E293B');
  }));

  // Layer 1: 輪框＋底盤保險桿＋雙排氣尾管
  layers.push(makeSlice(W, H, (ctx) => {
    px(ctx, 16, 1, 5, 3, '#1E293B');
    px(ctx, 17, 1, 3, 1, '#94A3B8');
    px(ctx, 16, 14, 5, 3, '#1E293B');
    px(ctx, 17, 16, 3, 1, '#94A3B8');
    px(ctx, 4, 1, 6, 3, '#1E293B');
    px(ctx, 6, 1, 3, 1, '#94A3B8');
    px(ctx, 4, 14, 6, 3, '#1E293B');
    px(ctx, 6, 16, 3, 1, '#94A3B8');
    // 排氣管
    px(ctx, 1, 5, 3, 2, '#64748B');
    px(ctx, 1, 11, 3, 2, '#64748B');
    // 下層車體
    px(ctx, 4, 3, 19, 12, p.bodyDark);
    if (isF1) px(ctx, 21, 2, 4, 14, p.wing); // F1 超寬前擾流翼！
  }));

  // Layer 2: 輪胎頂緣＋主車身＋前車燈＋尾燈
  layers.push(makeSlice(W, H, (ctx) => {
    px(ctx, 16, 2, 5, 2, '#0F172A');
    px(ctx, 16, 14, 5, 2, '#0F172A');
    px(ctx, 4, 2, 6, 2, '#0F172A');
    px(ctx, 4, 14, 6, 2, '#0F172A');
    px(ctx, 3, 3, isBus ? 21 : 20, 12, p.body);
    // 賽車拉花條紋
    px(ctx, 4, 8, 19, 2, p.stripe);
    // 亮晶晶車頭大燈 & 紅色煞車尾燈
    px(ctx, 22, 4, 2, 2, '#FEF08A');
    px(ctx, 22, 12, 2, 2, '#FEF08A');
    px(ctx, 3, 4, 1, 3, '#EF4444');
    px(ctx, 3, 11, 1, 3, '#EF4444');
  }));

  // Layer 3: 車身立體側裙＋車頭鼻錐
  layers.push(makeSlice(W, H, (ctx) => {
    if (isBus) {
      px(ctx, 3, 3, 21, 12, p.body);
      px(ctx, 3, 3, 21, 1, p.stripe);
      px(ctx, 3, 14, 21, 1, p.stripe);
    } else {
      px(ctx, 4, 4, 18, 10, p.body);
      px(ctx, 19, 6, 5, 6, p.body);
      px(ctx, 5, 8, 18, 2, p.stripe);
    }
    // 台灣黑熊車頭白色 V 字
    if (p.style === 'bear') {
      px(ctx, 19, 6, 2, 2, '#FFFFFF');
      px(ctx, 19, 10, 2, 2, '#FFFFFF');
      px(ctx, 21, 8, 2, 2, '#FFFFFF');
    }
  }));

  // Layer 4: 駕駛艙凹槽＋方向盤＋尾翼支架
  layers.push(makeSlice(W, H, (ctx) => {
    if (isBus) {
      px(ctx, 3, 3, 20, 12, p.bodyDark);
      px(ctx, 5, 4, 16, 10, '#38BDF8'); // 校車玻璃窗！
      px(ctx, 9, 5, 8, 8, '#1E293B');
    } else {
      px(ctx, 4, 4, 16, 10, p.body);
      px(ctx, 8, 5, 9, 8, '#0F172A'); // 駕駛座內裝
      px(ctx, 15, 6, 2, 6, '#CBD5E1'); // 方向盤
      px(ctx, 18, 7, 4, 4, p.stripe);
    }
    // 後尾翼立柱
    px(ctx, 3, 5, 2, 2, '#1E293B');
    px(ctx, 3, 11, 2, 2, '#1E293B');
  }));

  // Layer 5: 尾翼橫板＋車手下身與雙手握方向盤
  layers.push(makeSlice(W, H, (ctx) => {
    if (isBus) {
      px(ctx, 3, 3, 20, 12, '#38BDF8');
      px(ctx, 6, 4, 13, 10, p.body);
    } else {
      // 超帥立體後尾翼！
      px(ctx, 2, 3, 3, 12, p.wing);
      px(ctx, 2, 3, 3, 1, p.bodyDark);
      px(ctx, 2, 14, 3, 1, p.bodyDark);
      // 擋風板
      px(ctx, 16, 6, 2, 6, '#BAE6FD');
    }
    // 車手肩膀與手臂
    px(ctx, 9, 6, 5, 6, p.shirt);
    px(ctx, 13, 6, 3, 2, p.skin);
    px(ctx, 13, 10, 3, 2, p.skin);
  }));

  // Layer 6: 校車車頂 / 暴龍背鰭 / 尾翼上緣＋車手上身
  layers.push(makeSlice(W, H, (ctx) => {
    if (isBus) {
      px(ctx, 4, 4, 18, 10, p.body);
      px(ctx, 9, 6, 7, 6, p.shirt);
    } else {
      px(ctx, 1, 3, 3, 12, p.wing);
      px(ctx, 9, 6, 5, 6, p.shirt);
    }
    if (p.style === 'dino') {
      px(ctx, 5, 8, 3, 2, '#FEF08A'); // 暴龍尾棘
    }
    if (p.style === 'bear') {
      px(ctx, 12, 7, 2, 4, '#FFFFFF'); // 黑熊胸前白 V
    }
  }));

  // Layer 7: 車手脖子與下巴
  layers.push(makeSlice(W, H, (ctx) => {
    px(ctx, 9, 6, 6, 6, p.skin);
    if (isBus) px(ctx, 5, 5, 16, 8, '#FDE047'); // 校車天窗頂
    if (p.style === 'dino') px(ctx, 4, 8, 3, 2, '#F97316');
  }));

  // Layer 8: 車手立體臉部（含眼睛／墨鏡！）
  layers.push(makeSlice(W, H, (ctx) => {
    px(ctx, 9, 5, 6, 8, p.skin);
    if (p.style === 'teacher') {
      // 🕶️ 體育老師超帥反光墨鏡！
      px(ctx, 14, 5, 2, 8, '#09090B');
      px(ctx, 15, 6, 1, 2, '#38BDF8');
      px(ctx, 15, 10, 1, 2, '#38BDF8');
    } else {
      px(ctx, 14, 6, 1, 2, '#1E1B4B');
      px(ctx, 14, 10, 1, 2, '#1E1B4B');
    }
  }));

  // Layer 9: 車手額頭＋安全帽邊緣／動物耳朵！
  layers.push(makeSlice(W, H, (ctx) => {
    px(ctx, 8, 5, 7, 8, p.hat);
    px(ctx, 14, 6, 2, 6, p.visor); // 帽簷／頭盔護目鏡
    if (p.style === 'shiba' || p.style === 'bear') {
      px(ctx, 10, 3, 3, 2, p.hat); // 左右立體耳朵！
      px(ctx, 10, 13, 3, 2, p.hat);
    }
  }));

  // Layer 10: 安全帽中頂＋頭帶／鴨舌帽反戴帽簷！
  layers.push(makeSlice(W, H, (ctx) => {
    px(ctx, 9, 6, 6, 6, p.hat);
    px(ctx, 7, 7, 2, 4, p.stripe); // 飄揚頭帶／帽簷
    if (p.style === 'shiba') {
      px(ctx, 10, 4, 2, 2, '#FFFBEB');
      px(ctx, 10, 12, 2, 2, '#FFFBEB');
    }
  }));

  // Layer 11: 頭頂裝飾（皇冠／黃金哨子／暴龍角／帽子頂）
  layers.push(makeSlice(W, H, (ctx) => {
    px(ctx, 10, 7, 4, 4, p.hat);
    if (p.style === 'crown') {
      px(ctx, 9, 6, 6, 6, '#FEF08A');
      px(ctx, 10, 7, 4, 4, '#F59E0B');
    } else if (p.style === 'teacher') {
      px(ctx, 10, 7, 5, 4, '#FACC15'); // 閃亮黃金哨裝飾！
    } else if (p.style === 'dino') {
      px(ctx, 8, 8, 4, 2, '#FEF08A');
    }
  }));

  const stack = { w: W, h: H, layers };
  kartStackCache.set(kartId, stack);
  return stack;
}

// =========================================================
// 預先生成 3D 體素場景物件（椰子樹、三角錐、紅燈籠、水晶、問號箱、香蕉皮、躲避球！）
// =========================================================
const propStackCache = new Map();

export function getPropVoxelStack(type) {
  if (propStackCache.has(type)) return propStackCache.get(type);
  let stack;

  if (type === 'palm') {
    const layers = [];
    for (let i = 0; i < 6; i += 1) {
      layers.push(makeSlice(20, 20, (ctx) => {
        px(ctx, 8, 8, 4, 4, i % 2 === 0 ? '#92400E' : '#78350F');
      }));
    }
    layers.push(makeSlice(20, 20, (ctx) => {
      px(ctx, 3, 8, 14, 4, '#15803D');
      px(ctx, 8, 3, 4, 14, '#15803D');
      px(ctx, 5, 5, 10, 10, '#16A34A');
    }));
    layers.push(makeSlice(20, 20, (ctx) => {
      px(ctx, 1, 9, 18, 2, '#22C55E');
      px(ctx, 9, 1, 2, 18, '#22C55E');
      px(ctx, 4, 4, 12, 12, '#16A34A');
    }));
    layers.push(makeSlice(20, 20, (ctx) => {
      px(ctx, 6, 6, 8, 8, '#4ADE80');
      px(ctx, 8, 8, 4, 4, '#86EFAC');
    }));
    stack = { w: 20, h: 20, layers };
  } else if (type === 'pine') {
    const layers = [];
    layers.push(makeSlice(20, 20, (ctx) => px(ctx, 8, 8, 4, 4, '#78350F')));
    layers.push(makeSlice(20, 20, (ctx) => px(ctx, 3, 3, 14, 14, '#14532D')));
    layers.push(makeSlice(20, 20, (ctx) => px(ctx, 4, 4, 12, 12, '#166534')));
    layers.push(makeSlice(20, 20, (ctx) => px(ctx, 5, 5, 10, 10, '#15803D')));
    layers.push(makeSlice(20, 20, (ctx) => px(ctx, 6, 6, 8, 8, '#22C55E')));
    layers.push(makeSlice(20, 20, (ctx) => px(ctx, 7, 7, 6, 6, '#4ADE80')));
    layers.push(makeSlice(20, 20, (ctx) => px(ctx, 8, 8, 4, 4, '#BBF7D0')));
    stack = { w: 20, h: 20, layers };
  } else if (type === 'cone') {
    const layers = [
      makeSlice(12, 12, (ctx) => px(ctx, 2, 2, 8, 8, '#EA580C')),
      makeSlice(12, 12, (ctx) => px(ctx, 3, 3, 6, 6, '#F97316')),
      makeSlice(12, 12, (ctx) => px(ctx, 3, 3, 6, 6, '#F8FAFC')),
      makeSlice(12, 12, (ctx) => px(ctx, 4, 4, 4, 4, '#F97316')),
      makeSlice(12, 12, (ctx) => px(ctx, 5, 5, 2, 2, '#FDBA74'))
    ];
    stack = { w: 12, h: 12, layers };
  } else if (type === 'lantern') {
    const layers = [
      makeSlice(14, 14, (ctx) => px(ctx, 5, 5, 4, 4, '#451A03')),
      makeSlice(14, 14, (ctx) => px(ctx, 6, 6, 2, 2, '#78350F')),
      makeSlice(14, 14, (ctx) => px(ctx, 6, 6, 2, 2, '#78350F')),
      makeSlice(14, 14, (ctx) => px(ctx, 4, 4, 6, 6, '#B91C1C')),
      makeSlice(14, 14, (ctx) => px(ctx, 3, 3, 8, 8, '#EF4444')),
      makeSlice(14, 14, (ctx) => { px(ctx, 3, 3, 8, 8, '#EF4444'); px(ctx, 5, 5, 4, 4, '#FEF08A'); }),
      makeSlice(14, 14, (ctx) => px(ctx, 5, 5, 4, 4, '#FACC15'))
    ];
    stack = { w: 14, h: 14, layers };
  } else if (type === 'crystal') {
    const layers = [
      makeSlice(16, 16, (ctx) => px(ctx, 4, 4, 8, 8, '#1D4ED8')),
      makeSlice(16, 16, (ctx) => px(ctx, 4, 4, 8, 8, '#2563EB')),
      makeSlice(16, 16, (ctx) => px(ctx, 5, 5, 6, 6, '#38BDF8')),
      makeSlice(16, 16, (ctx) => px(ctx, 5, 5, 6, 6, '#7DD3FC')),
      makeSlice(16, 16, (ctx) => px(ctx, 6, 6, 4, 4, '#BAE6FD')),
      makeSlice(16, 16, (ctx) => px(ctx, 7, 7, 2, 2, '#FFFFFF'))
    ];
    stack = { w: 16, h: 16, layers };
  } else if (type === 'lava_pillar') {
    const layers = [
      makeSlice(16, 16, (ctx) => px(ctx, 3, 3, 10, 10, '#1C1917')),
      makeSlice(16, 16, (ctx) => px(ctx, 4, 4, 8, 8, '#292524')),
      makeSlice(16, 16, (ctx) => { px(ctx, 4, 4, 8, 8, '#44403C'); px(ctx, 6, 6, 4, 4, '#EA580C'); }),
      makeSlice(16, 16, (ctx) => { px(ctx, 5, 5, 6, 6, '#EF4444'); px(ctx, 6, 6, 4, 4, '#FACC15'); }),
      makeSlice(16, 16, (ctx) => px(ctx, 6, 6, 4, 4, '#FEF08A'))
    ];
    stack = { w: 16, h: 16, layers };
  } else if (type === 'item_box') {
    const layers = [];
    for (let i = 0; i < 6; i += 1) {
      layers.push(makeSlice(14, 14, (ctx) => {
        px(ctx, 2, 2, 10, 10, i === 0 || i === 5 ? '#F59E0B' : '#FACC15');
        px(ctx, 3, 3, 8, 8, i % 2 === 0 ? '#FEF08A' : '#38BDF8');
        if (i === 5) {
          px(ctx, 6, 4, 2, 3, '#1E1B4B');
          px(ctx, 6, 8, 2, 2, '#1E1B4B');
        }
      }));
    }
    stack = { w: 14, h: 14, layers };
  } else if (type === 'banana') {
    const layers = [
      makeSlice(12, 12, (ctx) => px(ctx, 3, 3, 6, 6, '#EAB308')),
      makeSlice(12, 12, (ctx) => px(ctx, 4, 4, 4, 4, '#FACC15')),
      makeSlice(12, 12, (ctx) => px(ctx, 5, 5, 2, 2, '#713F12'))
    ];
    stack = { w: 12, h: 12, layers };
  } else if (type === 'shell') {
    const layers = [
      makeSlice(12, 12, (ctx) => px(ctx, 3, 3, 6, 6, '#B91C1C')),
      makeSlice(12, 12, (ctx) => { px(ctx, 2, 2, 8, 8, '#EF4444'); px(ctx, 4, 2, 4, 8, '#FFFFFF'); }),
      makeSlice(12, 12, (ctx) => { px(ctx, 2, 2, 8, 8, '#EF4444'); px(ctx, 2, 4, 8, 4, '#FFFFFF'); }),
      makeSlice(12, 12, (ctx) => px(ctx, 3, 3, 6, 6, '#F97316'))
    ];
    stack = { w: 12, h: 12, layers };
  } else {
    // 🏫 台灣校園橘頂司令台（3D 立體地標！）
    const layers = [];
    for (let i = 0; i < 6; i += 1) {
      layers.push(makeSlice(34, 22, (ctx) => {
        px(ctx, 2, 2, 30, 18, i === 0 ? '#CBD5E1' : '#F1F5F9');
        px(ctx, 3, 3, 4, 4, '#B91C1C');
        px(ctx, 27, 3, 4, 4, '#B91C1C');
        px(ctx, 3, 15, 4, 4, '#B91C1C');
        px(ctx, 27, 15, 4, 4, '#B91C1C');
      }));
    }
    layers.push(makeSlice(34, 22, (ctx) => px(ctx, 1, 1, 32, 20, '#EA580C')));
    layers.push(makeSlice(34, 22, (ctx) => px(ctx, 3, 3, 28, 16, '#F97316')));
    layers.push(makeSlice(34, 22, (ctx) => px(ctx, 6, 5, 22, 12, '#FB923C')));
    layers.push(makeSlice(34, 22, (ctx) => px(ctx, 10, 7, 14, 8, '#FACC15')));
    stack = { w: 34, h: 22, layers };
  }

  propStackCache.set(type, stack);
  return stack;
}

/**
 * 核心偽 3D Sprite-Stacking 繪製函式！
 * 將 2D 切片沿螢幕垂直方向逐層堆疊，並依物件方向 angle 旋轉，呈現驚艷的 360° 像素立體感！
 */
export function drawStackedSprite(ctx, stack, x, y, angle, scale = 2, liftZ = 0, layerStep = 2.1, drawShadow = true) {
  if (!stack || !stack.layers) return;

  if (drawShadow) {
    ctx.save();
    ctx.translate(x + 2, y + 3);
    ctx.rotate(angle);
    ctx.fillStyle = 'rgba(7, 10, 18, 0.36)';
    ctx.beginPath();
    ctx.ellipse(0, 0, (stack.w * scale) * 0.48, (stack.h * scale) * 0.45, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  const hw = stack.w / 2;
  const hh = stack.h / 2;
  const layers = stack.layers;

  for (let i = 0; i < layers.length; i += 1) {
    const sy = y - liftZ - i * layerStep;
    ctx.save();
    ctx.translate(x, sy);
    ctx.rotate(angle);
    ctx.scale(scale, scale);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(layers[i], -hw, -hh);
    ctx.restore();
  }
}
