import Phaser from 'phaser';
import { meta, UPGRADE_DEFS } from '../game/MetaProgress.js';
import { computeOfflineReward } from '../game/OfflineProgress.js';

const WIDTH = 800;
const HEIGHT = 480;

export class HubScene extends Phaser.Scene {
  constructor() {
    super('Hub');
  }

  create() {
    this.cameras.main.setBackgroundColor('#241f18');
    this.add.tileSprite(WIDTH / 2, HEIGHT - 90, WIDTH, 220, 'ruins_far').setAlpha(0.5);
    this.add.tileSprite(WIDTH / 2, HEIGHT - 40, WIDTH, 180, 'ruins_mid').setAlpha(0.8);
    this.add.rectangle(WIDTH / 2, HEIGHT - 10, WIDTH, 40, 0x1a160f);

    this.add.text(WIDTH / 2, 26, 'WASTELAND OUTPOST', {
      fontFamily: 'Georgia, serif', fontSize: '28px', color: '#e8d9b0', fontStyle: 'bold',
    }).setOrigin(0.5);
    this.add.text(WIDTH / 2, 54, 'idle scavenger — upgrade, then send your survivor back out', {
      fontFamily: 'monospace', fontSize: '12px', color: '#a89a7a',
    }).setOrigin(0.5);

    this.scrapText = this.add.text(24, 20, '', {
      fontFamily: 'monospace', fontSize: '16px', color: '#d8b23a', fontStyle: 'bold',
    });
    this.add.image(10, 30, 'scrap_icon').setScale(1.1);

    this.statsText = this.add.text(24, 78, '', {
      fontFamily: 'monospace', fontSize: '12px', color: '#8a8168', lineSpacing: 4,
    });

    this._buildUpgradePanel();
    this._buildStartButton();
    this.refresh();

    this._maybeShowOfflineReward();
  }

  _buildUpgradePanel() {
    const keys = Object.keys(UPGRADE_DEFS);
    const startY = 120;
    const rowH = 46;
    this.upgradeRows = [];

    keys.forEach((key, i) => {
      const y = startY + i * rowH;
      const def = UPGRADE_DEFS[key];

      const panel = this.add.rectangle(WIDTH / 2, y, 620, rowH - 8, 0x352b1e, 0.9).setStrokeStyle(1, 0x6b5a3f);
      const label = this.add.text(WIDTH / 2 - 290, y, def.label, {
        fontFamily: 'monospace', fontSize: '14px', color: '#e8d9b0', fontStyle: 'bold',
      }).setOrigin(0, 0.5);
      const level = this.add.text(WIDTH / 2 - 290, y + 16, '', {
        fontFamily: 'monospace', fontSize: '11px', color: '#8a8168',
      }).setOrigin(0, 0.5);
      const costText = this.add.text(WIDTH / 2 + 150, y, '', {
        fontFamily: 'monospace', fontSize: '13px', color: '#d8b23a',
      }).setOrigin(0, 0.5);

      const btn = this.add.rectangle(WIDTH / 2 + 270, y, 70, 30, 0x6b5a3f).setStrokeStyle(1, 0xd8b23a).setInteractive({ useHandCursor: true });
      const btnText = this.add.text(WIDTH / 2 + 270, y, 'BUY', {
        fontFamily: 'monospace', fontSize: '13px', color: '#e8d9b0', fontStyle: 'bold',
      }).setOrigin(0.5);

      btn.on('pointerdown', () => {
        if (meta.buyUpgrade(key)) {
          this.refresh();
        }
      });
      btn.on('pointerover', () => btn.setFillStyle(0x8a7550));
      btn.on('pointerout', () => btn.setFillStyle(0x6b5a3f));

      this.upgradeRows.push({ key, level, costText, btn, btnText, panel });
    });
  }

  _buildStartButton() {
    const y = 120 + Object.keys(UPGRADE_DEFS).length * 46 + 34;
    const btn = this.add.rectangle(WIDTH / 2, y, 260, 50, 0x7a2f22).setStrokeStyle(2, 0xd8b23a).setInteractive({ useHandCursor: true });
    const label = this.add.text(WIDTH / 2, y, 'HEAD OUT →', {
      fontFamily: 'Georgia, serif', fontSize: '20px', color: '#f0e4c0', fontStyle: 'bold',
    }).setOrigin(0.5);
    btn.on('pointerover', () => btn.setFillStyle(0x9a3d2c));
    btn.on('pointerout', () => btn.setFillStyle(0x7a2f22));
    btn.on('pointerdown', () => this.scene.start('Run'));
  }

  refresh() {
    this.scrapText.setText(`${meta.state.scrap.toLocaleString()} scrap`);
    const s = meta.state.stats;
    this.statsText.setText(
      `runs: ${s.runsCompleted}   best distance: ${Math.floor(s.bestDistance)}m   kills: ${s.totalKills}`
    );

    this.upgradeRows.forEach(({ key, level, costText, btn, btnText }) => {
      const lvl = meta.state.upgrades[key];
      const cost = meta.getUpgradeCost(key);
      const def = UPGRADE_DEFS[key];
      level.setText(`lvl ${lvl}   (+${def.valuePerLevel} per level)`);
      const afford = meta.canAfford(key);
      costText.setText(`${cost} scrap`);
      costText.setColor(afford ? '#d8b23a' : '#8a5a3a');
      btn.setAlpha(afford ? 1 : 0.5);
      btnText.setAlpha(afford ? 1 : 0.5);
    });
  }

  _maybeShowOfflineReward() {
    const elapsed = meta.getElapsedOfflineSeconds();
    const stats = meta.getComputedStats();
    const { scrap, seconds } = computeOfflineReward(stats, elapsed);
    meta.save(); // reset lastSeen now that we've measured the gap
    if (scrap <= 0) return;

    meta.addScrap(scrap);
    this.refresh();

    const mins = Math.floor(seconds / 60);
    const overlay = this.add.rectangle(WIDTH / 2, HEIGHT / 2, WIDTH, HEIGHT, 0x000000, 0.6).setInteractive();
    const box = this.add.rectangle(WIDTH / 2, HEIGHT / 2, 420, 170, 0x2c2418).setStrokeStyle(2, 0xd8b23a);
    const title = this.add.text(WIDTH / 2, HEIGHT / 2 - 55, 'WHILE YOU WERE AWAY', {
      fontFamily: 'Georgia, serif', fontSize: '18px', color: '#e8d9b0', fontStyle: 'bold',
    }).setOrigin(0.5);
    const body = this.add.text(WIDTH / 2, HEIGHT / 2 - 10,
      `Your outpost scavenged for ${mins} minute${mins === 1 ? '' : 's'}\nand found ${scrap.toLocaleString()} scrap.`, {
      fontFamily: 'monospace', fontSize: '14px', color: '#d8c8a0', align: 'center', lineSpacing: 6,
    }).setOrigin(0.5);
    const closeBtn = this.add.rectangle(WIDTH / 2, HEIGHT / 2 + 55, 120, 34, 0x6b5a3f).setStrokeStyle(1, 0xd8b23a).setInteractive({ useHandCursor: true });
    const closeText = this.add.text(WIDTH / 2, HEIGHT / 2 + 55, 'NICE', {
      fontFamily: 'monospace', fontSize: '13px', color: '#e8d9b0', fontStyle: 'bold',
    }).setOrigin(0.5);

    const group = [overlay, box, title, body, closeBtn, closeText];
    const dismiss = () => group.forEach((g) => g.destroy());
    closeBtn.on('pointerdown', dismiss);
    overlay.on('pointerdown', dismiss);
  }
}
