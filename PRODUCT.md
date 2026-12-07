# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Distance runners, recreational runners, and coaches experiencing lower-limb overuse pain who want to identify the anatomical source, understand upstream muscle weaknesses across the kinetic chain, and follow a structured daily rehabilitation plan.

## Product Purpose

Turn peer-reviewed sports-medicine clinical practice guidelines into an interactive 3D anatomical explorer, symptom matcher, and personal daily rehab tracker.

## Positioning

Begins with a high-clarity 3D standing male body surface before peeling cleanly into distinct anatomical muscle/tendon tissues, full X-ray transparency, and an aligned skeleton in one unified coordinate space—framing the hip-to-knee kinetic chain rather than isolating cropped joints.

## Operating Context

Used on desktop/laptop browsers and mobile phones to inspect pain zones, distinguish overlapping conditions (e.g., PFPS vs. Patellar Tendinopathy, MTSS vs. Bone Stress Injury), log daily 24-hour VAS pain scores, and check off prescribed exercises.

## Capabilities and Constraints

- Interactive 3D viewer with 4 anatomical layers (`Body`, `Muscle`, `X-Ray`, `Skeleton`) and camera framing presets (`Front`, `Back`, `Left`, `Right`), without cursor-driven X-ray on hover.
- Unified BodyParts3D coordinate space across `body.glb`, `muscles.glb`, and `skeleton.glb`.
- Full clinical dataset, symptom matcher, red-flag medical screening modal, peer-reviewed citations, local routine persistence with JSON export, and reduced-motion/keyboard focus handling.
- Strict semantic color discipline: one blue for actions, red only for injured tissue/red flags, amber only for weak-link stabilizers, and neutrals for everything else.

## Brand Commitments

- Name: STRIDE
- Body copy minimum 14–16px (`Public Sans` + `Barlow` headings), three text tones, and `JetBrains Mono` strictly for numbers.
- All 15 exercises use one unified photorealistic studio render visual language.

## Evidence on Hand

- `src/data/injuries.ts`: 10 evidence-based running injury profiles with peer-reviewed citations (`JOSPT`, `BJSM`, `Scand J Med Sci Sports`, `Am J Sports Med`, `BMJ`, `MSSE`).
- `src/data/exercises.ts` and `public/exercises/*.jpg`: 15 exercise definitions with unified studio demonstration renders.
- `public/models/body.glb`, `public/models/muscles.glb`, `public/models/skeleton.glb`: BodyParts3D 3.0 models aligned in one unified coordinate space.
