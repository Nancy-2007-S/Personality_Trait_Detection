/* ============================================================
   InsightEngine — network-bg.js
   A soft, spiderweb-like particle network rendered on <canvas>.
   Nodes drift slowly, connecting lines fade by distance, and the
   whole thing gently reacts to the mouse/touch position.
   Pure canvas + JS, no libraries, no external images.
   ============================================================ */

function initNetworkBackground(canvasId, opts = {}) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const fullPage = !!opts.fullPage;
  const moveTarget = fullPage ? window : canvas.parentElement;
  const config = {
    nodeCount: opts.nodeCount || 46,
    maxLinkDist: opts.maxLinkDist || 120,
    color: opts.color || '42,201,160',       // teal, as "r,g,b"
    speed: opts.speed || 0.18,
    nodeRadius: opts.nodeRadius || 1.6,
    mouseRadius: opts.mouseRadius || 140,
    ...opts,
  };

  let width, height, dpr;
  let nodes = [];
  let mouse = { x: -9999, y: -9999, active: false };
  let rafId = null;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function resize() {
    if (fullPage) {
      width = window.innerWidth;
      height = window.innerHeight;
    } else {
      const rect = canvas.parentElement.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
    }
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function makeNodes() {
    nodes = Array.from({ length: config.nodeCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * config.speed,
      vy: (Math.random() - 0.5) * config.speed,
      r: config.nodeRadius + Math.random() * 1.4,
    }));
  }

  function step() {
    ctx.clearRect(0, 0, width, height);

    // update + draw nodes
    nodes.forEach(n => {
      n.x += n.vx;
      n.y += n.vy;
      if (n.x < 0 || n.x > width) n.vx *= -1;
      if (n.y < 0 || n.y > height) n.vy *= -1;

      // gentle attraction toward mouse within radius
      if (mouse.active) {
        const dx = mouse.x - n.x, dy = mouse.y - n.y;
        const d = Math.hypot(dx, dy);
        if (d < config.mouseRadius) {
          n.x += dx * 0.0025;
          n.y += dy * 0.0025;
        }
      }

      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${config.color},0.9)`;
      ctx.fill();
    });

    // draw connecting lines (the "spiderweb")
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const dx = nodes[i].x - nodes[j].x, dy = nodes[i].y - nodes[j].y;
        const dist = Math.hypot(dx, dy);
        if (dist < config.maxLinkDist) {
          const alpha = (1 - dist / config.maxLinkDist) * 0.35;
          ctx.beginPath();
          ctx.moveTo(nodes[i].x, nodes[i].y);
          ctx.lineTo(nodes[j].x, nodes[j].y);
          ctx.strokeStyle = `rgba(${config.color},${alpha})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }
      // link to mouse for a "reaching web" effect
      if (mouse.active) {
        const dx = nodes[i].x - mouse.x, dy = nodes[i].y - mouse.y;
        const dist = Math.hypot(dx, dy);
        if (dist < config.mouseRadius) {
          const alpha = (1 - dist / config.mouseRadius) * 0.5;
          ctx.beginPath();
          ctx.moveTo(nodes[i].x, nodes[i].y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.strokeStyle = `rgba(${config.color},${alpha})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }
    }

    rafId = requestAnimationFrame(step);
  }

  function onMove(clientX, clientY) {
    if (fullPage) {
      // canvas is position:fixed inset:0, so viewport coords map directly
      mouse.x = clientX;
      mouse.y = clientY;
    } else {
      const rect = canvas.getBoundingClientRect();
      mouse.x = clientX - rect.left;
      mouse.y = clientY - rect.top;
    }
    mouse.active = true;
  }

  moveTarget.addEventListener('mousemove', e => onMove(e.clientX, e.clientY));
  moveTarget.addEventListener('mouseleave', () => { mouse.active = false; });
  moveTarget.addEventListener('touchmove', e => {
    if (e.touches[0]) onMove(e.touches[0].clientX, e.touches[0].clientY);
  }, { passive: true });
  moveTarget.addEventListener('touchend', () => { mouse.active = false; });

  window.addEventListener('resize', () => { resize(); makeNodes(); });

  resize();
  makeNodes();

  if (reduceMotion) {
    // draw a single static frame instead of animating continuously
    step();
    cancelAnimationFrame(rafId);
  } else {
    step();
  }
}
