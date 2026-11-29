/**
 * True radix-2, 16-point FFT flow diagram.
 * Every column is one stage. For each butterfly pair (i, i+2^s),
 * horizontal wires preserve the two inputs while crossed wires feed
 * the paired output; the actual arithmetic can be introduced in a later scene.
 * Visual timing is illustrative and does not represent measured FFT runtime.
 */
export function createButterfly(canvas, onStageChanged = () => {}) {
  const ctx = canvas.getContext('2d', { alpha: true });
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const N = 16;
  const stageCount = 4;
  const baseColors = [
    [70, 112, 91],
    [172, 116, 81],
    [75, 123, 126],
    [117, 110, 147],
  ];
  const wires = [];
  for (let stage = 0; stage < stageCount; stage += 1) {
    const stride = 2 ** stage;
    for (let start = 0; start < N; start += 2 * stride) {
      for (let j = 0; j < stride; j += 1) {
        const top = start + j;
        const bottom = top + stride;
        wires.push({ stage, source: top, destination: top, crossed: false });
        wires.push({ stage, source: bottom, destination: bottom, crossed: false });
        wires.push({ stage, source: top, destination: bottom, crossed: true });
        wires.push({ stage, source: bottom, destination: top, crossed: true });
      }
    }
  }

  let width = 0;
  let height = 0;
  let scale = 1;
  let stage = 0;
  let paused = reducedMotion.matches;
  let active = true;
  let raf = 0;
  let lastFrame = -1;
  let timeOffset = 0;
  let lastTimestamp = 0;
  let manualStageUntil = 0;
  let mouseX = 0;
  let mouseY = 0;
  let time = 0;
  const columnCount = stageCount + 1;

  const stageDescriptions = [
    'Stage 1 · stride 1 · eight butterflies',
    'Stage 2 · stride 2 · eight butterflies',
    'Stage 3 · stride 4 · eight butterflies',
    'Stage 4 · stride 8 · eight butterflies',
  ];

  function geometry() {
    const xMin = Math.max(24, width * 0.035);
    const xMax = width * 0.965;
    const yMin = height * 0.085;
    const yMax = height * 0.915;
    const x = Array.from({ length: columnCount }, (_, i) =>
      xMin + ((xMax - xMin) * i) / stageCount + mouseX * (i - 2) * 3,
    );
    const y = Array.from({ length: N }, (_, i) =>
      yMin + ((yMax - yMin) * i) / (N - 1) + mouseY * Math.sin(i * 0.42) * 2.3,
    );
    return { x, y };
  }

  function curvePoint(x0, y0, x1, y1, t) {
    // Bézier control points ease the transitions without changing endpoints.
    const c1x = x0 + (x1 - x0) * 0.51;
    const c2x = x1 - (x1 - x0) * 0.51;
    const mt = 1 - t;
    const X = mt ** 3 * x0 + 3 * mt ** 2 * t * c1x + 3 * mt * t ** 2 * c2x + t ** 3 * x1;
    const Y = mt ** 3 * y0 + 3 * mt ** 2 * t * y0 + 3 * mt * t ** 2 * y1 + t ** 3 * y1;
    return { x: X, y: Y };
  }

  function drawCurve(x0, y0, x1, y1) {
    const control = (x1 - x0) * 0.51;
    ctx.moveTo(x0, y0);
    ctx.bezierCurveTo(x0 + control, y0, x1 - control, y1, x1, y1);
  }

  function drawLine(x1, y1, x2, y2, rgba, lineWidth) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.strokeStyle = rgba;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }

  function draw(elapsed) {
    if (!ctx || width < 50 || height < 50 || !active) return;
    ctx.clearRect(0, 0, width, height);
    const { x, y } = geometry();
    const major = stage;
    const centerY = (y[0] + y[N - 1]) / 2;

    // Quiet architectural alignment marks, without labels on the cover.
    ctx.setLineDash([2, 10]);
    x.forEach(columnX => {
      drawLine(columnX, y[0] - 20, columnX, y[N - 1] + 20,
        'rgba(68, 110, 84, .095)', .7);
    });
    ctx.setLineDash([]);

    // Draw inactive wiring first, then the active radix-2 stage on top.
    for (const active of [false, true]) {
      for (const wire of wires) {
        if ((wire.stage === major) !== active) continue;
        const rgba = baseColors[wire.stage];
        const x0 = x[wire.stage], x1 = x[wire.stage + 1];
        const y0 = y[wire.source], y1 = y[wire.destination];
        const alpha = active
          ? wire.crossed ? 0.30 : 0.37
          : wire.crossed ? 0.125 : 0.16;
        ctx.beginPath();
        drawCurve(x0, y0, x1, y1);
        ctx.lineWidth = active ? (wire.crossed ? 1.32 : 1.22) : 0.75;
        ctx.strokeStyle = `rgba(${rgba[0]}, ${rgba[1]}, ${rgba[2]}, ${alpha})`;
        ctx.stroke();
      }
    }

    // Data packets travel across ALL stages, so the entire page remains alive.
    // The packets are illustrative rather than measured runtime data.
    const activeWires = wires.filter(wire => wire.crossed);
    activeWires.forEach((wire, i) => {
      if ((i + Math.floor(i / 4)) % 4 !== 0) return;
      const x0 = x[wire.stage], x1 = x[wire.stage + 1];
      const y0 = y[wire.source], y1 = y[wire.destination];
      const t = (elapsed * (0.047 + (i % 3) * .006) + (i * .131) + wire.stage * .11) % 1;
      const p = curvePoint(x0, y0, x1, y1, t);
      const edgeFade = Math.min(1, t * 6, (1 - t) * 6);
      const [r, g, b] = baseColors[wire.stage];
      ctx.beginPath();
      ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${edgeFade * (wire.stage === major ? .19 : .10)})`;
      ctx.arc(p.x, p.y, 6.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${edgeFade * (wire.stage === major ? .75 : .40)})`;
      ctx.arc(p.x, p.y, 1.8, 0, Math.PI * 2);
      ctx.fill();
    });

    // Stage output nodes make the graph inspectable, without stealing focus.
    for (let col = 0; col < columnCount; col += 1) {
      for (let i = 0; i < N; i += 1) {
        const activeNode = col === major || col === major + 1;
        const alpha = activeNode ? 0.34 : .13;
        ctx.beginPath();
        ctx.fillStyle = activeNode ? `rgba(61,106,84,${alpha})` : `rgba(85,117,96,${alpha})`;
        ctx.arc(x[col], y[i], activeNode ? 2.3 : 1.7, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // A gentle focus ring reacts to the active network stage.
    const focusX = (x[major] + x[major + 1]) / 2;
    const shimmer = 0.5 + 0.5 * Math.sin(elapsed * .65);
    ctx.beginPath();
    ctx.ellipse(focusX, centerY, (x[1] - x[0]) * 0.73, (y[N - 1] - y[0]) * .52, 0, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(137,153,126,${.035 + shimmer * .016})`;
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  function renderFrame(timestamp) {
    raf = 0;
    if (!active || document.hidden) return;
    if (!lastTimestamp) lastTimestamp = timestamp;
    const delta = Math.min(timestamp - lastTimestamp, 100);
    lastTimestamp = timestamp;
    if (!paused) time += delta / 1000;
    if (!paused && timestamp > manualStageUntil && Math.floor(time / 8) !== Math.floor((time - delta / 1000) / 8)) {
      changeStage((stage + 1) % stageCount, false, timestamp);
    }
    // Refresh no more than ~40fps, enough for smooth but restrained motion.
    if (timestamp - lastFrame >= 25 || lastFrame < 0) {
      draw(time);
      lastFrame = timestamp;
    }
    if (!paused && !document.hidden) raf = window.requestAnimationFrame(renderFrame);
  }

  function start() {
    if (raf || !active || paused || document.hidden) return;
    lastTimestamp = 0;
    raf = window.requestAnimationFrame(renderFrame);
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    width = Math.max(1, rect.width);
    height = Math.max(1, rect.height);
    scale = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    draw(time);
    if (!paused && active) start();
  }

  function changeStage(nextStage, manual = true, timestamp = performance.now()) {
    stage = ((nextStage % stageCount) + stageCount) % stageCount;
    if (manual) manualStageUntil = timestamp + 23000;
    onStageChanged(stage, stageDescriptions[stage]);
    draw(time);
  }

  function setMotion(nextPaused) {
    paused = Boolean(nextPaused);
    if (paused) {
      if (raf) window.cancelAnimationFrame(raf);
      raf = 0;
      draw(time);
    } else {
      start();
    }
    return paused;
  }

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(canvas);
  const motionPreferenceChanged = event => setMotion(event.matches);
  reducedMotion.addEventListener('change', motionPreferenceChanged);
  const visibilityChanged = () => {
    if (document.hidden) {
      window.cancelAnimationFrame(raf);
      raf = 0;
    } else if (!paused) start();
  };
  document.addEventListener('visibilitychange', visibilityChanged);
  const pointerMoved = event => {
    const rect = canvas.getBoundingClientRect();
    mouseX = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
    mouseY = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
  };
  window.addEventListener('pointermove', pointerMoved, { passive: true });
  resize();
  changeStage(0, false);

  return {
    get stage() { return stage; },
    get paused() { return paused; },
    setStage: (next) => changeStage(next),
    nextStage: () => changeStage(stage + 1),
    previousStage: () => changeStage(stage - 1),
    toggleMotion: () => setMotion(!paused),
    setActive(next) {
      active = Boolean(next);
      if (!active) {
        if (raf) window.cancelAnimationFrame(raf);
        raf = 0;
      } else {
        resize();
        if (!paused) start();
      }
    },
    destroy() {
      resizeObserver.disconnect();
      reducedMotion.removeEventListener('change', motionPreferenceChanged);
      document.removeEventListener('visibilitychange', visibilityChanged);
      window.removeEventListener('pointermove', pointerMoved);
      if (raf) window.cancelAnimationFrame(raf);
    },
  };
}
