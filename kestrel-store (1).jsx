import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
import {
  Search, Heart, ShoppingBag, Menu, X, ChevronDown, Plus, Minus,
  ArrowRight, ArrowUpRight, Check, SlidersHorizontal, ArrowLeft
} from "lucide-react";

/* ============================================================================
   KESTREL — premium sneaker storefront
   Original brand identity. No Nike (or any third-party) assets, logos, or
   copyrighted imagery are used — product visuals are original abstract line
   art generated in-component.
============================================================================ */

/* ---------------------------------- DATA ---------------------------------- */

const COLORWAYS = {
  jet: { name: "Jet Black", hex: "#141416" },
  cloud: { name: "Cloud", hex: "#F3F2EE" },
  signal: { name: "Signal Blue", hex: "#3D5AFE" },
  ember: { name: "Ember", hex: "#FF5A36" },
  moss: { name: "Moss", hex: "#5C6B4F" },
  bone: { name: "Bone", hex: "#DAD5C7" },
};

const PRODUCTS = [
  {
    id: "aero-pulse-01",
    name: "Aero Pulse 01",
    category: "Men",
    type: "Running",
    price: 189,
    isNew: true,
    accent: COLORWAYS.signal.hex,
    art: "runner",
    colors: [COLORWAYS.jet, COLORWAYS.cloud, COLORWAYS.signal],
    sizes: [7, 8, 9, 10, 11, 12],
    blurb: "A featherweight racer built for tempo days and last-mile sprints.",
  },
  {
    id: "velocity-runner",
    name: "Velocity Runner",
    category: "Women",
    type: "Running",
    price: 175,
    isNew: true,
    accent: COLORWAYS.ember.hex,
    art: "runner",
    colors: [COLORWAYS.cloud, COLORWAYS.ember, COLORWAYS.jet],
    sizes: [5, 6, 7, 8, 9, 10],
    blurb: "Responsive foam and a snug knit upper for long, easy miles.",
  },
  {
    id: "flux-street",
    name: "Flux Street",
    category: "Men",
    type: "Lifestyle",
    price: 150,
    isNew: false,
    accent: COLORWAYS.bone.hex,
    art: "street",
    colors: [COLORWAYS.bone, COLORWAYS.jet, COLORWAYS.moss],
    sizes: [7, 8, 9, 10, 11, 12, 13],
    blurb: "Off-court comfort with a low-profile silhouette and suede toe.",
  },
  {
    id: "motion-x",
    name: "Motion X",
    category: "Men",
    type: "Training",
    price: 165,
    isNew: false,
    accent: COLORWAYS.jet.hex,
    art: "trainer",
    colors: [COLORWAYS.jet, COLORWAYS.signal, COLORWAYS.bone],
    sizes: [7, 8, 9, 10, 11, 12],
    blurb: "A stable training platform built for cuts, lifts, and everything between.",
  },
  {
    id: "urban-sprint",
    name: "Urban Sprint",
    category: "Kids",
    type: "Lifestyle",
    price: 110,
    isNew: true,
    accent: COLORWAYS.ember.hex,
    art: "street",
    colors: [COLORWAYS.ember, COLORWAYS.cloud, COLORWAYS.signal],
    sizes: [3, 4, 5, 6],
    blurb: "Durable everyday sneaker with a break-resistant sole for the playground.",
  },
  {
    id: "phantom-court",
    name: "Phantom Court",
    category: "Women",
    type: "Basketball",
    price: 210,
    isNew: false,
    accent: COLORWAYS.signal.hex,
    art: "court",
    colors: [COLORWAYS.jet, COLORWAYS.signal, COLORWAYS.cloud],
    sizes: [5, 6, 7, 8, 9, 10],
    blurb: "Locked-in ankle support and a reactive plate for explosive first steps.",
  },
];

const NAV_LINKS = ["New Releases", "Men", "Women", "Kids", "Collections"];

/* ------------------------------- HELPERS ------------------------------- */

const formatPrice = (n) => `$${n.toFixed(2)}`;

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const fn = (e) => setReduced(e.matches);
    mq.addEventListener ? mq.addEventListener("change", fn) : mq.addListener(fn);
    return () => {
      mq.removeEventListener ? mq.removeEventListener("change", fn) : mq.removeListener(fn);
    };
  }, []);
  return reduced;
}

/* Scroll reveal: elements fade/rise into place the first time they cross
   into view, then stop observing. Falls back to fully visible, no motion,
   when the visitor prefers reduced motion. */
function useReveal(reducedMotion) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (reducedMotion) { el.classList.add("is-visible"); return; }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [reducedMotion]);
  return ref;
}
function useIsTouch() {
  const [isTouch, setIsTouch] = useState(true);
  useEffect(() => {
    setIsTouch(window.matchMedia("(pointer: coarse)").matches);
  }, []);
  return isTouch;
}

/* Magnetic hover: element eases toward the cursor within its own bounds,
   and snaps back on release. This is what makes buttons feel "pulled". */
function useMagnetic(strength = 0.4) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onMove = (e) => {
      const rect = el.getBoundingClientRect();
      const relX = e.clientX - (rect.left + rect.width / 2);
      const relY = e.clientY - (rect.top + rect.height / 2);
      el.style.transform = `translate3d(${relX * strength}px, ${relY * strength}px, 0)`;
    };
    const onLeave = () => { el.style.transform = "translate3d(0,0,0)"; };
    el.addEventListener("mousemove", onMove);
    el.addEventListener("mouseleave", onLeave);
    return () => {
      el.removeEventListener("mousemove", onMove);
      el.removeEventListener("mouseleave", onLeave);
    };
  }, [strength]);
  return ref;
}

/* ------------------------------ ORIGINAL ART ------------------------------
   Abstract, original line-art "sneaker" renderings built entirely from
   generated SVG paths/shapes — no traced or copied product photography.
============================================================================ */

function SneakerArt({ variant = "runner", accent = "#3D5AFE", className = "" }) {
  const strokeMain = "#EDEBE4";
  const strokeDim = "rgba(237,235,228,0.35)";

  const bodies = {
    runner: (
      <>
        <path d="M40 175 C 60 150, 95 120, 150 108 C 200 98, 250 100, 285 118 C 315 133, 330 150, 345 152 L 352 178 C 300 190, 120 192, 55 188 C 42 187, 38 182, 40 175 Z"
          fill="none" stroke={strokeMain} strokeWidth="2.5" />
        <path d="M150 108 C 170 122, 178 140, 172 160" fill="none" stroke={accent} strokeWidth="3" />
        <path d="M180 112 C 198 126, 205 144, 198 163" fill="none" stroke={strokeDim} strokeWidth="2" />
        <path d="M210 116 C 226 129, 232 146, 225 165" fill="none" stroke={strokeDim} strokeWidth="2" />
        <path d="M55 188 C 90 200, 280 200, 345 180 L 352 178 C 352 178 352 195, 330 198 C 260 208, 110 207, 55 199 C 42 197, 44 190, 55 188 Z"
          fill={accent} opacity="0.9" />
        <line x1="150" y1="115" x2="180" y2="105" stroke={strokeMain} strokeWidth="2" />
        <line x1="162" y1="122" x2="192" y2="112" stroke={strokeMain} strokeWidth="2" />
        <line x1="174" y1="129" x2="204" y2="119" stroke={strokeMain} strokeWidth="2" />
      </>
    ),
    street: (
      <>
        <path d="M35 178 C 65 145, 110 122, 165 115 C 215 109, 260 118, 298 132 C 322 141, 338 150, 350 155 L 356 180 C 300 194, 110 195, 50 190 C 38 189, 32 185, 35 178 Z"
          fill="none" stroke={strokeMain} strokeWidth="2.5" />
        <rect x="150" y="120" width="70" height="46" rx="10" fill="none" stroke={accent} strokeWidth="2.5" />
        <path d="M50 190 C 95 202, 285 202, 350 182 L 356 180 C 356 180 356 197, 332 200 C 255 210, 105 209, 50 201 C 36 199, 40 192, 50 190 Z"
          fill={strokeMain} opacity="0.85" />
        <circle cx="168" cy="132" r="2.5" fill={strokeMain} />
        <circle cx="184" cy="130" r="2.5" fill={strokeMain} />
        <circle cx="200" cy="132" r="2.5" fill={strokeMain} />
        <path d="M120 150 L 300 145" stroke={strokeDim} strokeWidth="1.5" strokeDasharray="3 4" />
      </>
    ),
    trainer: (
      <>
        <path d="M38 176 C 58 148, 100 118, 160 108 C 212 100, 255 106, 292 122 C 318 133, 335 148, 348 153 L 354 179 C 296 192, 112 193, 52 188 C 40 187, 35 182, 38 176 Z"
          fill="none" stroke={strokeMain} strokeWidth="2.5" />
        <path d="M52 188 C 92 200, 282 200, 348 180 L 354 179 C 354 179 354 196, 330 199 C 258 209, 108 208, 52 200 C 38 198, 41 191, 52 188 Z"
          fill="none" stroke={accent} strokeWidth="3" />
        <path d="M160 108 L 150 165" stroke={strokeDim} strokeWidth="2" />
        <path d="M185 111 L 178 167" stroke={strokeDim} strokeWidth="2" />
        <path d="M210 116 L 205 168" stroke={strokeDim} strokeWidth="2" />
        <path d="M235 122 L 232 170" stroke={strokeDim} strokeWidth="2" />
        <circle cx="270" cy="140" r="10" fill="none" stroke={accent} strokeWidth="2" />
      </>
    ),
    court: (
      <>
        <path d="M34 172 C 56 140, 100 108, 165 100 C 220 93, 262 102, 296 120 C 320 132, 336 146, 349 151 L 356 182 C 296 196, 108 197, 48 191 C 36 190, 30 180, 34 172 Z"
          fill="none" stroke={strokeMain} strokeWidth="2.5" />
        <path d="M165 100 C 168 78, 190 66, 210 68" fill="none" stroke={accent} strokeWidth="3" />
        <path d="M48 191 C 90 204, 288 204, 356 182 C 356 182 358 200, 332 203 C 252 213, 100 212, 48 203 C 34 201, 38 193, 48 191 Z"
          fill={accent} opacity="0.85" />
        <line x1="165" y1="108" x2="200" y2="98" stroke={strokeMain} strokeWidth="2" />
        <line x1="178" y1="117" x2="213" y2="107" stroke={strokeMain} strokeWidth="2" />
        <line x1="191" y1="126" x2="226" y2="116" stroke={strokeMain} strokeWidth="2" />
        <line x1="204" y1="135" x2="239" y2="125" stroke={strokeMain} strokeWidth="2" />
      </>
    ),
  };

  return (
    <svg viewBox="0 0 400 230" className={className} aria-hidden="true">
      {bodies[variant] || bodies.runner}
    </svg>
  );
}

