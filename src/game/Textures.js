// All game art is generated procedurally at boot time with Phaser Graphics,
// so the game needs no external image files. Palette is a dusty wasteland
// rust/olive theme.
const PALETTE = {
  skin: 0xc99a6a,
  jacketDark: 0x4a4034,
  jacketLight: 0x6b5d47,
  jeans: 0x3d4a52,
  boots: 0x2a2420,
  hair: 0x2b2420,
  bandana: 0xa33b2b,
  metal: 0x9aa1a6,
  metalDark: 0x5c6266,
  ratBody: 0x7a6a55,
  dogBody: 0x5a4a3a,
  raiderCoat: 0x3f4a35,
  bruteBody: 0x5a4438,
  bossBody: 0x6b2a2a,
  bossSpike: 0x2b1414,
  blood: 0x8a2020,
  dirtBase: 0x6b5a45,
  dirtDark: 0x584a38,
  dirtCrack: 0x453824,
  ruinFar: 0x3a3226,
  ruinMid: 0x2c261c,
  scrapGold: 0xd8b23a,
  scrapDark: 0x8a6f22,
};

function makeGraphics(scene) {
  return scene.make.graphics({ x: 0, y: 0, add: false });
}

function humanoid(scene, key, { w, h, bodyColor, headColor = PALETTE.skin, accent, hasWeapon = false, weaponColor = PALETTE.metal }) {
  const g = makeGraphics(scene);
  const legW = w * 0.28;
  const bodyTop = h * 0.32;
  const bodyH = h * 0.4;
  // legs
  g.fillStyle(PALETTE.boots, 1);
  g.fillRect(w * 0.18, h * 0.72, legW, h * 0.28);
  g.fillRect(w * 0.54, h * 0.72, legW, h * 0.28);
  // torso
  g.fillStyle(bodyColor, 1);
  g.fillRect(w * 0.14, bodyTop, w * 0.72, bodyH);
  // accent stripe / belt
  if (accent) {
    g.fillStyle(accent, 1);
    g.fillRect(w * 0.14, bodyTop + bodyH - h * 0.06, w * 0.72, h * 0.06);
  }
  // arms
  g.fillStyle(bodyColor, 1);
  g.fillRect(w * 0.02, bodyTop + h * 0.02, w * 0.14, h * 0.32);
  g.fillRect(w * 0.84, bodyTop + h * 0.02, w * 0.14, h * 0.32);
  // head
  g.fillStyle(headColor, 1);
  g.fillCircle(w * 0.5, h * 0.18, w * 0.22);
  if (hasWeapon) {
    g.fillStyle(weaponColor, 1);
    g.fillRect(w * 0.86, bodyTop - h * 0.06, w * 0.08, h * 0.42);
  }
  g.generateTexture(key, w, h);
  g.destroy();
}

