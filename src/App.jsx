import React, {
  useRef, useEffect, useState, useCallback, useMemo
} from 'react';
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

/* ════════════════════════════════════════════
   FRAME SEQUENCE CONFIG
════════════════════════════════════════════ */
const FIRST_FRAME  = 20;
const LAST_FRAME   = 192;
const TOTAL_FRAMES = LAST_FRAME - FIRST_FRAME + 1;
const SCROLL_PX_PER_FRAME = 22; // Increased for smoother, less jerky feel
const VIDEO_SCROLL_HEIGHT = TOTAL_FRAMES * SCROLL_PX_PER_FRAME;
const pad = n => String(n).padStart(5, '0');
const frameSrc = n => `/frames/${pad(n)}.png`;

/* ════════════════════════════════════════════
   SCENE DATA
════════════════════════════════════════════ */
const SCENES = [
  { from:0,    to:0.14, title:'THE LEGEND\nBEGINS.',    sub:'Est. 1886 · Atlanta, Georgia',             tag:'ORIGIN',      side:'center', color:'#e3000b' },
  { from:0.14, to:0.28, title:'CRAFTED\nFROM FIRE.',    sub:'Secret formula. Timeless taste.',           tag:'RECIPE',      side:'left',   color:'#ff6020' },
  { from:0.28, to:0.44, title:'ICE COLD\nPERFECTION.', sub:'Every drop — a universe of refreshment.',   tag:'THE FEELING', side:'right',  color:'#60c8ff' },
  { from:0.44, to:0.60, title:'POURED\nIN MOTION.',     sub:'Real magic captured in real time.',         tag:'THE POUR',    side:'left',   color:'#e3000b' },
  { from:0.60, to:0.76, title:'BORN\nFOR THIS.',        sub:'Two billion served. Each one unforgettable.',tag:'LEGACY',     side:'right',  color:'#ffd040' },
  { from:0.76, to:0.88, title:'TASTE\nEVERYTHING.',    sub:"The world's most iconic refreshment.",      tag:'THE TASTE',   side:'left',   color:'#e3000b' },
  { from:0.88, to:1.00, title:'OPEN\nHAPPINESS.',      sub:'Coca-Cola. Always.',                        tag:'ALWAYS',      side:'center', color:'#e3000b' },
];

/* ════════════════════════════════════════════
   FLAVORS — with real images from public/images
════════════════════════════════════════════ */
const FLAVORS = [
  {
    id: 'original', name: 'Coca-Cola Original', tag: 'The Classic', icon: '🥤',
    color: '#e3000b', accent: '#ff4040', year: '1886',
    img: '/images/orginal-cococola.webp',
    price: '$1.99', cal: 140,
    desc: 'The bold, crisp taste that started it all. Perfectly balanced carbonation with a timeless caramel depth.',
    detail: 'Born in Atlanta, Georgia in 1886 by pharmacist Dr. John S. Pemberton. The original formula remains one of the world\'s most guarded secrets — blending carbonated water, caramel color, phosphoric acid, natural flavors, and caffeine into a globally beloved masterpiece.',
    ingredients: ['Carbonated Water','Caramel Color','Phosphoric Acid','Natural Flavors','Caffeine'],
    pairings: ['Pizza','Burgers','BBQ Ribs'],
  },
  {
    id: 'zero', name: 'Coca-Cola Zero Sugar', tag: 'Zero Guilt', icon: '⚫',
    color: '#1a1a1a', accent: '#e3000b', year: '2005',
    img: '/images/zero-sugar cococola.jpg',
    price: '$2.19', cal: 0,
    desc: 'Full Coca-Cola taste with zero sugar, zero calories. Engineered for those who refuse to compromise.',
    detail: 'Launched in 2005, Coca-Cola Zero Sugar was reformulated in 2017 to taste even closer to the original. Using Aspartame and Acesulfame-K instead of sugar, it delivers 100% of the taste with 0% of the calories.',
    ingredients: ['Carbonated Water','Caramel Color','Phosphoric Acid','Aspartame','Acesulfame-K','Natural Flavors'],
    pairings: ['Salads','Sushi','Tacos'],
  },
  {
    id: 'cherry', name: 'Coca-Cola Cherry', tag: 'Wild Burst', icon: '🍒',
    color: '#7b0020', accent: '#ff2d55', year: '1985',
    img: '/images/coca_cola_cherry.webp',
    price: '$2.39', cal: 150,
    desc: 'The bold Coca-Cola taste infused with wild cherry. Explosive, sweet, and refreshingly wild.',
    detail: 'Introduced in 1985, Coca-Cola Cherry combines the iconic cola base with natural cherry flavoring for a bold, sweet experience. The cherry essence adds a fruity depth that transforms every sip.',
    ingredients: ['Carbonated Water','Caramel Color','Natural Cherry Flavor','Phosphoric Acid','Caffeine'],
    pairings: ['Chocolate Cake','Vanilla Ice Cream','Waffles'],
  },
  {
    id: 'vanilla', name: 'Coca-Cola Vanilla', tag: 'Creamy Smooth', icon: '🍦',
    color: '#b87d28', accent: '#ffd060', year: '2002',
    img: '/images/coco cola vanilla.jpg',
    price: '$2.39', cal: 150,
    desc: 'Creamy Madagascar vanilla meets ice-cold cola. Smooth, rich, and indulgently satisfying.',
    detail: 'Introduced in 2002, Coca-Cola Vanilla blends premium Madagascar vanilla extract with the classic formula. The vanilla softens the bite of the cola, creating a uniquely smooth and creamy finish.',
    ingredients: ['Carbonated Water','Caramel Color','Madagascar Vanilla Extract','Phosphoric Acid','Caffeine'],
    pairings: ['Cookies','Pancakes','French Toast'],
  },
  {
    id: 'lime', name: 'Coca-Cola Lime', tag: 'Zesty Kick', icon: '🍋',
    color: '#1a6e22', accent: '#4cff6a', year: '2005',
    img: '/images/coco cola lime.avif',
    price: '$2.29', cal: 140,
    desc: 'Natural lime oil meets the carbonated classic. Bright, zesty, and electrifyingly refreshing.',
    detail: 'Coca-Cola Lime infuses real natural lime oil into the classic formula. The citrus notes add a bright, tart dimension that perfectly complements the sweetness of the original, creating an intensely refreshing experience.',
    ingredients: ['Carbonated Water','Caramel Color','Natural Lime Flavor','Citric Acid','Phosphoric Acid'],
    pairings: ['Tacos','Grilled Fish','Chips & Guac'],
  },
  {
    id: 'coffee', name: 'Coca-Cola Coffee', tag: 'Double Shot', icon: '☕',
    color: '#3d1e0e', accent: '#c87840', year: '2021',
    img: '/images/coco cola coffee.png',
    price: '$2.99', cal: 70,
    desc: 'Premium Brazilian espresso meets iconic Coca-Cola for double the energy and flavor.',
    detail: 'Launched in 2021, Coca-Cola with Coffee blends real Brazilian espresso with the classic formula. With twice the caffeine of regular Coca-Cola, it bridges the gap between a refreshing cola and an energizing coffee experience.',
    ingredients: ['Carbonated Water','Caramel Color','Coffee Extract','Phosphoric Acid','Caffeine'],
    pairings: ['Croissants','Tiramisu','Dark Chocolate'],
  },
  {
    id: 'energy', name: 'Coca-Cola Energy', tag: 'Max Power', icon: '⚡',
    color: '#1a000a', accent: '#ff2a2a', year: '2020',
    img: '/images/coco cola energy drink.jpeg',
    price: '$3.49', cal: 180,
    desc: 'Taurine, Guarana extract & B-vitamins in a futuristic energy formula. Pure adrenaline.',
    detail: 'Introduced in 2020, Coca-Cola Energy contains taurine, B-vitamins, and Guarana extract for a powerful energy boost. With the classic Coca-Cola taste as its foundation, it\'s engineered to fuel your most intense moments.',
    ingredients: ['Carbonated Water','Taurine','Guarana Extract','B-Vitamins','Caffeine','Natural Flavors'],
    pairings: ['Pre-Workout Snacks','Protein Bars','Gaming Sessions'],
  },
  {
    id: 'diet', name: 'Diet Coke', tag: 'Light & Crisp', icon: '🩶',
    color: '#a0a8b8', accent: '#c0d8f8', year: '1982',
    img: '/images/diet coco cola.jpg',
    price: '$2.09', cal: 0,
    desc: 'The iconic silver can. Clean, crisp, zero sugar — a legend in its own right since 1982.',
    detail: 'Launched in 1982, Diet Coke has its own unique formula — not just a sugar-free version of original Coca-Cola. Its distinctive lighter, crisper taste with aspartame sweetener made it the best-selling diet soda for decades.',
    ingredients: ['Carbonated Water','Caramel Color','Aspartame','Phosphoric Acid','Natural Flavors'],
    pairings: ['Caesar Salad','Sushi','Light Snacks'],
  },
];

