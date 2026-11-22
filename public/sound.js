// =====================================================
//  Synthesized Sound Effects via Web Audio API
// =====================================================
const SoundFX = (() => {
  let ctx = null;

  function getContext() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        ctx = new AudioCtx();
      }
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function createNoiseBuffer(audioCtx, duration, curvePower = 1.5) {
    const length = Math.max(1, Math.floor(audioCtx.sampleRate * duration));
    const buffer = audioCtx.createBuffer(1, length, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, curvePower);
    }
    return buffer;
  }

  // ۱. صدای برداشتن / انتخاب کارت
  function playCardPick() {
    const audioCtx = getContext();
    if (!audioCtx) return;

    const now = audioCtx.currentTime;

    // خش‌خش کوتاه کارت
    const noise = audioCtx.createBufferSource();
    noise.buffer = createNoiseBuffer(audioCtx, 0.06, 2.2);

    const filter = audioCtx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(2200, now);
    filter.Q.setValueAtTime(1.8, now);

    const noiseGain = audioCtx.createGain();
    noiseGain.gain.setValueAtTime(0.18, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);

    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(audioCtx.destination);
    noise.start(now);
    noise.stop(now + 0.065);

    // تیک ظریف انتخاب
    const osc = audioCtx.createOscillator();
    const oscGain = audioCtx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(760, now + 0.045);

    oscGain.gain.setValueAtTime(0.12, now);
    oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

    osc.connect(oscGain);
    oscGain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.055);
  }

  // ۲. صدای گذاشتن کارت روی میز / جدول
  function playCardPlace() {
    const audioCtx = getContext();
    if (!audioCtx) return;

    const now = audioCtx.currentTime;

    // ضربهٔ تَقِ نشستن روی سطح
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(125, now + 0.085);

    gain.gain.setValueAtTime(0.28, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.095);

    // تماس سطحیِ کارت با میز
    const tapNoise = audioCtx.createBufferSource();
    tapNoise.buffer = createNoiseBuffer(audioCtx, 0.045, 2.5);

    const filter = audioCtx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(1100, now);

    const tapGain = audioCtx.createGain();
    tapGain.gain.setValueAtTime(0.14, now);
    tapGain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);

    tapNoise.connect(filter);
    filter.connect(tapGain);
    tapGain.connect(audioCtx.destination);
    tapNoise.start(now);
    tapNoise.stop(now + 0.05);
  }

  // ۳. صدای شلیک توپ که به خطا می‌رود (ترکیدن/خالی شدن بدون اصابت به هدف)
  function playCannonMiss() {
    const audioCtx = getContext();
    if (!audioCtx) return;

    const now = audioCtx.currentTime;
    const duration = 0.28;

    // غرشِ سبک‌ترِ توپ
    const noise = audioCtx.createBufferSource();
    noise.buffer = createNoiseBuffer(audioCtx, duration, 2.0);

    const filter = audioCtx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(620, now);
    filter.frequency.exponentialRampToValueAtTime(130, now + duration);

    const gain = audioCtx.createGain();
    gain.gain.setValueAtTime(0.28, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(audioCtx.destination);
    noise.start(now);
    noise.stop(now + duration);

    // افت فرکانسِ شلیکِ خطا
    const boom = audioCtx.createOscillator();
    const boomGain = audioCtx.createGain();
    boom.type = 'sine';
    boom.frequency.setValueAtTime(150, now);
    boom.frequency.exponentialRampToValueAtTime(55, now + 0.22);

    boomGain.gain.setValueAtTime(0.22, now);
    boomGain.gain.exponentialRampToValueAtTime(0.001, now + 0.23);

    boom.connect(boomGain);
    boomGain.connect(audioCtx.destination);
    boom.start(now);
    boom.stop(now + 0.24);
  }

  // ۴. صدای شلیک توپ که به هدف اصابت می‌کند (انفجار و برخورد سنگین)
  function playCannonHit() {
    const audioCtx = getContext();
    if (!audioCtx) return;

    const now = audioCtx.currentTime;
    const duration = 0.45;

    // موج انفجارِ پرحجم‌تر
    const noise = audioCtx.createBufferSource();
    noise.buffer = createNoiseBuffer(audioCtx, duration, 1.4);

    const filter = audioCtx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1400, now);
    filter.frequency.exponentialRampToValueAtTime(95, now + duration);

    const gain = audioCtx.createGain();
    gain.gain.setValueAtTime(0.5, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(audioCtx.destination);
    noise.start(now);
    noise.stop(now + duration);

    // کوبشِ بمِ اصابت به هدف
    const punch = audioCtx.createOscillator();
    const punchGain = audioCtx.createGain();
    punch.type = 'sawtooth';
    punch.frequency.setValueAtTime(190, now);
    punch.frequency.exponentialRampToValueAtTime(42, now + 0.3);

    const punchFilter = audioCtx.createBiquadFilter();
    punchFilter.type = 'lowpass';
    punchFilter.frequency.setValueAtTime(420, now);

    punchGain.gain.setValueAtTime(0.32, now);
    punchGain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);

    punch.connect(punchFilter);
    punchFilter.connect(punchGain);
    punchGain.connect(audioCtx.destination);
    punch.start(now);
    punch.stop(now + 0.33);
  }

  return {
    playCardPick,
    playCardPlace,
    playCannonMiss,
    playCannonHit,
  };
})();