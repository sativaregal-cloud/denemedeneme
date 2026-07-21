import Phaser from 'phaser';
import { meta } from '../game/MetaProgress.js';
import {
  ENEMY_TYPES, BOSS_TYPE, BOSS_INTERVAL, difficultyScalar, spawnInterval, pickEnemyType, PLAYER_ATTACK_RANGE,
} from '../game/RunBalance.js';

const WIDTH = 800;
const HEIGHT = 480;
const GROUND_Y = 400;
const PLAYER_X = 150;
const MAX_ENEMIES_ON_SCREEN = 3;

export class RunScene extends Phaser.Scene {
  constructor() {
    super('Run');
  }

  create() {
    this.stats = meta.getComputedStats();
    this.hp = this.stats.maxHp;
    this.distance = 0;
    this.kills = 0;
    this.runScrap = 0;
    this.engaged = false;
    this.target = null;
    this.nextBossAt = BOSS_INTERVAL;
    this.timeSinceSpawn = 0;
    this.playerAtkCooldown = 0;
    this.gameOver = false;

    this._buildWorld();
    this._buildPlayer();
    this._buildHud();

    this.enemies = this.add.group();
  }

  _buildWorld() {
    this.cameras.main.setBackgroundColor('#c98a4e');
    this.sky = this.add.tileSprite(WIDTH / 2, HEIGHT / 2, WIDTH, 300, 'sky_gradient');
    this.ruinsFar = this.add.tileSprite(WIDTH / 2, GROUND_Y - 90, WIDTH, 220, 'ruins_far').setAlpha(0.55);
    this.ruinsMid = this.add.tileSprite(WIDTH / 2, GROUND_Y - 40, WIDTH, 180, 'ruins_mid').setAlpha(0.85);
    this.ground = this.add.tileSprite(WIDTH / 2, GROUND_Y + 32, WIDTH, 64, 'ground_tile');
    this.add.rectangle(WIDTH / 2, GROUND_Y + 66, WIDTH, 4, 0x1a160f);
  }

  _buildPlayer() {
    this.player = this.add.image(PLAYER_X, GROUND_Y, 'survivor').setOrigin(0.5, 1);
    this.playerBaseX = PLAYER_X;
  }

  _buildHud() {
    const barBg = this.add.rectangle(WIDTH / 2, 24, 400, 18, 0x1a160f).setStrokeStyle(1, 0x6b5a3f);
    this.hpBarFill = this.add.rectangle(WIDTH / 2 - 198, 24, 396, 14, 0x8a2020).setOrigin(0, 0.5);
    this.hpText = this.add.text(WIDTH / 2, 24, '', { fontFamily: 'monospace', fontSize: '12px', color: '#f0e4c0' }).setOrigin(0.5);

    this.distanceText = this.add.text(16, 50, '', { fontFamily: 'monospace', fontSize: '13px', color: '#e8d9b0' });
    this.killText = this.add.text(16, 68, '', { fontFamily: 'monospace', fontSize: '13px', color: '#e8d9b0' });
    this.scrapRunText = this.add.text(16, 86, '', { fontFamily: 'monospace', fontSize: '13px', color: '#d8b23a' });

    const retreatBtn = this.add.rectangle(WIDTH - 70, 24, 110, 30, 0x352b1e, 0.9).setStrokeStyle(1, 0x8a7550).setInteractive({ useHandCursor: true });
    const retreatText = this.add.text(WIDTH - 70, 24, 'RETREAT', { fontFamily: 'monospace', fontSize: '11px', color: '#e8d9b0' }).setOrigin(0.5);
    retreatBtn.on('pointerdown', () => this._endRun(false));

    this.spark = this.add.particles(0, 0, 'hit_spark', { emitting: false, lifespan: 220, speed: { min: 40, max: 90 }, scale: { start: 1, end: 0 }, quantity: 6 });
    this.dust = this.add.particles(0, 0, 'dust_particle', { emitting: false, lifespan: 500, speed: { min: 10, max: 40 }, scale: { start: 0.8, end: 0 }, quantity: 4 });

    this._refreshHud();
  }

  _refreshHud() {
    const pct = Phaser.Math.Clamp(this.hp / this.stats.maxHp, 0, 1);
    this.hpBarFill.width = 396 * pct;
    this.hpText.setText(`${Math.ceil(this.hp)} / ${Math.floor(this.stats.maxHp)} HP`);
    this.distanceText.setText(`distance: ${Math.floor(this.distance)}m`);
    this.killText.setText(`kills: ${this.kills}`);
    this.scrapRunText.setText(`scrap: ${this.runScrap}`);
  }

  update(time, dt) {
    if (this.gameOver) return;
    const dtS = dt / 1000;

    this._updateEngagement();

    if (!this.engaged) {
      this._scrollWorld(dtS);
      this._trySpawn(dtS);
    } else {
      this._doCombat(dtS);
    }

    this._refreshHud();
  }

  _scrollWorld(dtS) {
    const move = this.stats.moveSpeed * dtS;
    this.distance += move;
    this.ground.tilePositionX += move;
    this.ruinsMid.tilePositionX += move * 0.5;
    this.ruinsFar.tilePositionX += move * 0.22;

    this.enemies.getChildren().forEach((e) => {
      e.x -= move;
      if (e.hpBar) e.hpBar.x -= move;
      if (e.hpBarBg) e.hpBarBg.x -= move;
    });
  }

