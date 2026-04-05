const AudioContext = window.AudioContext || window.webkitAudioContext;
let ctx = null;

function getCtx() {
  if (!ctx) {
    ctx = new AudioContext();
  }
  return ctx;
}

function playTone(frequency, duration, type = 'sine', volume = 0.3) {
  try {
    const c = getCtx();
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(frequency, c.currentTime);
    gain.gain.setValueAtTime(volume, c.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + duration);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(c.currentTime);
    osc.stop(c.currentTime + duration);
  } catch {
    // Audio not available — silent fallback
  }
}

function playSequence(notes) {
  try {
    const c = getCtx();
    let time = c.currentTime;
    for (const [freq, dur, type = 'sine'] of notes) {
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, time);
      gain.gain.setValueAtTime(0.3, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + dur);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(time);
      osc.stop(time + dur);
      time += dur * 0.8;
    }
  } catch {
    // Silent fallback
  }
}

export function playCorrectPassword() {
  playSequence([
    [523, 0.15],  // C5
    [659, 0.15],  // E5
    [784, 0.15],  // G5
    [1047, 0.3],  // C6
  ]);
}

export function playWrongPassword() {
  playSequence([
    [200, 0.2, 'sawtooth'],
    [150, 0.3, 'sawtooth'],
  ]);
}

export function playCorrectAnswer() {
  playSequence([
    [440, 0.1],   // A4
    [554, 0.1],   // C#5
    [659, 0.1],   // E5
    [880, 0.25],  // A5
  ]);
}

export function playWrongAnswer() {
  playSequence([
    [440, 0.15],
    [370, 0.15],
    [330, 0.25],
  ]);
}

export function playHintUnlocked() {
  playTone(880, 0.4, 'sine', 0.2);
}

export function playStopCompleted() {
  playSequence([
    [523, 0.1],
    [659, 0.1],
    [784, 0.1],
    [1047, 0.15],
    [784, 0.1],
    [1047, 0.3],
  ]);
}

export function playHuntCompleted() {
  playSequence([
    [523, 0.15],
    [523, 0.1],
    [659, 0.15],
    [784, 0.15],
    [1047, 0.2],
    [784, 0.15],
    [1047, 0.1],
    [1319, 0.4],
  ]);
}

// Resume audio context on first user interaction (required by browsers)
export function resumeAudio() {
  try {
    const c = getCtx();
    if (c.state === 'suspended') {
      c.resume();
    }
  } catch {
    // Silent fallback
  }
}