/* ------------------------------ CUSTOM CURSOR ------------------------------
   The cursor itself is an original sneaker silhouette (side profile) that
   rotates to face its direction of travel, like it's running with the
   pointer. It steps aside for the ring treatment on interactive elements.
============================================================================ */

function ShoeGlyph() {
  return (
    <svg viewBox="0 0 64 34" className="kc-shoe-svg">
      <path
        d="M3 26 C3 20 7 15 14 13 L26 6 C31 3 37 3 41 6 L48 11 C52 14 57 15 60 15 C62.5 15 63.5 17 62.5 20 L61 25 C60 29 56 31 50 31 L11 31 C6 31 3 29.5 3 26 Z"
        fill="var(--paper)" stroke="var(--ink)" strokeWidth="1.4"
      />
      <path d="M9 26.5 C 20 24.5, 46 24.5, 59 22.5" fill="none" stroke="var(--ink)" strokeWidth="1.4" />
      <path d="M26 6 L 30 15 M33 5 L 37 15.5 M40 6.5 L 43.5 16" stroke="var(--ink)" strokeWidth="1.2" />
      <path d="M13.5 26.8 C 20 25.3, 45 25.3, 58.5 23.5" fill="none" stroke="var(--signal)" strokeWidth="2" />
    </svg>
  );
}

function CustomCursor({ variant, label, reducedMotion }) {
  const shoeRef = useRef(null);
  const ringRef = useRef(null);
  const target = useRef({ x: -100, y: -100 });
  const shoe = useRef({ x: -100, y: -100 });
  const ring = useRef({ x: -100, y: -100 });
  const prevShoe = useRef({ x: -100, y: -100 });
  const angleRef = useRef(0);

  useEffect(() => {
    const onMove = (e) => {
      target.current.x = e.clientX;
      target.current.y = e.clientY;
    };
    window.addEventListener("mousemove", onMove, { passive: true });

    let raf;
    const tick = () => {
      // Shoe: quick, responsive follow — this is the "lead" cursor.
      shoe.current.x += (target.current.x - shoe.current.x) * 0.32;
      shoe.current.y += (target.current.y - shoe.current.y) * 0.32;
      // Ring: slower follow, used only for interactive states.
      ring.current.x += (target.current.x - ring.current.x) * 0.16;
      ring.current.y += (target.current.y - ring.current.y) * 0.16;

      const dx = shoe.current.x - prevShoe.current.x;
      const dy = shoe.current.y - prevShoe.current.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 0.6 && !reducedMotion) {
        angleRef.current = Math.atan2(dy, dx) * (180 / Math.PI);
      }
      const lean = reducedMotion ? 0 : Math.min(dist, 22) / 22;

      if (shoeRef.current) {
        shoeRef.current.style.transform =
          `translate3d(${shoe.current.x}px, ${shoe.current.y}px, 0) translate(-50%, -50%) rotate(${angleRef.current}deg) scale(${1 + lean * 0.12})`;
      }
      if (ringRef.current) {
        ringRef.current.style.transform =
          `translate3d(${ring.current.x}px, ${ring.current.y}px, 0) translate(-50%, -50%)`;
      }
      prevShoe.current = { x: shoe.current.x, y: shoe.current.y };
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      window.removeEventListener("mousemove", onMove);
      cancelAnimationFrame(raf);
    };
  }, [reducedMotion]);

  return (
    <>
      <div ref={shoeRef} className={`kc-shoe kc-${variant}`}>
        <ShoeGlyph />
      </div>
      <div ref={ringRef} className={`kc-ring kc-${variant}`}>
        {variant === "view" && (
          <svg className="kc-orbit" viewBox="0 0 100 100" aria-hidden="true">
            <defs>
              <path id="kcOrbitPath" d="M50,50 m-36,0 a36,36 0 1,1 72,0 a36,36 0 1,1 -72,0" />
            </defs>
            <text>
              <textPath href="#kcOrbitPath">VIEW • VIEW • VIEW • VIEW •&nbsp;</textPath>
            </text>
          </svg>
        )}
        {variant === "button" && label ? <span className="kc-label">{label}</span> : null}
      </div>
    </>
  );
}

/* --------------------------------- MARQUEE --------------------------------- */

function Marquee({ text }) {
  const items = new Array(6).fill(text);
  return (
    <div className="ks-marquee">
      <div className="ks-marquee-track">
        {items.map((t, i) => (
          <span className="ks-marquee-item" key={i}>
            {t}
            <span className="ks-marquee-dot">●</span>
          </span>
        ))}
      </div>
    </div>
  );
}

/* --------------------------------- NAVBAR --------------------------------- */

function Navbar({
  scrolled, mobileOpen, setMobileOpen, cartCount, wishCount,
  onSearchOpen, onCartOpen, onCursor,
}) {
  const logoRef = useMagnetic(0.25);
  const searchRef = useMagnetic(0.4);
  const cartRef = useMagnetic(0.4);
  const acctRef = useMagnetic(0.4);
  const wishRef = useMagnetic(0.4);

  const prevCartCount = useRef(cartCount);
  const [cartBump, setCartBump] = useState(false);
  useEffect(() => {
    if (cartCount > prevCartCount.current) {
      setCartBump(true);
      const t = setTimeout(() => setCartBump(false), 420);
      prevCartCount.current = cartCount;
      return () => clearTimeout(t);
    }
    prevCartCount.current = cartCount;
  }, [cartCount]);

  return (
    <header className={`ks-nav ${scrolled ? "ks-nav--scrolled" : ""}`}>
      <div className="ks-nav-inner">
        <a
          ref={logoRef}
          href="#top"
          className="ks-logo ks-magnetic"
          onMouseEnter={() => onCursor("button", "")}
          onMouseLeave={() => onCursor("default", "")}
        >
          <span className="ks-logo-mark" aria-hidden="true">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
              <path d="M3 19 L13 5 L15 5 L11 13 L21 13 L9 21 Z" fill="currentColor" />
            </svg>
          </span>
          KESTREL
        </a>

        <nav className="ks-nav-center" aria-label="Primary">
          {NAV_LINKS.map((link) => (
            <a
              key={link}
              href="#drops"
              className="ks-nav-link"
              onMouseEnter={() => onCursor("button", "")}
              onMouseLeave={() => onCursor("default", "")}
            >
              {link}
            </a>
          ))}
        </nav>

        <div className="ks-nav-right">
          <button
            ref={searchRef}
            className="ks-icon-btn ks-magnetic"
            aria-label="Search"
            onClick={onSearchOpen}
            onMouseEnter={() => onCursor("button", "")}
            onMouseLeave={() => onCursor("default", "")}
          >
            <Search size={18} strokeWidth={1.75} />
          </button>
          <button
            ref={acctRef}
            className="ks-icon-btn ks-hide-sm ks-magnetic"
            aria-label="Account"
            onMouseEnter={() => onCursor("button", "")}
            onMouseLeave={() => onCursor("default", "")}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
              <circle cx="12" cy="8" r="4" />
              <path d="M4 21c0-4 4-6 8-6s8 2 8 6" />
            </svg>
          </button>
          <button
            ref={wishRef}
            className="ks-icon-btn ks-hide-sm ks-magnetic"
            aria-label={`Wishlist, ${wishCount} items`}
            onMouseEnter={() => onCursor("button", "")}
            onMouseLeave={() => onCursor("default", "")}
          >
            <Heart size={18} strokeWidth={1.75} />
            {wishCount > 0 && <span className="ks-badge">{wishCount}</span>}
          </button>
          <button
            ref={cartRef}
            className="ks-icon-btn ks-magnetic"
            aria-label={`Cart, ${cartCount} items`}
            onClick={onCartOpen}
            onMouseEnter={() => onCursor("button", "")}
            onMouseLeave={() => onCursor("default", "")}
          >
            <ShoppingBag size={18} strokeWidth={1.75} />
            {cartCount > 0 && <span className={`ks-badge ks-badge--fill ${cartBump ? "is-bump" : ""}`}>{cartCount}</span>}
          </button>
          <button
            className="ks-icon-btn ks-only-sm"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            onClick={() => setMobileOpen((v) => !v)}
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      <div className={`ks-mobile-menu ${mobileOpen ? "is-open" : ""}`}>
        {NAV_LINKS.map((link) => (
          <a key={link} href="#drops" className="ks-mobile-link" onClick={() => setMobileOpen(false)}>
            {link}
          </a>
        ))}
        <div className="ks-mobile-row">
          <a href="#top" className="ks-mobile-sub">Account</a>
          <a href="#top" className="ks-mobile-sub">Wishlist ({wishCount})</a>
        </div>
      </div>
    </header>
  );
}