/* ════════════════════════════════════════════
   HISTORY TIMELINE
════════════════════════════════════════════ */
const HISTORY = [
  { year:'1886', event:'Dr. John S. Pemberton brews the first Coca-Cola syrup in Atlanta. Sold for 5¢ a glass at Jacob\'s Pharmacy.',    icon:'🧪', color:'#e3000b' },
  { year:'1892', event:'Asa Griggs Candler acquires the formula and incorporates The Coca-Cola Company with $2,300 — now worth $260B+.', icon:'🏢', color:'#ff6020' },
  { year:'1915', event:'The legendary contoured bottle is designed by Earl Dean — unmistakable in the dark. A packaging masterpiece.',    icon:'🍾', color:'#ffd040' },
  { year:'1929', event:'Coca-Cola vending machines debut across the United States, transforming how the world accesses refreshment.',      icon:'🔴', color:'#e3000b' },
  { year:'1971', event:'"I\'d Like to Buy the World a Coke" unites humanity in the most iconic advertising campaign ever created.',        icon:'🌍', color:'#60c8ff' },
  { year:'2026', event:'Coca-Cola enters the WebGL spatial era with cinematic 3D scroll experiences and immersive storytelling.',          icon:'✨', color:'#e3000b' },
];

/* Mutable scroll state to avoid re-render overhead */
const scrollState = { videoProgress: 0 };

/* ════════════════════════════════════════════
   CANVAS FRAME PLAYER  (high-quality, no blur)
════════════════════════════════════════════ */
function FramePlayer() {
  const canvasRef = useRef(null);
  const imagesRef = useRef([]);
  const lastIdx   = useRef(-1);
  const rafRef    = useRef(null);

  useEffect(() => {
    /* Pre-load all frames at native resolution */
    const imgs = [];
    for (let n = FIRST_FRAME; n <= LAST_FRAME; n++) {
      const img = new Image();
      img.decoding = 'async';
      img.src = frameSrc(n);
      imgs.push(img);
    }
    imagesRef.current = imgs;

    const resize = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      /* Use devicePixelRatio for crisp rendering on HiDPI screens */
      const dpr = window.devicePixelRatio || 1;
      canvas.width  = window.innerWidth  * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width  = window.innerWidth  + 'px';
      canvas.style.height = window.innerHeight + 'px';
      const ctx = canvas.getContext('2d');
      ctx.scale(dpr, dpr);
      lastIdx.current = -1; // force redraw
    };
    resize();
    window.addEventListener('resize', resize);

    /* RAF draw loop reads mutable scrollState — zero React overhead */
    const draw = () => {
      rafRef.current = requestAnimationFrame(draw);
      const canvas = canvasRef.current;
      if (!canvas) return;

      const p   = Math.max(0, Math.min(1, scrollState.videoProgress));
      const idx = Math.min(Math.round(p * (TOTAL_FRAMES - 1)), TOTAL_FRAMES - 1);
      if (idx === lastIdx.current) return;
      lastIdx.current = idx;

      const img = imagesRef.current[idx];
      if (!img?.complete || !img.naturalWidth) return;

      const ctx = canvas.getContext('2d');
      const W   = window.innerWidth;
      const H   = window.innerHeight;

      /* High-quality image rendering */
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';

      /* Cover fit — keeps image sharp at any viewport */
      const scale = Math.max(W / img.naturalWidth, H / img.naturalHeight);
      const dW = img.naturalWidth  * scale;
      const dH = img.naturalHeight * scale;
      const dx = (W - dW) / 2;
      const dy = (H - dH) / 2;

      ctx.clearRect(0, 0, W, H);
      ctx.drawImage(img, dx, dy, dW, dH);
    };
    draw();

    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed', inset: 0, zIndex: 0,
        display: 'block',
        imageRendering: 'auto', // browser default — sharp
      }}
    />
  );
}

/* ════════════════════════════════════════════
   SCENE CAPTION
════════════════════════════════════════════ */
function SceneCaption({ scene, visible }) {
  if (!scene) return null;
  const isCenter = scene.side === 'center';
  const isRight  = scene.side === 'right';

  const posStyle = isCenter
    ? { bottom: '12%', left: '50%', transform: 'translateX(-50%)', textAlign: 'center' }
    : isRight
    ? { bottom: '15%', right: '5%', textAlign: 'right', maxWidth: '44vw' }
    : { bottom: '15%', left: '5%', textAlign: 'left',   maxWidth: '44vw' };

  return (
    <AnimatePresence mode="wait">
      {visible && (
        <motion.div
          key={scene.tag}
          style={{ position: 'fixed', zIndex: 20, pointerEvents: 'none', ...posStyle }}
          initial={{ opacity: 0, y: 40, filter: 'blur(12px)' }}
          animate={{ opacity: 1, y: 0,  filter: 'blur(0px)' }}
          exit={{    opacity: 0, y: -16, filter: 'blur(8px)' }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        >
          {/* Tag pill */}
          <motion.span
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 6,
              fontFamily: 'Outfit, sans-serif', fontSize: 9, fontWeight: 700,
              letterSpacing: '0.32em', textTransform: 'uppercase',
              color: scene.color, padding: '4px 14px', borderRadius: 999,
              background: `${scene.color}15`, border: `1px solid ${scene.color}40`,
              backdropFilter: 'blur(16px)', marginBottom: 14,
            }}
          >
            <span style={{ width: 5, height: 5, borderRadius: '50%', background: scene.color, display: 'inline-block' }}/>
            {scene.tag}
          </motion.span>

          {/* Headline */}
          <h2 style={{
            fontFamily: 'Outfit, sans-serif', fontWeight: 900, lineHeight: 0.84,
            fontSize: 'clamp(2.4rem, 7vw, 7rem)', color: '#fff',
            whiteSpace: 'pre-line',
            textShadow: '0 2px 60px rgba(0,0,0,0.98), 0 0 100px rgba(0,0,0,0.8)',
            letterSpacing: '-0.03em',
          }}>{scene.title}</h2>

          {/* Sub line */}
          <motion.p
            style={{
              fontFamily: 'Inter, sans-serif', fontWeight: 300, marginTop: 12,
              fontSize: 'clamp(0.72rem, 1.3vw, 1rem)', color: 'rgba(255,255,255,0.5)',
              textShadow: '0 2px 30px rgba(0,0,0,0.95)', letterSpacing: '0.02em',
            }}
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.35, duration: 0.5 }}
          >{scene.sub}</motion.p>

          {/* Accent line */}
          <motion.div
            style={{
              marginTop: 14, height: 1,
              background: `linear-gradient(${isCenter ? '90deg' : isRight ? '270deg' : '90deg'}, ${scene.color}, transparent)`,
              transformOrigin: isRight ? 'right' : 'left',
            }}
            initial={{ scaleX: 0 }} animate={{ scaleX: 1 }}
            transition={{ delay: 0.18, duration: 0.6, ease: 'easeOut' }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ════════════════════════════════════════════
   FLOATING PARTICLES
════════════════════════════════════════════ */
function Particles({ color = '#e3000b' }) {
  const pts = useMemo(() =>
    Array.from({ length: 30 }, (_, i) => ({
      id: i,
      x: Math.random() * 100, y: 60 + Math.random() * 40,
      sz: 1.2 + Math.random() * 2.2,
      dur: 5 + Math.random() * 7,
      delay: Math.random() * 6,
      dx: (Math.random() - 0.5) * 60,
      dy: -(20 + Math.random() * 60),
      op: 0.15 + Math.random() * 0.35,
    })),
  []);

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 3, pointerEvents: 'none', overflow: 'hidden' }}>
      {pts.map(p => (
        <motion.div key={p.id}
          style={{
            position: 'absolute', left: `${p.x}%`, top: `${p.y}%`,
            width: p.sz, height: p.sz, borderRadius: '50%',
            background: color, boxShadow: `0 0 ${p.sz * 5}px ${color}`,
          }}
          animate={{
            x: [0, p.dx, p.dx * 0.4, 0],
            y: [0, p.dy, p.dy * 1.5, p.dy * 0.6],
            opacity: [0, p.op, p.op * 0.4, 0],
            scale: [0, 1, 0.7, 0],
          }}
          transition={{ duration: p.dur, delay: p.delay, repeat: Infinity, ease: 'easeInOut' }}
        />
      ))}
    </div>
  );
}

