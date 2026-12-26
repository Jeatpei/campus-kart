// 偽 3D 像素操場卡丁車｜主控介面、360° 旋轉車庫展示台、12 關盃賽＋無盡模式、改裝廠、成就與班級車神榜

import { kartAudio } from './sfx.js';
import {
  KART_CATALOG,
  KART_BY_ID,
  getKartVoxelStack,
  drawStackedSprite
} from './voxel-sprites.js';
import {
  TRACK_CATALOG,
  TRACK_BY_ID,
  GARAGE_UPGRADES,
  KART_ACHIEVEMENTS,
  generateRandomTrack
} from './tracks.js';
import { CampusKartEngine } from './race-engine.js';

const STORAGE_KEY = 'campus_kart_v1';
const GACHA_COST = 50;

function loadProfile() {
  const defaults = {
    coins: 80, // 新車手見面禮 80 金幣：可先轉一顆 3D 賽車扭蛋 OR 改裝引擎！
    unlockedKarts: ['pe_red'],
    equippedKart: 'pe_red',
    upgrades: { engine: 0, drift_kit: 0, tires: 0, item_luck: 0, coin_boost: 0 },
    wonTracks: [],       // 已奪下第 1 名冠軍的 trackId 清單
    bestTimes: {},       // { trackId: sec }
    achievements: [],
    stats: {
      totalWins: 0,
      totalDrifts: 0,
      totalHits: 0,
      cc150Wins: 0,
      bestEndlessStreak: 0
    },
    lastPlayerName: '',
    leaderboard: [
      { name: '503 小宇', trackName: '🏃 藍跑道操場衝刺', kartId: 'shiba_gt', rank: 1, timeSec: 34.8 },
      { name: '601 晴晴', trackName: '🏮 夜市彈珠台霓虹道', kartId: 'ninja_f1', rank: 1, timeSec: 59.2 }
    ]
  };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults;
    const p = JSON.parse(raw);
    return {
      ...defaults,
      ...p,
      unlockedKarts: Array.isArray(p.unlockedKarts) && p.unlockedKarts.length ? p.unlockedKarts : defaults.unlockedKarts,
      upgrades: { ...defaults.upgrades, ...(p.upgrades || {}) },
      wonTracks: Array.isArray(p.wonTracks) ? p.wonTracks : [],
      bestTimes: p.bestTimes || {},
      achievements: Array.isArray(p.achievements) ? p.achievements : [],
      stats: { ...defaults.stats, ...(p.stats || {}) },
      leaderboard: Array.isArray(p.leaderboard) ? p.leaderboard : defaults.leaderboard
    };
  } catch {
    return defaults;
  }
}

const profile = loadProfile();
function saveProfile() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
  } catch {}
}

function getGarageBonuses() {
  const u = profile.upgrades;
  return {
    speedMult: 1 + (u.engine || 0) * 0.06,
    driftMult: 1 + (u.drift_kit || 0) * 0.12,
    gripBonus: u.tires || 0,
    luckLv: u.item_luck || 0,
    coinMult: 1 + (u.coin_boost || 0) * 0.18
  };
}

function checkAchievements() {
  const wonSet = new Set(profile.wonTracks);
  const cup1Wins = TRACK_CATALOG.filter((t) => t.cup === 'cup1' && wonSet.has(t.id)).length;
  const cup2Wins = TRACK_CATALOG.filter((t) => t.cup === 'cup2' && wonSet.has(t.id)).length;
  const cup3Wins = TRACK_CATALOG.filter((t) => t.cup === 'cup3' && wonSet.has(t.id)).length;
  const upgradeTotalLv = Object.values(profile.upgrades).reduce((a, b) => a + b, 0);

  const snap = {
    ...profile.stats,
    cup1Wins,
    cup2Wins,
    cup3Wins,
    kartCount: profile.unlockedKarts.length,
    upgradeTotalLv
  };

  let gained = false;
  for (const ach of KART_ACHIEVEMENTS) {
    if (!profile.achievements.includes(ach.id) && ach.check(snap)) {
      profile.achievements.push(ach.id);
      profile.coins += ach.reward;
      gained = true;
      kartAudio.play('gacha');
      showToast(`🏅 達成成就【${ach.emoji} ${ach.name}】！獎金 +${ach.reward} 🪙！`);
    }
  }
  if (gained) {
    saveProfile();
    renderCoins();
  }
}

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));

