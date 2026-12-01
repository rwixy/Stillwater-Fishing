export function createSound() {
  let ctx, master, ambient, enabled = false;
  const Context = globalThis.AudioContext || globalThis.webkitAudioContext;
  const resume = async () => {
    if (!Context) return false;
    try {
      if (!ctx) {
        ctx = new Context();
        master = ctx.createGain();
        master.gain.value = 0;
        master.connect(ctx.destination);
        const buffer = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate);
        const sample = buffer.getChannelData(0);
        let previous = 0;
        for (let i = 0; i < sample.length; i++) {
          previous = (previous + Math.random() * .074 - .037) * .975;
          sample[i] = previous * (.75 + .25 * Math.sin(i * 2 * Math.PI / sample.length));
        }
        ambient = ctx.createBufferSource();
        ambient.buffer = buffer;
        ambient.loop = true;
        ambient.connect(master);
        ambient.start();
      }
      await ctx.resume();
      return true;
    } catch {
      return false;
    }
  };
  return {
    async toggle() {
      if (!enabled && !await resume()) return false;
      enabled = !enabled;
      master.gain.setTargetAtTime(enabled ? .45 : 0, ctx.currentTime, .055);
      return enabled;
    },
    play(kind) {
      if (!enabled) return;
      const notes = {
        cast: [[250, .08], [390, .09]], splash: [[210, .10], [130, .13]], bite: [[690, .10], [840, .13]],
        hook: [[370, .08], [570, .10]], caught: [[392, .12], [494, .12], [587, .13], [784, .24]], lost: [[330, .15], [177, .21]]
      }[kind];
      let offset = 0;
      for (const [frequency, duration] of notes) {
        const oscillator = ctx.createOscillator();
        const tone = ctx.createGain();
        const start = ctx.currentTime + offset;
        oscillator.type = "sine";
        oscillator.frequency.value = frequency;
        tone.gain.setValueAtTime(.001, start);
        tone.gain.exponentialRampToValueAtTime(.20, start + .018);
        tone.gain.exponentialRampToValueAtTime(.001, start + duration);
        oscillator.connect(tone).connect(master);
        oscillator.start(start);
        oscillator.stop(start + duration);
        offset += duration * .74;
      }
    }
  };
}