export function generateTextures(scene) {
  // --- Survivor (player) ---
  humanoid(scene, 'survivor', { w: 28, h: 40, bodyColor: PALETTE.jacketDark, accent: PALETTE.jacketLight, hasWeapon: true, weaponColor: PALETTE.metal });

  // --- Enemies ---
  // Mutant rat
  {
    const g = makeGraphics(scene);
    g.fillStyle(PALETTE.ratBody, 1);
    g.fillEllipse(11, 9, 18, 11);
    g.fillTriangle(1, 8, -4, 5, 1, 11);
    g.fillStyle(0xffffff, 1);
    g.fillCircle(16, 6, 1.6);
    g.fillStyle(0x000000, 1);
    g.fillCircle(16.4, 6, 0.8);
    g.generateTexture('enemy_rat', 20, 14);
    g.destroy();
  }
  // Feral dog
  {
    const g = makeGraphics(scene);
    g.fillStyle(PALETTE.dogBody, 1);
    g.fillEllipse(15, 11, 26, 14);
    g.fillRect(3, 15, 5, 8);
    g.fillRect(22, 15, 5, 8);
    g.fillTriangle(26, 4, 30, 8, 25, 10);
    g.fillStyle(0xd93b3b, 1);
    g.fillCircle(27, 8, 1.4);
    g.generateTexture('enemy_dog', 32, 24);
    g.destroy();
  }
  // Raider
  humanoid(scene, 'enemy_raider', { w: 26, h: 38, bodyColor: PALETTE.raiderCoat, accent: PALETTE.bandana, hasWeapon: true, weaponColor: PALETTE.metalDark });
  // Brute
  humanoid(scene, 'enemy_brute', { w: 36, h: 48, bodyColor: PALETTE.bruteBody, accent: PALETTE.metalDark, hasWeapon: true, weaponColor: PALETTE.metal });
  // Boss
  {
    const g = makeGraphics(scene);
    const w = 48, h = 62;
    g.fillStyle(PALETTE.boots, 1);
    g.fillRect(w * 0.16, h * 0.74, w * 0.24, h * 0.26);
    g.fillRect(w * 0.6, h * 0.74, w * 0.24, h * 0.26);
    g.fillStyle(PALETTE.bossBody, 1);
    g.fillRect(w * 0.1, h * 0.28, w * 0.8, h * 0.46);
    g.fillStyle(PALETTE.bossSpike, 1);
    for (let i = 0; i < 4; i++) {
      g.fillTriangle(
        w * (0.2 + i * 0.2), h * 0.28,
        w * (0.24 + i * 0.2), h * 0.12,
        w * (0.28 + i * 0.2), h * 0.28
      );
    }
    g.fillStyle(PALETTE.bossBody, 1);
    g.fillCircle(w * 0.5, h * 0.16, w * 0.2);
    g.fillStyle(0xffcf3a, 1);
    g.fillCircle(w * 0.42, h * 0.15, 2);
    g.fillCircle(w * 0.58, h * 0.15, 2);
    g.generateTexture('enemy_boss', w, h);
    g.destroy();
  }

  // --- Ground tile (tileable dirt with cracks) ---
  {
    const size = 64;
    const g = makeGraphics(scene);
    g.fillStyle(PALETTE.dirtBase, 1);
    g.fillRect(0, 0, size, size);
    g.fillStyle(PALETTE.dirtDark, 1);
    for (let i = 0; i < 10; i++) {
      const x = (i * 37) % size;
      const y = (i * 53) % size;
      g.fillRect(x, y, 6, 3);
    }
    g.lineStyle(1, PALETTE.dirtCrack, 0.6);
    g.beginPath();
    g.moveTo(4, 50);
    g.lineTo(20, 40);
    g.lineTo(28, 55);
    g.strokePath();
    g.generateTexture('ground_tile', size, size);
    g.destroy();
  }

  // --- Parallax ruin silhouettes (far & mid) ---
  {
    const w = 320, h = 220;
    const g = makeGraphics(scene);
    g.fillStyle(PALETTE.ruinFar, 1);
    let x = 0;
    let seed = 1;
    while (x < w) {
      seed = (seed * 9301 + 49297) % 233280;
      const bw = 30 + (seed % 40);
      seed = (seed * 9301 + 49297) % 233280;
      const bh = 60 + (seed % 120);
      g.fillRect(x, h - bh, bw, bh);
      x += bw + 6;
    }
    g.generateTexture('ruins_far', w, h);
    g.destroy();
  }
  {
    const w = 300, h = 180;
    const g = makeGraphics(scene);
    g.fillStyle(PALETTE.ruinMid, 1);
    let x = 0;
    let seed = 7;
    while (x < w) {
      seed = (seed * 9301 + 49297) % 233280;
      const bw = 24 + (seed % 34);
      seed = (seed * 9301 + 49297) % 233280;
      const bh = 40 + (seed % 100);
      g.fillRect(x, h - bh, bw, bh);
      g.fillStyle(0x000000, 0.0);
      x += bw + 4;
    }
    g.generateTexture('ruins_mid', w, h);
    g.destroy();
  }

  // --- Sky gradient ---
  {
    const w = 16, h = 300;
    const g = makeGraphics(scene);
    const top = Phaser.Display.Color.ValueToColor(0x8a5a3a);
    const bottom = Phaser.Display.Color.ValueToColor(0xd9a15c);
    for (let y = 0; y < h; y++) {
      const t = y / h;
      const c = Phaser.Display.Color.Interpolate.ColorWithColor(top, bottom, 100, t * 100);
      g.fillStyle(Phaser.Display.Color.GetColor(c.r, c.g, c.b), 1);
      g.fillRect(0, y, w, 1);
    }
    g.generateTexture('sky_gradient', w, h);
    g.destroy();
  }

  // --- Scrap pickup icon ---
  {
    const g = makeGraphics(scene);
    g.fillStyle(PALETTE.scrapDark, 1);
    g.fillCircle(8, 8, 7);
    g.fillStyle(PALETTE.scrapGold, 1);
    g.fillCircle(8, 8, 5);
    g.fillStyle(PALETTE.scrapDark, 1);
    g.fillCircle(8, 8, 1.6);
    g.generateTexture('scrap_icon', 16, 16);
    g.destroy();
  }

  // --- Hit spark particle ---
  {
    const g = makeGraphics(scene);
    g.fillStyle(0xffe9a8, 1);
    g.fillTriangle(6, 0, 8, 6, 6, 12);
    g.fillTriangle(0, 6, 6, 4, 12, 6);
    g.generateTexture('hit_spark', 12, 12);
    g.destroy();
  }

  // --- Blood/dust particle ---
  {
    const g = makeGraphics(scene);
    g.fillStyle(PALETTE.dirtDark, 1);
    g.fillCircle(4, 4, 4);
    g.generateTexture('dust_particle', 8, 8);
    g.destroy();
  }

  // --- 1x1 white pixel for tinted rects/bars ---
  {
    const g = makeGraphics(scene);
    g.fillStyle(0xffffff, 1);
    g.fillRect(0, 0, 4, 4);
    g.generateTexture('pixel', 4, 4);
    g.destroy();
  }
}

export { PALETTE };