/* ---------------------------------- HERO ---------------------------------- */

function Hero({ onCursor, onShopNow, isTouch }) {
  const wrapRef = useRef(null);
  const artRef = useRef(null);

  const onMouseMove = useCallback((e) => {
    if (isTouch || !wrapRef.current || !artRef.current) return;
    const rect = wrapRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    artRef.current.style.transform = `translate3d(${px * 26}px, ${py * 18}px, 0) rotate(${px * 4}deg)`;
  }, [isTouch]);

  const onMouseLeave = useCallback(() => {
    if (artRef.current) artRef.current.style.transform = "translate3d(0,0,0) rotate(0deg)";
  }, []);

  const shopRef = useMagnetic(0.35);
  const exploreRef = useMagnetic(0.35);

  return (
    <section
      id="top"
      className="ks-hero"
      ref={wrapRef}
      onMouseMove={onMouseMove}
      onMouseLeave={onMouseLeave}
    >
      <div className="ks-hero-glow" aria-hidden="true" />
      <div className="ks-hero-inner">
        <div className="ks-hero-copy">
          <span className="ks-eyebrow ks-hero-in" style={{ animationDelay: "0ms" }}>FW26 — Motion Collection</span>
          <h1 className="ks-hero-title">
            <span className="ks-hero-line ks-hero-in" style={{ animationDelay: "80ms" }}>BUILT</span><br />
            <span className="ks-hero-line ks-hero-in" style={{ animationDelay: "180ms" }}>TO</span><br />
            <span className="ks-hero-line ks-hero-in" style={{ animationDelay: "280ms" }}>MOVE.</span>
          </h1>
          <p className="ks-hero-sub ks-hero-in" style={{ animationDelay: "420ms" }}>
            Engineered footwear for the space between standing still and full speed.
            Original silhouettes, precision-tuned for grip, pace, and flight.
          </p>
          <div className="ks-hero-ctas ks-hero-in" style={{ animationDelay: "520ms" }}>
            <button
              ref={shopRef}
              className="ks-btn ks-btn--primary ks-magnetic"
              onClick={onShopNow}
              onMouseEnter={() => onCursor("button", "CLICK")}
              onMouseLeave={() => onCursor("default", "")}
            >
              SHOP NOW <ArrowRight size={16} />
            </button>
            <a
              ref={exploreRef}
              href="#drops"
              className="ks-btn ks-btn--ghost ks-magnetic"
              onMouseEnter={() => onCursor("button", "")}
              onMouseLeave={() => onCursor("default", "")}
            >
              EXPLORE COLLECTION
            </a>
          </div>
        </div>

        <div
          className="ks-hero-art"
          ref={artRef}
          onMouseEnter={() => onCursor("image", "")}
          onMouseLeave={() => onCursor("default", "")}
        >
          <SneakerArt variant="runner" accent="#3D5AFE" className="ks-hero-svg" />
        </div>
      </div>

      <div className="ks-hero-scroll" aria-hidden="true">
        <span />SCROLL
      </div>
    </section>
  );
}

/* ------------------------------- PRODUCT CARD ------------------------------- */

function ProductCard({ product, isWished, onToggleWish, onQuickView, onCursor, reducedMotion, style }) {
  const mediaRef = useRef(null);
  const revealRef = useReveal(reducedMotion);

  const handleTilt = (e) => {
    if (reducedMotion || !mediaRef.current) return;
    const rect = mediaRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    mediaRef.current.style.transform = `perspective(800px) rotateX(${-py * 9}deg) rotateY(${px * 11}deg)`;
  };
  const resetTilt = () => {
    if (mediaRef.current) mediaRef.current.style.transform = "perspective(800px) rotateX(0deg) rotateY(0deg)";
  };

  return (
    <article className="ks-card ks-reveal" ref={revealRef} style={style}>
      <div
        className="ks-card-media"
        ref={mediaRef}
        onMouseEnter={() => onCursor("view", "VIEW")}
        onMouseMove={handleTilt}
        onMouseLeave={() => { onCursor("default", ""); resetTilt(); }}
        onClick={() => onQuickView(product)}
      >
        {product.isNew && <span className="ks-tag">NEW</span>}
        <button
          className={`ks-wish ${isWished ? "is-active" : ""}`}
          aria-label={isWished ? "Remove from wishlist" : "Add to wishlist"}
          onClick={(e) => { e.stopPropagation(); onToggleWish(product.id); }}
        >
          <Heart size={16} strokeWidth={1.75} fill={isWished ? "currentColor" : "none"} />
        </button>
        <SneakerArt variant={product.art} accent={product.accent} className="ks-card-svg" />
        <button
          className="ks-quickadd"
          onClick={(e) => { e.stopPropagation(); onQuickView(product); }}
        >
          Quick Add
        </button>
      </div>
      <div className="ks-card-info">
        <div className="ks-card-row">
          <h3 className="ks-card-name">{product.name}</h3>
          <span className="ks-card-price">{formatPrice(product.price)}</span>
        </div>
        <div className="ks-card-row">
          <span className="ks-card-cat">{product.category} · {product.type}</span>
          <span className="ks-swatches" aria-hidden="true">
            {product.colors.map((c) => (
              <span key={c.name} className="ks-swatch" style={{ background: c.hex }} />
            ))}
          </span>
        </div>
      </div>
    </article>
  );
}

/* ------------------------------ PRODUCT SHOWCASE ------------------------------ */

const CATEGORIES = ["All", "Men", "Women", "Kids"];
const SORTS = ["Featured", "Newest", "Price: Low to High", "Price: High to Low"];

