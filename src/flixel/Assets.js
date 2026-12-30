const IMAGE_PATHS = [
  "assets/images/bottom/bottom_bg_0.png",
  "assets/images/bottom/bottom_bg_1.png",
  "assets/images/bottom/bottom_fg.png",
  "assets/images/bottom/kelp_anim.png",
  "assets/images/char/bigjelly_anim.png",
  "assets/images/char/goldfish.png",
  "assets/images/char/jellyfish_anim.png",
  "assets/images/char/orca.png",
  "assets/images/char/player.png",
  "assets/images/char/seal.png",
  "assets/images/char/tuna.png",
  "assets/images/controls_arrowzx.png",
  "assets/images/controls_bubble.png",
  "assets/images/controls_wasdmouse.png",
  "assets/images/fx/1up.png",
  "assets/images/fx/enemy_bullet.png",
  "assets/images/fx/enemy_explosion.png",
  "assets/images/fx/heart.png",
  "assets/images/fx/player_bullet.png",
  "assets/images/fx/plusen.png",
  "assets/images/fx/speechbubble.png",
  "assets/images/logo.png",
  "assets/images/player_hitbox.png",
  "assets/images/top/baby_anim.png",
  "assets/images/top/fledgling_anim.png",
  "assets/images/top/mom_anim.png",
  "assets/images/top/player_anim.png",
  "assets/images/top/random_penguin_anim.png",
  "assets/images/top/top_bg.png",
  "assets/images/top/top_smallcrowd.png",
];

const SOUND_PATHS = [
  "assets/sounds/sfx_bone_1.mp3",
  "assets/sounds/sfx_bone_2.mp3",
  "assets/sounds/sfx_bone_3.mp3",
  "assets/sounds/sfx_bone_4.mp3",
  "assets/sounds/sfx_explosion.mp3",
  "assets/sounds/sfx_goal.mp3",
  "assets/sounds/sfx_hit.mp3",
  "assets/sounds/sfx_jump.mp3",
  "assets/sounds/sfx_powerup.mp3",
  "assets/sounds/sfx_spin.mp3",
  "assets/sounds/sfx_splash.mp3",
  "assets/sounds/sfx_wavebullet.mp3",
  "assets/sounds/shoot1.mp3",
  "assets/sounds/shoot2.mp3",
  "assets/sounds/shoot3.mp3",
  "assets/sounds/shoot_orca.mp3",
  "assets/sounds/shoot_player.mp3",
];

const _images = new Map();

export class Assets {
  static IMAGE_PATHS = IMAGE_PATHS;
  static SOUND_PATHS = SOUND_PATHS;

  static preloadAll(onProgress = null) {
    let loaded = 0;
    const total = IMAGE_PATHS.length;

    const loadOne = (path) =>
      new Promise((resolve, reject) => {
        if (_images.has(path)) {
          loaded++;
          if (onProgress) onProgress(loaded, total);
          resolve(_images.get(path));
          return;
        }
        const img = new Image();
        img.onload = () => {
          _images.set(path, img);
          loaded++;
          if (onProgress) onProgress(loaded, total);
          resolve(img);
        };
        img.onerror = () => {
          reject(new Error(`Failed to load image asset: ${path}`));
        };
        img.src = path;
      });

    return Promise.all(IMAGE_PATHS.map(loadOne));
  }

  static getBitmapData(path) {
    const img = _images.get(path);
    if (!img) {
      throw new Error(`Bitmap asset not preloaded or missing: ${path}`);
    }
    return img;
  }

  static getMusic(path) {
    return path;
  }
}
