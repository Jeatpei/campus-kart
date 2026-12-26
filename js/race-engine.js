// 偽 3D 像素操場卡丁車｜60fps Sprite-Stacking 競速、甩尾小渦輪、飛天跳台、6 種校園道具與 AI 對手核心引擎

import { kartAudio } from './sfx.js';
import {
  KART_CATALOG,
  KART_BY_ID,
  getKartVoxelStack,
  getPropVoxelStack,
  drawStackedSprite
} from './voxel-sprites.js';
import { buildTrackGeometry } from './tracks.js';

export const ITEM_DEFS = {
  tea: { id: 'tea', emoji: '🧃', name: '麥香紅茶渦輪', desc: '瞬間高速衝刺＋彩虹尾焰！' },
  shell: { id: 'shell', emoji: '🏀', name: '追蹤紅白躲避球', desc: '鎖定前車砸下去直接 360° 打轉！' },
  banana: { id: 'banana', emoji: '🍌', name: '營養午餐香蕉皮', desc: '丟在身後讓追兵 360° 旋轉打滑！' },
  horn: { id: 'horn', emoji: '📣', name: '體育老師震波喇叭', desc: '金色音波震飛周圍所有對手！' },
  shield: { id: 'shield', emoji: '🛡️', name: '無敵鐵桶護盾', desc: '5 秒無敵金光＋加速撞飛對手！' },
  thunder: { id: 'thunder', emoji: '⚡', name: '午後大雷雨閃電', desc: '閃電劈中全部前方敵車並減速！' }
};

const CANVAS_W = 680;
const CANVAS_H = 480;

const CC_SPEED_MULT = {
  50: 0.88,
  100: 1.0,
  150: 1.16
};

export class CampusKartEngine {
  constructor(canvas, hooks = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.canvas.width = CANVAS_W;
    this.canvas.height = CANVAS_H;
    this.ctx.imageSmoothingEnabled = false;

    // hooks: { onHudUpdate, onRaceFinish, onToast, onDriftTurbo, onItemHit }
    this.hooks = hooks;
    this.keys = new Set();
    this.running = false;
    this.paused = false;
    this.rafId = null;
    this.lastTs = 0;
    this.tick = 0;

    // 視角模式：'topdown'（固定北上，完整欣賞車子 360° 立體旋轉！）｜ 'chase'（車頭朝上，整座賽道跟著 360° 旋轉！）
    this.cameraMode = 'topdown';
    this.autoAccel = true;

    this.track = null;
    this.mode = 'cup'; // 'cup' | 'endless' | 'time'
    this.cc = 100;
    this.playerKartId = 'pe_red';
    this.garageBonuses = { speedMult: 1, driftMult: 1, gripBonus: 0, luckLv: 0, coinMult: 1 };

    this.state = 'idle'; // 'idle' | 'countdown' | 'racing' | 'finished'
    this.countdownTimer = 0;
    this.lastCountNum = 4;
    this.raceTime = 0;

    this.racers = [];
    this.player = null;
    this.shells = [];
    this.bananas = [];
    this.skids = [];
    this.particles = [];
    this.floatTexts = [];
    this.shockwaves = [];
    this.lightningFlash = 0;
    this.screenShake = 0;

    this.cam = { x: 0, y: 0, angle: 0 };
  }

  setCameraMode(mode) {
    this.cameraMode = mode;
  }

  setPaused(flag) {
    this.paused = flag;
    if (flag) {
      kartAudio.stopEngine();
      kartAudio.stopBgm();
    } else if (this.state === 'racing') {
      kartAudio.startBgm(this.cc >= 150);
    }
  }

  startRace({ trackDef, kartId, mode = 'cup', cc = 100, garageBonuses }) {
    this.track = buildTrackGeometry(trackDef);
    this.playerKartId = kartId || 'pe_red';
    this.mode = mode;
    this.cc = cc;
    this.garageBonuses = {
      speedMult: 1, driftMult: 1, gripBonus: 0, luckLv: 0, coinMult: 1,
      ...(garageBonuses || {})
    };

    this.shells = [];
    this.bananas = [];
    this.skids = [];
    this.particles = [];
    this.floatTexts = [];
    this.shockwaves = [];
    this.lightningFlash = 0;
    this.screenShake = 0;
    this.raceTime = 0;

    this._spawnRacers();
    this.cam.x = this.player.x;
    this.cam.y = this.player.y;
    this.cam.angle = this.player.angle;

    this.state = 'countdown';
    this.countdownTimer = 2.6;
    this.lastCountNum = 4;
    this.paused = false;
    this.running = true;

    kartAudio.ensure();
    this._emitHud();

    if (!this.rafId) {
      this.lastTs = performance.now();
      this.rafId = requestAnimationFrame((ts) => this._loop(ts));
    }
  }

