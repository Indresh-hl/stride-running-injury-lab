# Website Architecture, Sections & Phase-by-Phase Build Blueprint

> **Goal:** A premium, interactive 3D web application for runners that turns clinical sports-medicine research into an intuitive visual diagnostic and daily personal rehab system.

---

## 1. End-to-End User Flow

1. **Interactive 3D Standing Male Body (Hero Viewport)**
   - Full-height interactive 3D canvas featuring a standing, athletic male anatomical figure.
   - Smooth 360° orbit rotation, pinch/scroll zoom, and quick camera presets (`Front`, `Back`, `Left Side`, `Right Side`, `Lower Body Zoom`).
2. **Pain-Zone Selection → X-Ray Muscle Vision**
   - Clicking any anatomical zone (Knee, Shin, Calf, Achilles, Foot/Heel, Lateral Hip, Posterior Thigh) smoothly focuses the camera on that zone and activates **X-Ray Mode**:
     - Outer skin becomes translucent/wireframe-glowing.
     - Underlying **muscles, tendons, ligaments, and bone landmarks** illuminate cleanly so the user can see *exact* tissues beneath the skin.
   - Hovering/clicking an illuminated muscle or tendon highlights it and opens the right-hand **Clinical Diagnostic Drawer**.
3. **Symptom & Pain-Name Matcher (Step 1 of Drawer)**
   - Lists the candidate conditions for the selected structure (e.g., clicking Front Knee shows *Patellofemoral Pain Syndrome* vs. *Patellar Tendinopathy*).
   - Interactive quick-check questions ("Pain worse going downstairs?", "Warms up during run?", "Pinpoint bone tenderness?") highlight the best-matching condition and surface **Medical Red Flags** immediately if present.
4. **Why It Happened & Muscle Weakness Section (Step 2 of Drawer / Dedicated Tab)**
   - **Load vs. Capacity Explanation:** Visual breakdown of why the tissue overloaded.
   - **Muscle Weakness & Kinetic-Chain Spotlight:** Explicitly highlights *which muscles are weak or under-conditioned* (even if distant from the pain site—e.g., *Gluteus Medius* weakness highlighted in 3D when diagnosing *Runner's Knee* or *ITBS*).
   - **Biomechanical Risk Factors:** Overstriding/low cadence, downhill volume, shoe-drop changes, cross-over gait.
5. **Rehabilitation Protocol, Exercise Images & Timeline (Step 3 of Drawer / Full View)**
   - Displays a structured multi-phase program (e.g., **Phase 1: Days 1–14**, **Phase 2: Days 15–42**, **Phase 3: Days 43–84**).
   - Each exercise card displays:
     - **Clean Step-by-Step Visual Demonstration Image** (start/end posture cues)
     - **Exact Dosage:** Sets × Reps, Tempo (e.g., `3s up / 3s down`), Frequency (`3×/week` or `Every 2nd day`), Total Days/Weeks
     - **Pain-Monitoring Rule Badge:** Silbernagel `≤ 5/10 VAS & 24h baseline` vs. Bone Stress `0/10 Strict`
     - **Form Cues & Common Mistakes**
   - **Citations Drawer:** Direct links to the peer-reviewed *JOSPT*, *BJSM*, and *Sports Medicine* papers.
6. **Personal Routine & Daily Tracker (Dedicated Tab / Mode)**
   - Lets you select your active injury (or multiple preventive weak-spot routines), generates your **Today's Checklist** based on your start date (`Day X of Y`), logs completed sets/reps + morning pain score (`0–10`), and saves progress automatically in browser storage (with JSON export/import backup).

---

## 2. Recommended Tech Stack & Visual Direction

- **Framework:** Next.js (App Router) + TypeScript + Tailwind CSS (clean modular architecture, fast local & deployed performance).
- **3D Engine:** Three.js via `@react-three/fiber` + `@react-three/drei` (orbit controls, camera tweening, custom Fresnel X-ray skin shader + anatomically layered muscle/tendon/bone meshes).
- **Aesthetic ("Clinical X-Ray Lab"):**
  - Deep slate/obsidian backdrop (`#070B12` → `#0D1420`) so X-ray cyan (`#38BDF8`) and targeted muscle/pain highlights (`#F43F5E` pain / `#10B981` rehab-active / `#F59E0B` weak-link stabilizer) pop with high contrast.
  - Crisp medical typography (`Inter` / `Plus Jakarta Sans` + `JetBrains Mono` for sets/reps/days/VAS metrics).
  - Accessible, responsive layout (3D viewer on left/center, diagnostic & rehab panel on right; stacked cleanly on mobile).

---

## 3. Remaining Build Phases (Phases 2–5)

| Phase | Scope | Output |
| :--- | :--- | :--- |
| **Phase 2: App Setup, Data Schema & UI Architecture** | Initialize Next.js + Three.js project, build strongly typed TypeScript dataset from Phase 1 (`injuries.ts`, `exercises.ts`, `anatomyRegions.ts`), and implement the layout shell & design tokens | Runnable app skeleton with full clinical database |
| **Phase 3: 3D Standing Male Body & X-Ray Muscle Engine** | Build the 3D standing male figure with anatomically mapped clickable regions, custom Fresnel X-ray skin-fade shader, illuminated muscle/tendon/bone layers, and kinetic-chain weak-muscle highlighter | Full 360° interactive 3D + X-ray explorer |
| **Phase 4: Symptom Matcher, Weakness Analyzer & Exercise Illustrations** | Implement the interactive symptom matcher, red-flag safety modal, weakness/biomechanics visualizer, and generate consistent high-clarity exercise demonstration images for every rehab movement | Complete diagnostic-to-rehab experience |
| **Phase 5: Personal Routine Tracker & Verification** | Build the daily routine scheduler (`Day 1..N`), VAS morning pain log, local persistence + export/import, and run full TypeScript/build + interactive browser verification | Production-ready personal & public web app |
