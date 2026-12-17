// Процедурный звуковой и музыкальный движок (Web Audio API)
window.DevCorpAudio = (function () {
  let ctx = null;
  let masterMusicGain = null;
  let sfxEnabled = true;
  let musicEnabled = true;
  let musicStarted = false;
  let musicVolume = 0.42;
  let currentTrackIndex = 0;
  let stepTimer = null;
  let stepIndex = 0;

  // Ноты (MIDI -> Hz)
  function midiToHz(midi) {
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  // 3 приятных мелодичных трека для долгой игры
  const TRACKS = [
    {
      id: 'lofi',
      name: 'Гаражный Лоу-Фай',
      bpm: 76,
      chords: [
        [53, 57, 60, 64], // Fmaj7
        [52, 55, 59, 62], // Em7
        [50, 53, 57, 60], // Dm7
        [48, 52, 55, 59]  // Cmaj7
      ],
      bass: [41, 40, 38, 36],
      melody: [72, null, 76, 74, 72, null, 69, null, 71, null, 74, 72, 69, null, 67, null],
      padType: 'triangle',
      leadType: 'sine',
      cutoff: 1100
    },
    {
      id: 'synth',
      name: 'Ночной Синт',
      bpm: 90,
      chords: [
        [57, 60, 64, 67], // Am7
        [53, 57, 60, 64], // Fmaj7
        [48, 52, 55, 59], // Cmaj7
        [55, 59, 62, 67]  // G6
      ],
      bass: [45, 41, 36, 43],
      melody: [76, 72, 79, 76, 77, 72, 76, 74, 72, 67, 76, 72, 74, 71, 67, null],
      padType: 'sawtooth',
      leadType: 'triangle',
      cutoff: 950
    },
    {
      id: 'campus',
      name: 'Техно-Кампус',
      bpm: 102,
      chords: [
        [50, 54, 57, 61], // Dmaj7
        [47, 50, 54, 57], // Bm7
        [55, 59, 62, 66], // Gmaj7
        [57, 61, 64, 67]  // A7
      ],
      bass: [38, 35, 43, 45],
      melody: [74, null, 78, 81, null, 78, 74, 73, 71, null, 74, 78, null, 76, 73, null],
      padType: 'sine',
      leadType: 'triangle',
      cutoff: 1600
    }
  ];

  function ensureCtx() {
    try {
      if (!ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          ctx = new AudioCtx();
          masterMusicGain = ctx.createGain();
          masterMusicGain.gain.value = musicEnabled ? musicVolume : 0;
          masterMusicGain.connect(ctx.destination);
        }
      }
      if (ctx && ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
      return ctx;
    } catch (e) {
      return null;
    }
  }

  function playTone(freq, duration, type = 'sine', gainVal = 0.06, delay = 0) {
    if (!sfxEnabled) return;
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime + delay;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function playMusicVoice(freq, duration, type, peakGain, cutoff = 1200, attack = 0.04) {
    if (!musicEnabled || !ctx || !masterMusicGain) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(cutoff, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(peakGain, now + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(masterMusicGain);

    osc.start(now);
    osc.stop(now + duration + 0.04);
  }

  function playSoftPerc(isKick) {
    if (!musicEnabled || !ctx || !masterMusicGain) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    if (isKick) {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(110, now);
      osc.frequency.exponentialRampToValueAtTime(42, now + 0.14);
      gain.gain.setValueAtTime(0.11, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
      osc.connect(gain);
      gain.connect(masterMusicGain);
      osc.start(now);
      osc.stop(now + 0.18);
    } else {
      // Мягкий перкуссионный щелчок (hi-hat / rim)
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(1850, now);
      gain.gain.setValueAtTime(0.015, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.035);
      osc.connect(gain);
      gain.connect(masterMusicGain);
      osc.start(now);
      osc.stop(now + 0.04);
    }
  }

  function tickMusicStep() {
    if (!musicEnabled || !ctx || ctx.state === 'suspended') return;
    const track = TRACKS[currentTrackIndex];
    const stepDurSec = 60 / track.bpm / 2; // восьмые ноты (8 шагов на такт, 4 такта = 32 шага)
    const bar = Math.floor((stepIndex % 32) / 8); // 0..3
    const beatInBar = stepIndex % 8; // 0..7

    // Аккорд-пэд в начале каждого такта
    if (beatInBar === 0) {
      const chord = track.chords[bar];
      chord.forEach((midi, idx) => {
        playMusicVoice(
          midiToHz(midi),
          stepDurSec * 7.6,
          track.padType,
          track.padType === 'sawtooth' ? 0.025 : 0.045,
          track.cutoff,
          0.18 + idx * 0.02
        );
      });
    }

    // Мягкий бас на 0 и 4 долях такта
    if (beatInBar === 0 || beatInBar === 4 || (track.id === 'campus' && beatInBar === 6)) {
      const bassMidi = track.bass[bar];
      playMusicVoice(midiToHz(bassMidi), stepDurSec * 2.8, 'sine', 0.10, 420, 0.02);
    }

    // Ненавязчивая мелодия
    const melStep = stepIndex % track.melody.length;
    const melMidi = track.melody[melStep];
    if (melMidi !== null) {
      playMusicVoice(midiToHz(melMidi), stepDurSec * 1.9, track.leadType, 0.055, track.cutoff + 500, 0.015);
    }

    // Лёгкий бит
    if (beatInBar === 0 || (track.id !== 'lofi' && beatInBar === 4)) {
      playSoftPerc(true);
    } else if (beatInBar % 2 === 1) {
      playSoftPerc(false);
    }

    stepIndex = (stepIndex + 1) % 64;
    // Автоматическая смена трека каждые ~2 минуты (192 шага) при желании не сбиваем, оставляем плавный цикл
  }

  function restartSequencer() {
    if (stepTimer) {
      clearInterval(stepTimer);
      stepTimer = null;
    }
    if (!musicEnabled) return;
    const track = TRACKS[currentTrackIndex];
    const intervalMs = Math.round((60 / track.bpm / 2) * 1000);
    stepIndex = 0;
    tickMusicStep();
    stepTimer = setInterval(tickMusicStep, intervalMs);
  }

  function startMusicIfReady() {
    if (!musicEnabled) return;
    const c = ensureCtx();
    if (!c) return;
    if (!musicStarted) {
      musicStarted = true;
      restartSequencer();
    } else if (!stepTimer) {
      restartSequencer();
    }
  }

  return {
    setEnabled(val) {
      sfxEnabled = !!val;
    },
    isEnabled() {
      return sfxEnabled;
    },
    setMusicEnabled(val) {
      musicEnabled = !!val;
      ensureCtx();
      if (masterMusicGain && ctx) {
        masterMusicGain.gain.setTargetAtTime(musicEnabled ? musicVolume : 0, ctx.currentTime, 0.08);
      }
      if (musicEnabled) {
        musicStarted = true;
        restartSequencer();
      } else if (stepTimer) {
        clearInterval(stepTimer);
        stepTimer = null;
      }
    },
    isMusicEnabled() {
      return musicEnabled;
    },
    getTracks() {
      return TRACKS;
    },
    getCurrentTrack() {
      return TRACKS[currentTrackIndex];
    },
    nextTrack() {
      currentTrackIndex = (currentTrackIndex + 1) % TRACKS.length;
      if (musicEnabled) {
        ensureCtx();
        musicStarted = true;
        restartSequencer();
      }
      return TRACKS[currentTrackIndex];
    },
    setTrack(index) {
      currentTrackIndex = ((index % TRACKS.length) + TRACKS.length) % TRACKS.length;
      if (musicEnabled) {
        ensureCtx();
        musicStarted = true;
        restartSequencer();
      }
      return TRACKS[currentTrackIndex];
    },
    unlockAndStartMusic() {
      startMusicIfReady();
    },
    pauseForBackground() {
      if (stepTimer) {
        clearInterval(stepTimer);
        stepTimer = null;
      }
      if (ctx && ctx.state === 'running') {
        ctx.suspend().catch(() => {});
      }
    },
    resumeFromBackground() {
      if (ctx && ctx.state === 'suspended' && (musicEnabled || sfxEnabled)) {
        ctx.resume().then(() => {
          if (musicEnabled && musicStarted && !stepTimer) restartSequencer();
        }).catch(() => {});
      } else if (musicEnabled && musicStarted && !stepTimer) {
        restartSequencer();
      }
    },
    click() {
      startMusicIfReady();
      playTone(620, 0.05, 'triangle', 0.04);
    },
    cash() {
      playTone(987, 0.08, 'sine', 0.05, 0);
      playTone(1318, 0.14, 'sine', 0.05, 0.06);
    },
    hire() {
      playTone(523, 0.09, 'triangle', 0.05, 0);
      playTone(659, 0.09, 'triangle', 0.05, 0.07);
      playTone(784, 0.14, 'triangle', 0.05, 0.14);
    },
    researchDone() {
      playTone(587, 0.1, 'sine', 0.06, 0);
      playTone(740, 0.1, 'sine', 0.06, 0.08);
      playTone(880, 0.18, 'sine', 0.06, 0.16);
    },
    release() {
      playTone(523, 0.1, 'triangle', 0.06, 0);
      playTone(659, 0.1, 'triangle', 0.06, 0.09);
      playTone(784, 0.1, 'triangle', 0.06, 0.18);
      playTone(1046, 0.25, 'sine', 0.07, 0.27);
    },
    alert() {
      playTone(330, 0.12, 'sawtooth', 0.035, 0);
      playTone(262, 0.16, 'sawtooth', 0.035, 0.11);
    }
  };
})();