  _spawnRacers() {
    this.racers = [];
    const samples = this.track.samples;
    const total = samples.length;

    // 選出 3 台不同造型的 AI 對手（最後一關保證出現 🕶️ 倔強體育老師終極車神！）
    const rivalPool = KART_CATALOG.filter((k) => k.id !== this.playerKartId);
    const shuffled = [...rivalPool].sort(() => Math.random() - 0.5);
    const rivalDefs = [];
    if (this.track.id === 'c3_boss' && this.playerKartId !== 'pe_teacher_ssr') {
      rivalDefs.push(KART_BY_ID.get('pe_teacher_ssr'));
    }
    for (const k of shuffled) {
      if (rivalDefs.length >= 3) break;
      if (!rivalDefs.includes(k)) rivalDefs.push(k);
    }

    const slots = this.mode === 'time'
      ? [{ isPlayer: true, kartId: this.playerKartId, name: '你', offsetBack: 2, lat: 0 }]
      : [
          { isPlayer: false, kartId: rivalDefs[0].id, name: rivalDefs[0].name, offsetBack: 1, lat: -26, aiOffset: -20, aiPace: 1.03 },
          { isPlayer: false, kartId: rivalDefs[1].id, name: rivalDefs[1].name, offsetBack: 2, lat: 26, aiOffset: 18, aiPace: 0.98 },
          { isPlayer: false, kartId: rivalDefs[2].id, name: rivalDefs[2].name, offsetBack: 3, lat: -26, aiOffset: 0, aiPace: 0.94 },
          { isPlayer: true, kartId: this.playerKartId, name: '你', offsetBack: 4, lat: 26, aiOffset: 0, aiPace: 1 }
        ];

    slots.forEach((slot, idx) => {
      const spIdx = (total - slot.offsetBack * 2) % total;
      const sp = samples[spIdx];
      const def = KART_BY_ID.get(slot.kartId) || KART_CATALOG[0];
      const r = {
        id: idx,
        isPlayer: slot.isPlayer,
        kartId: def.id,
        name: slot.name,
        def,
        stack: getKartVoxelStack(def.id),
        x: sp.x + sp.nx * slot.lat,
        y: sp.y + sp.ny * slot.lat,
        angle: sp.angle,
        visualSpin: 0,
        speed: 0,
        vx: 0,
        vy: 0,
        z: 0,
        vz: 0,
        drifting: false,
        driftDir: 0,
        driftCharge: 0, // 0..2.2s (0.55藍火, 1.25橘火, 1.9紫火!)
        boostTimer: 0,
        boostPower: 0,
        spinoutTimer: 0,
        shieldTimer: 0,
        shrinkTimer: 0,
        item: null,
        aiItemDelay: 1.5 + Math.random() * 2,
        aiOffset: slot.aiOffset || 0,
        aiPace: slot.aiPace || 1,
        segIndex: spIdx,
        lap: 1,
        maxSegReached: 0,
        totalProgress: spIdx - total,
        finished: false,
        finishTime: 0,
        finishRank: 0
      };
      this.racers.push(r);
      if (slot.isPlayer) this.player = r;
    });
  }

  usePlayerItem() {
    if (this.state !== 'racing' || !this.player || !this.player.item) return false;
    this._activateItem(this.player);
    return true;
  }

  _activateItem(racer) {
    const itemId = racer.item;
    if (!itemId) return;
    racer.item = null;

    if (itemId === 'tea') {
      racer.boostTimer = 1.65;
      racer.boostPower = 155;
      if (racer.isPlayer) {
        kartAudio.play('boost');
        this.screenShake = 6;
        this._spawnFloat(racer.x, racer.y - 26, '🧃 麥香紅茶超渦輪！！', '#FEF08A');
      }
      this._spawnBurst(racer.x, racer.y, '#FACC15', 14);
    } else if (itemId === 'shell') {
      const a = racer.angle;
      this.shells.push({
        owner: racer,
        x: racer.x + Math.cos(a) * 26,
        y: racer.y + Math.sin(a) * 26,
        vx: Math.cos(a) * 470,
        vy: Math.sin(a) * 470,
        life: 4.5,
        spin: 0
      });
      if (racer.isPlayer) {
        kartAudio.play('shell');
        this._spawnFloat(racer.x, racer.y - 24, '🏀 發射追蹤躲避球！', '#FB7185');
      }
    } else if (itemId === 'banana') {
      const a = racer.angle + Math.PI;
      this.bananas.push({
        owner: racer,
        x: racer.x + Math.cos(a) * 28,
        y: racer.y + Math.sin(a) * 28,
        safeTimer: 0.45
      });
      if (racer.isPlayer) {
        kartAudio.play('banana');
        this._spawnFloat(racer.x, racer.y - 24, '🍌 丟出香蕉皮陷阱！', '#FACC15');
      }
    } else if (itemId === 'horn') {
      this.shockwaves.push({ x: racer.x, y: racer.y, r: 16, maxR: 130, life: 0.45 });
      if (racer.isPlayer) {
        kartAudio.play('horn');
        this.screenShake = 9;
        this._spawnFloat(racer.x, racer.y - 26, '📣 體育老師金色震波喇叭！', '#FEF08A');
      }
      // 震飛周圍所有敵車與飛來的躲避球！
      this.shells = this.shells.filter((s) => Math.hypot(s.x - racer.x, s.y - racer.y) > 130);
      this.racers.forEach((other) => {
        if (other !== racer && Math.hypot(other.x - racer.x, other.y - racer.y) < 130) {
          this._hitRacer(other, racer, '📣 被震波喇叭震暈！');
        }
      });
    } else if (itemId === 'shield') {
      racer.shieldTimer = 5.0;
      racer.boostTimer = Math.max(racer.boostTimer, 1.1);
      racer.boostPower = Math.max(racer.boostPower, 90);
      if (racer.isPlayer) {
        kartAudio.play('boost');
        this._spawnFloat(racer.x, racer.y - 26, '🛡️ 無敵鐵桶護盾啟動！', '#38BDF8');
      }
    } else if (itemId === 'thunder') {
      this.lightningFlash = 0.45;
      if (racer.isPlayer) {
        kartAudio.play('thunder');
        this.screenShake = 11;
        this._spawnFloat(racer.x, racer.y - 26, '⚡ 午後大雷雨劈飛前車！', '#FDE047');
      }
      this.racers.forEach((other) => {
        if (other !== racer && other.totalProgress > racer.totalProgress) {
          other.shrinkTimer = 4.2;
          this._hitRacer(other, racer, '⚡ 被雷劈中變迷你車！');
        }
      });
    }
    this._emitHud();
  }

  _hitRacer(target, attacker, msg) {
    if (target.shieldTimer > 0) {
      this._spawnBurst(target.x, target.y, '#38BDF8', 10);
      return;
    }
    target.spinoutTimer = 1.05;
    target.speed *= 0.35;
    target.drifting = false;
    target.driftCharge = 0;
    this._spawnBurst(target.x, target.y, '#F97316', 14);
    if (target.isPlayer || attacker?.isPlayer) {
      kartAudio.play('spinout');
      this.screenShake = 7;
      this._spawnFloat(target.x, target.y - 24, msg || '💫 360° 原地大打轉！', '#FCA5A5');
    }
    if (attacker?.isPlayer && !target.isPlayer && this.hooks.onItemHit) {
      this.hooks.onItemHit();
    }
  }