const els = {
  raceCanvas: $('#race-canvas'),
  titleOverlay: $('#title-overlay'),
  titleKartName: $('#title-kart-name'),
  titleTrophyCnt: $('#title-trophy-cnt'),
  titleTurntableWrap: $('#title-turntable-wrap'),
  titleTurntable: $('#title-turntable'),
  startTrackBadge: $('#start-track-badge'),
  topCoins: $('#top-coins'),

  // HUD
  hudTrackLbl: $('#hud-track-lbl'),
  hudRankVal: $('#hud-rank-val'),
  hudLapVal: $('#hud-lap-val'),
  hudSpeedVal: $('#hud-speed-val'),
  hudItemVal: $('#hud-item-val'),

  // Controls
  btnStartRace: $('#btn-start-race'),
  btnStartEndless: $('#btn-start-endless'),
  btnTitleGarage: $('#btn-title-garage'),
  btnOpenGarage: $('#btn-open-garage'),
  btnOpenUpgrades: $('#btn-open-upgrades'),
  btnOpenLb: $('#btn-open-lb'),
  btnToggleAudio: $('#btn-toggle-audio'),
  btnDrift: $('#btn-drift'),
  btnUseItem: $('#btn-use-item'),
  btnToggleCam: $('#btn-toggle-cam'),
  btnRestartRace: $('#btn-restart-race'),
  chkTimeTrial: $('#chk-time-trial'),
  trackList: $('#track-list'),

  // Garage Modal
  garageModal: $('#garage-modal'),
  garageTurntableWrap: $('#garage-turntable-wrap'),
  garageTurntable: $('#garage-turntable'),
  garagePreviewName: $('#garage-preview-name'),
  garagePreviewDesc: $('#garage-preview-desc'),
  garageCoins: $('#garage-coins'),
  btnPullKart: $('#btn-pull-kart'),
  gachaBanner: $('#gacha-banner'),
  kartGrid: $('#kart-grid'),
  btnCloseGarage: $('#btn-close-garage'),

  // Upgrade & Achievements Modal
  upgradeModal: $('#upgrade-modal'),
  upgCoins: $('#upg-coins'),
  upgAchCnt: $('#upg-ach-cnt'),
  upgPanelParts: $('#upg-panel-parts'),
  upgPanelAch: $('#upg-panel-ach'),
  btnCloseUpgrades: $('#btn-close-upgrades'),

  // Leaderboard Modal
  lbModal: $('#lb-modal'),
  lbTbody: $('#lb-tbody'),
  btnCloseLb: $('#btn-close-lb'),

  // Result Modal
  resultModal: $('#result-modal'),
  resMedal: $('#res-medal'),
  resTitle: $('#res-title'),
  resSummary: $('#res-summary'),
  resPlayerName: $('#res-player-name'),
  btnNextTrack: $('#btn-next-track'),
  btnSaveRecord: $('#btn-save-record'),
  btnResRetry: $('#btn-res-retry'),
  btnResGarage: $('#btn-res-garage'),

  toast: $('#toast')
};

let toastTimer = null;
function showToast(msg) {
  if (!els.toast) return;
  els.toast.textContent = msg;
  els.toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => els.toast.classList.remove('show'), 2700);
}

let selectedCup = 'cup1';
let selectedTrackId = 'c1_track';
let selectedCc = 100;
let currentRaceDef = TRACK_BY_ID.get('c1_track');
let currentMode = 'cup';
let endlessStreak = 0;
let lastResult = null;
let recordSaved = false;
let currentUpgTab = 'parts';
let previewKartId = profile.equippedKart;