function ProductShowcase({ wishlist, onToggleWish, onQuickView, onCursor, reducedMotion }) {
  const [category, setCategory] = useState("All");
  const [size, setSize] = useState(null);
  const [color, setColor] = useState(null);
  const [maxPrice, setMaxPrice] = useState(220);
  const [sort, setSort] = useState("Featured");
  const [filtersOpen, setFiltersOpen] = useState(false);

  const allColors = useMemo(() => {
    const map = new Map();
    PRODUCTS.forEach((p) => p.colors.forEach((c) => map.set(c.name, c.hex)));
    return Array.from(map.entries());
  }, []);

  const filtered = useMemo(() => {
    let list = PRODUCTS.filter((p) => {
      if (category !== "All" && p.category !== category) return false;
      if (size && !p.sizes.includes(size)) return false;
      if (color && !p.colors.some((c) => c.name === color)) return false;
      if (p.price > maxPrice) return false;
      return true;
    });
    if (sort === "Newest") list = [...list].sort((a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0));
    if (sort === "Price: Low to High") list = [...list].sort((a, b) => a.price - b.price);
    if (sort === "Price: High to Low") list = [...list].sort((a, b) => b.price - a.price);
    return list;
  }, [category, size, color, maxPrice, sort]);

  const allSizes = [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13];
  const headRef = useReveal(reducedMotion);

  return (
    <section id="drops" className="ks-section">
      <div className="ks-section-head ks-reveal" ref={headRef}>
        <div>
          <span className="ks-eyebrow">Fresh off the line</span>
          <h2 className="ks-section-title">LATEST DROPS</h2>
        </div>
        <button
          className="ks-filter-toggle"
          onClick={() => setFiltersOpen((v) => !v)}
          aria-expanded={filtersOpen}
        >
          <SlidersHorizontal size={15} /> Filters &amp; Sort
        </button>
      </div>

      <div className="ks-cats">
        {CATEGORIES.map((c) => (
          <button
            key={c}
            className={`ks-cat-pill ${category === c ? "is-active" : ""}`}
            onClick={() => setCategory(c)}
          >
            {c}
          </button>
        ))}
      </div>

      <div className={`ks-filters ${filtersOpen ? "is-open" : ""}`}>
        <div className="ks-filter-group">
          <span className="ks-filter-label">Size</span>
          <div className="ks-chip-row">
            {allSizes.map((s) => (
              <button
                key={s}
                className={`ks-chip ${size === s ? "is-active" : ""}`}
                onClick={() => setSize(size === s ? null : s)}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        <div className="ks-filter-group">
          <span className="ks-filter-label">Color</span>
          <div className="ks-chip-row">
            {allColors.map(([name, hex]) => (
              <button
                key={name}
                className={`ks-color-chip ${color === name ? "is-active" : ""}`}
                style={{ background: hex }}
                title={name}
                aria-label={name}
                onClick={() => setColor(color === name ? null : name)}
              />
            ))}
          </div>
        </div>

        <div className="ks-filter-group ks-filter-group--price">
          <span className="ks-filter-label">Max price — {formatPrice(maxPrice)}</span>
          <input
            type="range" min="100" max="220" step="5"
            value={maxPrice}
            onChange={(e) => setMaxPrice(Number(e.target.value))}
            className="ks-range"
          />
        </div>

        <div className="ks-filter-group">
          <span className="ks-filter-label">Sort</span>
          <div className="ks-select-wrap">
            <select className="ks-select" value={sort} onChange={(e) => setSort(e.target.value)}>
              {SORTS.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <ChevronDown size={14} className="ks-select-caret" />
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="ks-empty">
          No pairs match those filters yet. Try widening your size or price range.
        </div>
      ) : (
        <div className="ks-grid">
          {filtered.map((p, i) => (
            <ProductCard
              key={p.id}
              product={p}
              isWished={wishlist.includes(p.id)}
              onToggleWish={onToggleWish}
              onQuickView={onQuickView}
              onCursor={onCursor}
              reducedMotion={reducedMotion}
              style={{ transitionDelay: reducedMotion ? "0ms" : `${(i % 3) * 90}ms` }}
            />
          ))}
        </div>
      )}
    </section>
  );
}

/* --------------------------------- FEATURES --------------------------------- */

function Features({ reducedMotion }) {
  const items = [
    { label: "Engineering", title: "Precision Foam Core", copy: "Dual-density midsole tuned per silhouette for rebound without weight." },
    { label: "Build", title: "Featherweight Upper", copy: "Engineered knit and ripstop panels shave grams where it matters." },
    { label: "Traction", title: "All-Surface Grip", copy: "A directional outsole pattern designed for wet asphalt and hardwood alike." },
  ];
  return (
    <section className="ks-section ks-features">
      {items.map((it, i) => (
        <FeatureItem key={it.title} item={it} index={i} reducedMotion={reducedMotion} />
      ))}
    </section>
  );
}

function FeatureItem({ item, index, reducedMotion }) {
  const ref = useReveal(reducedMotion);
  return (
    <div
      className="ks-feature ks-reveal"
      ref={ref}
      style={{ transitionDelay: reducedMotion ? "0ms" : `${index * 100}ms` }}
    >
      <span className="ks-feature-label">{item.label}</span>
      <h3 className="ks-feature-title">{item.title}</h3>
      <p className="ks-feature-copy">{item.copy}</p>
    </div>
  );
}

/* --------------------------------- QUICK VIEW --------------------------------- */

function QuickView({ product, onClose, onAddToCart, onCursor }) {
  const [color, setColor] = useState(product.colors[0].name);
  const [size, setSize] = useState(null);
  const [qty, setQty] = useState(1);
  const [error, setError] = useState("");
  const [added, setAdded] = useState(false);
  const addRef = useMagnetic(0.15);

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  const handleAdd = () => {
    if (!size) { setError("Please select a size."); return; }
    setError("");
    onAddToCart({ product, color, size, qty });
    setAdded(true);
    setTimeout(() => setAdded(false), 1600);
  };

  return (
    <div className="ks-overlay" onClick={onClose}>
      <div className="ks-modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label={product.name}>
        <button className="ks-modal-close" onClick={onClose} aria-label="Close" onMouseEnter={() => onCursor("button", "")} onMouseLeave={() => onCursor("default", "")}>
          <X size={18} />
        </button>
        <div className="ks-modal-gallery" onMouseEnter={() => onCursor("image", "")} onMouseLeave={() => onCursor("default", "")}>
          {product.isNew && <span className="ks-tag">NEW</span>}
          <SneakerArt variant={product.art} accent={product.accent} className="ks-modal-svg" />
        </div>
        <div className="ks-modal-body">
          <span className="ks-eyebrow">{product.category} · {product.type}</span>
          <h2 className="ks-modal-title">{product.name}</h2>
          <p className="ks-modal-price">{formatPrice(product.price)}</p>
          <p className="ks-modal-desc">{product.blurb}</p>

          <div className="ks-modal-field">
            <span className="ks-filter-label">Color — {color}</span>
            <div className="ks-chip-row">
              {product.colors.map((c) => (
                <button
                  key={c.name}
                  className={`ks-color-chip ks-color-chip--lg ${color === c.name ? "is-active" : ""}`}
                  style={{ background: c.hex }}
                  aria-label={c.name}
                  onClick={() => setColor(c.name)}
                />
              ))}
            </div>
          </div>

          <div className="ks-modal-field">
            <div className="ks-modal-field-head">
              <span className="ks-filter-label">Size {size ? `— US ${size}` : ""}</span>
              <button className="ks-size-guide">Size guide</button>
            </div>
            <div className="ks-size-grid">
              {product.sizes.map((s) => (
                <button
                  key={s}
                  className={`ks-size-btn ${size === s ? "is-active" : ""}`}
                  onClick={() => { setSize(s); setError(""); }}
                >
                  {s}
                </button>
              ))}
            </div>
            {error && <span className="ks-error">{error}</span>}
          </div>

          <div className="ks-modal-field ks-modal-qty-row">
            <span className="ks-filter-label">Quantity</span>
            <div className="ks-qty">
              <button onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Decrease quantity"><Minus size={14} /></button>
              <span>{qty}</span>
              <button onClick={() => setQty((q) => Math.min(9, q + 1))} aria-label="Increase quantity"><Plus size={14} /></button>
            </div>
          </div>

          <button
            ref={addRef}
            className="ks-btn ks-btn--primary ks-modal-add ks-magnetic"
            onClick={handleAdd}
            onMouseEnter={() => onCursor("button", "CLICK")}
            onMouseLeave={() => onCursor("default", "")}
          >
            {added ? <>Added <Check size={16} /></> : <>Add to Cart — {formatPrice(product.price * qty)}</>}
          </button>

          <div className="ks-modal-meta">
            <details>
              <summary>Materials</summary>
              <p>Engineered mesh upper, EVA/TPU midsole blend, rubber compound outsole.</p>
            </details>
            <details>
              <summary>Shipping</summary>
              <p>Free standard shipping on orders over $150. Delivered in 3–5 business days.</p>
            </details>
            <details>
              <summary>Returns</summary>
              <p>30-day returns on unworn pairs, original packaging included.</p>
            </details>
          </div>
        </div>
      </div>
    </div>
  );
}

/* --------------------------------- CART DRAWER --------------------------------- */

function CartDrawer({ open, items, onClose, onRemove, onQty, onCursor }) {
  const checkoutRef = useMagnetic(0.15);
  const subtotal = items.reduce((s, it) => s + it.product.price * it.qty, 0);
  const shipping = subtotal > 150 || subtotal === 0 ? 0 : 12;
  const total = subtotal + shipping;

  return (
    <>
      <div className={`ks-scrim ${open ? "is-open" : ""}`} onClick={onClose} />
      <aside className={`ks-cart ${open ? "is-open" : ""}`} aria-hidden={!open}>
        <div className="ks-cart-head">
          <h2>Your Bag ({items.length})</h2>
          <button className="ks-icon-btn" onClick={onClose} aria-label="Close cart"><X size={18} /></button>
        </div>

        {items.length === 0 ? (
          <div className="ks-cart-empty">
            <ShoppingBag size={28} strokeWidth={1.25} />
            <p>Your bag is empty.</p>
            <button className="ks-btn ks-btn--ghost" onClick={onClose}>Continue Shopping</button>
          </div>
        ) : (
          <>
            <div className="ks-cart-items">
              {items.map((it) => (
                <div className="ks-cart-item" key={it.key}>
                  <div className="ks-cart-item-art">
                    <SneakerArt variant={it.product.art} accent={it.product.accent} className="ks-cart-svg" />
                  </div>
                  <div className="ks-cart-item-info">
                    <div className="ks-cart-item-row">
                      <span className="ks-cart-item-name">{it.product.name}</span>
                      <button className="ks-cart-remove" onClick={() => onRemove(it.key)} aria-label="Remove item">
                        <X size={14} />
                      </button>
                    </div>
                    <span className="ks-cart-item-meta">{it.color} · Size {it.size}</span>
                    <div className="ks-cart-item-row">
                      <div className="ks-qty ks-qty--sm">
                        <button onClick={() => onQty(it.key, -1)} aria-label="Decrease quantity"><Minus size={12} /></button>
                        <span>{it.qty}</span>
                        <button onClick={() => onQty(it.key, 1)} aria-label="Increase quantity"><Plus size={12} /></button>
                      </div>
                      <span className="ks-cart-item-price">{formatPrice(it.product.price * it.qty)}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="ks-cart-summary">
              <div className="ks-cart-line"><span>Subtotal</span><span>{formatPrice(subtotal)}</span></div>
              <div className="ks-cart-line"><span>Shipping</span><span>{shipping === 0 ? "Free" : formatPrice(shipping)}</span></div>
              <div className="ks-cart-line ks-cart-total"><span>Total</span><span>{formatPrice(total)}</span></div>
              <button
                ref={checkoutRef}
                className="ks-btn ks-btn--primary ks-cart-checkout ks-magnetic"
                onMouseEnter={() => onCursor("button", "CLICK")}
                onMouseLeave={() => onCursor("default", "")}
              >
                Checkout <ArrowRight size={16} />
              </button>
            </div>
          </>
        )}
      </aside>
    </>
  );
}

/* --------------------------------- SEARCH --------------------------------- */

function SearchOverlay({ open, onClose, onQuickView }) {
  const [q, setQ] = useState("");
  const inputRef = useRef(null);

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current && inputRef.current.focus(), 60);
    else setQ("");
  }, [open]);

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    if (open) window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const results = useMemo(() => {
    if (!q.trim()) return [];
    const query = q.toLowerCase();
    return PRODUCTS.filter(
      (p) => p.name.toLowerCase().includes(query) ||
        p.category.toLowerCase().includes(query) ||
        p.type.toLowerCase().includes(query)
    );
  }, [q]);

  return (
    <div className={`ks-search-overlay ${open ? "is-open" : ""}`}>
      <div className="ks-search-top">
        <Search size={20} />
        <input
          ref={inputRef}
          className="ks-search-input"
          placeholder="Search sneakers, categories…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <button className="ks-icon-btn" onClick={onClose} aria-label="Close search"><X size={22} /></button>
      </div>

      <div className="ks-search-results">
        {q.trim() && results.length === 0 && (
          <p className="ks-search-empty">No results for "{q}".</p>
        )}
        {results.map((p) => (
          <button key={p.id} className="ks-search-result" onClick={() => onQuickView(p)}>
            <span className="ks-search-result-art">
              <SneakerArt variant={p.art} accent={p.accent} />
            </span>
            <span className="ks-search-result-info">
              <span className="ks-search-result-name">{p.name}</span>
              <span className="ks-search-result-cat">{p.category} · {p.type}</span>
            </span>
            <span className="ks-search-result-price">{formatPrice(p.price)}</span>
          </button>
        ))}
        {!q.trim() && (
          <div className="ks-search-suggest">
            <span className="ks-filter-label">Popular searches</span>
            <div className="ks-chip-row">
              {["Running", "Basketball", "Lifestyle", "Training"].map((s) => (
                <button key={s} className="ks-chip" onClick={() => setQ(s)}>{s}</button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* --------------------------------- FOOTER --------------------------------- */

function Footer() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const submit = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail("");
  };

  const columns = [
    { title: "Shop", links: NAV_LINKS },
    { title: "Support", links: ["Contact", "Shipping", "Returns", "Size Guide", "FAQ"] },
    { title: "Company", links: ["About", "Careers", "Sustainability"] },
  ];

  return (
    <footer className="ks-footer">
      <div className="ks-footer-top">
        <div className="ks-footer-brand">
          <span className="ks-logo ks-logo--footer">
            <span className="ks-logo-mark" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path d="M3 19 L13 5 L15 5 L11 13 L21 13 L9 21 Z" fill="currentColor" />
              </svg>
            </span>
            KESTREL
          </span>
          <p className="ks-footer-tag">Built to move. An independent footwear studio.</p>
          <div className="ks-social">
            <a href="#top">Instagram</a>
            <a href="#top">TikTok</a>
            <a href="#top">YouTube</a>
          </div>
        </div>

        {columns.map((col) => (
          <div className="ks-footer-col" key={col.title}>
            <h4>{col.title}</h4>
            <ul>
              {col.links.map((l) => <li key={l}><a href="#top">{l}</a></li>)}
            </ul>
          </div>
        ))}

        <div className="ks-footer-col ks-footer-news">
          <h4>Newsletter</h4>
          <p>New drops, restocks, and studio notes — no spam.</p>
          {subscribed ? (
            <p className="ks-news-success"><Check size={14} /> You're on the list.</p>
          ) : (
            <form className="ks-news-form" onSubmit={submit}>
              <input
                type="email"
                required
                placeholder="you@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <button type="submit" aria-label="Subscribe"><ArrowUpRight size={16} /></button>
            </form>
          )}
        </div>
      </div>
      <div className="ks-footer-bottom">
        <span>© {new Date().getFullYear()} Kestrel Footwear Co. — original brand, not affiliated with any other sportswear company.</span>
      </div>
    </footer>
  );
}

/* ==================================== APP ==================================== */

export default function App() {
  const isTouch = useIsTouch();
  const reducedMotion = usePrefersReducedMotion();

  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [quickView, setQuickView] = useState(null);
  const [wishlist, setWishlist] = useState([]);
  const [cart, setCart] = useState([]);
  const [cursor, setCursor] = useState({ variant: "default", label: "" });

  const onCursor = useCallback((variant, label) => {
    if (isTouch) return;
    setCursor({ variant, label: label || "" });
  }, [isTouch]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const toggleWish = useCallback((id) => {
    setWishlist((w) => (w.includes(id) ? w.filter((x) => x !== id) : [...w, id]));
  }, []);

  const addToCart = useCallback(({ product, color, size, qty }) => {
    setCart((c) => {
      const key = `${product.id}-${color}-${size}`;
      const existing = c.find((it) => it.key === key);
      if (existing) {
        return c.map((it) => (it.key === key ? { ...it, qty: it.qty + qty } : it));
      }
      return [...c, { key, product, color, size, qty }];
    });
    setCartOpen(true);
  }, []);

  const removeFromCart = useCallback((key) => {
    setCart((c) => c.filter((it) => it.key !== key));
  }, []);

  const changeQty = useCallback((key, delta) => {
    setCart((c) =>
      c.map((it) => (it.key === key ? { ...it, qty: Math.max(1, it.qty + delta) } : it))
        .filter((it) => it.qty > 0)
    );
  }, []);

  const cartCount = cart.reduce((s, it) => s + it.qty, 0);

  return (
    <div className={`ks-root ${reducedMotion ? "ks-reduced-motion" : ""} ${isTouch ? "ks-touch" : ""}`}>
      <style>{CSS}</style>

      {!isTouch && <CustomCursor variant={cursor.variant} label={cursor.label} reducedMotion={reducedMotion} />}

      <Navbar
        scrolled={scrolled}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
        cartCount={cartCount}
        wishCount={wishlist.length}
        onSearchOpen={() => setSearchOpen(true)}
        onCartOpen={() => setCartOpen(true)}
        onCursor={onCursor}
      />

      <main>
        <Hero onCursor={onCursor} isTouch={isTouch} onShopNow={() => {
          document.getElementById("drops")?.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" });
        }} />

        <Marquee text="PACE — GRIP — FLIGHT — PRECISION —" />

        <ProductShowcase
          wishlist={wishlist}
          onToggleWish={toggleWish}
          onQuickView={setQuickView}
          onCursor={onCursor}
          reducedMotion={reducedMotion}
        />

        <Features reducedMotion={reducedMotion} />
      </main>

      <Footer />

      {quickView && (
        <QuickView
          product={quickView}
          onClose={() => setQuickView(null)}
          onAddToCart={addToCart}
          onCursor={onCursor}
        />
      )}

      <CartDrawer
        open={cartOpen}
        items={cart}
        onClose={() => setCartOpen(false)}
        onRemove={removeFromCart}
        onQty={changeQty}
        onCursor={onCursor}
      />

      <SearchOverlay
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onQuickView={(p) => { setSearchOpen(false); setQuickView(p); }}
      />
    </div>
  );
}

/* ==================================== CSS ==================================== */

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap');

:root{
  --ink:#0B0B0C;
  --paper:#F3F2EE;
  --graphite:#151517;
  --graphite-2:#1D1D20;
  --fog:#96958C;
  --line: rgba(243,242,238,0.12);
  --signal:#3D5AFE;
}

.ks-root{
  background: var(--ink);
  color: var(--paper);
  font-family: 'Inter', system-ui, sans-serif;
  min-height: 100vh;
  position: relative;
  overflow-x: hidden;
}
.ks-root *{ box-sizing: border-box; }
.ks-root :focus-visible{ outline: 2px solid var(--signal); outline-offset: 2px; }

.ks-root:not(.ks-touch){ cursor: none; }
.ks-root:not(.ks-touch) a, .ks-root:not(.ks-touch) button, .ks-root:not(.ks-touch) input, .ks-root:not(.ks-touch) select{ cursor: none; }

.ks-hide-sm{ display: inline-flex; }
.ks-only-sm{ display: none; }
html{ scroll-behavior: smooth; }
.ks-reduced-motion{ scroll-behavior: auto; }

/* ---------- cursor (shoe) ---------- */
.kc-shoe, .kc-ring{ position: fixed; top:0; left:0; pointer-events:none; z-index: 9999; will-change: transform; }
.kc-shoe{ width:46px; height:24px; margin:-12px 0 0 -23px; transition: opacity .2s ease; }
.kc-shoe-svg{ width:100%; height:100%; filter: drop-shadow(0 3px 6px rgba(0,0,0,0.35)); }
.kc-shoe.kc-button, .kc-shoe.kc-view, .kc-shoe.kc-image{ opacity:0; }
.kc-ring{
  width:34px; height:34px; border-radius:50%; border:1.5px solid var(--paper);
  display:flex; align-items:center; justify-content:center; opacity:0; transform-origin:center;
  transition: width .25s cubic-bezier(.2,.8,.2,1), height .25s cubic-bezier(.2,.8,.2,1), border-color .25s, background .25s, opacity .2s;
}
.kc-ring.kc-button{ width:56px; height:56px; background: rgba(243,242,238,0.08); opacity:1; }
.kc-ring.kc-view{ width:96px; height:96px; background: var(--signal); border-color: var(--signal); opacity:1; }
.kc-ring.kc-image{ width:70px; height:70px; border-style:dashed; opacity:1; }
.kc-label{ font-family:'JetBrains Mono', monospace; font-size:11px; letter-spacing:.1em; color:var(--paper); opacity:1; font-weight:600; }
.kc-orbit{ width:100%; height:100%; animation: kcSpin 5.5s linear infinite; }
.kc-orbit text{ fill: var(--ink); font-family:'JetBrains Mono', monospace; font-size:8.5px; letter-spacing:2px; font-weight:600; }
@keyframes kcSpin{ to{ transform: rotate(360deg); } }

.ks-reduced-motion .kc-ring{ transition: none; }
.ks-reduced-motion .kc-orbit{ animation: none; }
.ks-reduced-motion .kc-shoe{ transition: none; }

/* Magnetic buttons: fast, tight easing so they read as pulled by the cursor,
   snapping back the moment the pointer leaves. */
.ks-magnetic{ transition: transform .2s cubic-bezier(.2,.8,.2,1); will-change: transform; }
.ks-reduced-motion .ks-magnetic{ transition: none; }

/* Scroll reveal */
.ks-reveal{ opacity:0; transform: translateY(28px); transition: opacity .7s cubic-bezier(.2,.8,.2,1), transform .7s cubic-bezier(.2,.8,.2,1); }
.ks-reveal.is-visible{ opacity:1; transform:none; }
.ks-reduced-motion .ks-reveal{ opacity:1; transform:none; transition:none; }

/* Hero entrance */
@keyframes heroIn{ from{ opacity:0; transform: translateY(22px); } to{ opacity:1; transform:none; } }
.ks-hero-in{ opacity:0; animation: heroIn .7s cubic-bezier(.2,.8,.2,1) forwards; }
.ks-hero-line{ display:inline-block; }
.ks-reduced-motion .ks-hero-in{ opacity:1; animation:none; }

/* Cart badge bounce */
@keyframes badgeBounce{ 0%{ transform: scale(1); } 40%{ transform: scale(1.45); } 100%{ transform: scale(1); } }
.ks-badge.is-bump{ animation: badgeBounce .42s cubic-bezier(.2,.8,.2,1); }
.ks-reduced-motion .ks-badge.is-bump{ animation:none; }

/* ---------- layout basics ---------- */
.ks-section{ max-width: 1280px; margin: 0 auto; padding: 96px 32px; }
.ks-eyebrow{
  display:block; font-family:'JetBrains Mono', monospace; font-size:11px; letter-spacing:.18em;
  text-transform:uppercase; color: var(--signal); margin-bottom:14px;
}
.ks-btn{
  display:inline-flex; align-items:center; justify-content:center; gap:8px;
  font-family:'Inter'; font-weight:600; font-size:13px; letter-spacing:.06em; text-transform:uppercase;
  padding: 16px 28px; border-radius: 2px; border:1px solid transparent; text-decoration:none; white-space:nowrap;
  transition: transform .25s cubic-bezier(.2,.8,.2,1), background .25s, color .25s, border-color .25s;
}
.ks-btn--primary{ background: var(--paper); color: var(--ink); }
.ks-btn--primary:hover{ transform: translateY(-2px); background: var(--signal); color:#fff; }
.ks-btn--ghost{ border-color: var(--line); color: var(--paper); background:transparent; }
.ks-btn--ghost:hover{ transform: translateY(-2px); border-color: var(--paper); }

/* ---------- navbar ---------- */
.ks-nav{
  position: sticky; top:0; z-index: 500; padding: 0 24px;
  background: transparent; border-bottom: 1px solid transparent;
  transition: background .35s, border-color .35s, backdrop-filter .35s;
}
.ks-nav--scrolled{
  background: rgba(11,11,12,0.72); backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px);
  border-bottom: 1px solid var(--line);
}
.ks-nav-inner{ max-width:1440px; margin:0 auto; height:76px; display:flex; align-items:center; justify-content:space-between; }
.ks-logo{
  display:flex; align-items:center; gap:8px; font-family:'Bebas Neue'; font-size:24px; letter-spacing:.08em;
  color: var(--paper); text-decoration:none;
}
.ks-logo-mark{ display:flex; color: var(--signal); }
.ks-nav-center{ display:flex; gap:36px; }
.ks-nav-link{ color: var(--fog); text-decoration:none; font-size:13px; letter-spacing:.03em; transition: color .2s; }
.ks-nav-link:hover{ color: var(--paper); }
.ks-nav-right{ display:flex; align-items:center; gap:6px; }
.ks-icon-btn{
  position:relative; width:40px; height:40px; display:flex; align-items:center; justify-content:center;
  background:transparent; border:none; color: var(--paper); border-radius: 2px; transition: background .2s;
}
.ks-icon-btn:hover{ background: rgba(243,242,238,0.08); }
.ks-badge{
  position:absolute; top:4px; right:4px; min-width:15px; height:15px; padding:0 3px; border-radius:8px;
  background: var(--signal); color:#fff; font-size:9px; font-weight:700; display:flex; align-items:center; justify-content:center;
}
.ks-mobile-menu{
  max-height:0; overflow:hidden; transition: max-height .35s ease;
  display:flex; flex-direction:column; border-top: 0px solid var(--line);
}
.ks-mobile-menu.is-open{ max-height: 420px; border-top-width:1px; padding: 8px 0 20px; }
.ks-mobile-link{ padding:14px 4px; color: var(--paper); text-decoration:none; font-family:'Bebas Neue'; font-size:22px; letter-spacing:.04em; border-bottom:1px solid var(--line); }
.ks-mobile-row{ display:flex; gap:24px; margin-top:14px; }
.ks-mobile-sub{ color: var(--fog); font-size:13px; text-decoration:none; }

/* ---------- hero ---------- */
.ks-hero{ position:relative; min-height: 92vh; display:flex; align-items:center; overflow:hidden; }
.ks-hero-glow{
  position:absolute; inset:-20% -10%; background: radial-gradient(circle at 70% 30%, rgba(61,90,254,0.22), transparent 55%);
  pointer-events:none;
}
.ks-hero-inner{
  max-width:1440px; margin:0 auto; width:100%; padding: 40px 32px;
  display:grid; grid-template-columns: 1.1fr 1fr; align-items:center; gap:24px; position:relative; z-index:1;
}
.ks-hero-title{
  font-family:'Bebas Neue'; font-size: clamp(64px, 11vw, 148px); line-height: 0.86; letter-spacing:.01em; margin: 18px 0 24px;
}
.ks-hero-sub{ max-width: 420px; color: var(--fog); font-size:15px; line-height:1.7; margin-bottom: 36px; }
.ks-hero-ctas{ display:flex; gap:14px; flex-wrap:wrap; }
.ks-hero-art{ display:flex; align-items:center; justify-content:center; will-change: transform; transition: transform .1s linear; }
.ks-hero-svg{ width: 100%; max-width: 620px; filter: drop-shadow(0 40px 60px rgba(0,0,0,0.5)); }
.ks-hero-scroll{
  position:absolute; bottom:28px; left:50%; transform:translateX(-50%);
  display:flex; flex-direction:column; align-items:center; gap:8px;
  font-family:'JetBrains Mono', monospace; font-size:10px; letter-spacing:.2em; color: var(--fog);
}
.ks-hero-scroll span{ width:1px; height:34px; background: linear-gradient(var(--fog), transparent); animation: scrollLine 1.8s infinite; }
@keyframes scrollLine{ 0%{ transform: scaleY(0); transform-origin: top; } 50%{ transform: scaleY(1); transform-origin: top; } 51%{ transform-origin: bottom; } 100%{ transform: scaleY(0); transform-origin: bottom; } }

/* ---------- marquee ---------- */
.ks-marquee{ border-top:1px solid var(--line); border-bottom:1px solid var(--line); overflow:hidden; padding: 22px 0; }
.ks-marquee-track{ display:flex; width: max-content; animation: marqueeScroll 22s linear infinite; }
.ks-reduced-motion .ks-marquee-track{ animation-play-state: paused; }
.ks-marquee-item{
  display:flex; align-items:center; gap:24px; font-family:'Bebas Neue'; font-size:34px; letter-spacing:.05em;
  color: transparent; -webkit-text-stroke: 1px var(--paper); padding-right:24px; white-space:nowrap;
}
.ks-marquee-dot{ color: var(--signal); -webkit-text-stroke: 0; font-size:14px; }
@keyframes marqueeScroll{ from{ transform: translateX(0); } to{ transform: translateX(-50%); } }

/* ---------- section head / filters ---------- */
.ks-section-head{ display:flex; align-items:flex-end; justify-content:space-between; margin-bottom: 28px; flex-wrap:wrap; gap:16px; }
.ks-section-title{ font-family:'Bebas Neue'; font-size: clamp(38px, 5vw, 58px); letter-spacing:.02em; }
.ks-filter-toggle{
  display:flex; align-items:center; gap:8px; background:transparent; border:1px solid var(--line); color:var(--paper);
  padding:10px 16px; border-radius:2px; font-size:12px; letter-spacing:.05em; text-transform:uppercase;
}
.ks-cats{ display:flex; gap:10px; margin-bottom:20px; flex-wrap:wrap; }
.ks-cat-pill{
  padding:9px 18px; border-radius:20px; border:1px solid var(--line); background:transparent; color:var(--fog);
  font-size:13px; transition: all .2s;
}
.ks-cat-pill.is-active{ background: var(--paper); color: var(--ink); border-color: var(--paper); }

.ks-filters{
  max-height:0; overflow:hidden; transition: max-height .4s ease, margin .4s ease, opacity .3s ease; opacity:0;
  display:grid; grid-template-columns: repeat(4,1fr); gap:24px;
}
.ks-filters.is-open{ max-height:220px; opacity:1; margin-bottom: 40px; padding-top:20px; border-top:1px solid var(--line); }
.ks-filter-group{ display:flex; flex-direction:column; gap:10px; }
.ks-filter-label{ font-family:'JetBrains Mono', monospace; font-size:10.5px; letter-spacing:.1em; text-transform:uppercase; color: var(--fog); }
.ks-chip-row{ display:flex; gap:8px; flex-wrap:wrap; }
.ks-chip{
  min-width:36px; padding:7px 10px; border-radius:2px; border:1px solid var(--line); background:transparent; color:var(--paper); font-size:12.5px;
}
.ks-chip.is-active{ background: var(--paper); color: var(--ink); border-color: var(--paper); }
.ks-color-chip{ width:26px; height:26px; border-radius:50%; border:2px solid transparent; box-shadow: 0 0 0 1px var(--line) inset; }
.ks-color-chip.is-active{ border-color: var(--signal); }
.ks-color-chip--lg{ width:32px; height:32px; }
.ks-range{ width:100%; accent-color: var(--signal); }
.ks-select-wrap{ position:relative; }
.ks-select{
  width:100%; appearance:none; background: var(--graphite); color:var(--paper); border:1px solid var(--line);
  padding:9px 30px 9px 12px; border-radius:2px; font-size:12.5px;
}
.ks-select-caret{ position:absolute; right:10px; top:50%; transform:translateY(-50%); pointer-events:none; color:var(--fog); }
.ks-empty{ padding: 60px 0; text-align:center; color: var(--fog); }

/* ---------- product grid / card ---------- */
.ks-grid{ display:grid; grid-template-columns: repeat(3, 1fr); gap: 28px; }
.ks-card{ display:flex; flex-direction:column; }
.ks-card-media{
  position:relative; aspect-ratio: 4/3.1; background: var(--graphite); border-radius:4px; overflow:hidden;
  display:flex; align-items:center; justify-content:center; transition: background .3s, transform .25s ease-out;
  transform-style: preserve-3d; will-change: transform;
}
.ks-card-media:hover{ background: var(--graphite-2); }
.ks-card-svg{ width:78%; transition: transform .5s cubic-bezier(.2,.8,.2,1); }
.ks-card-media:hover .ks-card-svg{ transform: scale(1.06) translateY(-4px); }
.ks-tag{
  position:absolute; top:14px; left:14px; background: var(--signal); color:#fff; font-family:'JetBrains Mono', monospace;
  font-size:10px; letter-spacing:.08em; padding:4px 8px; border-radius:2px; z-index:2;
}
.ks-wish{
  position:absolute; top:12px; right:12px; z-index:2; width:34px; height:34px; border-radius:50%;
  background: rgba(11,11,12,0.55); backdrop-filter: blur(6px); border:none; color: var(--paper);
  display:flex; align-items:center; justify-content:center; transition: color .2s, transform .2s;
}
.ks-wish.is-active{ color: var(--signal); }
.ks-wish:active{ transform: scale(1.2); }
.ks-quickadd{
  position:absolute; left:14px; right:14px; bottom:-46px; padding:12px; background: var(--paper); color:var(--ink);
  border:none; border-radius:2px; font-size:12px; letter-spacing:.05em; text-transform:uppercase; font-weight:700;
  transition: bottom .3s cubic-bezier(.2,.8,.2,1);
}
.ks-card-media:hover .ks-quickadd{ bottom:14px; }
.ks-card-info{ padding-top:16px; display:flex; flex-direction:column; gap:6px; }
.ks-card-row{ display:flex; justify-content:space-between; align-items:center; }
.ks-card-name{ font-size:15px; font-weight:600; }
.ks-card-price{ font-family:'JetBrains Mono', monospace; font-size:13px; color: var(--paper); }
.ks-card-cat{ font-size:12px; color: var(--fog); }
.ks-swatches{ display:flex; gap:5px; }
.ks-swatch{ width:12px; height:12px; border-radius:50%; box-shadow: 0 0 0 1px var(--line); }

/* ---------- features ---------- */
.ks-features{ display:grid; grid-template-columns: repeat(3,1fr); gap:32px; border-top:1px solid var(--line); }
.ks-feature{ padding-top:32px; }
.ks-feature-label{ font-family:'JetBrains Mono', monospace; font-size:10.5px; letter-spacing:.14em; text-transform:uppercase; color:var(--signal); }
.ks-feature-title{ font-family:'Bebas Neue'; font-size:28px; letter-spacing:.02em; margin:12px 0 10px; }
.ks-feature-copy{ color: var(--fog); font-size:14px; line-height:1.7; max-width:320px; }

/* ---------- quick view modal ---------- */
.ks-overlay{
  position:fixed; inset:0; background: rgba(11,11,12,0.78); backdrop-filter: blur(6px); z-index: 800;
  display:flex; align-items:center; justify-content:center; padding: 24px; animation: fadeIn .25s ease;
}
@keyframes fadeIn{ from{ opacity:0; } to{ opacity:1; } }
.ks-modal{
  width:100%; max-width: 920px; max-height: 88vh; overflow:auto; background: var(--graphite);
  border:1px solid var(--line); border-radius:6px; display:grid; grid-template-columns: 1fr 1fr; position:relative;
  animation: modalIn .3s cubic-bezier(.2,.8,.2,1);
}
@keyframes modalIn{ from{ opacity:0; transform: translateY(16px) scale(.98); } to{ opacity:1; transform:none; } }
.ks-modal-close{
  position:absolute; top:16px; right:16px; z-index:3; width:36px; height:36px; border-radius:50%;
  background: rgba(11,11,12,0.5); border:none; color:var(--paper); display:flex; align-items:center; justify-content:center;
}
.ks-modal-gallery{ background: var(--ink); display:flex; align-items:center; justify-content:center; padding: 40px; position:relative; }
.ks-modal-svg{ width:100%; max-width:380px; }
.ks-modal-body{ padding: 40px 36px; display:flex; flex-direction:column; gap:6px; }
.ks-modal-title{ font-family:'Bebas Neue'; font-size:36px; letter-spacing:.02em; }
.ks-modal-price{ font-family:'JetBrains Mono', monospace; font-size:18px; margin-bottom:6px; }
.ks-modal-desc{ color: var(--fog); font-size:14px; line-height:1.7; margin-bottom: 18px; }
.ks-modal-field{ margin-bottom:20px; }
.ks-modal-field-head{ display:flex; justify-content:space-between; align-items:center; margin-bottom:10px; }
.ks-size-guide{ background:none; border:none; color:var(--fog); font-size:11.5px; text-decoration:underline; }
.ks-size-grid{ display:grid; grid-template-columns: repeat(6, 1fr); gap:8px; }
.ks-size-btn{ padding:10px 0; border:1px solid var(--line); background:transparent; color:var(--paper); border-radius:2px; font-size:13px; }
.ks-size-btn.is-active{ background: var(--paper); color: var(--ink); border-color: var(--paper); }
.ks-error{ display:block; color:#FF6B5E; font-size:12px; margin-top:8px; }
.ks-modal-qty-row{ display:flex; align-items:center; justify-content:space-between; }
.ks-qty{ display:flex; align-items:center; gap:14px; border:1px solid var(--line); border-radius:2px; padding:8px 14px; }
.ks-qty button{ background:none; border:none; color:var(--paper); display:flex; }
.ks-qty--sm{ padding:4px 8px; gap:8px; }
.ks-modal-add{ width:100%; margin-top:8px; }
.ks-modal-meta{ margin-top:24px; border-top:1px solid var(--line); }
.ks-modal-meta details{ border-bottom:1px solid var(--line); padding:14px 0; }
.ks-modal-meta summary{ cursor:pointer; font-size:13px; font-weight:600; }
.ks-modal-meta p{ color:var(--fog); font-size:13px; margin-top:10px; line-height:1.6; }

/* ---------- cart drawer ---------- */
.ks-scrim{ position:fixed; inset:0; background: rgba(11,11,12,0.6); backdrop-filter: blur(4px); z-index:700; opacity:0; pointer-events:none; transition: opacity .3s; }
.ks-scrim.is-open{ opacity:1; pointer-events:auto; }
.ks-cart{
  position:fixed; top:0; right:0; bottom:0; width: min(420px, 100vw); background: var(--graphite); z-index:750;
  transform: translateX(100%); transition: transform .4s cubic-bezier(.2,.8,.2,1); display:flex; flex-direction:column;
  border-left: 1px solid var(--line);
}
.ks-cart.is-open{ transform: translateX(0); }
.ks-cart-head{ display:flex; justify-content:space-between; align-items:center; padding:22px 22px 18px; border-bottom:1px solid var(--line); }
.ks-cart-head h2{ font-family:'Bebas Neue'; font-size:24px; letter-spacing:.02em; }
.ks-cart-empty{ flex:1; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:14px; color:var(--fog); }
.ks-cart-items{ flex:1; overflow-y:auto; padding: 10px 22px; }
.ks-cart-item{ display:flex; gap:14px; padding: 16px 0; border-bottom:1px solid var(--line); animation: itemIn .3s ease; }
@keyframes itemIn{ from{ opacity:0; transform: translateX(12px); } to{ opacity:1; transform:none; } }
.ks-cart-item-art{ width:84px; height:64px; background: var(--ink); border-radius:4px; flex-shrink:0; display:flex; align-items:center; justify-content:center; }
.ks-cart-svg{ width:90%; }
.ks-cart-item-info{ flex:1; display:flex; flex-direction:column; gap:6px; min-width:0; }
.ks-cart-item-row{ display:flex; justify-content:space-between; align-items:center; }
.ks-cart-item-name{ font-size:13.5px; font-weight:600; }
.ks-cart-item-meta{ font-size:11.5px; color:var(--fog); }
.ks-cart-item-price{ font-family:'JetBrains Mono', monospace; font-size:12.5px; }
.ks-cart-remove{ background:none; border:none; color:var(--fog); }
.ks-cart-summary{ padding: 18px 22px 26px; border-top:1px solid var(--line); }
.ks-cart-line{ display:flex; justify-content:space-between; font-size:13px; color:var(--fog); margin-bottom:8px; }
.ks-cart-total{ color:var(--paper); font-weight:700; font-size:15px; margin-top:10px; }
.ks-cart-checkout{ width:100%; margin-top:16px; }

/* ---------- search overlay ---------- */
.ks-search-overlay{
  position:fixed; inset:0; z-index: 900; background: rgba(11,11,12,0.96); backdrop-filter: blur(10px);
  opacity:0; pointer-events:none; transition: opacity .3s ease; display:flex; flex-direction:column; padding: 90px 24px 40px;
}
.ks-search-overlay.is-open{ opacity:1; pointer-events:auto; }
.ks-search-top{ max-width:760px; margin:0 auto; width:100%; display:flex; align-items:center; gap:16px; border-bottom:1px solid var(--line); padding-bottom:18px; }
.ks-search-input{ flex:1; background:none; border:none; color:var(--paper); font-family:'Bebas Neue'; font-size:32px; letter-spacing:.02em; }
.ks-search-input::placeholder{ color: var(--fog); }
.ks-search-results{ max-width:760px; margin:24px auto 0; width:100%; overflow-y:auto; flex:1; }
.ks-search-empty{ color: var(--fog); padding-top: 20px; }
.ks-search-result{
  width:100%; display:flex; align-items:center; gap:16px; background:none; border:none; border-bottom:1px solid var(--line);
  padding: 14px 4px; color: var(--paper); text-align:left;
}
.ks-search-result-art{ width:70px; height:52px; background: var(--graphite); border-radius:4px; display:flex; align-items:center; justify-content:center; flex-shrink:0; }
.ks-search-result-art svg{ width:85%; }
.ks-search-result-info{ flex:1; display:flex; flex-direction:column; gap:4px; }
.ks-search-result-name{ font-size:14px; font-weight:600; }
.ks-search-result-cat{ font-size:11.5px; color:var(--fog); }
.ks-search-result-price{ font-family:'JetBrains Mono', monospace; font-size:13px; }
.ks-search-suggest{ display:flex; flex-direction:column; gap:12px; }

/* ---------- footer ---------- */
.ks-footer{ border-top:1px solid var(--line); background: var(--graphite); }
.ks-footer-top{ max-width:1280px; margin:0 auto; padding: 72px 32px; display:grid; grid-template-columns: 1.4fr 0.8fr 0.8fr 0.8fr 1.2fr; gap:32px; }
.ks-footer-brand{ display:flex; flex-direction:column; gap:14px; }
.ks-logo--footer{ font-size:22px; }
.ks-footer-tag{ color: var(--fog); font-size:13px; max-width:220px; line-height:1.6; }
.ks-social{ display:flex; gap:16px; margin-top:6px; }
.ks-social a{ color: var(--fog); font-size:12.5px; text-decoration:none; }
.ks-social a:hover{ color: var(--paper); }
.ks-footer-col h4{ font-family:'JetBrains Mono', monospace; font-size:11px; letter-spacing:.1em; text-transform:uppercase; color:var(--fog); margin-bottom:16px; }
.ks-footer-col ul{ list-style:none; padding:0; margin:0; display:flex; flex-direction:column; gap:10px; }
.ks-footer-col a{ color: var(--paper); text-decoration:none; font-size:13.5px; opacity:.85; }
.ks-footer-col a:hover{ opacity:1; }
.ks-footer-news p{ color: var(--fog); font-size:12.5px; line-height:1.6; margin: 0 0 14px; }
.ks-news-form{ display:flex; border:1px solid var(--line); border-radius:2px; overflow:hidden; }
.ks-news-form input{ flex:1; background:none; border:none; padding:12px; color:var(--paper); font-size:12.5px; }
.ks-news-form button{ background: var(--paper); border:none; color:var(--ink); padding: 0 16px; display:flex; align-items:center; }
.ks-news-success{ color: var(--signal); font-size:13px; display:flex; align-items:center; gap:6px; }
.ks-footer-bottom{ border-top:1px solid var(--line); padding: 20px 32px; max-width:1280px; margin:0 auto; color: var(--fog); font-size:11.5px; }

/* ---------- responsive ---------- */
@media (max-width: 1024px){
  .ks-hero-inner{ grid-template-columns: 1fr; text-align:center; }
  .ks-hero-copy{ order:2; display:flex; flex-direction:column; align-items:center; }
  .ks-hero-art{ order:1; }
  .ks-hero-ctas{ justify-content:center; }
  .ks-grid{ grid-template-columns: repeat(2,1fr); }
  .ks-features{ grid-template-columns: 1fr; gap:20px; }
  .ks-filters{ grid-template-columns: repeat(2,1fr); }
  .ks-footer-top{ grid-template-columns: repeat(2,1fr); }
}
@media (max-width: 720px){
  .ks-nav-center{ display:none; }
  .ks-hide-sm{ display:none; }
  .ks-only-sm{ display:flex; }
  .ks-grid{ grid-template-columns: 1fr; }
  .ks-filters{ grid-template-columns: 1fr; }
  .ks-modal{ grid-template-columns: 1fr; }
  .ks-modal-gallery{ padding: 28px; }
  .ks-footer-top{ grid-template-columns: 1fr; padding: 56px 24px; }
  .ks-hero{ min-height: 86vh; }
  .ks-section{ padding: 64px 20px; }
  .ks-root:not(.ks-touch){ cursor: auto; }
}

/* touch: never hide native cursor, never render custom cursor */
.ks-touch, .ks-touch *{ cursor: auto !important; }
`;
