// Injected before any page script. Puts the page on a virtual clock that the
// driver steps, and swaps the one AudioContext for an OfflineAudioContext so
// every sound the game schedules lands, sample-exact, in a buffer we render
// after the capture.
(() => {
  const realPerfNow = performance.now.bind(performance);
  const realRAF = window.requestAnimationFrame.bind(window);
  const AUDIO_SECONDS = window.__AUDIO_SECONDS || 240;

  let V = realPerfNow(); // virtual performance.now(), ms
  const dateBase = Date.now() - V;
  performance.now = () => V;
  Date.now = () => Math.round(dateBase + V);
  Object.defineProperty(Event.prototype, "timeStamp", {
    configurable: true,
    get() {
      return V;
    },
  });

  // ---- rAF and timers on the virtual clock ----
  let rafQ = new Map();
  let rafId = 0;
  window.requestAnimationFrame = (cb) => {
    rafQ.set(++rafId, cb);
    return rafId;
  };
  window.cancelAnimationFrame = (id) => {
    rafQ.delete(id);
  };
  const timers = new Map();
  let timerId = 1e6;
  window.setTimeout = (cb, ms, ...args) => {
    const id = ++timerId;
    if (typeof cb === "function")
      timers.set(id, {
        at: V + Math.max(0, Number(ms) || 0),
        cb,
        args,
        every: 0,
      });
    return id;
  };
  window.setInterval = (cb, ms, ...args) => {
    const id = ++timerId;
    const every = Math.max(1, Number(ms) || 0);
    if (typeof cb === "function")
      timers.set(id, { at: V + every, cb, args, every });
    return id;
  };
  window.clearTimeout = window.clearInterval = (id) => {
    timers.delete(id);
  };

  const advance = (target) => {
    for (let guard = 0; guard < 10000; guard++) {
      let pick = null;
      for (const entry of timers)
        if (entry[1].at <= target && (!pick || entry[1].at < pick[1].at))
          pick = entry;
      if (!pick) break;
      const [id, t] = pick;
      V = Math.max(V, t.at);
      if (t.every) t.at += t.every;
      else timers.delete(id);
      try {
        t.cb(...t.args);
      } catch (e) {
        console.error("timer", e && e.message);
      }
    }
    V = Math.max(V, target);
  };
  const runFrame = () => {
    const q = rafQ;
    rafQ = new Map();
    for (const cb of q.values()) {
      try {
        cb(V);
      } catch (e) {
        console.error("raf", e && e.message);
      }
    }
  };

  // ---- Offline audio ----
  let ctx = null;
  let ctxV0 = 0;
  let rendering = false;
  const ctxNow = () => Math.max(0, (V - ctxV0) / 1000);

  const P = AudioParam.prototype;
  const real = {
    set: P.setValueAtTime,
    lin: P.linearRampToValueAtTime,
    exp: P.exponentialRampToValueAtTime,
    target: P.setTargetAtTime,
    curve: P.setValueCurveAtTime,
    cancel: P.cancelScheduledValues,
    hold: P.cancelAndHoldAtTime,
  };
  const evs = new WeakMap();
  const list = (p) => {
    let l = evs.get(p);
    if (!l) {
      l = [];
      evs.set(p, l);
    }
    return l;
  };
  const push = (p, e) => {
    const l = list(p);
    let i = l.length;
    while (i > 0 && l[i - 1].t > e.t) i--;
    l.splice(i, 0, e);
  };
  const valueAt = (p, T) => {
    const l = list(p);
    let value = p.defaultValue,
      lastT = 0,
      lastV = p.defaultValue;
    for (let i = 0; i < l.length; i++) {
      const e = l[i];
      if (e.type === "lin" || e.type === "exp") {
        if (T >= e.t) {
          value = lastV = e.v;
          lastT = e.t;
          continue;
        }
        if (T < lastT) return value;
        const f = e.t > lastT ? (T - lastT) / (e.t - lastT) : 1;
        if (e.type === "lin") return lastV + (e.v - lastV) * f;
        return lastV > 0 && e.v > 0 ? lastV * Math.pow(e.v / lastV, f) : lastV;
      }
      if (e.t > T) break;
      if (e.type === "set") {
        value = lastV = e.v;
        lastT = e.t;
      } else if (e.type === "target") {
        const v0 = lastV;
        const at = (x) =>
          e.v + (v0 - e.v) * Math.exp(-(x - e.t) / Math.max(1e-6, e.tc));
        const next = l[i + 1];
        if (!next || next.t > T) return at(T);
        if (next.type === "lin" || next.type === "exp") {
          lastV = at(e.t);
          lastT = e.t;
          value = lastV;
        } else {
          lastV = at(next.t);
          lastT = next.t;
          value = lastV;
        }
      } else if (e.type === "curve") {
        if (T >= e.t + e.dur) {
          value = lastV = e.curve[e.curve.length - 1];
          lastT = e.t + e.dur;
          continue;
        }
        const k = Math.min(
          e.curve.length - 1,
          Math.floor(((T - e.t) / e.dur) * (e.curve.length - 1)),
        );
        return e.curve[k];
      }
    }
    return value;
  };
  P.setValueAtTime = function (v, t) {
    push(this, { type: "set", v, t });
    return real.set.call(this, v, t);
  };
  P.linearRampToValueAtTime = function (v, t) {
    push(this, { type: "lin", v, t });
    return real.lin.call(this, v, t);
  };
  P.exponentialRampToValueAtTime = function (v, t) {
    push(this, { type: "exp", v, t });
    return real.exp.call(this, v, t);
  };
  P.setTargetAtTime = function (v, t, tc) {
    push(this, { type: "target", v, t, tc });
    return real.target.call(this, v, t, tc);
  };
  P.setValueCurveAtTime = function (curve, t, dur) {
    push(this, { type: "curve", curve: Array.from(curve), t, dur });
    return real.curve.call(this, curve, t, dur);
  };
  P.cancelScheduledValues = function (t) {
    const l = list(this);
    for (let i = l.length - 1; i >= 0; i--) if (l[i].t >= t) l.splice(i, 1);
    return real.cancel.call(this, t);
  };
  if (real.hold) {
    P.cancelAndHoldAtTime = function (t) {
      const held = valueAt(this, t);
      P.cancelScheduledValues.call(this, t);
      return P.setValueAtTime.call(this, held, t);
    };
  }
  const valueDesc = Object.getOwnPropertyDescriptor(P, "value");
  Object.defineProperty(P, "value", {
    configurable: true,
    get() {
      return ctx ? valueAt(this, ctxNow()) : valueDesc.get.call(this);
    },
    set(v) {
      if (ctx && !rendering) P.setValueAtTime.call(this, v, ctxNow());
      else valueDesc.set.call(this, v);
    },
  });

  const S = AudioScheduledSourceNode.prototype;
  const realStart = S.start,
    realStop = S.stop;
  S.start = function (when = 0, ...rest) {
    return realStart.call(this, Math.max(Number(when) || 0, ctxNow()), ...rest);
  };
  S.stop = function (when = 0) {
    return realStop.call(this, Math.max(Number(when) || 0, ctxNow()));
  };

  // A disconnect before an offline render removes the node for the whole render,
  // so every node-to-node connection runs through a gate that a disconnect closes
  // at the moment it was asked for.
  const N = AudioNode.prototype;
  const realConnect = N.connect,
    realDisconnect = N.disconnect;
  const gates = new WeakMap();
  N.connect = function (dest, output, input) {
    if (!ctx || !(dest instanceof AudioNode) || this.context !== ctx)
      return realConnect.apply(this, arguments);
    const open = (gates.get(this) || []).find(
      (e) =>
        e.dest === dest &&
        e.output === (output ?? 0) &&
        e.input === (input ?? 0),
    );
    if (open) return dest; // Web Audio ignores a repeated connection.
    const gate = ctx.createGain();
    realConnect.call(this, gate, output ?? 0);
    realConnect.call(gate, dest, 0, input ?? 0);
    let g = gates.get(this);
    if (!g) {
      g = [];
      gates.set(this, g);
    }
    g.push({ dest, gate, output: output ?? 0, input: input ?? 0 });
    return dest;
  };
  N.disconnect = function (dest) {
    if (!ctx || this.context !== ctx)
      return realDisconnect.apply(this, arguments);
    if (rendering) return undefined;
    const g = gates.get(this) || [];
    for (const entry of g) {
      if (
        dest === undefined ||
        typeof dest === "number" ||
        entry.dest === dest
      ) {
        real.set.call(entry.gate.gain, 0, ctxNow());
        entry.closed = true;
      }
    }
    gates.set(
      this,
      g.filter((e) => !e.closed),
    );
    return undefined;
  };

  const Offline = window.OfflineAudioContext;
  function FakeAudioContext() {
    if (ctx) return ctx;
    const c = new Offline(2, Math.ceil(44100 * AUDIO_SECONDS), 44100);
    ctxV0 = V;
    ctx = c;
    Object.defineProperty(c, "currentTime", { get: () => ctxNow() });
    Object.defineProperty(c, "state", { get: () => "running" });
    Object.defineProperty(c, "baseLatency", { value: 0 });
    Object.defineProperty(c, "outputLatency", { value: 0 });
    c.getOutputTimestamp = () => ({
      contextTime: ctxNow(),
      performanceTime: V,
    });
    c.resume = () => Promise.resolve();
    c.suspend = () => Promise.resolve();
    c.close = () => Promise.resolve();
    return c;
  }
  FakeAudioContext.prototype = Offline.prototype;
  window.AudioContext = FakeAudioContext;
  window.webkitAudioContext = FakeAudioContext;

  let free = true;
  let lastReal = realPerfNow();
  const loop = () => {
    const now = realPerfNow();
    if (free) {
      advance(V + Math.min(250, now - lastReal));
      runFrame();
    }
    lastReal = now;
    realRAF(loop);
  };
  realRAF(loop);

  const dispatchTap = (atV, fx, fy) => {
    const canvas = document.querySelector("canvas");
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const opts = {
      bubbles: true,
      cancelable: true,
      clientX: rect.left + rect.width * fx,
      clientY: rect.top + rect.height * fy,
      button: 0,
    };
    const down = new MouseEvent("mousedown", { ...opts, buttons: 1 });
    Object.defineProperty(down, "timeStamp", { value: atV });
    canvas.dispatchEvent(down);
    const up = new MouseEvent("mouseup", { ...opts, buttons: 0 });
    Object.defineProperty(up, "timeStamp", { value: atV + 1 });
    canvas.dispatchEvent(up);
  };

  window.__vt = {
    get V() {
      return V;
    },
    get ctxV0() {
      return ctxV0;
    },
    get hasCtx() {
      return ctx !== null;
    },
    ctxNow,
    setFree(on) {
      free = on;
      lastReal = realPerfNow();
    },
    // One captured frame: taps the planner asks for inside (V, V+dt], then the frame.
    frame(dtMs) {
      const end = V + dtMs;
      const planned =
        typeof window.__plan === "function" ? window.__plan(V, end) : [];
      planned.sort((a, b) => a.at - b.at);
      for (const tap of planned) {
        advance(tap.at);
        dispatchTap(tap.at, tap.x ?? 0.5, tap.y ?? 0.58);
        (window.__tapLog ||= []).push({
          V: tap.at,
          ctx: (tap.at - ctxV0) / 1000,
          note: tap.note || "",
        });
      }
      advance(end);
      runFrame();
      return V;
    },
    tapNow(fx, fy) {
      dispatchTap(V, fx, fy);
    },
    async renderAudio() {
      rendering = true;
      const buffer = await Offline.prototype.startRendering.call(ctx);
      const ch = [buffer.getChannelData(0), buffer.getChannelData(1)];
      const n = buffer.length;
      const pcm = new Int16Array(n * 2);
      for (let i = 0; i < n; i++) {
        for (let c = 0; c < 2; c++) {
          const s = Math.max(-1, Math.min(1, ch[c][i]));
          pcm[i * 2 + c] = s < 0 ? s * 0x8000 : s * 0x7fff;
        }
      }
      window.__pcm = new Uint8Array(pcm.buffer);
      return {
        length: n,
        sampleRate: buffer.sampleRate,
        bytes: window.__pcm.length,
      };
    },
    pcmChunk(offset, size) {
      const part = window.__pcm.subarray(offset, offset + size);
      let s = "";
      for (let i = 0; i < part.length; i += 0x8000)
        s += String.fromCharCode.apply(null, part.subarray(i, i + 0x8000));
      return btoa(s);
    },
  };
})();