// =========================================================
// 360° 互動偽 3D 像素旋轉展示台（大廳與車庫皆可手指／滑鼠 360° 轉動！）
// =========================================================
const turntableState = {
  angle: 0.4,
  dragging: false,
  lastX: 0
};

function bindTurntableDrag(wrapEl) {
  wrapEl.addEventListener('pointerdown', (e) => {
    turntableState.dragging = true;
    turntableState.lastX = e.clientX;
    wrapEl.setPointerCapture?.(e.pointerId);
  });
  wrapEl.addEventListener('pointermove', (e) => {
    if (!turntableState.dragging) return;
    const dx = e.clientX - turntableState.lastX;
    turntableState.lastX = e.clientX;
    turntableState.angle += dx * 0.024;
  });
  const end = () => { turntableState.dragging = false; };
  wrapEl.addEventListener('pointerup', end);
  wrapEl.addEventListener('pointercancel', end);
}

function drawTurntableOn(canvas, kartId, scale = 3.2) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.width;
  const H = canvas.height;
  ctx.clearRect(0, 0, W, H);
  ctx.imageSmoothingEnabled = false;

  // 圓形轉盤光環
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(W / 2, H * 0.72, W * 0.34, H * 0.16, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(56, 189, 248, 0.22)';
  ctx.fill();
  ctx.strokeStyle = '#FACC15';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();

  const stack = getKartVoxelStack(kartId);
  drawStackedSprite(ctx, stack, W / 2, H * 0.7, turntableState.angle, scale, 0, scale * 1.05, true);
}

function animateTurntables() {
  if (!turntableState.dragging) {
    turntableState.angle += 0.022;
  }
  if (!els.titleOverlay.hidden) {
    drawTurntableOn(els.titleTurntable, profile.equippedKart, 3.2);
  }
  if (els.garageModal.classList.contains('open')) {
    drawTurntableOn(els.garageTurntable, previewKartId, 3.1);
  }
  requestAnimationFrame(animateTurntables);
}

// =========================================================
// 核心競速引擎初始化
// =========================================================
const engine = new CampusKartEngine(els.raceCanvas, {
  onHudUpdate: (hud) => renderHud(hud),
  onDriftTurbo: () => {
    profile.stats.totalDrifts += 1;
    saveProfile();
    checkAchievements();
  },
  onItemHit: () => {
    profile.stats.totalHits += 1;
    saveProfile();
    checkAchievements();
  },
  onRaceFinish: (res) => {
    lastResult = res;
    recordSaved = false;
    profile.coins += res.coinsEarned;

    if (res.rank === 1) {
      profile.stats.totalWins += 1;
      if (res.cc >= 150) profile.stats.cc150Wins += 1;
      if (res.mode === 'cup' && !profile.wonTracks.includes(res.trackId)) {
        profile.wonTracks.push(res.trackId);
      }
      if (res.mode === 'endless') {
        endlessStreak += 1;
        if (endlessStreak > profile.stats.bestEndlessStreak) {
          profile.stats.bestEndlessStreak = endlessStreak;
        }
      }
    } else if (res.mode === 'endless') {
      endlessStreak = 0;
    }

    // 更新本賽道最速紀錄
    if (res.mode !== 'endless') {
      const prevBest = profile.bestTimes[res.trackId];
      if (!prevBest || res.timeSec < prevBest) {
        profile.bestTimes[res.trackId] = res.timeSec;
      }
    }

    saveProfile();
    checkAchievements();
    renderCoins();
    renderTrackList();

    const medals = ['🥇', '🥈', '🥉', '🏁'];
    els.resMedal.textContent = res.mode === 'time' ? '⏱️' : (medals[res.rank - 1] || '🏁');
    els.resTitle.textContent = res.mode === 'time'
      ? `計時完賽：${res.timeSec.toFixed(2)} 秒！`
      : res.rank === 1
        ? `🏆 冠軍制霸！第 1 名衝線！`
        : `衝線完成！拿下第 ${res.rank} 名！`;
    els.resSummary.innerHTML =
      `賽道：<strong>${res.trackName}</strong>（${res.cc}cc）｜完賽時間 <strong>${res.timeSec.toFixed(2)}s</strong><br>` +
      `獲得金幣 <strong style="color:var(--gold);">+${res.coinsEarned} 🪙</strong>（現有 ${profile.coins} 🪙）` +
      (res.mode === 'endless' ? `<br>🔥 無盡連勝紀錄：<strong>${endlessStreak} 連勝</strong>` : '');

    els.resPlayerName.value = profile.lastPlayerName || '';
    els.btnSaveRecord.disabled = false;
    els.btnSaveRecord.textContent = '🏆 登錄車神榜';
    els.btnNextTrack.textContent = res.mode === 'endless' ? '🎲 生成下一條隨機賽道！' : '➡️ 挑戰下一關！';
    els.resultModal.classList.add('open');
  }
});

