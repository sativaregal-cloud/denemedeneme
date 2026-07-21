import Phaser from 'phaser';
import { meta } from '../game/MetaProgress.js';

const WIDTH = 800;
const HEIGHT = 480;

export class RunSummaryScene extends Phaser.Scene {
  constructor() {
    super('RunSummary');
  }

  init(data) {
    this.data = data;
  }

  create() {
    this.cameras.main.setBackgroundColor('#1a160f');
    this.add.tileSprite(WIDTH / 2, HEIGHT / 2, WIDTH, HEIGHT, 'ground_tile').setAlpha(0.15);

    const isBest = this.data.distance >= meta.state.stats.bestDistance;

    this.add.text(WIDTH / 2, 90, this.data.died ? 'YOU FELL' : 'RETREATED SAFELY', {
      fontFamily: 'Georgia, serif', fontSize: '30px', color: this.data.died ? '#c15a3a' : '#e8d9b0', fontStyle: 'bold',
    }).setOrigin(0.5);

    const lines = [
      `distance travelled: ${this.data.distance}m${isBest ? '  (new best!)' : ''}`,
      `enemies defeated: ${this.data.kills}`,
      `scrap collected: ${this.data.scrap}`,
    ];
    this.add.text(WIDTH / 2, 190, lines.join('\n'), {
      fontFamily: 'monospace', fontSize: '16px', color: '#d8c8a0', align: 'center', lineSpacing: 12,
    }).setOrigin(0.5);

    this.add.text(WIDTH / 2, 280, 'scrap has been added to your outpost stash', {
      fontFamily: 'monospace', fontSize: '12px', color: '#8a8168',
    }).setOrigin(0.5);

    const btn = this.add.rectangle(WIDTH / 2, 360, 260, 50, 0x352b1e).setStrokeStyle(2, 0xd8b23a).setInteractive({ useHandCursor: true });
    const label = this.add.text(WIDTH / 2, 360, 'BACK TO OUTPOST', {
      fontFamily: 'Georgia, serif', fontSize: '18px', color: '#e8d9b0', fontStyle: 'bold',
    }).setOrigin(0.5);
    btn.on('pointerover', () => btn.setFillStyle(0x4a3d2a));
    btn.on('pointerout', () => btn.setFillStyle(0x352b1e));
    btn.on('pointerdown', () => this.scene.start('Hub'));
  }
}
