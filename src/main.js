import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene.js';
import { HubScene } from './scenes/HubScene.js';
import { RunScene } from './scenes/RunScene.js';
import { RunSummaryScene } from './scenes/RunSummaryScene.js';
import { meta } from './game/MetaProgress.js';

const config = {
  type: Phaser.AUTO,
  parent: 'app',
  width: 800,
  height: 480,
  backgroundColor: '#1a160f',
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  scene: [BootScene, HubScene, RunScene, RunSummaryScene],
};

new Phaser.Game(config);

window.addEventListener('beforeunload', () => meta.save());