// =========================================================
// UI 繪製函式
// =========================================================
function renderCoins() {
  els.topCoins.textContent = String(profile.coins);
  els.garageCoins.textContent = String(profile.coins);
  els.upgCoins.textContent = String(profile.coins);
  const k = KART_BY_ID.get(profile.equippedKart) || KART_CATALOG[0];
  els.titleKartName.textContent = `${k.emoji} ${k.name}`;
  els.titleTrophyCnt.textContent = `已奪冠 ${profile.wonTracks.length}/12 賽道`;
}

function renderHud(hud) {
  const rankOrd = ['1st 🥇', '2nd 🥈', '3rd 🥉', '4th'];
  els.hudTrackLbl.textContent = `${hud.trackName}（${hud.cc}cc）`;
  els.hudRankVal.textContent = currentMode === 'time' ? '⏱️ 單人計時' : (rankOrd[hud.rank - 1] || `${hud.rank}th`);
  els.hudLapVal.textContent = `第 ${hud.lap}/${hud.totalLaps} 圈・${hud.raceTime.toFixed(1)}s`;
  els.hudSpeedVal.textContent = `${hud.speedKmh} km/h`;

  if (hud.item) {
    els.hudItemVal.textContent = `${hud.item.emoji} ${hud.item.name}`;
    els.btnUseItem.disabled = false;
    els.btnUseItem.textContent = `${hud.item.emoji} 使用道具！`;
  } else {
    els.hudItemVal.textContent = '尚無道具';
    els.btnUseItem.disabled = true;
    els.btnUseItem.textContent = '🎁 丟道具';
  }
}

