# STRIDE — Interactive 3D Running Injury & Rehab Lab

An interactive 3D anatomical diagnostics and evidence-based rehabilitation web application built specifically for runners. Hover over any limb for a localized cursor X-ray spotlight revealing real muscles and bones, click any painful spot to match symptoms, uncover root-cause muscle weaknesses, and follow peer-reviewed day-by-day recovery schedules.

## Key Features

- **360° Standing 3D Male Anatomy & Cursor X-Ray Lens:** Built with React Three Fiber, Three.js, and custom GLSL Fresnel spotlight shaders over BodyParts3D anatomical musculature (`177` muscles/tendons) and skeletal bones (`200+` bones).
- **Direct-Spot Pain Identification:** Hover anywhere for live anatomical readout (`Cursor X-Ray`, `Full X-Ray`, and `Skeleton` modes) and click any spot on the runner to auto-identify the region and candidate conditions.
- **Muscle-Weakness & Kinetic-Chain Analysis:** Explains *why* each injury occurs using the Load vs. Capacity model and highlights under-conditioned proximal/distal stabilizers in 3D amber (e.g., *Gluteus Medius* driving Patellofemoral Pain or ITBS).
- **Evidence-Based Exercise Protocols & Visuals:** Multi-phase day/week rehabilitation programs (`4–12 weeks`) grounded in *JOSPT*, *BJSM*, *The BMJ*, and *Sports Medicine* guidelines, paired with posture demonstration illustrations and pain-monitoring rules (Silbernagel `≤ 5/10 VAS & 24h` vs. Warden `0/10` bone stress rules).
- **Personal Daily Recovery Log:** Track daily exercises, morning VAS pain scores, session notes, and JSON export persisted in browser `localStorage`.

## Tech Stack

- **Framework:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4
- **3D & Shaders:** Three.js, `@react-three/fiber`, `@react-three/drei`, custom GLSL X-ray lens shaders
- **Motion:** `motion` (interruptible springs, shared-element segmented controls, `prefers-reduced-motion` support)

## Getting Started

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Clinical & Asset Attribution

- **Clinical Research:** Synthesized from peer-reviewed literature documented in [docs/phase1-clinical-research.md](docs/phase1-clinical-research.md). Educational and personal training use only — not a substitute for professional medical diagnosis.
- **3D Anatomy Models:** BodyParts3D, © The Database Center for Life Science, licensed under [CC BY-SA 2.1 Japan](https://creativecommons.org/licenses/by-sa/2.1/jp/deed.en) (curated GLB assets via OrganUI; see [public/models/ATTRIBUTION.md](public/models/ATTRIBUTION.md)).
