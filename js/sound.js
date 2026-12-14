/* 音效：使用 Web Audio API 即時合成，不需任何音檔 */
(function () {
  'use strict';
  let ctx = null;
  const TONES = {
    click:   [[880, 0.035, 'sine']],
    toggle:  [[620, 0.05, 'triangle'], [930, 0.06, 'triangle']],
    open:    [[440, 0.06, 'sine'], [660, 0.08, 'sine']],
    close:   [[660, 0.06, 'sine'], [440, 0.08, 'sine']],
    success: [[523.25, 0.08, 'triangle'], [659.25, 0.08, 'triangle'], [783.99, 0.14, 'triangle']],
    error:   [[220, 0.14, 'square'], [174.6, 0.2, 'square']],
    remove:  [[392, 0.07, 'sine'], [261.6, 0.12, 'sine']]
  };

  const Sound = {
    enabled: true,
    volume: 0.06,
    play(name) {
      if (!this.enabled) return;
      const seq = TONES[name] || TONES.click;
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        ctx = ctx || new AC();
        if (ctx.state === 'suspended') ctx.resume();
        let t = ctx.currentTime + 0.005;
        for (const [freq, dur, type] of seq) {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = type;
          osc.frequency.setValueAtTime(freq, t);
          const v = type === 'square' ? this.volume * 0.5 : this.volume;
          gain.gain.setValueAtTime(0.0001, t);
          gain.gain.exponentialRampToValueAtTime(v, t + 0.008);
          gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
          osc.connect(gain).connect(ctx.destination);
          osc.start(t);
          osc.stop(t + dur + 0.02);
          t += dur * 0.85;
        }
      } catch (e) { /* 靜默失敗 */ }
    }
  };
  window.Sound = Sound;
})();