function renderTrackList() {
  $$('.cup-tab').forEach((btn) => btn.classList.toggle('active', btn.dataset.cup === selectedCup));

  if (selectedCup === 'endless') {
    els.trackList.innerHTML = `
      <div style="background:var(--surface-inset);border:2px solid var(--purple);border-radius:14px;padding:14px;text-align:center;">
        <div style="font-size:2rem;">🎲🌀🏎️</div>
        <div style="font-size:1.05rem;font-weight:900;color:var(--gold);margin:4px 0;">無盡隨機賽道產生器</div>
        <p style="font-size:0.8rem;color:var(--ink-secondary);margin:0 0 12px;">
          每次點擊都用數學曲線即時打造一條全新封閉賽道＋隨機校園主題！永遠玩不完！<br>
          目前連勝：<strong style="color:var(--sky);">${endlessStreak} 場</strong>（歷史最高 ${profile.stats.bestEndlessStreak} 連勝）
        </p>
        <button type="button" class="btn btn-purple" id="btn-launch-endless-panel" style="width:100%;">🎲 立刻生成全新隨機賽道開飆！</button>
      </div>
    `;
    $('#btn-launch-endless-panel').addEventListener('click', () => startEndlessRace());
    return;
  }

  const list = TRACK_CATALOG.filter((t) => t.cup === selectedCup);
  els.trackList.innerHTML = '';
  list.forEach((t) => {
    const won = profile.wonTracks.includes(t.id);
    const best = profile.bestTimes[t.id];
    const isSel = selectedTrackId === t.id;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `track-card${isSel ? ' selected' : ''}${won ? ' won' : ''}`;
    btn.dataset.trackId = t.id;
    btn.innerHTML = `
      <div style="min-width:0;">
        <div style="font-size:0.9rem;font-weight:900;">
          ${won ? '🏆' : `#${t.index}`} ${t.emoji} ${t.name}
        </div>
        <div style="font-size:0.73rem;color:var(--ink-muted);margin-top:2px;">${t.desc}</div>
        <div style="font-size:0.71rem;color:var(--sky);margin-top:3px;font-family:var(--font-num);font-weight:800;">
          ${t.laps} 圈・目標 ${t.parSec}s ${best ? `｜最佳 ${best.toFixed(1)}s` : ''}
        </div>
      </div>
      <span class="btn btn-sm ${isSel ? 'btn-gold' : 'btn-sky'}">開飆</span>
    `;
    btn.addEventListener('click', () => {
      selectedTrackId = t.id;
      els.startTrackBadge.textContent = `第 ${t.index} 關`;
      startTrackRace(t, els.chkTimeTrial.checked ? 'time' : 'cup');
    });
    els.trackList.appendChild(btn);
  });
}

function startTrackRace(trackDef, mode = 'cup') {
  currentRaceDef = trackDef;
  currentMode = mode;
  els.titleOverlay.hidden = true;
  els.resultModal.classList.remove('open');
  renderTrackList();
  engine.startRace({
    trackDef,
    kartId: profile.equippedKart,
    mode,
    cc: selectedCc,
    garageBonuses: getGarageBonuses()
  });
  showToast(`🏁 ${trackDef.emoji} ${trackDef.name} 開跑！按住甩尾集滿藍火／橘火噴射！`);
}

function startEndlessRace() {
  const rndTrack = generateRandomTrack(endlessStreak + 1);
  startTrackRace(rndTrack, 'endless');
}

// =========================================================
// 360° 偽 3D 車庫＆扭蛋機
// =========================================================
function renderGarageModal() {
  renderCoins();
  els.btnPullKart.disabled = profile.coins < GACHA_COST;
  const pv = KART_BY_ID.get(previewKartId) || KART_CATALOG[0];
  els.garagePreviewName.textContent = `【${pv.rarity}】${pv.emoji} ${pv.name}`;
  els.garagePreviewDesc.textContent = `${pv.desc}（${pv.bonus}）`;

  els.kartGrid.innerHTML = '';
  KART_CATALOG.forEach((k) => {
    const owned = profile.unlockedKarts.includes(k.id);
    const equipped = profile.equippedKart === k.id;
    const card = document.createElement('div');
    card.className = `kart-card${equipped ? ' equipped' : ''}${owned ? '' : ' locked'}`;
    card.innerHTML = `
      <div>
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <span style="font-size:1.35rem;">${k.emoji}</span>
          <span class="rarity-tag ${k.rarity}">${k.rarity}</span>
        </div>
        <div style="font-size:0.88rem;font-weight:900;margin-top:3px;">${k.name}</div>
        <div style="font-size:0.72rem;color:var(--ink-muted);margin-top:2px;">${k.bonus}</div>
      </div>
      <div style="display:flex;gap:5px;margin-top:4px;">
        <button type="button" class="btn btn-sm" data-preview-kart="${k.id}" style="flex:1;">🔄 360°賞車</button>
        <button type="button" class="btn btn-sm ${equipped ? 'btn-emerald' : owned ? 'btn-sky' : ''}" data-equip-kart="${k.id}" ${owned ? '' : 'disabled'} style="flex:1;">
          ${equipped ? '✅ 出戰中' : owned ? '換車' : '🔒 扭蛋'}
        </button>
      </div>
    `;
    card.querySelector('[data-preview-kart]').addEventListener('click', () => {
      previewKartId = k.id;
      renderGarageModal();
    });
    const eqBtn = card.querySelector('[data-equip-kart]');
    if (owned && !equipped) {
      eqBtn.addEventListener('click', () => {
        profile.equippedKart = k.id;
        previewKartId = k.id;
        saveProfile();
        renderGarageModal();
        showToast(`🏎️ 已換上偽 3D 戰車【${k.emoji} ${k.name}】！`);
      });
    }
    els.kartGrid.appendChild(card);
  });
}

function pullKartGacha() {
  if (profile.coins < GACHA_COST) {
    showToast(`還差 ${GACHA_COST - profile.coins} 🪙，再去跑一場就能抽囉！`);
    return;
  }
  profile.coins -= GACHA_COST;
  const locked = KART_CATALOG.filter((k) => !profile.unlockedKarts.includes(k.id));
  const pool = locked.length > 0 && Math.random() < 0.88 ? locked : KART_CATALOG;
  const picked = pool[Math.floor(Math.random() * pool.length)];

  const isNew = !profile.unlockedKarts.includes(picked.id);
  if (isNew) {
    profile.unlockedKarts.push(picked.id);
    profile.equippedKart = picked.id;
  } else {
    profile.coins += 25;
  }
  previewKartId = picked.id;
  saveProfile();
  kartAudio.play('gacha');
  checkAchievements();

  els.gachaBanner.hidden = false;
  els.gachaBanner.innerHTML = isNew
    ? `🎉 抽到全新【${picked.rarity}】<strong>${picked.emoji} ${picked.name}</strong>！快拖曳上方轉盤 360° 欣賞！`
    : `✨ 轉出【${picked.rarity}】${picked.emoji} ${picked.name}（已擁有，退還 25 🪙 幸運金幣！）`;
  renderGarageModal();
}

// =========================================================
// 永久改裝廠 ＋ 12 項車神成就
// =========================================================
function renderUpgradeModal() {
  renderCoins();
  els.upgAchCnt.textContent = `${profile.achievements.length}/${KART_ACHIEVEMENTS.length}`;
  $$('[data-upg-tab]').forEach((b) => b.classList.toggle('active', b.dataset.upgTab === currentUpgTab));
  els.upgPanelParts.hidden = currentUpgTab !== 'parts';
  els.upgPanelAch.hidden = currentUpgTab !== 'ach';

  els.upgPanelParts.innerHTML = '';
  GARAGE_UPGRADES.forEach((u) => {
    const lv = profile.upgrades[u.id] || 0;
    const maxed = lv >= u.maxLv;
    const cost = u.baseCost + lv * u.stepCost;
    const canBuy = !maxed && profile.coins >= cost;
    const row = document.createElement('div');
    row.className = `upgrade-item${canBuy ? ' can-buy' : ''}`;
    row.innerHTML = `
      <div style="min-width:0;">
        <div style="font-size:0.9rem;font-weight:900;">${u.emoji} ${u.name} <span style="color:var(--gold);font-family:var(--font-num);font-size:0.78rem;">Lv.${lv}/${u.maxLv}</span></div>
        <div style="font-size:0.74rem;color:var(--ink-muted);margin-top:2px;">${u.desc}</div>
      </div>
      <button type="button" class="btn btn-sm ${canBuy ? 'btn-gold' : ''}" data-buy-part="${u.id}" ${canBuy ? '' : 'disabled'}>
        ${maxed ? 'MAX' : `${cost} 🪙`}
      </button>
    `;
    row.querySelector('[data-buy-part]').addEventListener('click', () => {
      if (maxed || profile.coins < cost) return;
      profile.coins -= cost;
      profile.upgrades[u.id] = lv + 1;
      saveProfile();
      kartAudio.play('upgrade');
      showToast(`🔧 改裝完成！【${u.name}】升至 Lv.${lv + 1}！`);
      checkAchievements();
      renderUpgradeModal();
    });
    els.upgPanelParts.appendChild(row);
  });

  els.upgPanelAch.innerHTML = KART_ACHIEVEMENTS.map((a) => {
    const done = profile.achievements.includes(a.id);
    return `
      <div class="upgrade-item ${done ? 'done' : ''}">
        <div>
          <div style="font-size:0.88rem;font-weight:900;">${a.emoji} ${a.name}</div>
          <div style="font-size:0.74rem;color:var(--ink-muted);">${a.desc}</div>
        </div>
        <span class="rarity-tag ${done ? 'SSR' : ''}">${done ? `✅ 已領 +${a.reward}🪙` : `+${a.reward}🪙`}</span>
      </div>
    `;
  }).join('');
}

// =========================================================
// 班級車神榜
// =========================================================
function renderLeaderboard() {
  const medals = ['🥇', '🥈', '🥉'];
  const list = [...profile.leaderboard].sort((a, b) => a.timeSec - b.timeSec).slice(0, 10);
  els.lbTbody.innerHTML = list.map((row, idx) => {
    const k = KART_BY_ID.get(row.kartId) || KART_CATALOG[0];
    return `
      <tr>
        <td style="font-weight:900;">${medals[idx] || `#${idx + 1}`}</td>
        <td style="font-weight:900;">${escapeHtml(row.name)}</td>
        <td>${escapeHtml(row.trackName)}</td>
        <td>${k.emoji} ${k.name}</td>
        <td style="font-family:var(--font-num);color:var(--gold);font-weight:900;">${Number(row.timeSec).toFixed(2)}s</td>
      </tr>
    `;
  }).join('');
}

function escapeHtml(s) {
  return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// =========================================================
// 事件綁定（鍵盤＋手機長按手把＋360° 轉盤拖曳）
// =========================================================
function bindEvents() {
  bindTurntableDrag(els.titleTurntableWrap);
  bindTurntableDrag(els.garageTurntableWrap);

  els.btnStartRace.addEventListener('click', () => {
    const t = TRACK_BY_ID.get(selectedTrackId) || TRACK_CATALOG[0];
    startTrackRace(t, els.chkTimeTrial.checked ? 'time' : 'cup');
  });
  els.btnStartEndless.addEventListener('click', () => startEndlessRace());
  els.btnRestartRace.addEventListener('click', () => {
    if (currentRaceDef) startTrackRace(currentRaceDef, currentMode);
  });

  // 切換視角：360° 俯視（看車子 360° 轉） vs 車頭朝上（看整座操場旋轉）
  els.btnToggleCam.addEventListener('click', () => {
    const next = engine.cameraMode === 'topdown' ? 'chase' : 'topdown';
    engine.setCameraMode(next);
    els.btnToggleCam.textContent = next === 'topdown' ? '🎥 視角：360°俯視' : '🧭 視角：車頭朝上';
    showToast(next === 'topdown' ? '🎥 360° 俯視：完整欣賞像素賽車立體旋轉！' : '🧭 車頭朝上：整座台灣校園賽道隨車旋轉！');
  });

  // 速度分級 50cc / 100cc / 150cc
  $$('[data-cc]').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedCc = Number(btn.dataset.cc);
      $$('[data-cc]').forEach((b) => b.classList.toggle('active', b === btn));
      showToast(`⚡ 已切換速度分級：${selectedCc}cc！`);
    });
  });

  // 盃賽分頁
  $$('[data-cup]').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedCup = btn.dataset.cup;
      renderTrackList();
    });
  });

  // 音效開關
  let audioMode = 0;
  els.btnToggleAudio.addEventListener('click', () => {
    audioMode = (audioMode + 1) % 3;
    if (audioMode === 0) {
      kartAudio.setMuted(false);
      kartAudio.setBgmEnabled(true);
      if (engine.state === 'racing') kartAudio.startBgm(selectedCc >= 150);
      els.btnToggleAudio.textContent = '🔊';
      showToast('🔊 已開啟引擎聲、8-bit 音效與配樂');
    } else if (audioMode === 1) {
      kartAudio.setMuted(false);
      kartAudio.setBgmEnabled(false);
      els.btnToggleAudio.textContent = '🎵';
      showToast('🎵 已關閉背景音樂（保留引擎與道具音效）');
    } else {
      kartAudio.setMuted(true);
      els.btnToggleAudio.textContent = '🔇';
      showToast('🔇 已靜音');
    }
  });

  // 彈窗按鈕
  const openGarage = () => {
    engine.setPaused(true);
    previewKartId = profile.equippedKart;
    els.gachaBanner.hidden = true;
    renderGarageModal();
    els.garageModal.classList.add('open');
  };
  els.btnOpenGarage.addEventListener('click', openGarage);
  els.btnTitleGarage.addEventListener('click', openGarage);
  els.btnResGarage.addEventListener('click', () => {
    els.resultModal.classList.remove('open');
    openGarage();
  });
  els.btnCloseGarage.addEventListener('click', () => {
    els.garageModal.classList.remove('open');
    engine.setPaused(false);
  });
  els.btnPullKart.addEventListener('click', pullKartGacha);

  const openUpgrades = () => {
    engine.setPaused(true);
    renderUpgradeModal();
    els.upgradeModal.classList.add('open');
  };
  els.btnOpenUpgrades.addEventListener('click', openUpgrades);
  els.btnCloseUpgrades.addEventListener('click', () => {
    els.upgradeModal.classList.remove('open');
    engine.setPaused(false);
  });
  $$('[data-upg-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      currentUpgTab = btn.dataset.upgTab;
      renderUpgradeModal();
    });
  });

  els.btnOpenLb.addEventListener('click', () => {
    engine.setPaused(true);
    renderLeaderboard();
    els.lbModal.classList.add('open');
  });
  els.btnCloseLb.addEventListener('click', () => {
    els.lbModal.classList.remove('open');
    engine.setPaused(false);
  });

  // 賽後頒獎台操作
  els.btnNextTrack.addEventListener('click', () => {
    if (currentMode === 'endless') {
      startEndlessRace();
      return;
    }
    const idx = TRACK_CATALOG.findIndex((t) => t.id === selectedTrackId);
    const next = TRACK_CATALOG[(idx + 1) % TRACK_CATALOG.length];
    selectedTrackId = next.id;
    selectedCup = next.cup;
    els.startTrackBadge.textContent = `第 ${next.index} 關`;
    startTrackRace(next, els.chkTimeTrial.checked ? 'time' : 'cup');
  });
  els.btnResRetry.addEventListener('click', () => {
    if (currentRaceDef) startTrackRace(currentRaceDef, currentMode);
  });
  els.btnSaveRecord.addEventListener('click', () => {
    if (!lastResult || recordSaved) return;
    const name = els.resPlayerName.value.trim() || '神秘操場車神';
    profile.lastPlayerName = name;
    profile.leaderboard.push({
      name,
      trackName: lastResult.trackName,
      kartId: lastResult.kartId,
      rank: lastResult.rank,
      timeSec: lastResult.timeSec
    });
    profile.leaderboard = profile.leaderboard.sort((a, b) => a.timeSec - b.timeSec).slice(0, 10);
    saveProfile();
    recordSaved = true;
    els.btnSaveRecord.disabled = true;
    els.btnSaveRecord.textContent = '✅ 已登錄車神榜！';
    showToast(`🏆 恭喜 ${name} 登上操場車神榜！`);
  });

  // 道具按鈕與方向盤長按
  els.btnUseItem.addEventListener('click', () => engine.usePlayerItem());
  $$('.drive-btn[data-key]').forEach((btn) => {
    const code = btn.dataset.key;
    const down = (e) => {
      e.preventDefault();
      engine.keys.add(code);
      btn.classList.add('pressed');
    };
    const up = () => {
      engine.keys.delete(code);
      btn.classList.remove('pressed');
    };
    btn.addEventListener('pointerdown', down);
    btn.addEventListener('pointerup', up);
    btn.addEventListener('pointerleave', up);
    btn.addEventListener('pointercancel', up);
  });

  window.addEventListener('keydown', (e) => {
    if (document.activeElement?.tagName === 'INPUT') return;
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(e.code)) {
      e.preventDefault();
    }
    engine.keys.add(e.code);
    if (e.code === 'Space') engine.usePlayerItem();
  });
  window.addEventListener('keyup', (e) => engine.keys.delete(e.code));
}

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}

renderCoins();
renderTrackList();
bindEvents();
animateTurntables();
