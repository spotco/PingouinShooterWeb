import { SaveManager } from "./SaveManager.js";

export class SoundManager {
  constructor() {
    this._ctx = null;
    this._sfxBuffers = new Map();
    this._sfxPending = new Map();
    this._bgm = null;
    this._bgmPath = null;
    this._bgmVolume = 0.65;
    this._pendingMusic = null;
    this._unlocked = false;
    this._muted = SaveManager.getMuted(false);
    this._muteListeners = [];
  }

  get muted() {
    return this._muted;
  }

  set muted(val) {
    this.setMuted(Boolean(val));
  }

  onMuteChange(cb) {
    if (typeof cb === "function") {
      this._muteListeners.push(cb);
    }
  }

  setMuted(muted) {
    this._muted = Boolean(muted);
    SaveManager.setMuted(this._muted);

    if (this._bgm) {
      this._bgm.muted = this._muted;
      if (this._muted) {
        this._bgm.pause();
      } else if (this._unlocked) {
        const p = this._bgm.play();
        if (p && typeof p.catch === "function") {
          p.catch(() => {});
        }
      }
    } else if (!this._muted && this._unlocked && this._pendingMusic) {
      const { path, volume } = this._pendingMusic;
      this._pendingMusic = null;
      this.playMusic(path, volume);
    }

    for (let i = 0; i < this._muteListeners.length; i++) {
      this._muteListeners[i](this._muted);
    }
  }

  toggleMute() {
    this.setMuted(!this._muted);
    return this._muted;
  }

  _ensureContext() {
    if (!this._ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this._ctx = new AudioCtx();
      }
    }
    return this._ctx;
  }

  unlock() {
    this._unlocked = true;
    const ctx = this._ensureContext();
    if (ctx && ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    if (this._pendingMusic && !this._muted) {
      const { path, volume } = this._pendingMusic;
      this._pendingMusic = null;
      this.playMusic(path, volume);
    } else if (this._bgm && !this._muted && this._bgm.paused) {
      const p = this._bgm.play();
      if (p && typeof p.catch === "function") {
        p.catch(() => {});
      }
    }
  }

  _loadSfxBuffer(path) {
    if (this._sfxBuffers.has(path)) {
      return Promise.resolve(this._sfxBuffers.get(path));
    }
    if (this._sfxPending.has(path)) {
      return this._sfxPending.get(path);
    }
    const ctx = this._ensureContext();
    if (!ctx) return Promise.resolve(null);

    const promise = fetch(path)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.arrayBuffer();
      })
      .then((buf) => ctx.decodeAudioData(buf))
      .then((decoded) => {
        this._sfxBuffers.set(path, decoded);
        this._sfxPending.delete(path);
        return decoded;
      })
      .catch(() => {
        this._sfxPending.delete(path);
        return null;
      });

    this._sfxPending.set(path, promise);
    return promise;
  }

  play(path, volume = 1) {
    if (this._muted || !this._unlocked) return;
    const ctx = this._ensureContext();
    if (!ctx) return;

    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }

    const vol = Math.max(0, Math.min(1, volume));
    const playBuffer = (buffer) => {
      if (!buffer || this._muted) return;
      try {
        const src = ctx.createBufferSource();
        const gain = ctx.createGain();
        src.buffer = buffer;
        gain.gain.value = vol;
        src.connect(gain);
        gain.connect(ctx.destination);
        src.start(0);
      } catch (_e) {
        // Ignore playback errors
      }
    };

    const cached = this._sfxBuffers.get(path);
    if (cached) {
      playBuffer(cached);
    } else {
      this._loadSfxBuffer(path).then(playBuffer);
    }
  }

  playMusic(path, volume = 0.65) {
    this._bgmVolume = Math.max(0, Math.min(1, volume));

    if (this._bgm && this._bgmPath === path) {
      this._bgm.volume = this._bgmVolume;
      this._bgm.muted = this._muted;
      if (!this._muted && this._bgm.paused) {
        const audio = this._bgm;
        const p = audio.play();
        if (p && typeof p.catch === "function") {
          p.catch(() => {
            if (this._bgm === audio) {
              this._pendingMusic = { path, volume: this._bgmVolume };
            }
          });
        }
      }
      return;
    }

    this.stopMusic();
    this._bgmPath = path;

    if (this._muted) {
      this._pendingMusic = { path, volume: this._bgmVolume };
      return;
    }

    const audio = new Audio(path);
    audio.loop = true;
    audio.volume = this._bgmVolume;
    audio.muted = this._muted;
    this._bgm = audio;

    const p = audio.play();
    if (p && typeof p.catch === "function") {
      p.catch(() => {
        if (this._bgm === audio) {
          this._pendingMusic = { path, volume: this._bgmVolume };
        }
      });
    }
  }

  stopMusic() {
    if (this._bgm) {
      try {
        this._bgm.pause();
        this._bgm.currentTime = 0;
      } catch (_e) {
        // Ignore audio reset errors
      }
      this._bgm = null;
    }
    this._bgmPath = null;
  }
}