  _trySpawn(dtS) {
    if (this.enemies.getChildren().length >= MAX_ENEMIES_ON_SCREEN) return;
    this.timeSinceSpawn += dtS;
    const interval = spawnInterval(this.distance);
    if (this.timeSinceSpawn < interval) return;
    this.timeSinceSpawn = 0;

    if (this.distance >= this.nextBossAt) {
      this.nextBossAt += BOSS_INTERVAL;
      this._spawnEnemy(BOSS_TYPE, true);
      return;
    }
    const def = pickEnemyType(this.distance);
    this._spawnEnemy(def, false);
  }

  _spawnEnemy(def, isBoss) {
    const scalar = difficultyScalar(this.distance);
    const sprite = this.add.image(WIDTH + 30, GROUND_Y, def.texture).setOrigin(0.5, 1);
    if (isBoss) sprite.setScale(1.15);
    sprite.maxHp = Math.round(def.hp * scalar);
    sprite.hp = sprite.maxHp;
    sprite.damage = Math.round(def.damage * scalar);
    sprite.speed = def.speed;
    sprite.range = def.range;
    sprite.atkInterval = def.atkInterval;
    sprite.atkCooldown = 0;
    sprite.scrapValue = def.scrap;
    sprite.isBoss = isBoss;
    sprite.name = def.name;

    const barW = isBoss ? 60 : 30;
    sprite.hpBarBg = this.add.rectangle(sprite.x, sprite.y - sprite.height - 10, barW, 5, 0x1a160f).setOrigin(0.5);
    sprite.hpBar = this.add.rectangle(sprite.x - barW / 2, sprite.y - sprite.height - 10, barW, 4, 0x8a2020).setOrigin(0, 0.5);

    this.enemies.add(sprite);
  }

  _updateEngagement() {
    const children = this.enemies.getChildren();
    let nearest = null;
    let nearestDist = Infinity;
    children.forEach((e) => {
      const d = e.x - this.player.x;
      if (d < nearestDist) { nearestDist = d; nearest = e; }
    });
    if (nearest && nearestDist <= PLAYER_ATTACK_RANGE) {
      this.engaged = true;
      this.target = nearest;
    } else if (!nearest) {
      this.engaged = false;
      this.target = null;
    }
  }

  _doCombat(dtS) {
    const target = this.target;
    if (!target || !target.active) { this.engaged = false; return; }

    // Close the remaining gap so the target can actually reach its own attack range,
    // even if it aggroed at the edge of the player's (longer) engagement radius.
    const gap = target.x - this.player.x - target.range;
    if (gap > 0) {
      const step = Math.min(gap, target.speed * dtS);
      target.x -= step;
      if (target.hpBar) target.hpBar.x -= step;
      if (target.hpBarBg) target.hpBarBg.x -= step;
    }

    this.playerAtkCooldown -= dtS;
    if (this.playerAtkCooldown <= 0) {
      this.playerAtkCooldown = 1 / this.stats.atkSpeed;
      this._playerAttack(target);
    }

    if (target.x - this.player.x <= target.range) {
      target.atkCooldown -= dtS;
      if (target.atkCooldown <= 0) {
        target.atkCooldown = target.atkInterval;
        this._enemyAttack(target);
      }
    }
  }

  _playerAttack(target) {
    this.tweens.add({ targets: this.player, x: this.playerBaseX + 8, duration: 70, yoyo: true, ease: 'Sine.easeOut' });
    target.setTintFill(0xffffff);
    this.time.delayedCall(60, () => { if (target.active) target.clearTint(); });

    target.hp -= this.stats.damage;
    this.spark.setPosition(target.x, target.y - target.height / 2);
    this.spark.explode(6);

    const barW = target.isBoss ? 60 : 30;
    target.hpBar.width = Math.max(0, barW * (target.hp / target.maxHp));

    if (target.hp <= 0) {
      this._killEnemy(target);
    }
  }

  _killEnemy(target) {
    this.kills += 1;
    const scrapGain = Math.round(target.scrapValue * this.stats.scrapMult);
    this.runScrap += scrapGain;

    this.dust.setPosition(target.x, target.y - 6);
    this.dust.explode(8);

    const floatText = this.add.text(target.x, target.y - target.height - 16, `+${scrapGain}`, {
      fontFamily: 'monospace', fontSize: '13px', color: '#d8b23a', fontStyle: 'bold',
    }).setOrigin(0.5);
    this.tweens.add({ targets: floatText, y: floatText.y - 24, alpha: 0, duration: 700, onComplete: () => floatText.destroy() });

    target.hpBar.destroy();
    target.hpBarBg.destroy();
    this.enemies.remove(target, true, true);

    if (this.target === target) { this.target = null; this.engaged = false; }
  }

  _enemyAttack(enemy) {
    this.tweens.add({ targets: enemy, x: enemy.x - 6, duration: 80, yoyo: true, ease: 'Sine.easeOut' });
    this.player.setTintFill(0xff8080);
    this.time.delayedCall(80, () => { if (this.player.active) this.player.clearTint(); });

    this.hp -= enemy.damage;
    if (this.hp <= 0) {
      this.hp = 0;
      this._endRun(true);
    }
  }

  _endRun(died) {
    if (this.gameOver) return;
    this.gameOver = true;
    meta.recordRun({ distance: this.distance, kills: this.kills, scrapEarned: this.runScrap });
    this.scene.start('RunSummary', {
      distance: Math.floor(this.distance), kills: this.kills, scrap: this.runScrap, died,
    });
  }
}