/* ════════════════════════════════════════════
   PROGRESS RING
════════════════════════════════════════════ */
function ProgressRing({ progress }) {
  const r = 17, circ = 2 * Math.PI * r;
  return (
    <svg width={42} height={42} style={{ transform: 'rotate(-90deg)' }}>
      <circle cx={21} cy={21} r={r} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth={1.5}/>
      <circle cx={21} cy={21} r={r} fill="none" stroke="#e3000b" strokeWidth={1.5}
        strokeDasharray={circ}
        strokeDashoffset={circ - progress * circ}
        strokeLinecap="round"
        style={{ transition: 'stroke-dashoffset 0.1s linear' }}
      />
    </svg>
  );
}

/* ════════════════════════════════════════════
   LOADING SCREEN
════════════════════════════════════════════ */
function LoadingScreen({ loaded, total }) {
  const pct = Math.min(100, Math.round((loaded / total) * 100));
  const [fadeOut, setFadeOut] = useState(false);
  const [gone,    setGone   ] = useState(false);

  useEffect(() => {
    if (pct >= 100) {
      setTimeout(() => setFadeOut(true), 500);
      setTimeout(() => setGone(true), 1400);
    }
  }, [pct]);

  if (gone) return null;

  return (
    <motion.div
      animate={{ opacity: fadeOut ? 0 : 1, filter: fadeOut ? 'blur(20px)' : 'blur(0px)' }}
      transition={{ duration: 0.9 }}
      style={{
        position: 'fixed', inset: 0, zIndex: 1000,
        background: '#000',
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center', gap: 28,
      }}
    >
      {/* Logo */}
      <motion.div
        initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, ease: [0.22,1,0.36,1] }}
        style={{ textAlign: 'center' }}
      >
        <div style={{ fontFamily: 'Outfit', fontWeight: 900, fontSize: 40, letterSpacing: '-0.03em', color: '#fff', marginBottom: 6 }}>
          COCA<span style={{ color: '#e3000b' }}>·</span>COLA
        </div>
        <div style={{ fontFamily: 'Outfit', fontSize: 10, letterSpacing: '0.45em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.2)' }}>
          Cinematic Universe
        </div>
      </motion.div>

      {/* Bar */}
      <motion.div
        initial={{ opacity: 0, scaleX: 0.5 }} animate={{ opacity: 1, scaleX: 1 }}
        transition={{ delay: 0.3, duration: 0.6 }}
        style={{ width: 200, height: 1, background: 'rgba(255,255,255,0.08)', borderRadius: 1, overflow: 'hidden' }}
      >
        <motion.div
          style={{ height: '100%', background: 'linear-gradient(90deg, #e3000b, #ff6040)', borderRadius: 1 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.2, ease: 'linear' }}
        />
      </motion.div>

      <div style={{ fontFamily: 'Outfit', fontSize: 10, letterSpacing: '0.22em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.18)' }}>
        {pct < 100 ? `Loading ${pct}%` : '✦  Ready — Scroll to Begin  ✦'}
      </div>
    </motion.div>
  );
}