  _rollItemFor(racer) {
    const rank = this._getRank(racer);
    const luck = racer.isPlayer ? (this.garageBonuses.luckLv || 0) : 0;
    // 落後時更容易抽到逆轉神物（閃電、護盾、麥香紅茶），領先時偏向香蕉皮與喇叭！
    const pool = rank === 1
      ? ['banana', 'banana', 'horn', 'tea', 'shell']
      : rank === 2
        ? ['shell', 'tea', 'banana', 'horn', 'shield']
        : ['tea', 'shell', 'shield', 'thunder', 'horn'];
    if (luck >= 2 && Math.random() < 0.25) {
      return ['tea', 'shield', 'shell'][Math.floor(Math.random() * 3)];
    }
    return pool[Math.floor(Math.random() * pool.length)];
  }

  _getRank(racer) {
    const sorted = [...this.racers].sort((a, b) => {
      if (a.finished && b.finished) return a.finishTime - b.finishTime;
      if (a.finished) return -1;
      if (b.finished) return 1;
      return b.totalProgress - a.totalProgress;
    });
    return sorted.indexOf(racer) + 1;
  }

  _loop(ts) {
    const dt = Math.min(0.05, (ts - this.lastTs) / 1000);
    this.lastTs = ts;
    this.tick += 1;

    if (!this.paused && this.track) {
      this._update(dt);
    }
    if (this.track) this._render();
    this.rafId = requestAnimationFrame((t) => this._loop(t));
  }

  _update(dt) {
    if (this.screenShake > 0) this.screenShake = Math.max(0, this.screenShake - dt * 28);
    if (this.lightningFlash > 0) this.lightningFlash = Math.max(0, this.lightningFlash - dt);

    if (this.state === 'countdown') {
      this.countdownTimer -= dt;
      const num = Math.ceil(this.countdownTimer);
      if (num < this.lastCountNum && num >= 1) {
        this.lastCountNum = num;
        kartAudio.play('count');
      }
      if (this.countdownTimer <= 0) {
        this.state = 'racing';
        kartAudio.play('go');
        kartAudio.startBgm(this.cc >= 150);
        this._spawnFloat(this.player.x, this.player.y - 30, '🏁 GO!! 全力衝刺！', '#4ADE80');
        this._emitHud();
      }
      return;
    }

    if (this.state !== 'racing') return;
    this.raceTime += dt;

    // 1. 更新所有賽車（玩家＋3 台 AI）
    for (const r of this.racers) {
      this._updateRacer(r, dt);
    }

    // 2. 車輛碰撞推擠（含無敵護盾撞飛！）
    for (let i = 0; i < this.racers.length; i += 1) {
      for (let j = i + 1; j < this.racers.length; j += 1) {
        const a = this.racers[i];
        const b = this.racers[j];
        if (Math.abs(a.z - b.z) > 14) continue;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const d = Math.hypot(dx, dy);
        if (d > 0.1 && d < 30) {
          const push = (30 - d) * 0.55;
          const nx = dx / d;
          const ny = dy / d;
          a.x -= nx * push;
          a.y -= ny * push;
          b.x += nx * push;
          b.y += ny * push;
          if (a.shieldTimer > 0 && b.shieldTimer <= 0) this._hitRacer(b, a, '🛡️ 被護盾撞飛 360°！');
          if (b.shieldTimer > 0 && a.shieldTimer <= 0) this._hitRacer(a, b, '🛡️ 被護盾撞飛 360°！');
        }
      }
    }

    // 3. 更新道具箱重生
    for (const box of this.track.itemBoxes) {
      if (box.respawn > 0) box.respawn = Math.max(0, box.respawn - dt);
    }

    // 4. 更新追蹤紅白躲避球飛彈
    for (let i = this.shells.length - 1; i >= 0; i -= 1) {
      const s = this.shells[i];
      s.life -= dt;
      s.spin += dt * 16;
      // 輕微追蹤最近的敵車！
      let target = null;
      let bestD = 290;
      for (const r of this.racers) {
        if (r === s.owner || r.finished) continue;
        const d = Math.hypot(r.x - s.x, r.y - s.y);
        if (d < bestD) { bestD = d; target = r; }
      }
      if (target) {
        const desired = Math.atan2(target.y - s.y, target.x - s.x);
        const cur = Math.atan2(s.vy, s.vx);
        let diff = desired - cur;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        const nextA = cur + Math.max(-dt * 4.5, Math.min(dt * 4.5, diff));
        s.vx = Math.cos(nextA) * 470;
        s.vy = Math.sin(nextA) * 470;
      }
      s.x += s.vx * dt;
      s.y += s.vy * dt;

      let hit = false;
      for (const r of this.racers) {
        if (r === s.owner || r.z > 14) continue;
        if (Math.hypot(r.x - s.x, r.y - s.y) < 24) {
          this._hitRacer(r, s.owner, '🏀 被紅白躲避球砸中！');
          hit = true;
          break;
        }
      }
      if (hit || s.life <= 0) this.shells.splice(i, 1);
    }

    // 5. 更新香蕉皮陷阱
    for (let i = this.bananas.length - 1; i >= 0; i -= 1) {
      const b = this.bananas[i];
      if (b.safeTimer > 0) b.safeTimer -= dt;
      let triggered = false;
      for (const r of this.racers) {
        if (r.z > 12) continue;
        if (r === b.owner && b.safeTimer > 0) continue;
        if (Math.hypot(r.x - b.x, r.y - b.y) < 20) {
          this._hitRacer(r, b.owner, '🍌 踩到香蕉皮 360° 大打滑！');
          triggered = true;
          break;
        }
      }
      if (triggered) this.bananas.splice(i, 1);
    }

    // 6. 更新輪胎胎痕、震波、粒子、飄字
    for (let i = this.skids.length - 1; i >= 0; i -= 1) {
      this.skids[i].life -= dt;
      if (this.skids[i].life <= 0) this.skids.splice(i, 1);
    }
    for (let i = this.shockwaves.length - 1; i >= 0; i -= 1) {
      const w = this.shockwaves[i];
      w.r += dt * 320;
      w.life -= dt;
      if (w.life <= 0) this.shockwaves.splice(i, 1);
    }
    for (let i = this.particles.length - 1; i >= 0; i -= 1) {
      const p = this.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0) this.particles.splice(i, 1);
    }
    for (let i = this.floatTexts.length - 1; i >= 0; i -= 1) {
      const f = this.floatTexts[i];
      f.y -= 32 * dt;
      f.life -= dt;
      if (f.life <= 0) this.floatTexts.splice(i, 1);
    }

