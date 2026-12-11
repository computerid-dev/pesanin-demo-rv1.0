// Web Audio API Notification Sound Synthesizer for PESANIN
(function(global) {
  let ctx = null;
  let muted = false;

  try {
    muted = localStorage.getItem('pesanin_sound_muted') === '1';
  } catch (e) {}

  function ensureCtx() {
    if (muted) return null;
    const AC = global.AudioContext || global.webkitAudioContext;
    if (!AC) return null;
    if (!ctx) ctx = new AC();
    if (ctx.state === 'suspended') {
      try { ctx.resume(); } catch (e) {}
    }
    return ctx;
  }

  function tone(c, freq, startOffset, dur, type, gainVal) {
    const t0 = c.currentTime + startOffset;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gainVal || 0.14, t0 + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g);
    g.connect(c.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  function play(kind) {
    const c = ensureCtx();
    if (!c) return;
    try {
      switch (kind) {
        case 'order_accepted': // Pesanan diterima resto
          tone(c, 523.25, 0.00, 0.14, 'sine', 0.14); // C5
          tone(c, 659.25, 0.11, 0.22, 'sine', 0.15); // E5
          break;
        case 'driver_to_shop': // Driver menuju toko
          tone(c, 783.99, 0.00, 0.09, 'triangle', 0.13); // G5
          tone(c, 783.99, 0.11, 0.09, 'triangle', 0.13); // G5
          tone(c, 880.00, 0.22, 0.18, 'triangle', 0.15); // A5
          break;
        case 'driver_picked_up': // Driver mengambil makanan & mulai mengantar
          tone(c, 659.25, 0.00, 0.11, 'sine', 0.14); // E5
          tone(c, 783.99, 0.10, 0.11, 'sine', 0.14); // G5
          tone(c, 987.77, 0.20, 0.24, 'sine', 0.16); // B5
          break;
        case 'driver_arrived': // Driver sudah datang / siap diambil (bel pintu khas)
          tone(c, 1046.50, 0.00, 0.18, 'sine', 0.18); // C6
          tone(c, 783.99, 0.16, 0.26, 'sine', 0.16);  // G5
          tone(c, 1046.50, 0.42, 0.30, 'triangle', 0.15); // C6
          break;
        case 'chat': // Pesan masuk dari driver
          tone(c, 880.00, 0.00, 0.08, 'sine', 0.11); // A5
          tone(c, 1174.66, 0.07, 0.14, 'sine', 0.12); // D6
          break;
        case 'coin': // Koin / Check-in / Voucher
          tone(c, 987.77, 0.00, 0.09, 'sine', 0.12);  // B5
          tone(c, 1318.51, 0.08, 0.22, 'sine', 0.14); // E6
          break;
        case 'cancel': // Dibatalkan
          tone(c, 392.00, 0.00, 0.14, 'triangle', 0.12);
          tone(c, 329.63, 0.13, 0.22, 'triangle', 0.12);
          break;
        default:
          tone(c, 659.25, 0.00, 0.14, 'sine', 0.12);
      }
    } catch (e) {}
  }

  function isMuted() {
    return muted;
  }

  function toggleMute() {
    muted = !muted;
    try { localStorage.setItem('pesanin_sound_muted', muted ? '1' : '0'); } catch (e) {}
    if (!muted) play('coin');
    return muted;
  }

  // Unlock AudioContext on first user gesture
  ['pointerdown', 'keydown'].forEach(evt => {
    global.addEventListener(evt, () => {
      if (!muted && ctx && ctx.state === 'suspended') {
        try { ctx.resume(); } catch (e) {}
      }
    }, { passive: true });
  });

  global.PesaninSound = { play, isMuted, toggleMute };
})(window);