/* ════════════════════════════════════════════
   FLAVOR DETAIL MODAL (Popup on card click)
════════════════════════════════════════════ */
function FlavorModal({ flavor, onClose }) {
  useEffect(() => {
    const onKey = e => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        transition={{ duration: 0.3 }}
        onClick={onClose}
        style={{
          position: 'fixed', inset: 0, zIndex: 500,
          background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(24px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          padding: '20px',
        }}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.88, y: 32 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.92, y: 16 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          onClick={e => e.stopPropagation()}
          style={{
            position: 'relative', width: '100%', maxWidth: 760, maxHeight: '90vh',
            overflow: 'hidden auto', borderRadius: 28,
            background: 'var(--card-bg)', border: '1px solid var(--card-border)',
            boxShadow: `0 40px 100px rgba(0,0,0,0.7), 0 0 0 1px ${flavor.accent}20`,
          }}
        >
          {/* Hero gradient header */}
          <div style={{
            position: 'relative', padding: '48px 40px 36px',
            background: `linear-gradient(135deg, ${flavor.color}25, ${flavor.accent}12, transparent)`,
            borderBottom: '1px solid var(--card-border)',
          }}>
            {/* Top accent bar */}
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3,
              background: `linear-gradient(90deg, ${flavor.color}, ${flavor.accent})`, borderRadius: '28px 28px 0 0' }}/>

            {/* Close */}
            <button onClick={onClose} style={{
              position: 'absolute', top: 20, right: 20, width: 36, height: 36, borderRadius: '50%',
              border: '1px solid var(--card-border)', background: 'var(--glass-bg)',
              color: 'var(--text-muted)', fontSize: 18, cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              transition: 'all 0.2s', fontFamily: 'sans-serif', lineHeight: 1,
            }}>×</button>

            <div style={{ display: 'flex', gap: 28, alignItems: 'flex-start' }}>
              {/* Image */}
              <div style={{
                flexShrink: 0, width: 130, height: 130, borderRadius: 20,
                overflow: 'hidden', border: `1px solid ${flavor.accent}30`,
                background: `radial-gradient(circle, ${flavor.color}15, transparent)`,
              }}>
                <img
                  src={flavor.img} alt={flavor.name}
                  style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center' }}
                  onError={e => { e.target.style.display='none'; }}
                />
              </div>

              {/* Title block */}
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                  <span style={{
                    fontFamily: 'Outfit', fontSize: 9, fontWeight: 700, letterSpacing: '0.3em',
                    textTransform: 'uppercase', color: flavor.accent,
                    background: `${flavor.accent}15`, border: `1px solid ${flavor.accent}30`,
                    padding: '3px 12px', borderRadius: 999,
                  }}>{flavor.tag}</span>
                  <span style={{ fontFamily: 'Outfit', fontSize: 9, letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--text-faint)' }}>Since {flavor.year}</span>
                </div>
                <h2 style={{ fontFamily: 'Outfit', fontWeight: 900, fontSize: 28, color: 'var(--text-main)', lineHeight: 1.1, letterSpacing: '-0.03em', marginBottom: 10 }}>
                  {flavor.name}
                </h2>
                <p style={{ fontFamily: 'Inter', fontSize: 13, color: 'var(--text-sub)', lineHeight: 1.65 }}>
                  {flavor.desc}
                </p>
                <div style={{ display: 'flex', gap: 16, marginTop: 16 }}>
                  <div>
                    <div style={{ fontFamily: 'Outfit', fontWeight: 900, fontSize: 22, color: '#e3000b' }}>{flavor.price}</div>
                    <div style={{ fontFamily: 'Outfit', fontSize: 9, letterSpacing: '0.18em', textTransform: 'uppercase', color: 'var(--text-faint)' }}>per can</div>
                  </div>
                  <div style={{ width: 1, background: 'var(--border)' }}/>
                  <div>
                    <div style={{ fontFamily: 'Outfit', fontWeight: 900, fontSize: 22, color: 'var(--text-main)' }}>
                      {flavor.cal === 0 ? '0' : flavor.cal}
                    </div>
                    <div style={{ fontFamily: 'Outfit', fontSize: 9, letterSpacing: '0.18em', textTransform: 'uppercase', color: 'var(--text-faint)' }}>calories</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Body */}
          <div style={{ padding: '32px 40px 40px', display: 'flex', flexDirection: 'column', gap: 28 }}>
            {/* Story */}
            <div>
              <div style={{ fontFamily: 'Outfit', fontSize: 9, fontWeight: 700, letterSpacing: '0.28em', textTransform: 'uppercase', color: flavor.accent, marginBottom: 12 }}>The Story</div>
              <p style={{ fontFamily: 'Inter', fontSize: 13.5, color: 'var(--text-sub)', lineHeight: 1.75 }}>{flavor.detail}</p>
            </div>

            {/* Ingredients */}
            <div>
              <div style={{ fontFamily: 'Outfit', fontSize: 9, fontWeight: 700, letterSpacing: '0.28em', textTransform: 'uppercase', color: flavor.accent, marginBottom: 12 }}>Key Ingredients</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {flavor.ingredients.map(ing => (
                  <span key={ing} style={{
                    fontFamily: 'Outfit', fontSize: 10, letterSpacing: '0.12em', textTransform: 'uppercase',
                    color: 'var(--text-muted)', padding: '6px 14px', borderRadius: 999,
                    background: 'var(--glass-bg)', border: '1px solid var(--glass-border)',
                  }}>{ing}</span>
                ))}
              </div>
            </div>

            {/* Best paired */}
            <div>
              <div style={{ fontFamily: 'Outfit', fontSize: 9, fontWeight: 700, letterSpacing: '0.28em', textTransform: 'uppercase', color: flavor.accent, marginBottom: 12 }}>Best Paired With</div>
              <div style={{ display: 'flex', gap: 10 }}>
                {flavor.pairings.map(p => (
                  <div key={p} style={{
                    fontFamily: 'Inter', fontSize: 12, color: 'var(--text-sub)',
                    padding: '8px 16px', borderRadius: 12,
                    background: `${flavor.color}12`, border: `1px solid ${flavor.color}25`,
                  }}>{p}</div>
                ))}
              </div>
            </div>

            {/* CTA */}
            <motion.button
              whileHover={{ scale: 1.02, boxShadow: `0 16px 48px ${flavor.accent}40` }}
              whileTap={{ scale: 0.98 }}
              style={{
                marginTop: 8, padding: '14px 28px', borderRadius: 999,
                background: `linear-gradient(135deg, ${flavor.color}, ${flavor.accent})`,
                border: 'none', cursor: 'pointer',
                fontFamily: 'Outfit', fontWeight: 700, fontSize: 11,
                letterSpacing: '0.22em', textTransform: 'uppercase', color: '#fff',
                alignSelf: 'flex-start',
              }}
            >Add to Cart — {flavor.price} →</motion.button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

/* ════════════════════════════════════════════
   FLAVOR CARD (premium image card layout)
════════════════════════════════════════════ */
function FlavorCard({ f, index, onClick }) {
  const cardRef = useRef(null);

  const onMouseMove = e => {
    if (!cardRef.current) return;
    const r = cardRef.current.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width  - 0.5) * 2;
    const y = ((e.clientY - r.top)  / r.height - 0.5) * 2;
    cardRef.current.style.transform = `perspective(800px) rotateY(${x * 10}deg) rotateX(${-y * 7}deg) translateZ(16px)`;
  };
  const onMouseLeave = () => {
    if (cardRef.current) cardRef.current.style.transform = 'perspective(800px) rotateY(0deg) rotateX(0deg) translateZ(0px)';
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 50, scale: 0.94 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.18 }}
      transition={{ duration: 0.65, delay: index * 0.07, ease: [0.22, 1, 0.36, 1] }}
    >
      <div
        ref={cardRef}
        onMouseMove={onMouseMove}
        onMouseLeave={onMouseLeave}
        onClick={() => onClick(f)}
        style={{
          position: 'relative', borderRadius: 24, overflow: 'hidden',
          cursor: 'pointer', transition: 'transform 0.25s ease, box-shadow 0.35s ease',
          background: 'var(--card-bg)', border: '1px solid var(--card-border)',
          boxShadow: '0 8px 32px var(--shadow-color)',
        }}
      >
        {/* Image area */}
        <div style={{
          position: 'relative', height: 220, overflow: 'hidden',
          background: `radial-gradient(ellipse at 50% 30%, ${f.color}30, ${f.color}08 70%, transparent)`,
        }}>
          <img
            src={f.img} alt={f.name}
            style={{
              width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center',
              transition: 'transform 0.55s ease',
            }}
            onMouseEnter={e => { e.target.style.transform = 'scale(1.06)'; }}
            onMouseLeave={e => { e.target.style.transform = 'scale(1)'; }}
            onError={e => { e.target.style.display='none'; }}
          />
          {/* Gradient overlay on image */}
          <div style={{
            position: 'absolute', inset: 0,
            background: `linear-gradient(to bottom, transparent 40%, ${f.color}18 100%)`,
          }}/>
          {/* Tag pill */}
          <div style={{
            position: 'absolute', top: 14, left: 14,
            fontFamily: 'Outfit', fontSize: 8, fontWeight: 700, letterSpacing: '0.28em', textTransform: 'uppercase',
            color: f.accent, background: 'rgba(0,0,0,0.7)', border: `1px solid ${f.accent}40`,
            padding: '4px 12px', borderRadius: 999, backdropFilter: 'blur(12px)',
          }}>{f.tag}</div>
          {/* Cal badge */}
          <div style={{
            position: 'absolute', top: 14, right: 14,
            fontFamily: 'Outfit', fontSize: 9, fontWeight: 700, letterSpacing: '0.1em',
            color: '#fff', background: 'rgba(0,0,0,0.65)',
            padding: '4px 10px', borderRadius: 999, backdropFilter: 'blur(12px)',
          }}>{f.cal === 0 ? 'Zero Cal' : `${f.cal} cal`}</div>
          {/* Icon */}
          <div style={{
            position: 'absolute', bottom: 14, right: 14, fontSize: 28,
            filter: 'drop-shadow(0 2px 8px rgba(0,0,0,0.5))',
          }}>{f.icon}</div>
        </div>

        {/* Bottom content */}
        <div style={{ padding: '20px 22px 22px' }}>
          {/* Name + Price */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
            <div>
              <h3 style={{ fontFamily: 'Outfit', fontWeight: 800, fontSize: 17, color: 'var(--text-main)', letterSpacing: '-0.02em', lineHeight: 1.1 }}>
                {f.name}
              </h3>
              <div style={{ fontFamily: 'Outfit', fontSize: 9, letterSpacing: '0.18em', textTransform: 'uppercase', color: 'var(--text-faint)', marginTop: 3 }}>
                Since {f.year}
              </div>
            </div>
            <div style={{ fontFamily: 'Outfit', fontWeight: 900, fontSize: 18, color: '#e3000b' }}>{f.price}</div>
          </div>

          {/* Short desc */}
          <p style={{ fontFamily: 'Inter', fontSize: 11.5, color: 'var(--text-muted)', lineHeight: 1.6, marginBottom: 16 }}>
            {f.desc.slice(0, 72)}…
          </p>

          {/* Color bar */}
          <div style={{ height: 2, borderRadius: 1, background: 'var(--border)', overflow: 'hidden', marginBottom: 16 }}>
            <motion.div
              style={{ height: '100%', background: `linear-gradient(90deg, ${f.color}, ${f.accent})`, borderRadius: 1 }}
              initial={{ width: 0 }}
              whileInView={{ width: `${f.cal === 0 ? 35 : (f.cal / 180) * 100}%` }}
              viewport={{ once: true }}
              transition={{ duration: 1.2, delay: 0.3 + index * 0.07, ease: 'easeOut' }}
            />
          </div>

          {/* CTA row */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontFamily: 'Outfit', fontSize: 9, letterSpacing: '0.18em', textTransform: 'uppercase', color: 'var(--text-faint)' }}>
              Tap to Explore
            </span>
            <div style={{
              width: 32, height: 32, borderRadius: '50%',
              background: `${f.accent}18`, border: `1px solid ${f.accent}35`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              transition: 'all 0.25s',
            }}>
              <svg width={11} height={11} viewBox="0 0 11 11" fill="none">
                <path d="M2 5.5h7M6 2.5l3 3-3 3" stroke={f.accent} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
          </div>
        </div>

        {/* Bottom accent line */}
        <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 2,
          background: `linear-gradient(90deg, ${f.color}, ${f.accent}, transparent)` }}/>
      </div>
    </motion.div>
  );
}

/* ════════════════════════════════════════════
   SECTION LABEL
════════════════════════════════════════════ */
function Label({ text, color = '#e3000b' }) {
  return (
    <div style={{
      fontFamily: 'Outfit', fontSize: 9, fontWeight: 700,
      letterSpacing: '0.32em', textTransform: 'uppercase',
      color, display: 'inline-flex', alignItems: 'center', gap: 10,
    }}>
      <span style={{ width: 20, height: 1, background: color, display: 'inline-block' }}/>
      {text}
      <span style={{ width: 20, height: 1, background: color, display: 'inline-block' }}/>
    </div>
  );
}