    // 7. 平滑攝影機追焦
    const lookAhead = this.player.speed * 0.16;
    const tx = this.player.x + Math.cos(this.player.angle) * lookAhead;
    const ty = this.player.y + Math.sin(this.player.angle) * lookAhead;
    this.cam.x += (tx - this.cam.x) * Math.min(1, dt * 8.5);
    this.cam.y += (ty - this.cam.y) * Math.min(1, dt * 8.5);
    let aDiff = this.player.angle - this.cam.angle;
    while (aDiff > Math.PI) aDiff -= Math.PI * 2;
    while (aDiff < -Math.PI) aDiff += Math.PI * 2;
    this.cam.angle += aDiff * Math.min(1, dt * 6.5);

    // 更新引擎聲
    kartAudio.updateEngine(this.player.speed / 310, this.player.drifting);

    if (this.tick % 6 === 0) this._emitHud();
  }

  _updateRacer(r, dt) {
    const ccMult = CC_SPEED_MULT[this.cc] || 1;
    const stats = r.def.stats;
    const gBonus = r.isPlayer ? this.garageBonuses : { speedMult: 1, driftMult: 1, gripBonus: 0 };

    if (r.boostTimer > 0) r.boostTimer = Math.max(0, r.boostTimer - dt);
    if (r.shieldTimer > 0) r.shieldTimer = Math.max(0, r.shieldTimer - dt);
    if (r.shrinkTimer > 0) r.shrinkTimer = Math.max(0, r.shrinkTimer - dt);

    // 360° 原地打轉（踩香蕉皮／中躲避球）！
    if (r.spinoutTimer > 0) {
      r.spinoutTimer = Math.max(0, r.spinoutTimer - dt);
      r.visualSpin += dt * 15; // 狂轉兩大圈超爆笑！
    } else {
      r.visualSpin = 0;
    }

    // 跳台高度物理 (Z 軸拋物線飛躍！)
    if (r.z > 0 || r.vz > 0) {
      r.z += r.vz * dt;
      r.vz -= 210 * dt;
      if (r.z <= 0) {
        r.z = 0;
        r.vz = 0;
        this._spawnBurst(r.x, r.y, '#CBD5E1', 6);
      }
    }

    // 檢查目前距離最近賽道中心線（判斷是否在跑道內、進度、圈數！）
    const samples = this.track.samples;
    const total = samples.length;
    let bestIdx = r.segIndex;
    let bestDistSq = Infinity;
    for (let off = -14; off <= 18; off += 1) {
      const idx = (r.segIndex + off + total) % total;
      const dx = r.x - samples[idx].x;
      const dy = r.y - samples[idx].y;
      const d2 = dx * dx + dy * dy;
      if (d2 < bestDistSq) {
        bestDistSq = d2;
        bestIdx = idx;
      }
    }

    // 處理跨過起終點計圈！
    const prevIdx = r.segIndex;
    r.segIndex = bestIdx;
    if (bestIdx > total * 0.35 && bestIdx < total * 0.75) {
      r.maxSegReached = Math.max(r.maxSegReached, bestIdx);
    }
    if (prevIdx > total * 0.78 && bestIdx < total * 0.22 && r.maxSegReached > total * 0.45) {
      r.lap += 1;
      r.maxSegReached = 0;
      if (r.lap > this.track.laps && !r.finished) {
        r.finished = true;
        r.finishTime = this.raceTime;
        r.finishRank = this._getRank(r);
        if (r.isPlayer) {
          this._finishPlayerRace(r.finishRank);
        }
      } else if (r.isPlayer) {
        kartAudio.play('lap');
        const msg = r.lap === this.track.laps ? '🔥 FINAL LAP！最後一圈衝呀！' : `🏁 進入第 ${r.lap} / ${this.track.laps} 圈！`;
        this._spawnFloat(r.x, r.y - 30, msg, '#FACC15');
      }
    }
    r.totalProgress = (r.lap - 1) * total + r.segIndex;

    const distFromCenter = Math.sqrt(bestDistSq);
    const onRoad = distFromCenter <= this.track.halfW + 10;

    // 決定油門、轉向、甩尾輸入
    let steer = 0;
    let accel = 0;
    let wantDrift = false;

    if (r.isPlayer && !r.finished) {
      if (this.keys.has('ArrowLeft') || this.keys.has('KeyA')) steer -= 1;
      if (this.keys.has('ArrowRight') || this.keys.has('KeyD')) steer += 1;
      const gasKey = this.keys.has('ArrowUp') || this.keys.has('KeyW');
      const brakeKey = this.keys.has('ArrowDown') || this.keys.has('KeyS');
      accel = brakeKey ? -0.75 : (this.autoAccel || gasKey ? 1 : 0);
      wantDrift = this.keys.has('ShiftLeft') || this.keys.has('ShiftRight') || this.keys.has('KeyZ') || this.keys.has('DriftBtn');
    } else {
      // 聰明 AI 車手（沿曲線前瞻追逐＋些微橡皮筋機制保持刺激對決！）
      const lookAheadIdx = (r.segIndex + 7) % total;
      const targetPt = samples[lookAheadIdx];
      const tx = targetPt.x + targetPt.nx * r.aiOffset;
      const ty = targetPt.y + targetPt.ny * r.aiOffset;
      const desired = Math.atan2(ty - r.y, tx - r.x);
      let diff = desired - r.angle;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      steer = Math.max(-1, Math.min(1, diff * 2.8));
      accel = 1;
      wantDrift = Math.abs(diff) > 0.42 && r.speed > 200;

      if (r.item && !r.finished) {
        r.aiItemDelay -= dt;
        if (r.aiItemDelay <= 0) {
          this._activateItem(r);
          r.aiItemDelay = 2.0 + Math.random() * 2;
        }
      }
    }

    // 甩尾集氣與釋放小渦輪（藍火 → 橘火 → 紫火！）
    if (wantDrift && r.speed > 135 && r.spinoutTimer <= 0 && r.z <= 0) {
      if (!r.drifting && steer !== 0) {
        r.drifting = true;
        r.driftDir = steer > 0 ? 1 : -1;
      }
      if (r.drifting) {
        const chargeRate = stats.drift * gBonus.driftMult;
        const prevStage = r.driftCharge >= 1.8 ? 3 : r.driftCharge >= 1.1 ? 2 : r.driftCharge >= 0.5 ? 1 : 0;
        r.driftCharge += dt * chargeRate;
        const nextStage = r.driftCharge >= 1.8 ? 3 : r.driftCharge >= 1.1 ? 2 : r.driftCharge >= 0.5 ? 1 : 0;
        if (r.isPlayer && nextStage > prevStage) kartAudio.play('drift_spark');

        // 地面留下雙胎痕與彩色甩尾火花！
        if (this.tick % 2 === 0) {
          const sparkCol = nextStage >= 3 ? '#C084FC' : nextStage === 2 ? '#F97316' : nextStage === 1 ? '#38BDF8' : '#E2E8F0';
          this.skids.push({ x: r.x, y: r.y, life: 1.4 });
          this.particles.push({
            x: r.x - Math.cos(r.angle) * 14,
            y: r.y - Math.sin(r.angle) * 14,
            vx: (Math.random() - 0.5) * 60,
            vy: (Math.random() - 0.5) * 60,
            size: 4,
            color: sparkCol,
            life: 0.22
          });
        }
      }
    } else if (r.drifting) {
      // 放開甩尾鍵 → 檢查是否爆發小渦輪！
      const stage = r.driftCharge >= 1.8 ? 3 : r.driftCharge >= 1.1 ? 2 : r.driftCharge >= 0.5 ? 1 : 0;
      if (stage > 0) {
        r.boostTimer = Math.max(r.boostTimer, 0.55 + stage * 0.35);
        r.boostPower = Math.max(r.boostPower, (70 + stage * 35) * gBonus.driftMult);
        if (r.isPlayer) {
          kartAudio.play('boost');
          this.screenShake = 3 + stage * 2;
          const labels = ['', '⚡ 藍火小渦輪！', '🔥 橘火超渦輪！', '💜 紫火終極爆衝！！'];
          const cols = ['', '#38BDF8', '#F97316', '#E879F9'];
          this._spawnFloat(r.x, r.y - 26, labels[stage], cols[stage]);
          if (this.hooks.onDriftTurbo) this.hooks.onDriftTurbo();
        }
        this._spawnBurst(r.x, r.y, stage >= 3 ? '#E879F9' : stage === 2 ? '#F97316' : '#38BDF8', 10);
      }
      r.drifting = false;
      r.driftDir = 0;
      r.driftCharge = 0;
    }

    // 轉向速度計算（甩尾時可大幅內切！）
    const turnBase = (2.65 + (r.drifting ? 0.55 : 0)) * stats.turn;
    const speedFactor = Math.min(1, Math.abs(r.speed) / 90);
    if (r.spinoutTimer <= 0) {
      const effectiveSteer = r.drifting ? (r.driftDir * 0.65 + steer * 0.55) : steer;
      r.angle += effectiveSteer * turnBase * speedFactor * dt;
    }

    // 最高極速與越野減速計算
    let topSpeed = 300 * ccMult * stats.speed * gBonus.speedMult;
    if (!r.isPlayer) {
      // 動態橡皮筋讓每場比賽緊張刺激到最後一秒！
      const gap = this.player ? (this.player.totalProgress - r.totalProgress) : 0;
      const rubber = gap > 22 ? 1.07 : gap < -26 ? 0.91 : 1.0;
      topSpeed *= this.track.aiSkill * r.aiPace * rubber;
    }
    if (r.shrinkTimer > 0) topSpeed *= 0.68;
    if (!onRoad && r.boostTimer <= 0 && r.shieldTimer <= 0 && r.z <= 0) {
      const offPenalty = Math.min(0.95, 0.62 * stats.offroad + gBonus.gripBonus * 0.04);
      topSpeed *= offPenalty;
    }
    if (r.boostTimer > 0) topSpeed += r.boostPower;
    if (r.shieldTimer > 0) topSpeed += 45;

    const accelRate = (260 * stats.accel + (r.boostTimer > 0 ? 340 : 0));
    if (r.spinoutTimer <= 0) {
      if (accel > 0) {
        r.speed += accelRate * dt;
      } else if (accel < 0) {
        r.speed -= 340 * dt;
      } else {
        r.speed *= Math.pow(0.28, dt);
      }
    }
    r.speed = Math.max(-90, Math.min(topSpeed, r.speed));

    // 橫向慣性滑移（冰宮賽道或甩尾時會更有飄移感！）
    const grip = Math.min(0.96, (this.track.themeObj.grip || 1) * (r.drifting ? 0.68 : 0.88) + gBonus.gripBonus * 0.02);
    const targetVx = Math.cos(r.angle) * r.speed;
    const targetVy = Math.sin(r.angle) * r.speed;
    r.vx += (targetVx - r.vx) * Math.min(1, dt * (6 + grip * 7));
    r.vy += (targetVy - r.vy) * Math.min(1, dt * (6 + grip * 7));

    r.x += r.vx * dt;
    r.y += r.vy * dt;

    // 防止飛出地圖邊界（溫柔推回賽道外緣）
    if (distFromCenter > this.track.halfW + 135) {
      const sp = samples[r.segIndex];
      const dx = r.x - sp.x;
      const dy = r.y - sp.y;
      const d = Math.hypot(dx, dy) || 1;
      const maxD = this.track.halfW + 135;
      r.x = sp.x + (dx / d) * maxD;
      r.y = sp.y + (dy / d) * maxD;
      r.speed *= 0.85;
    }

    // 檢查踩到 ⚡ 加速帶、🛫 跳台、❓ 道具箱！
    if (r.z <= 2) {
      for (const bp of this.track.boosts) {
        if (Math.hypot(r.x - bp.x, r.y - bp.y) < bp.radius) {
          if (r.boostTimer < 0.75) {
            r.boostTimer = 0.95;
            r.boostPower = 135;
            if (r.isPlayer) {
              kartAudio.play('boost');
              this._spawnFloat(r.x, r.y - 22, '⚡ 加速帶衝刺！', '#38BDF8');
            }
          }
        }
      }
      for (const rp of this.track.ramps) {
        if (Math.hypot(r.x - rp.x, r.y - rp.y) < rp.radius && r.vz <= 0) {
          r.vz = 115;
          r.boostTimer = Math.max(r.boostTimer, 0.7);
          r.boostPower = Math.max(r.boostPower, 95);
          if (r.isPlayer) {
            kartAudio.play('jump');
            this._spawnFloat(r.x, r.y - 26, '🛫 飛天跳躍！！', '#FEF08A');
          }
        }
      }
    }

    for (const box of this.track.itemBoxes) {
      if (box.respawn <= 0 && Math.hypot(r.x - box.x, r.y - box.y) < 26) {
        box.respawn = 4.2;
        this._spawnBurst(box.x, box.y, '#FACC15', 10);
        if (!r.item) {
          r.item = this._rollItemFor(r);
          if (r.isPlayer) {
            kartAudio.play('item_box');
            const def = ITEM_DEFS[r.item];
            this._spawnFloat(r.x, r.y - 26, `🎁 獲得 ${def.emoji} ${def.name}！`, '#FEF08A');
          }
        }
      }
    }
  }

  _finishPlayerRace(rank) {
    this.state = 'finished';
    kartAudio.stopEngine();
    kartAudio.stopBgm();
    kartAudio.play(rank === 1 ? 'win' : 'finish');

    const baseCoins = this.mode === 'time'
      ? (this.raceTime <= this.track.parSec ? 45 : 22)
      : [55, 36, 24, 15][Math.min(3, rank - 1)];
    const ccBonus = this.cc === 150 ? 1.35 : this.cc === 100 ? 1.12 : 1.0;
    const coins = Math.round(baseCoins * ccBonus * this.player.def.stats.coinMult * this.garageBonuses.coinMult);

    this._emitHud();
    if (this.hooks.onRaceFinish) {
      this.hooks.onRaceFinish({
        trackId: this.track.id,
        trackName: `${this.track.emoji} ${this.track.name}`,
        cup: this.track.cup,
        mode: this.mode,
        cc: this.cc,
        rank,
        timeSec: +this.raceTime.toFixed(2),
        parSec: this.track.parSec,
        coinsEarned: coins,
        kartId: this.playerKartId
      });
    }
  }

  _spawnBurst(x, y, color, count) {
    for (let i = 0; i < count; i += 1) {
      const a = Math.random() * Math.PI * 2;
      const sp = 40 + Math.random() * 110;
      this.particles.push({
        x, y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        size: 3 + Math.random() * 4,
        color,
        life: 0.22 + Math.random() * 0.25
      });
    }
  }

  _spawnFloat(x, y, text, color) {
    this.floatTexts.push({ x, y, text, color, life: 1.25 });
  }

  _emitHud() {
    if (!this.hooks.onHudUpdate || !this.player || !this.track) return;
    this.hooks.onHudUpdate({
      state: this.state,
      trackName: `${this.track.emoji} ${this.track.name}`,
      rank: this.player.finished ? this.player.finishRank : this._getRank(this.player),
      totalRacers: this.racers.length,
      lap: Math.min(this.track.laps, this.player.lap),
      totalLaps: this.track.laps,
      speedKmh: Math.max(0, Math.round(this.player.speed * 0.56)),
      raceTime: this.raceTime,
      item: this.player.item ? ITEM_DEFS[this.player.item] : null,
      drifting: this.player.drifting,
      driftStage: this.player.driftCharge >= 1.8 ? 3 : this.player.driftCharge >= 1.1 ? 2 : this.player.driftCharge >= 0.5 ? 1 : 0,
      cc: this.cc,
      cameraMode: this.cameraMode
    });
  }

  // 世界座標 → 螢幕座標轉換（支援 360° 俯視固定北上 OR 車頭朝上旋轉視角！）
  _worldToScreen(wx, wy) {
    const dx = wx - this.cam.x;
    const dy = wy - this.cam.y;
    if (this.cameraMode === 'chase') {
      const rot = -this.cam.angle - Math.PI / 2;
      const c = Math.cos(rot);
      const s = Math.sin(rot);
      return {
        x: CANVAS_W / 2 + dx * c - dy * s,
        y: CANVAS_H * 0.6 + dx * s + dy * c,
        rotOffset: rot
      };
    }
    return {
      x: CANVAS_W / 2 + dx,
      y: CANVAS_H / 2 + dy,
      rotOffset: 0
    };
  }

  _render() {
    const ctx = this.ctx;
    const theme = this.track.themeObj;
    const camRot = this.cameraMode === 'chase' ? (-this.cam.angle - Math.PI / 2) : 0;
    const centerY = this.cameraMode === 'chase' ? CANVAS_H * 0.6 : CANVAS_H / 2;

    ctx.save();
    if (this.screenShake > 0.4) {
      ctx.translate((Math.random() - 0.5) * this.screenShake, (Math.random() - 0.5) * this.screenShake);
    }

    // 1. 背景草地／夜空／海面／冰原底色
    ctx.fillStyle = theme.bg;
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    // 2. 繪製世界空間內的格紋草皮、紅白路緣、跑道、起終點棋盤格、加速帶、跳台與胎痕
    ctx.save();
    ctx.translate(CANVAS_W / 2, centerY);
    if (camRot !== 0) ctx.rotate(camRot);
    ctx.translate(-this.cam.x, -this.cam.y);

    // 像素棋盤格紋背景，讓移動速度感超有衝擊力！
    const tileSz = 64;
    const minX = Math.floor((this.cam.x - 620) / tileSz) * tileSz;
    const maxX = Math.ceil((this.cam.x + 620) / tileSz) * tileSz;
    const minY = Math.floor((this.cam.y - 520) / tileSz) * tileSz;
    const maxY = Math.ceil((this.cam.y + 520) / tileSz) * tileSz;
    ctx.fillStyle = theme.bgPattern;
    for (let gx = minX; gx <= maxX; gx += tileSz) {
      for (let gy = minY; gy <= maxY; gy += tileSz) {
        if (((Math.round(gx / tileSz) + Math.round(gy / tileSz)) & 1) === 0) {
          ctx.fillRect(gx, gy, tileSz, tileSz);
        }
      }
    }

    const samples = this.track.samples;
    const roadW = this.track.halfW * 2;

    // 賽道外陰影
    ctx.beginPath();
    samples.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
    ctx.closePath();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.lineWidth = roadW + 24;
    ctx.strokeStyle = 'rgba(0,0,0,0.28)';
    ctx.stroke();

    // 紅白／霓虹賽道邊緣路緣石 (Kerbs)
    ctx.lineWidth = roadW + 14;
    ctx.strokeStyle = theme.kerbA;
    ctx.stroke();
    ctx.setLineDash([22, 22]);
    ctx.strokeStyle = theme.kerbB;
    ctx.stroke();
    ctx.setLineDash([]);

    // 賽道主路面（藍色 PU 跑道 / 紅磚 / 夜市 / 彩虹等！）
    ctx.lineWidth = roadW;
    ctx.strokeStyle = theme.road;
    ctx.stroke();

    // 中央分道虛線
    ctx.lineWidth = 4;
    ctx.setLineDash([20, 22]);
    ctx.strokeStyle = theme.roadLine;
    ctx.stroke();
    ctx.setLineDash([]);

    // 起終點黑白賽車棋盤格線！
    const sp0 = samples[0];
    ctx.save();
    ctx.translate(sp0.x, sp0.y);
    ctx.rotate(sp0.angle);
    const cols = 2;
    const rows = 10;
    const cw = 11;
    const ch = roadW / rows;
    for (let c = 0; c < cols; c += 1) {
      for (let r = 0; r < rows; r += 1) {
        ctx.fillStyle = (c + r) % 2 === 0 ? '#FFFFFF' : '#0F172A';
        ctx.fillRect(-cw + c * cw, -roadW / 2 + r * ch, cw, ch);
      }
    }
    ctx.restore();

    // ⚡ 加速帶（霓虹箭頭條）
    for (const bp of this.track.boosts) {
      ctx.save();
      ctx.translate(bp.x, bp.y);
      ctx.rotate(bp.angle);
      ctx.fillStyle = '#0EA5E9';
      ctx.fillRect(-20, -18, 40, 36);
      ctx.fillStyle = this.tick % 16 < 8 ? '#FEF08A' : '#FFFFFF';
      for (let k = -10; k <= 10; k += 10) {
        ctx.beginPath();
        ctx.moveTo(k - 4, -12);
        ctx.lineTo(k + 6, 0);
        ctx.lineTo(k - 4, 12);
        ctx.lineTo(k, 0);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    // 🛫 飛天跳躍斜坡
    for (const rp of this.track.ramps) {
      ctx.save();
      ctx.translate(rp.x, rp.y);
      ctx.rotate(rp.angle);
      ctx.fillStyle = '#EA580C';
      ctx.fillRect(-18, -20, 36, 40);
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(-14, -16, 10, 32);
      ctx.fillStyle = '#FEF08A';
      ctx.fillRect(0, -16, 12, 32);
      ctx.restore();
    }

    // 甩尾輪胎胎痕
    ctx.fillStyle = 'rgba(15, 23, 42, 0.38)';
    for (const sk of this.skids) {
      ctx.fillRect(sk.x - 4, sk.y - 4, 8, 8);
    }

    // 震波喇叭金圈
    for (const sw of this.shockwaves) {
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
      ctx.strokeStyle = '#FEF08A';
      ctx.lineWidth = 5;
      ctx.stroke();
    }

    ctx.restore(); // 結束世界地面繪製

    // 3. 收集所有 3D 體素物件並依螢幕 Y 深度排序（真正的畫家演算法！）
    const drawables = [];

    for (const prop of this.track.props) {
      const p = this._worldToScreen(prop.x, prop.y);
      if (p.x < -90 || p.x > CANVAS_W + 90 || p.y < -90 || p.y > CANVAS_H + 110) continue;
      drawables.push({
        y: p.y,
        draw: () => drawStackedSprite(ctx, getPropVoxelStack(prop.type), p.x, p.y, prop.angle + p.rotOffset, prop.scale, 0, 2.3)
      });
    }

    const boxStack = getPropVoxelStack('item_box');
    for (const box of this.track.itemBoxes) {
      if (box.respawn > 0) continue;
      const p = this._worldToScreen(box.x, box.y);
      if (p.x < -50 || p.x > CANVAS_W + 50 || p.y < -50 || p.y > CANVAS_H + 50) continue;
      const bob = 6 + Math.sin(this.tick * 0.12 + box.x) * 4;
      drawables.push({
        y: p.y,
        draw: () => drawStackedSprite(ctx, boxStack, p.x, p.y, this.tick * 0.06, 1.9, bob, 2.0)
      });
    }

    const bananaStack = getPropVoxelStack('banana');
    for (const b of this.bananas) {
      const p = this._worldToScreen(b.x, b.y);
      drawables.push({
        y: p.y,
        draw: () => drawStackedSprite(ctx, bananaStack, p.x, p.y, this.tick * 0.05, 1.8, 0, 1.8)
      });
    }

    const shellStack = getPropVoxelStack('shell');
    for (const s of this.shells) {
      const p = this._worldToScreen(s.x, s.y);
      drawables.push({
        y: p.y,
        draw: () => drawStackedSprite(ctx, shellStack, p.x, p.y, s.spin, 2.0, 4, 2.0)
      });
    }

    // 所有 4 台 360° 偽 3D 體素卡丁車！
    for (const r of this.racers) {
      const p = this._worldToScreen(r.x, r.y);
      if (p.x < -80 || p.x > CANVAS_W + 80 || p.y < -80 || p.y > CANVAS_H + 90) continue;
      const driftSkew = r.drifting ? r.driftDir * 0.32 : 0;
      const drawAngle = r.angle + p.rotOffset + driftSkew + r.visualSpin;
      const carScale = r.shrinkTimer > 0 ? 1.35 : 2.15;
      const step = r.shrinkTimer > 0 ? 1.4 : 2.25;

      drawables.push({
        y: p.y,
        draw: () => {
          // 護盾光環
          if (r.shieldTimer > 0) {
            ctx.save();
            ctx.beginPath();
            ctx.arc(p.x, p.y - r.z - 10, 30, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(56, 189, 248, 0.26)';
            ctx.fill();
            ctx.strokeStyle = '#FACC15';
            ctx.lineWidth = 2.5;
            ctx.stroke();
            ctx.restore();
          }
          // 噴射火焰尾流
          if (r.boostTimer > 0) {
            const fx = p.x - Math.cos(drawAngle) * 26;
            const fy = p.y - r.z - Math.sin(drawAngle) * 26 - 6;
            ctx.fillStyle = this.tick % 4 < 2 ? '#FACC15' : '#F97316';
            ctx.beginPath();
            ctx.arc(fx, fy, 9, 0, Math.PI * 2);
            ctx.fill();
          }
          drawStackedSprite(ctx, r.stack, p.x, p.y, drawAngle, carScale, r.z, step, true);
          // 玩家頭頂小箭頭標記
          if (r.isPlayer) {
            ctx.fillStyle = '#FACC15';
            ctx.font = '900 11px "Noto Sans TC", sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('▼ YOU', p.x, p.y - r.z - 36);
          }
        }
      });
    }

    drawables.sort((a, b) => a.y - b.y);
    for (const d of drawables) d.draw();

    // 4. 粒子與飄字（轉換到螢幕座標）
    for (const pt of this.particles) {
      const p = this._worldToScreen(pt.x, pt.y);
      ctx.fillStyle = pt.color;
      ctx.fillRect(Math.round(p.x), Math.round(p.y), Math.round(pt.size), Math.round(pt.size));
    }

    ctx.font = '900 14px "Noto Sans TC", sans-serif';
    ctx.textAlign = 'center';
    for (const f of this.floatTexts) {
      const p = this._worldToScreen(f.x, f.y);
      ctx.globalAlpha = Math.min(1, f.life * 1.4);
      ctx.fillStyle = '#090D16';
      ctx.fillText(f.text, p.x + 1, p.y + 1);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, p.x, p.y);
    }
    ctx.globalAlpha = 1;

    // 閃電全螢幕閃光
    if (this.lightningFlash > 0) {
      ctx.fillStyle = `rgba(254, 240, 138, ${this.lightningFlash * 0.7})`;
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    }

    // 5. 右下角即時賽道迷你雷達地圖 (Minimap)
    this._renderMinimap(ctx);

    // 6. 開賽 3-2-1-GO 紅綠燈大倒數！
    if (this.state === 'countdown') {
      const num = Math.max(1, Math.ceil(this.countdownTimer));
      ctx.fillStyle = 'rgba(9, 13, 22, 0.55)';
      ctx.fillRect(CANVAS_W / 2 - 90, CANVAS_H / 2 - 58, 180, 110);
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 3;
      ctx.strokeRect(CANVAS_W / 2 - 90, CANVAS_H / 2 - 58, 180, 110);
      ctx.fillStyle = num === 1 ? '#4ADE80' : '#FACC15';
      ctx.font = '900 56px "Outfit", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(String(num), CANVAS_W / 2, CANVAS_H / 2 + 16);
      ctx.fillStyle = '#E2E8F0';
      ctx.font = '900 13px "Noto Sans TC", sans-serif';
      ctx.fillText('準備好甩尾起跑！', CANVAS_W / 2, CANVAS_H / 2 + 40);
    }

    ctx.restore();
  }

  _renderMinimap(ctx) {
    const mw = 114;
    const mh = 86;
    const mx = CANVAS_W - mw - 10;
    const my = CANVAS_H - mh - 10;
    const scale = 0.072;
    const cx = mx + mw / 2;
    const cy = my + mh / 2;

    ctx.save();
    ctx.fillStyle = 'rgba(9, 13, 22, 0.76)';
    ctx.fillRect(mx, my, mw, mh);
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.5)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(mx, my, mw, mh);

    ctx.beginPath();
    this.track.samples.forEach((p, i) => {
      const x = cx + p.x * scale;
      const y = cy + p.y * scale;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.closePath();
    ctx.strokeStyle = '#94A3B8';
    ctx.lineWidth = 4;
    ctx.stroke();

    for (const r of this.racers) {
      const rx = cx + r.x * scale;
      const ry = cy + r.y * scale;
      ctx.beginPath();
      ctx.arc(rx, ry, r.isPlayer ? 4.5 : 3.2, 0, Math.PI * 2);
      ctx.fillStyle = r.isPlayer ? '#FACC15' : '#FB7185';
      ctx.fill();
      if (r.isPlayer) {
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
    }
    ctx.restore();
  }
}
