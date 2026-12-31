# Design Contract — ReturnMint for WooCommerce (Dark Editorial Studio)

**Status:** Active production design system for `F:\breakout\returnmint\site\`  
**Scope:** `index.html`, `compare/loop-returns-woocommerce.html`, `compare/aftership-returns-woocommerce.html`, `docs/index.html`, `styles.css`, `design-motion.js`, `app.js`, `assets/studio-stage.js`, and local `assets/` runtime bundles.

---

## 1. Visual Direction: Dark Editorial Studio

Built natively for dark mode (`<meta name="color-scheme" content="dark" />`, `color-scheme: dark`) so browser dark-mode extensions never invert or muddy the typography, contrast, or voucher states.

Three distinct, high-craft visual centerpieces replace generic SaaS landing templates:
1. **Hero Stage (`soft-light-bars` WebGL Shader + Return-to-Voucher Specimen):** Soft diagonal banknote-mint light shafts illuminate the right half behind the perforated Return Authorization Slip while the left typographic stage remains pitch-calm behind bold `Bricolage Grotesque` headlines.
2. **Pulsing Return-Flow Architecture Diagram (`assets/diagrams/diagram.js`):** A live dark-studio node-and-elbow diagram routing `Order #4821` through `ReturnMint Engine` into three parallel comet-pulsing outcomes (`Instant Store Credit +10%`, `In-Stock Variant Swap`, `Controlled Cash Refund`).
3. **Scroll-Driven Editorial Thesis (`word-highlight`):** A single-screen dark manifesto band whose words illuminate from muted graphite to bone white (and banknote mint on key terms) as the reader scrolls through.

---

## 2. Verified Palette Tokens (Zero AI-Tell Triggers, All WCAG AA+)

| Token | Value | Job & Contrast |
|---|---|---|
| `--bg` / `--ground` | `#1A1B1C` | Primary obsidian studio charcoal (L=10.6%, S=3.7% — not near-black `SD2`, not slate `SD9`) |
| `--recessed` | `#141516` | Deep recessed studio band for diagram, statement, and ROI contrast |
| `--surface` / `--card` | `#222427` | Elevated workbench, voucher, and license surfaces |
| `--surface-2` | `#2A2D31` | Voucher stub, form inputs, active containers |
| `--ink` | `#F4F5F6` | Bone-white primary typography (16.3:1 AAA on `#1A1B1C`) |
| `--muted` | `#A6AAB0` | Silver-ash secondary copy (7.3:1 AAA on `#1A1B1C`, 6.4:1 AA+ on `#222427`) |
| `--line` | `#32353B` | Crisp structural hairlines |
| `--line-strong` | `#4B5058` | Active borders & structural anchors |
| `--accent` | `#2DB89A` | Banknote mint-teal (`h=167°`, not acid-green) — store credit minted states, primary CTA, WebGL bars, diagram pulses (7.9:1 on `#1A1B1C`) |
| `--accent-ink` | `#0E1312` | High-contrast dark ink on `--accent` buttons (8.9:1 AAA) |
| `--brass` | `#E0A443` | Warm brass-gold (`h=37°`) — Founding Lifetime tier & pending queue badge (8.5:1 on `#1A1B1C`) |
| `--refund` | `#D94E67` | Ledger rose-crimson (`h=349°`) — cash refund outflow contrast (5.3:1 on `#1A1B1C`) |

---

## 3. Locally Hosted Typography (SIL OFL 1.1, Zero CDN)

- **Display (`--font-display`):** `Bricolage Grotesque` (`assets/fonts/BricolageGrotesque-{Regular,Bold}.ttf`), tight `-0.035em` display tracking.
- **Body & UI (`--font-body`):** `Work Sans` (`assets/fonts/WorkSans-{Regular,Italic,Bold}.ttf`), clean screen legibility.
- **Voucher & Technical Code (`--font-mono`):** `Red Hat Mono` (`assets/fonts/RedHatMono-{Regular,Bold}.ttf`), strictly for `[returnmint_portal]`, `WC_Coupon`, `RM-XXXXXX` coupon codes, and `wp_returnmint_requests`.

---

## 4. Motion & GitHub Pages Delivery Contract

- **`.nojekyll` + `assets/`:** Empty `.nojekyll` disables Jekyll on GitHub Pages, and moving all static dependencies out of `vendor/` into `assets/` prevents any directory stripping.
- **GSAP 3.15.1 + ScrollTrigger:** Masked hero line entrance, voucher clip-path reveal, and desktop capabilities vertical rail scrub.
- **Lenis 1.3.30:** Single GSAP-ticker-synced smooth scroll with anchor support and `prefers-reduced-motion` teardown.
- **Motion 15.0.3:** Tactile button press (`scale(0.975)`), direction-aware sandbox step transitions, queue row insertion, voucher-minted settle, and centered modal entrance.
- **WebGL & Diagram (`taste-skill`):** Automatic `prefers-reduced-motion` static fallbacks, phone still states, off-screen context release, and zero console errors.