/* ════════════════════════════════════════════
   FADE SECTION  (scroll-triggered fade-up)
════════════════════════════════════════════ */
function FadeSection({ children, style = {} }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 40, filter: 'blur(4px)' }}
      whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
      style={style}
    >
      {children}
    </motion.div>
  );
}

/* ════════════════════════════════════════════
   NAVBAR
════════════════════════════════════════════ */
function Navbar({ theme, setTheme, isPastVideo, vidProgress, activeScene, frame }) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const isDark   = theme === 'dark';
  const textCol  = isPastVideo ? 'var(--text-main)'  : '#fff';
  const mutedCol = isPastVideo ? 'var(--text-muted)' : 'rgba(255,255,255,0.4)';
  const bdrCol   = isPastVideo ? 'var(--border)'     : 'rgba(255,255,255,0.08)';
  const glassBg  = isPastVideo ? 'var(--glass-bg)'   : 'rgba(255,255,255,0.04)';

  return (
    <motion.header
      style={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 90,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '14px 36px',
        background: scrolled ? 'var(--nav-bg)' : 'transparent',
        borderBottom: scrolled ? '1px solid var(--nav-border)' : '1px solid transparent',
        backdropFilter: scrolled ? 'blur(24px) saturate(1.5)' : 'none',
        transition: 'background 0.4s ease, border 0.4s ease, backdrop-filter 0.4s ease',
      }}
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.5, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
    >
      {/* Logo */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <span style={{ fontFamily: 'Outfit', fontWeight: 900, fontSize: 20, letterSpacing: '-0.03em', color: textCol, transition: 'color 0.5s' }}>
          COCA<span style={{ color: '#e3000b' }}>·</span>COLA
        </span>
        <span style={{
          fontFamily: 'Outfit', fontSize: 8, letterSpacing: '0.22em', textTransform: 'uppercase',
          color: mutedCol, border: `1px solid ${bdrCol}`, padding: '2px 8px', borderRadius: 999,
          backdropFilter: 'blur(12px)', background: glassBg,
          transition: 'all 0.5s',
        }}>Cinematic</span>
      </div>

      {/* Scene dots (video only) */}
      {!isPastVideo && (
        <div style={{ display: 'flex', gap: 7, alignItems: 'center', position: 'absolute', left: '50%', transform: 'translateX(-50%)' }}>
          {SCENES.map(s => {
            const active = activeScene?.tag === s.tag;
            return (
              <div key={s.tag} style={{
                height: 4, width: active ? 24 : 4, borderRadius: 2,
                background: active ? s.color : 'rgba(255,255,255,0.15)',
                boxShadow: active ? `0 0 8px ${s.color}80` : 'none',
                transition: 'all 0.4s ease',
              }}/>
            );
          })}
        </div>
      )}

      {/* Right controls */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        {/* Nav links (past video) */}
        {isPastVideo && (
          <nav style={{ display: 'flex', gap: 24, marginRight: 12 }}>
            {['Flavors', 'History', 'Story', 'Shop'].map(l => (
              <a key={l} href={`#${l.toLowerCase()}`}
                style={{ fontFamily: 'Outfit', fontSize: 11, fontWeight: 500, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--text-muted)', transition: 'color 0.2s' }}
                onMouseEnter={e => { e.target.style.color='var(--text-main)'; }}
                onMouseLeave={e => { e.target.style.color='var(--text-muted)'; }}
              >{l}</a>
            ))}
          </nav>
        )}

        {/* Theme toggle */}
        <button
          onClick={() => setTheme(t => t === 'dark' ? 'light' : 'dark')}
          style={{
            padding: '6px 14px', borderRadius: 999, cursor: 'pointer',
            background: glassBg, border: `1px solid ${bdrCol}`,
            backdropFilter: 'blur(12px)', color: textCol,
            fontFamily: 'Outfit', fontSize: 10, fontWeight: 600, letterSpacing: '0.08em',
            transition: 'all 0.3s',
          }}
        >
          {isDark ? '☀️ Light' : '🌙 Dark'}
        </button>

        {/* Frame indicator (video only) */}
        {!isPastVideo && (
          <div style={{
            display: 'flex', alignItems: 'center', gap: 8, padding: '5px 12px',
            borderRadius: 10, background: glassBg, backdropFilter: 'blur(16px)', border: `1px solid ${bdrCol}`,
          }}>
            <div style={{ width: 5, height: 5, borderRadius: '50%', background: '#e3000b', animation: 'pulse-dot 1.5s infinite' }}/>
            <span style={{ fontFamily: 'Outfit', fontSize: 8, letterSpacing: '0.18em', textTransform: 'uppercase', color: mutedCol }}>
              Frame {String(frame).padStart(3,'0')}
            </span>
          </div>
        )}

        {/* Progress ring */}
        <div style={{ position: 'relative' }}>
          <ProgressRing progress={isPastVideo ? 1 : vidProgress}/>
          <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <span style={{ fontFamily: 'Outfit', fontWeight: 700, fontSize: 8, color: mutedCol, transition: 'color 0.5s' }}>
              {isPastVideo ? '✓' : Math.round(vidProgress * 100)}
            </span>
          </div>
        </div>
      </div>
    </motion.header>
  );
}

/* ════════════════════════════════════════════
   MAIN APP
════════════════════════════════════════════ */
export default function App() {
  const [theme,       setTheme       ] = useState('dark');
  const [loadedCount, setLoadedCount ] = useState(0);
  const [vidProgress, setVidProgress ] = useState(0);
  const [activeScene, setActiveScene ] = useState(SCENES[0]);
  const [showCaption, setShowCaption ] = useState(true);
  const [pastVideo,   setPastVideo   ] = useState(false);
  const [modal,       setModal       ] = useState(null);

  const activeSceneRef = useRef(SCENES[0]);
  const captionTimer   = useRef(null);

  /* ── Theme sync ──────────────────────────────── */
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  /* ── Preload frames (background) ─────────────── */
  useEffect(() => {
    let count = 0;
    for (let n = FIRST_FRAME; n <= LAST_FRAME; n++) {
      const img = new Image();
      img.onload = img.onerror = () => setLoadedCount(++count);
      img.src = frameSrc(n);
    }
  }, []);

  /* ── Lenis + ScrollTrigger — created ONCE ────── */
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.8,
      easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 0.6,  // cinematic slow scroll
      touchMultiplier: 1.8,
      infinite: false,
    });

    const rafCb = t => lenis.raf(t * 1000);
    gsap.ticker.add(rafCb);
    gsap.ticker.lagSmoothing(0);
    lenis.on('scroll', ScrollTrigger.update);

    /* Video scrubber */
    ScrollTrigger.create({
      trigger: '#video-scroll-zone',
      start: 'top top',
      end: 'bottom bottom',
      scrub: 1.2, // higher = smoother, more cinematic lag
      onUpdate(self) {
        const p = Math.max(0, Math.min(1, self.progress));
        scrollState.videoProgress = p;
        setVidProgress(p);
        setPastVideo(false);

        const scene = SCENES.find(s => p >= s.from && p < s.to) ?? SCENES[SCENES.length - 1];
        if (scene.tag !== activeSceneRef.current.tag) {
          activeSceneRef.current = scene;
          setShowCaption(false);
          clearTimeout(captionTimer.current);
          captionTimer.current = setTimeout(() => {
            setActiveScene(scene);
            setShowCaption(true);
          }, 150);
        }
      },
      onLeave:     () => setPastVideo(true),
      onLeaveBack: () => setPastVideo(false),
    });

    return () => {
      lenis.destroy();
      gsap.ticker.remove(rafCb);
      clearTimeout(captionTimer.current);
      ScrollTrigger.getAll().forEach(t => t.kill());
    };
  }, []);

  const frame = FIRST_FRAME + Math.min(Math.round(vidProgress * (TOTAL_FRAMES - 1)), TOTAL_FRAMES - 1);

  /* ════════════════════════════════════════════
     RENDER
  ════════════════════════════════════════════ */
  return (
    <div style={{ background: 'var(--bg-base)', overflowX: 'hidden', transition: 'background 0.5s ease' }}>

      {/* Loading */}
      <LoadingScreen loaded={loadedCount} total={TOTAL_FRAMES}/>

      {/* Flavor Modal */}
      <AnimatePresence>
        {modal && <FlavorModal flavor={modal} onClose={() => setModal(null)}/>}
      </AnimatePresence>

      {/* Navbar */}
      <Navbar
        theme={theme} setTheme={setTheme}
        isPastVideo={pastVideo}
        vidProgress={vidProgress}
        activeScene={activeScene}
        frame={frame}
      />

      {/* ══════════════════════════════════════════
          VIDEO SCROLL ZONE
      ══════════════════════════════════════════ */}
      <div id="video-scroll-zone" style={{ position: 'relative', height: VIDEO_SCROLL_HEIGHT }}>

        {/* Sticky viewport */}
        <div style={{ position: 'sticky', top: 0, height: '100vh', overflow: 'hidden', background: '#000' }}>

          {/* Vignette */}
          <div style={{
            position: 'absolute', inset: 0, zIndex: 2, pointerEvents: 'none',
            background: 'radial-gradient(ellipse at center, transparent 30%, rgba(0,0,0,0.75) 100%)',
          }}/>

          {/* Film grain */}
          <div style={{
            position: 'absolute', inset: '-50%', zIndex: 3, pointerEvents: 'none', opacity: 0.025,
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
            backgroundSize: '200px', animation: 'grain 0.5s steps(1) infinite',
          }}/>

          {/* Letterbox bars */}
          <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '4.5vh', background: '#000', zIndex: 10 }}/>
          <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '4.5vh', background: '#000', zIndex: 10 }}/>

          <FramePlayer/>
          <Particles color={activeScene.color}/>
          <SceneCaption scene={activeScene} visible={showCaption}/>
        </div>
      </div>

      {/* Hero CTA (first 4%) */}
      <AnimatePresence>
        {vidProgress < 0.045 && !pastVideo && (
          <motion.div
            style={{
              position: 'fixed', inset: 0, zIndex: 22,
              display: 'flex', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none',
            }}
            initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            exit={{ opacity: 0, filter: 'blur(20px)' }}
            transition={{ duration: 1.2 }}
          >
            <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 60% 60% at 50% 55%, rgba(0,0,0,0.6), transparent)' }}/>
            <motion.div
              style={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16, textAlign: 'center', padding: '0 20px' }}
              initial={{ scale: 0.88, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 1.06, opacity: 0 }}
              transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
            >
              <span style={{ fontFamily: 'Outfit', fontSize: 9, fontWeight: 700, letterSpacing: '0.45em', textTransform: 'uppercase', color: '#e3000b' }}>
                ◉  CINEMATIC UNIVERSE
              </span>
              <h1 className="hero-title" style={{
                fontFamily: 'Outfit', fontWeight: 900, letterSpacing: '-0.04em', lineHeight: 0.82,
                fontSize: 'clamp(3rem, 10vw, 9rem)',
                textShadow: '0 4px 80px rgba(0,0,0,0.98)',
              }}>
                <span style={{ color: 'rgba(255,255,255,0.08)', WebkitTextStroke: '1px rgba(255,255,255,0.14)' }}>TASTE</span>
                <br/>
                <span style={{ background: 'linear-gradient(135deg,#fff 25%,#e3000b 95%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
                  THE FEELING.
                </span>
              </h1>
              <p style={{ fontFamily: 'Inter', fontWeight: 300, fontSize: 13, color: 'rgba(255,255,255,0.35)', maxWidth: 280, lineHeight: 1.6 }}>
                Scroll slowly to control the cinematic experience
              </p>
              {/* Scroll mouse icon */}
              <div style={{ marginTop: 18, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, animation: 'scroll-bounce 0.8s ease-in-out infinite alternate' }}>
                <div style={{ width: 22, height: 34, borderRadius: 11, border: '1px solid rgba(255,255,255,0.2)', display: 'flex', alignItems: 'flex-start', justifyContent: 'center', paddingTop: 6 }}>
                  <div style={{ width: 4, height: 8, borderRadius: 2, background: '#e3000b' }}/>
                </div>
                <span style={{ fontFamily: 'Outfit', fontSize: 8, letterSpacing: '0.4em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.15)' }}>Scroll</span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom HUD (during video) */}
      {!pastVideo && (
        <div style={{ position: 'fixed', bottom: 22, left: '50%', transform: 'translateX(-50%)', zIndex: 30, display: 'flex', gap: 10, pointerEvents: 'none' }}>
          <AnimatePresence mode="wait">
            <motion.div key={activeScene.tag}
              style={{
                display: 'flex', alignItems: 'center', gap: 8, padding: '7px 16px', borderRadius: 999,
                background: 'rgba(255,255,255,0.05)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.08)',
              }}
              initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.3 }}
            >
              <div style={{ width: 6, height: 6, borderRadius: '50%', background: activeScene.color, boxShadow: `0 0 8px ${activeScene.color}` }}/>
              <span style={{ fontFamily: 'Outfit', fontSize: 9, letterSpacing: '0.22em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.5)' }}>
                {activeScene.tag}
              </span>
            </motion.div>
          </AnimatePresence>
          <div style={{ padding: '7px 16px', borderRadius: 999, background: 'rgba(255,255,255,0.04)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.07)' }}>
            <span style={{ fontFamily: 'Outfit', fontSize: 9, letterSpacing: '0.18em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.3)' }}>
              {Math.round(vidProgress * 100)}% · {TOTAL_FRAMES} frames
            </span>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════
          SECTION 1 — DISCOVER
      ══════════════════════════════════════════ */}
      <section style={{ position: 'relative', zIndex: 10, background: 'linear-gradient(180deg, var(--bg-layer-1), var(--bg-layer-2))', padding: '120px 40px 100px' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <FadeSection>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 20 }}>
              {/* Thin divider */}
              <motion.div
                style={{ width: 60, height: 1.5, background: 'linear-gradient(90deg,transparent,#e3000b,transparent)', borderRadius: 1 }}
                initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }}
                transition={{ duration: 1.1 }}
              />
              <Label text="The Full Story Continues"/>
              <h2 style={{
                fontFamily: 'Outfit', fontWeight: 900, lineHeight: 0.84, letterSpacing: '-0.04em',
                fontSize: 'clamp(3rem, 7.5vw, 8rem)', color: 'var(--text-main)',
              }}>
                <span style={{ color: 'transparent', WebkitTextStroke: '1px var(--text-faint)' }}>DISCOVER</span>
                <br/>
                <span style={{ background: 'linear-gradient(135deg, var(--text-main) 25%, #e3000b 95%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
                  THE UNIVERSE.
                </span>
              </h2>
              <p style={{ fontFamily: 'Inter', fontWeight: 300, fontSize: 14, color: 'var(--text-muted)', maxWidth: 460, lineHeight: 1.75 }}>
                Every flavor, every moment, every feeling — Coca-Cola has been crafting happiness for over 137 years. Explore the entire collection below.
              </p>

              {/* Stats */}
              <div className="stat-row" style={{ display: 'flex', gap: 28, flexWrap: 'wrap', justifyContent: 'center', marginTop: 24 }}>
                {[['200+','Countries'],['137+','Years'],['2B+','Daily'],['8','Flavors']].map(([n, l]) => (
                  <motion.div key={l}
                    style={{
                      display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4,
                      padding: '22px 30px', borderRadius: 20,
                      background: 'var(--glass-bg)', border: '1px solid var(--glass-border)',
                      backdropFilter: 'blur(16px)',
                      transition: 'border-color 0.3s, background 0.3s',
                    }}
                    whileHover={{ borderColor: 'rgba(227,0,11,0.3)', background: 'rgba(227,0,11,0.05)' }}
                  >
                    <span style={{ fontFamily: 'Outfit', fontWeight: 900, fontSize: 32, color: '#e3000b', lineHeight: 1 }}>{n}</span>
                    <span style={{ fontFamily: 'Outfit', fontSize: 9, letterSpacing: '0.22em', textTransform: 'uppercase', color: 'var(--text-faint)' }}>{l}</span>
                  </motion.div>
                ))}
              </div>
            </div>
          </FadeSection>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          SECTION 2 — FLAVORS
      ══════════════════════════════════════════ */}
      <section id="flavors" style={{ position: 'relative', zIndex: 10, background: 'var(--bg-layer-2)', padding: '100px 40px 120px' }}>
        {/* Ambient */}
        <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', background: 'radial-gradient(ellipse 65% 40% at 85% 50%, rgba(227,0,11,0.05), transparent 70%)' }}/>

        <div style={{ maxWidth: 1280, margin: '0 auto', position: 'relative' }}>
          <FadeSection style={{ marginBottom: 56 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 20 }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <Label text="Flavor Lab"/>
                <h2 style={{
                  fontFamily: 'Outfit', fontWeight: 900, letterSpacing: '-0.04em', lineHeight: 0.84,
                  fontSize: 'clamp(2.4rem, 5.5vw, 6rem)', color: 'var(--text-main)',
                }}>
                  CHOOSE YOUR<span style={{ color: '#e3000b' }}><br/>FREQUENCY.</span>
                </h2>
                <p style={{ fontFamily: 'Inter', fontWeight: 300, fontSize: 13, color: 'var(--text-muted)', maxWidth: 380, lineHeight: 1.7, marginTop: 6 }}>
                  8 iconic flavors. Each with its own story, character, and perfect moment. Click any card to explore the full universe.
                </p>
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <div style={{
                  padding: '8px 18px', borderRadius: 999, background: 'var(--glass-bg)',
                  border: '1px solid var(--glass-border)', backdropFilter: 'blur(12px)',
                  fontFamily: 'Outfit', fontSize: 9, letterSpacing: '0.18em', textTransform: 'uppercase',
                  color: 'var(--text-muted)', cursor: 'default',
                }}>All Flavors</div>
                <div style={{
                  padding: '8px 18px', borderRadius: 999, background: '#e3000b',
                  border: 'none',
                  fontFamily: 'Outfit', fontSize: 9, fontWeight: 700, letterSpacing: '0.18em', textTransform: 'uppercase',
                  color: '#fff', cursor: 'pointer',
                }}>Zero Sugar</div>
              </div>
            </div>
          </FadeSection>

          {/* Cards grid */}
          <div className="flavor-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 22 }}>
            {FLAVORS.map((f, i) => (
              <FlavorCard key={f.id} f={f} index={i} onClick={setModal}/>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          SECTION 3 — HISTORY TIMELINE
      ══════════════════════════════════════════ */}
      <section id="history" style={{ position: 'relative', zIndex: 10, background: 'linear-gradient(180deg, var(--bg-layer-2), var(--bg-layer-3))', padding: '100px 40px 120px' }}>
        <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', background: 'radial-gradient(ellipse 40% 60% at 12% 50%, rgba(180,60,20,0.06), transparent 70%)' }}/>

        <div style={{ maxWidth: 1100, margin: '0 auto', position: 'relative' }}>
          <FadeSection style={{ marginBottom: 64 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <Label text="Since 1886"/>
              <h2 style={{
                fontFamily: 'Playfair Display, Georgia, serif', fontWeight: 700, fontStyle: 'italic',
                fontSize: 'clamp(2.2rem, 5vw, 5rem)', color: 'var(--text-main)', lineHeight: 1.1,
              }}>
                A Legacy Born<br/>in Atlanta.
              </h2>
            </div>
          </FadeSection>

          {/* Timeline */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 0, position: 'relative' }}>
            {/* Vertical line */}
            <div style={{
              position: 'absolute', left: 56, top: 24, bottom: 24, width: 1,
              background: 'linear-gradient(180deg, transparent, rgba(227,0,11,0.3) 10%, rgba(227,0,11,0.3) 90%, transparent)',
            }}/>

            {HISTORY.map((h, i) => (
              <motion.div key={h.year}
                style={{ display: 'flex', gap: 28, alignItems: 'flex-start', position: 'relative', paddingBottom: i < HISTORY.length - 1 ? 40 : 0 }}
                initial={{ opacity: 0, x: -36 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{ duration: 0.7, delay: i * 0.09, ease: [0.22, 1, 0.36, 1] }}
              >
                {/* Icon */}
                <div style={{
                  flexShrink: 0, width: 56, height: 56, borderRadius: '50%',
                  background: 'var(--glass-bg)', border: `1px solid ${h.color}40`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 24, backdropFilter: 'blur(16px)', zIndex: 1,
                  boxShadow: `0 0 20px ${h.color}15`,
                }}>
                  {h.icon}
                </div>

                {/* Content */}
                <div style={{ flex: 1, paddingBottom: 32, borderBottom: i < HISTORY.length - 1 ? '1px solid var(--border)' : 'none' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 8 }}>
                    <span style={{ fontFamily: 'Outfit', fontWeight: 900, fontSize: 28, color: h.color, lineHeight: 1 }}>{h.year}</span>
                    <div style={{ flex: 1, height: 1, background: `linear-gradient(90deg, ${h.color}40, transparent)` }}/>
                  </div>
                  <p style={{ fontFamily: 'Inter', fontWeight: 300, fontSize: 13.5, color: 'var(--text-sub)', lineHeight: 1.7 }}>{h.event}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          SECTION 4 — INGREDIENTS
      ══════════════════════════════════════════ */}
      <section style={{ position: 'relative', zIndex: 10, background: 'var(--bg-layer-2)', padding: '100px 40px', borderTop: '1px solid var(--border)' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <div className="two-col" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 80, alignItems: 'center' }}>
            {/* Left text */}
            <FadeSection>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
                <Label text="The Secret"/>
                <h2 style={{
                  fontFamily: 'Outfit', fontWeight: 900, letterSpacing: '-0.04em', lineHeight: 0.85,
                  fontSize: 'clamp(2.2rem, 4.5vw, 5.5rem)', color: 'var(--text-main)',
                }}>
                  WHAT MAKES<br/>
                  <span style={{ background: 'linear-gradient(135deg, var(--text-main) 30%, #e3000b 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
                    IT MAGIC?
                  </span>
                </h2>
                <p style={{ fontFamily: 'Inter', fontWeight: 300, fontSize: 13.5, color: 'var(--text-muted)', lineHeight: 1.75, maxWidth: 400 }}>
                  The formula hasn't changed since 1886. A perfect balance of carbonated water, caramel color, and the world's most guarded secret ingredient blend.
                </p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 4 }}>
                  {['Carbonated Water', 'Caramel Color', 'Natural Flavors', 'Caffeine', 'Citric Acid', 'Phosphoric Acid'].map(ing => (
                    <motion.span key={ing}
                      style={{
                        fontFamily: 'Outfit', fontSize: 10, letterSpacing: '0.12em', textTransform: 'uppercase',
                        padding: '7px 15px', borderRadius: 999,
                        color: 'var(--text-muted)', background: 'var(--glass-bg)', border: '1px solid var(--glass-border)',
                        cursor: 'default', transition: 'all 0.2s',
                      }}
                      whileHover={{ borderColor: 'rgba(227,0,11,0.45)', color: '#e3000b', background: 'rgba(227,0,11,0.08)' }}
                    >{ing}</motion.span>
                  ))}
                </div>
              </div>
            </FadeSection>

            {/* Right orbital */}
            <FadeSection>
              <div style={{ position: 'relative', height: 420, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {[1,2,3].map(r => (
                  <motion.div key={r} style={{
                    position: 'absolute', width: r*140, height: r*140, borderRadius: '50%',
                    border: `1px solid rgba(227,0,11,${0.18 / r})`,
                  }}
                    animate={{ scale: [1, 1.03, 1], opacity: [0.4, 0.7, 0.4] }}
                    transition={{ duration: 2.5 + r * 0.5, repeat: Infinity, delay: r * 0.5, ease: 'easeInOut' }}
                  />
                ))}
                <motion.div style={{
                  width: 110, height: 110, borderRadius: '50%',
                  background: 'radial-gradient(circle, rgba(227,0,11,0.18), rgba(227,0,11,0.04))',
                  border: '1px solid rgba(227,0,11,0.28)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 44, backdropFilter: 'blur(20px)',
                }}
                  animate={{ rotate: [0, 360] }} transition={{ duration: 25, repeat: Infinity, ease: 'linear' }}
                >🥤</motion.div>

                {[
                  {label:'Caffeine', angle:0,   r:164},
                  {label:'CO₂',     angle:60,   r:172},
                  {label:'Flavor',  angle:120,  r:158},
                  {label:'Caramel', angle:180,  r:168},
                  {label:'Secret',  angle:240,  r:162},
                  {label:'Water',   angle:300,  r:172},
                ].map(({ label, angle, r }) => {
                  const rad = (angle * Math.PI) / 180;
                  return (
                    <motion.div key={label} style={{
                      position: 'absolute',
                      left: `calc(50% + ${Math.cos(rad) * r}px)`,
                      top: `calc(50% + ${Math.sin(rad) * r}px)`,
                      transform: 'translate(-50%,-50%)',
                      fontFamily: 'Outfit', fontSize: 9, fontWeight: 700,
                      letterSpacing: '0.2em', textTransform: 'uppercase',
                      color: 'var(--text-muted)', background: 'var(--glass-bg)',
                      border: '1px solid var(--glass-border)', padding: '5px 11px',
                      borderRadius: 999, backdropFilter: 'blur(12px)',
                    }}
                      animate={{ scale: [1, 0.94, 1], opacity: [0.65, 1, 0.65] }}
                      transition={{ duration: 2 + Math.random(), repeat: Infinity, delay: Math.random() * 2, ease: 'easeInOut' }}
                    >{label}</motion.div>
                  );
                })}
              </div>
            </FadeSection>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          SECTION 5 — QUOTE + BG VIDEO
      ══════════════════════════════════════════ */}
      <section id="story" style={{ position: 'relative', zIndex: 10, overflow: 'hidden', minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>

        {/* BG video — muted, looping, no controls */}
        <video
          autoPlay muted loop playsInline
          style={{
            position: 'absolute', inset: 0, width: '100%', height: '100%',
            objectFit: 'cover', objectPosition: 'center',
            zIndex: 0, opacity: 0.55,
          }}
        >
          <source src="/images/8K Video  Coke with Ice in 8K  Samsung Qled 8K - 8K Magic (1080p, h264).mp4" type="video/mp4"/>
          <source src="/bg-video.mp4" type="video/mp4"/>
        </video>

        {/* Dark overlay */}
        <div style={{ position: 'absolute', inset: 0, zIndex: 1, background: 'linear-gradient(135deg, rgba(0,0,0,0.75) 0%, rgba(0,0,0,0.55) 50%, rgba(0,0,0,0.75) 100%)' }}/>

        {/* Gradient top & bottom fade */}
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '18%', zIndex: 2, background: 'linear-gradient(180deg, var(--bg-layer-2), transparent)' }}/>
        <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '18%', zIndex: 2, background: 'linear-gradient(0deg, var(--bg-layer-1), transparent)' }}/>

        {/* Quote content */}
        <div style={{ position: 'relative', zIndex: 3, maxWidth: 900, padding: '100px 40px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20 }}>
          <FadeSection>
            {/* Quotemark */}
            <div style={{ fontFamily: 'Georgia, serif', fontSize: 100, color: 'rgba(227,0,11,0.25)', lineHeight: 0.7, userSelect: 'none', marginBottom: 16 }}>"</div>

            <h2 style={{
              fontFamily: 'Playfair Display, Georgia, serif', fontWeight: 700, fontStyle: 'italic',
              fontSize: 'clamp(1.8rem, 4.2vw, 4.5rem)', color: '#fff', lineHeight: 1.22,
              textShadow: '0 4px 60px rgba(0,0,0,0.9), 0 0 80px rgba(0,0,0,0.6)',
              letterSpacing: '-0.01em',
            }}>
              It's not just a drink.<br/>
              It's a feeling you remember forever.
            </h2>

            <motion.div
              style={{ width: 48, height: 1.5, background: 'rgba(227,0,11,0.6)', borderRadius: 1, margin: '20px auto' }}
              initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.4 }}
            />

            <p style={{ fontFamily: 'Outfit', fontWeight: 400, fontSize: 11, letterSpacing: '0.3em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.4)' }}>
              — Coca-Cola · Since 1886
            </p>

            {/* Floating badges */}
            <div style={{ display: 'flex', gap: 14, marginTop: 32, justifyContent: 'center', flexWrap: 'wrap' }}>
              {['137 Years', '2B+ Servings', 'Pure Happiness'].map(b => (
                <motion.div key={b}
                  style={{
                    padding: '8px 20px', borderRadius: 999,
                    background: 'rgba(255,255,255,0.06)', backdropFilter: 'blur(20px)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    fontFamily: 'Outfit', fontSize: 10, letterSpacing: '0.2em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.5)',
                  }}
                  whileHover={{ background: 'rgba(227,0,11,0.15)', borderColor: 'rgba(227,0,11,0.35)', color: '#fff' }}
                >{b}</motion.div>
              ))}
            </div>
          </FadeSection>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          SECTION 6 — OUTRO / FOOTER
      ══════════════════════════════════════════ */}
      <section id="shop" style={{ position: 'relative', zIndex: 10, background: 'var(--bg-layer-1)', padding: '120px 40px 60px', borderTop: '1px solid var(--border)' }}>
        <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', background: 'radial-gradient(ellipse 50% 40% at 50% 75%, rgba(227,0,11,0.06), transparent 70%)' }}/>

        <div style={{ maxWidth: 1200, margin: '0 auto', position: 'relative', zIndex: 1 }}>
          <FadeSection>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 18 }}>
              <Label text="Always · Since 1886"/>
              <h2 style={{
                fontFamily: 'Outfit', fontWeight: 900, letterSpacing: '-0.04em', lineHeight: 0.82,
                fontSize: 'clamp(4rem, 12vw, 12rem)', color: 'var(--text-main)',
              }}>
                <span style={{ color: 'transparent', WebkitTextStroke: '1px var(--text-faint)' }}>TASTE THE</span>
                <br/>
                <span style={{ background: 'linear-gradient(135deg, var(--text-main) 20%, #e3000b 95%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
                  FEELING.
                </span>
              </h2>
              <p style={{ fontFamily: 'Playfair Display, serif', fontStyle: 'italic', fontSize: 20, color: 'var(--text-faint)', marginTop: 6 }}>
                Delicious &amp; Refreshing
              </p>

              {/* CTA */}
              <div style={{ display: 'flex', gap: 14, marginTop: 18, flexWrap: 'wrap', justifyContent: 'center' }}>
                <motion.button
                  style={{
                    padding: '16px 42px', borderRadius: 999, background: '#e3000b', border: 'none', cursor: 'pointer',
                    fontFamily: 'Outfit', fontWeight: 700, fontSize: 12, letterSpacing: '0.22em', textTransform: 'uppercase', color: '#fff',
                    boxShadow: '0 0 40px rgba(227,0,11,0.25)',
                  }}
                  whileHover={{ scale: 1.04, boxShadow: '0 0 60px rgba(227,0,11,0.45)' }}
                  whileTap={{ scale: 0.97 }}
                >Shop Now →</motion.button>
                <motion.button
                  style={{
                    padding: '16px 42px', borderRadius: 999, background: 'var(--glass-bg)',
                    border: '1px solid var(--glass-border)', cursor: 'pointer',
                    fontFamily: 'Outfit', fontWeight: 600, fontSize: 12, letterSpacing: '0.22em', textTransform: 'uppercase', color: 'var(--text-muted)',
                    backdropFilter: 'blur(12px)',
                  }}
                  whileHover={{ borderColor: 'rgba(227,0,11,0.4)', color: 'var(--text-main)' }}
                >Explore Flavors</motion.button>
              </div>

              {/* Social */}
              <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
                {[['IG','Instagram'],['FB','Facebook'],['TW','Twitter/X'],['YT','YouTube']].map(([s, label]) => (
                  <a key={s} href="#" aria-label={label}>
                    <motion.div style={{
                      width: 40, height: 40, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontFamily: 'Outfit', fontWeight: 700, fontSize: 9, color: 'var(--text-faint)',
                      background: 'var(--glass-bg)', border: '1px solid var(--border)',
                      cursor: 'pointer',
                    }}
                      whileHover={{ color: '#fff', borderColor: 'rgba(227,0,11,0.4)', background: '#e3000b' }}
                    >{s}</motion.div>
                  </a>
                ))}
              </div>
            </div>
          </FadeSection>

          {/* Footer bar */}
          <div style={{ marginTop: 80, paddingTop: 24, borderTop: '1px solid var(--border)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
            <span style={{ fontFamily: 'Outfit', fontSize: 9, letterSpacing: '0.18em', textTransform: 'uppercase', color: 'var(--text-faint)' }}>
              © 2026 The Coca-Cola Company · All Rights Reserved
            </span>
            <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap', justifyContent: 'center' }}>
              {['Privacy Policy', 'Terms of Use', 'Cookie Settings', 'Accessibility'].map(l => (
                <a key={l} href="#"
                  style={{ fontFamily: 'Outfit', fontSize: 9, letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--text-faint)', transition: 'color 0.2s' }}
                  onMouseEnter={e => { e.target.style.color = '#e3000b'; }}
                  onMouseLeave={e => { e.target.style.color = 'var(--text-faint)'; }}
                >{l}</a>
              ))}
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}
