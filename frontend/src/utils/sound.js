// Short two-tone notification chime via WebAudio (no audio asset needed).
let ctx;
export function playNotificationSound() {
    try {
        ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
        if (ctx.state === "suspended") ctx.resume();
        const t = ctx.currentTime;
        [880, 1318].forEach((freq, i) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = "sine";
            osc.frequency.value = freq;
            gain.gain.setValueAtTime(0.0001, t + i * 0.13);
            gain.gain.exponentialRampToValueAtTime(0.18, t + i * 0.13 + 0.03);
            gain.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.13 + 0.28);
            osc.connect(gain).connect(ctx.destination);
            osc.start(t + i * 0.13);
            osc.stop(t + i * 0.13 + 0.3);
        });
    } catch { /* audio unavailable / blocked before first interaction */ }
}
