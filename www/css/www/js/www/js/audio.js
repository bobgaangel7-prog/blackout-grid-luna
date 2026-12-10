const AudioEngine = (() => {
  let ctx = null;
  let muted = false;

  function ensureContext() {
    if (!ctx && !muted) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) ctx = new AudioCtx();
    }
    if (ctx && ctx.state === "suspended") {
      ctx.resume();
    }
  }

  function playTone(freq, duration, type = "sine", gainVal = 0.06, slideTo = null) {
    if (muted) return;
    ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    }

    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration);
  }

  return {
    step() {
      playTone(115, 0.07, "triangle", 0.035, 65);
    },
    interact() {
      playTone(520, 0.18, "sine", 0.06, 780);
    },
    slash() {
      playTone(440, 0.16, "sawtooth", 0.08, 120);
    },
    jump() {
      playTone(190, 0.2, "sine", 0.06, 360);
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    isMuted: () => muted
  };
})();
