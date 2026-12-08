import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { useReducedMotion } from 'framer-motion';

/**
 * CurvedCarousel — a looping row of cards bowed along a curve.
 *
 * Behaviour (modelled on the Framer "Curved Carousel" component, reimplemented
 * here with DOM cards): cards away from the centre rise, shrink and tilt so the
 * row reads as an arc. It drifts on its own, can be dragged with momentum, and
 * is operable with the arrow keys and Space. It pauses when off screen, when
 * the tab is hidden, and for users who prefer reduced motion.
 *
 * items: [{ id, number?, title, body, module }]
 */
export const CurvedCarousel = ({
  items,
  curve = 0.5,
  autoplay = true,
  speed = 28,
  cardWidth = 360,
  cardHeight = 300,
  gap = 28,
  momentum = 0.92,
  label = 'Carousel',
}) => {
  const reduced = useReducedMotion();
  const rootRef = useRef(null);
  const cardRefs = useRef([]);
  const [playing, setPlaying] = useState(autoplay);

  const s = useRef({
    offset: 0,
    velocity: 0,
    jump: 0,
    dragging: false,
    lastX: 0,
    lastT: 0,
    resumeAt: 0,
    visible: true,
    playing: true,
    reduced: false,
  });
  s.current.playing = playing;
  s.current.reduced = !!reduced;

  const step = cardWidth + gap;
  const total = items.length * step;

  const layout = useCallback(() => {
    const root = rootRef.current;
    if (!root) return;
    const half = Math.max(root.clientWidth / 2, 1);
    cardRefs.current.forEach((el, i) => {
      if (!el) return;
      let x = (((i * step + s.current.offset) % total) + total) % total;
      if (x > total / 2) x -= total;
      const nrm = Math.min(Math.abs(x) / half, 1.8);
      const n2 = nrm * nrm;
      const sx = x * (1 + curve * 0.18 * n2);
      const lift = curve * 70 * n2;
      const scale = 1 / (1 + curve * 0.32 * n2);
      const tilt = Math.sign(x) * nrm * curve * 7;
      el.style.transform = `translate3d(${sx - cardWidth / 2}px, ${-lift}px, 0) rotate(${tilt}deg) scale(${scale})`;
      el.style.opacity = String(Math.max(1 - Math.max(nrm - 0.9, 0) * 1.6, 0));
      el.style.zIndex = String(100 - Math.round(nrm * 40));
      el.style.pointerEvents = nrm > 1.1 ? 'none' : 'auto';
    });
  }, [curve, step, total, cardWidth]);

  // Animation loop.
  useEffect(() => {
    let raf;
    let prev = performance.now();
    const tick = (now) => {
      const dt = Math.min((now - prev) / 1000, 0.05);
      prev = now;
      const st = s.current;
      if (st.visible && !document.hidden) {
        if (!st.dragging) {
          const auto = st.playing && !st.reduced && now > st.resumeAt ? -speed : 0;
          const k = 1 - Math.pow(momentum, dt * 60);
          st.velocity += (auto - st.velocity) * k;
          st.offset += st.velocity * dt;
          if (st.jump) {
            const d = st.jump * 0.14;
            st.offset += d;
            st.jump -= d;
            if (Math.abs(st.jump) < 0.3) st.jump = 0;
          }
        }
        layout();
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [layout, speed, momentum]);

  // Pause while off screen.
  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const io = new IntersectionObserver(([e]) => {
      s.current.visible = e.isIntersecting;
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const onPointerDown = (e) => {
    const st = s.current;
    st.dragging = true;
    st.lastX = e.clientX;
    st.lastT = performance.now();
    st.velocity = 0;
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };
  const onPointerMove = (e) => {
    const st = s.current;
    if (!st.dragging) return;
    const now = performance.now();
    const dx = e.clientX - st.lastX;
    const dt = Math.max((now - st.lastT) / 1000, 0.001);
    st.offset += dx;
    st.velocity = dx / dt;
    st.lastX = e.clientX;
    st.lastT = now;
  };
  const endDrag = () => {
    const st = s.current;
    if (!st.dragging) return;
    st.dragging = false;
    st.velocity = Math.max(Math.min(st.velocity, 2400), -2400);
    st.resumeAt = performance.now() + 1100;
  };

  const go = useCallback(
    (dir) => {
      s.current.jump += -dir * step;
      s.current.resumeAt = performance.now() + 1800;
    },
    [step]
  );

  const onKeyDown = (e) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      go(1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      go(-1);
    } else if (e.key === ' ') {
      e.preventDefault();
      setPlaying((p) => !p);
    }
  };

  return (
    <div>
      <div
        ref={rootRef}
        role="region"
        aria-roledescription="carousel"
        aria-label={label}
        tabIndex={0}
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onPointerLeave={endDrag}
        style={{
          height: cardHeight + 110,
          touchAction: 'pan-y',
          maskImage: 'linear-gradient(90deg, transparent, #000 9%, #000 91%, transparent)',
          WebkitMaskImage: 'linear-gradient(90deg, transparent, #000 9%, #000 91%, transparent)',
        }}
        className="relative cursor-grab select-none overflow-hidden rounded-[28px] outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] active:cursor-grabbing"
      >
        <p className="sr-only">Use the left and right arrow keys to move between cards. Press space to pause or resume.</p>
        <div className="absolute left-1/2 top-[70px]" style={{ width: 0, height: cardHeight }}>
          {items.map((item, i) => (
            <article
              key={item.id ?? i}
              ref={(el) => (cardRefs.current[i] = el)}
              data-module={item.module}
              aria-label={`${i + 1} of ${items.length}: ${item.title}`}
              style={{ width: cardWidth, height: cardHeight, willChange: 'transform, opacity' }}
              className="absolute left-0 top-0 flex flex-col rounded-[26px] border border-[var(--border-strong)] bg-[var(--surface)] p-7 shadow-[var(--shadow-lift)]"
            >
              <div className="flex items-center justify-between">
                <span className="flex h-11 w-11 items-center justify-center rounded-[14px] bg-[var(--mod-soft)] font-display text-[17px] font-bold text-[var(--mod-ink)] ring-1 ring-inset ring-[var(--mod-line)] tnum">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span className="h-2.5 w-2.5 rounded-full bg-[var(--mod)]" />
              </div>
              <h3 className="mt-6 font-display text-[23px] font-semibold leading-[1.18] tracking-[-0.03em]">{item.title}</h3>
              <p className="mt-3 text-[16.5px] leading-[1.6] text-[var(--text-secondary)]">{item.body}</p>
            </article>
          ))}
        </div>
      </div>

      <div className="mt-6 flex items-center justify-center gap-3">
        <button
          onClick={() => go(-1)}
          aria-label="Previous card"
          className="flex h-12 w-12 cursor-pointer items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--surface)] transition-colors hover:bg-[var(--surface-hover)]"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <button
          onClick={() => setPlaying((p) => !p)}
          aria-label={playing ? 'Pause autoplay' : 'Resume autoplay'}
          className="flex h-12 items-center gap-2 rounded-full bg-[var(--ink)] px-5 text-[15px] font-semibold text-[var(--on-ink)] transition-colors hover:bg-[var(--ink-hover)]"
        >
          {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          {playing ? 'Pause' : 'Play'}
        </button>
        <button
          onClick={() => go(1)}
          aria-label="Next card"
          className="flex h-12 w-12 cursor-pointer items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--surface)] transition-colors hover:bg-[var(--surface-hover)]"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
};
