# Phase 1: Peer-Reviewed Clinical & Anatomical Research Dossier for Running Injuries

> **Purpose:** This document serves as the evidence-based medical and biomechanical foundation for the interactive 3D Running Injury & Rehabilitation web application. Every condition, muscle-weakness link, pain-monitoring rule, and day/week exercise dosage is grounded in peer-reviewed sports medicine literature and Clinical Practice Guidelines (CPGs).

---

## 1. Core Etiology: Why Running Injuries Happen (Load vs. Weakness & Capacity)

Running injuries are overwhelmingly **overuse injuries** rather than single traumatic accidents. Modern sports science explains them through the interaction between **cumulative mechanical load** and **muscle/tissue capacity**:

1. **Load vs. Capacity Framework — Bertelsen et al. (2017)**  
   * *Citation:* Bertelsen ML, Hulme A, Petersen J, Brund RK, Sørensen H, Finch CF, Parner ET, Nielsen RO. "A framework for the etiology of running-related injuries." *Scandinavian Journal of Medicine & Science in Sports*, 2017; 27(11):1170–1180. DOI: `10.1111/sms.12883`.
   * *Key Mechanism:* An injury occurs when cumulative running load exceeds a structure's tolerance. Crucially, **muscle fatigue during a run reduces that structural capacity in real time**, shifting stress onto passive tissues (tendons, cartilage, fascia, and bone).
2. **Proximal Muscle Weakness & Kinetic-Chain Compensation — Ireland et al. (2003)**  
   * *Citation:* Ireland ML, Willson JD, Ballantyne BT, Davis IM. "Hip strength in females with and without patellofemoral pain." *Journal of Orthopaedic & Sports Physical Therapy (JOSPT)*, 2003.
   * *Key Mechanism:* Weak proximal stabilizers—especially **hip abductors (gluteus medius/minimus)** and **hip external rotators** (20%–36% weaker in studied PFP groups vs. pain-free controls)—allow contralateral pelvic drop, excessive femoral adduction, and internal rotation during single-leg stance. Pain shows up at the knee, shin, or foot, even though the primary strength deficit is at the hip.
3. **Epidemiology of Most Common Running Injuries — Lopes et al. (2012)**  
   * *Citation:* Lopes AD, Hespanhol Júnior LC, Yeung SS, Costa LO. "What are the main running-related musculoskeletal injuries? A systematic review." *Sports Medicine*, 2012.
   * *Key Finding:* The **knee** is the #1 anatomical site of running injury in general runners, followed by the **lower leg, ankle, and foot**. Top specific diagnoses include **Medial Tibial Stress Syndrome (MTSS)**, **Achilles Tendinopathy**, **Plantar Fasciitis**, **Patellofemoral Pain Syndrome (PFPS)**, and **Iliotibial Band Syndrome (ITBS)**.

---

## 2. Universal Safety, Pain-Monitoring & Return-to-Run Rules

The application must enforce two distinct safety models depending on whether the tissue is a **tendon/muscle** or a **bone**:

### A. Tendon & Soft-Tissue Rule: Silbernagel Pain-Monitoring Model (2007)
* *Citation:* Silbernagel KG, Thomeé R, Eriksson BI, Karlsson J. "Continued sports activity, using a pain-monitoring model, during rehabilitation in patients with Achilles tendinopathy: a randomized controlled study." *American Journal of Sports Medicine*, 2007.
* **During Exercise / Running:** Discomfort is acceptable up to **≤ 5/10 on a 0–10 VAS** (and many clinical protocols target **≤ 3/10** for early stages).
* **24-Hour Morning Check:** Any post-session stiffness or soreness **must return to baseline within 24 hours** (by the next morning).
* **Weekly Trend:** Baseline pain must **not** worsen week over week. If 24-hour pain spikes, drop one phase or reduce load by 20%–30%.

### B. Bone Stress Injury (BSI) Rule: Warden et al. (2014 / 2021)
* *Citation:* Warden SJ, Davis IS, Fredericson M (2014) & Warden SJ, Edwards WB, Willy RW (2021), *JOSPT*.
* **Zero-Pain Rule (0/10):** Unlike tendinopathy, **suspected bone stress injuries allow ZERO (0/10) focal bone pain** during, immediately after, and the day following impact activity.
* **Bone Remodeling Biology:** Osteoclast resorption takes ~**4 weeks** before new bone formation catches up; loading too early risks progression to a complete stress fracture.
* **Spacing:** When cleared to resume impact, sessions must be spaced **at least 48 hours apart** (non-consecutive days).

### C. Gait & Cadence Load Reduction: Heiderscheit et al. (2011)
* *Citation:* Heiderscheit BC, Chumanov ES, Michalski MP, Wille CM, Ryan MB. "Effects of step rate manipulation on joint mechanics during running." *Medicine & Science in Sports & Exercise*, 2011; 43(2):296–302. PMID: `20581720`.
* **Evidence:** Increasing step rate (cadence) by **+5% to +10%** above preferred cadence significantly reduces mechanical energy absorption at the knee and hip, decreases vertical oscillation and braking impulse, and reduces peak hip adduction/internal rotation moments.

---

## 3. 3D Male Body Taxonomy (Click Zone → X-Ray Muscle/Tissue Map)

| 3D Click Zone | X-Ray Deep Structures Exposed | Mapped Running Conditions |
| :--- | :--- | :--- |
| **Anterior & Peripatellar Knee** | Patella, Quadriceps Tendon, Patellar Tendon, Vastus Medialis/Lateralis | 1. Patellofemoral Pain Syndrome (PFPS)<br>2. Patellar Tendinopathy |
| **Lateral Knee & Outer Thigh** | Iliotibial Tract (IT Band), Tensor Fasciae Latae (TFL), Lateral Femoral Epicondyle, Gluteus Medius | 3. Iliotibial Band Syndrome (ITBS) |
| **Anterior / Medial Shin** | Tibia (posteromedial border & anterior cortex), Tibialis Anterior, Tibialis Posterior, Soleus | 4. Medial Tibial Stress Syndrome (MTSS)<br>5. Tibial Bone Stress Injury *(Red-Flag Differential)* |
| **Posterior Lower Leg (Calf & Heel Cord)** | Gastrocnemius (medial/lateral heads), Soleus, Achilles Tendon, Calcaneus | 6. Achilles Tendinopathy (Midportion & Insertional)<br>7. Calf Muscle Strain (Soleus / Gastrocnemius) |
| **Plantar Foot & Medial/Lateral Ankle** | Plantar Fascia, Flexor Digitorum Brevis, Tibialis Posterior Tendon, Peroneus Longus/Brevis | 8. Plantar Fasciopathy (Plantar Fasciitis)<br>9. Posterior Tibial / Peroneal Tendinopathy |
| **Lateral Hip & Glutes** | Gluteus Medius, Gluteus Minimus, Gluteus Maximus, Greater Trochanter | 10. Gluteal Tendinopathy (GTPS) |
| **Posterior Thigh (Ischial Tuberosity → Hamstring)** | Biceps Femoris, Semitendinosus, Semimembranosus, Ischial Tuberosity | 11. Proximal Hamstring Tendinopathy (PHT) & Hamstring Strain |

---

## 4. Detailed Clinical Injury Profiles & Exact Rehab Protocols

---

### Condition 1: Patellofemoral Pain Syndrome (PFPS / "Runner's Knee")
* **3D Zone:** Anterior / Peripatellar Knee (around or behind the kneecap).
* **Symptoms & Differential Clues:**
  * Diffuse, aching pain behind or around the patella (often hard to point to with one finger — "moviegoer's sign").
  * Triggered by **running downhill**, **stairs (especially descending)**, squatting, and prolonged sitting with bent knees.
* **Red Flags (Stop & See Physician):** Knee locking/catching, true joint instability/giving way, visible joint effusion/swelling, or acute traumatic pop.
* **Why It Happened & Muscle Weakness Link:**
  * **Primary Deficits:** Weakness in **gluteus medius** (hip abduction) and **gluteus maximus** (hip external rotation/extension), combined with **quadriceps** weakness/fatigue (Ireland et al., 2003; Willy et al., 2019).
  * **Biomechanics:** Weak hip stabilizers allow the femur to adduct and internally rotate during stance, increasing lateral patellofemoral joint contact stress. Overstriding (low cadence) amplifies knee energy absorption (Heiderscheit et al., 2011).
* **Certified References:**
  * Willy RW et al. (2019), *JOSPT Clinical Practice Guidelines: Patellofemoral Pain*, 49(9):CPG1–CPG95.
  * Ireland ML et al. (2003), *JOSPT*; Heiderscheit BC et al. (2011), *Med Sci Sports Exerc*.
* **Rehab & Strengthening Protocol (6–8 Weeks / 42–56 Days):**
  * **Days 1–14 (Phase 1 — Pain Control & Hip/Quad Activation | 4–5×/week):**
    * *Wall Sit Isometric* (or Knee Extension Isometric at 60°): 5 × 30–45s hold, 2 min rest.
    * *Side-Lying Hip Abduction* (neutral hip, slight extension): 3 × 15 reps/side.
    * *Clamshells with Mini-Band*: 3 × 15–20 reps/side.
    * *Activity Rule:* Replace downhill/fast running with flat, pain-limited running (≤ 3/10 VAS) or cycling.
  * **Days 15–42 (Phase 2 — Combined Hip + Knee Progressive Strength | 3×/week, 48h rest):**
    * *Split Squat / Rear-Foot Elevated Split Squat*: 3–4 × 8–12 reps/side (3s lower, 1s rise).
    * *Single-Leg Step-Down (from 6–8 inch step, control knee alignment)*: 3 × 10–12 reps/side.
    * *Single-Leg Glute Bridge / Hip Thrust*: 3 × 12–15 reps/side.
    * *Banded Monster Walks / Lateral Band Walks*: 3 × 15 steps each direction.
  * **Days 29–56 (Phase 3 — Gait Retraining & Return-to-Run):**
    * Increase running step rate (cadence) by **+5% to +7.5%** using a metronome cue during easy flat runs.
    * Reintroduce downhill/tempo runs only after 2 weeks of pain-free flat running and pain-free single-leg step-downs.

---

### Condition 2: Iliotibial Band Syndrome (ITBS)
* **3D Zone:** Lateral Knee (2–3 cm above the lateral joint line over the lateral femoral epicondyle).
* **Symptoms & Differential Clues:**
  * Sharp or burning pain on the **outside of the knee** that reliably appears at a predictable distance/minute into a run (e.g., km 4) and eases quickly after stopping.
  * Worse when running **downhill** or on **cambered/banked roads**.
  * Pain provoked around ~30° of knee flexion during weight-bearing.
* **Red Flags:** Lateral joint-line locking (lateral meniscus tear), swelling inside the joint, or numbness radiating down the outer shin (common peroneal nerve).
* **Why It Happened & Muscle Weakness Link:**
  * **Primary Deficits:** **Gluteus medius** and **hip external rotator** weakness on the affected side (Fredericson et al., 2000).
  * **Biomechanics:** Hip abductor fatigue causes contralateral pelvic drop and increased hip adduction, compressing the distal IT band and richly innervated fat pad against the lateral femoral epicondyle (ITBS is a **compression** injury, not pure friction—so aggressive foam rolling directly over the painful outer knee worsens compression!).
* **Certified References:**
  * Fredericson M et al. (2000), *Clinical Journal of Sport Medicine* (6-week hip abductor strengthening protocol); Friede et al. / PubMed ITBS clinical reviews.
* **Rehab & Strengthening Protocol (6 Weeks / 42 Days):**
  * **Days 1–14 (Phase 1 — De-compress & Hip Abductor Endurance | Daily or 5×/week):**
    * *Pause running* if pain > 3/10 or limp is present; cross-train with swimming or pain-free flat cycling.
    * *Side-Lying Hip Abduction* (against wall to prevent hip flexion): Build from 2 × 15 up to **3 × 30 reps/side** (Fredericson progression).
    * *Standing Pelvic Drops (Hitchhiker / Hip Hike on Step)*: 2–3 × 15–20 reps/side.
    * *Standing IT Band / Hip Abductor Stretch* (avoid rolling directly on painful lateral knee): 2 × 30–60s/side.
  * **Days 15–42 (Phase 2 — Dynamic Single-Leg Stability | 3×/week):**
    * *Single-Leg Squat (mirror feedback, keep pelvis level)*: 3 × 10–12 reps/side.
    * *Lateral Step-Down*: 3 × 12 reps/side.
    * *Single-Leg Romanian Deadlift (RDL)*: 3 × 10 reps/side.
  * **Days 22–42 (Phase 3 — Graded Return-to-Run):**
    * Start with every-other-day short flat runs (15–20 min, avoiding downhills and cambered tracks), adding 10%–15% duration per week while keeping pain ≤ 2/10 and zero 24h flare.

---

### Condition 3: Patellar Tendinopathy ("Jumper's Knee")
* **3D Zone:** Anterior Knee — **localized inferior pole of the patella** (patellar tendon).
* **Symptoms & Differential Clues:**
  * Pinpoint pain directly on the tendon just below the kneecap (unlike diffuse PFPS).
  * Classic **"warm-up" phenomenon**: stiff/painful on first warmup strides, eases once warm, then aches intensely after cooling down or the next morning.
  * Worse with deceleration, downhill running, and jumping.
* **Red Flags:** Sudden snap/pop with inability to straight-leg raise (patellar tendon rupture).
* **Why It Happened & Muscle Weakness Link:**
  * **Primary Deficits:** **Quadriceps strength & tendon load capacity** deficit, plus stiff ankle dorsiflexion or weak glutes shifting braking load onto the patellar tendon.
* **Certified References:**
  * Rio E et al. (2015), *BJSM* (isometric analgesia); Kongsgaard M et al. & Malliaras P et al., *JOSPT / BJSM* (HSR 12-week model).
* **Rehab & Strengthening Protocol (12 Weeks / 84 Days):**
  * **Days 1–14 (Phase 1 — Isometric Analgesia | Daily or Pre-Run):**
    * *Spanish Squat Isometric* (strap behind knees, upright torso, ~70°–90° knee flexion) or *Single-Leg Knee Extension Isometric at 60°*: **5 × 30–45s hold** at ~70%–85% effort, 2 min rest between reps (Rio et al.).
  * **Days 15–84 (Phase 2 — Heavy Slow Resistance [HSR] | 3×/week, every 48h):**
    * *Decline Single-Leg Squat (25° slant board)* or *Slow Hack Squat / Leg Press* (**3s down / 3s up**):
      * Weeks 3–4: 3–4 × 15RM
      * Weeks 5–8: 3–4 × 10–12RM
      * Weeks 9–12: 3–4 × 6–8RM
    * *Split Squat / Bulgarian Split Squat*: 3 × 8–10 reps/side (3s eccentric).
  * **Days 57–84 (Phase 3 — Energy Storage & Return-to-Run):**
    * Introduce pogo hops, split-squat jumps, and progressive running strides every 48–72 hours using the Silbernagel ≤ 3–5/10 pain rule.

---

### Condition 4: Achilles Tendinopathy (Midportion & Insertional)
* **3D Zone:** Posterior Ankle — **2–6 cm above the heel bone** (Midportion) OR **directly at the heel insertion** (Insertional).
* **Symptoms & Differential Clues:**
  * Stiffness and pain in the Achilles tendon during the **first steps out of bed in the morning**.
  * Tender pinch on the tendon; warms up mid-run, worsens after stopping or next morning.
  * *Important distinction:* Insertional pain is aggravated by stretching the heel *below* a step; midportion tolerates full-range step drops well.
* **Red Flags:** Sudden audible "pop" like being kicked in the back of the ankle + inability to perform a single-leg heel raise (Achilles rupture — urgent evaluation).
* **Why It Happened & Muscle Weakness Link:**
  * **Primary Deficits:** **Gastrocnemius and soleus strength & endurance deficits** (especially the **soleus**, which absorbs up to ~6–8× bodyweight peak forces during distance running) plus sudden spikes in speedwork, hills, or minimalist/low-drop shoe transitions.
* **Certified References:**
  * Martin RL et al. (2018; 2024 Revision), *JOSPT Clinical Practice Guidelines: Midportion Achilles Tendinopathy*.
  * Alfredson H et al. (1998) & Beyer R et al. (2015), *Am J Sports Med* (Alfredson Eccentric vs. Heavy Slow Resistance [HSR] 12-week RCT).
* **Rehab & Strengthening Protocol (12 Weeks / 84 Days — Two Evidence-Based Options):**
  * **Option A — Heavy Slow Resistance (HSR) [Recommended for Runners | 3×/week for 12 weeks]:**
    * *Exercises:* Standing Straight-Knee Calf Raise (Gastrocnemius) + Seated Bent-Knee Calf Raise (Soleus) + Leg Press Calf Raise. *(If Insertional: perform on flat floor, NOT hanging heel off a step).*
    * *Tempo:* **3s up, 3s down** (no bouncing).
    * *Progression:* Weeks 1–2: 3 × 15RM → Weeks 3–4: 3 × 12RM → Weeks 5–8: 4 × 10RM → Weeks 9–12: 4 × 6–8RM (add backpack/dumbbell/machine load).
  * **Option B — Alfredson Eccentric Protocol [12 Weeks, 7 days/week]:**
    * 3 × 15 straight-knee + 3 × 15 bent-knee eccentric heel drops, **twice daily** (180 reps/day), adding backpack weight once bodyweight is pain-free (midportion only; flat-ground version for insertional).
  * **Days 1–14 Acute Flair Option:** Isometric Calf Hold (mid-range): 5 × 45s hold for pain modulation.
  * **Return-to-Run:** Use Silbernagel Pain-Monitoring Model (≤ 5/10 during, returns to baseline within 24h).

---

### Condition 5: Medial Tibial Stress Syndrome (MTSS / "Shin Splints")
* **3D Zone:** Lower Leg — **diffuse pain along the lower two-thirds of the posteromedial shin bone (tibia)** (> 5 cm span).
* **Symptoms & Differential Clues:**
  * Diffuse aching along a **broad strip (≥ 5 cm)** of the inner shin border; often eases slightly after warming up in early stages, then aches after runs.
  * **Crucial Differential vs. Tibial Stress Fracture:** Stress fractures present with **pinpoint (< 2–3 cm) focal bone tenderness**, **pain with single-leg hopping**, **night pain**, and pain that progressively worsens during a run.
* **Red Flags:** Pinpoint bone tenderness, positive single-leg hop pain, pain at rest/night → Treat as **suspected Tibial Bone Stress Injury** (0/10 rule + medical evaluation/MRI before running).
* **Why It Happened & Muscle Weakness Link:**
  * **Primary Deficits:** Weak **soleus**, **tibialis posterior**, and **intrinsic foot/arch stabilizers**, paired with excessive hip adduction/pelvic drop or overstriding (heavy heel strike ahead of center of mass).
* **Certified References:**
  * Moen MH et al. (2012); Winters M et al. (2013/2018); Menéndez C et al. (2020) — PubMed MTSS systematic reviews & RCTs.
* **Rehab & Strengthening Protocol (6–10 Weeks / 42–70 Days):**
  * **Days 1–14 (Phase 1 — Impact Offload & Lower-Leg Foundation):**
    * **10–14 days relative rest** from impact running (maintain fitness via deep-water running, swimming, or cycling).
    * *Seated Bent-Knee Soleus Raise*: 3 × 15 reps (3×/week).
    * *Banded Ankle Inversion (Tibialis Posterior)*: 3 × 15–20 reps (daily or every other day).
    * *Short Foot / Arch Doming*: 3 × 10 × 5s holds (daily).
  * **Days 15–42 (Phase 2 — Progressive Calf, Tibialis & Hip Strength | 3×/week):**
    * *Heavy Single-Leg Standing + Seated Calf Raises*: 3–4 × 8–12 reps.
    * *Tibialis Anterior Heel Walks / Banded Dorsiflexion*: 3 × 15–20 reps.
    * *Side-Lying Hip Abduction / Single-Leg Step-Down*: 3 × 12–15 reps/side.
  * **Days 15–70 (Phase 3 — Graded Walk-Run Return [6–8 Weeks]):**
    * Begin only when walking is pain-free and single-leg hop is pain-free.
    * Space runs **≥ 48 hours apart** (3×/week) on soft/flat surfaces, starting with walk-jog intervals (e.g., 1 min jog / 2 min walk × 6), and adopt a **+5% to +10% cadence cue** to shorten stride length and reduce tibial shock.

---

### Condition 6: Calf Muscle Strain (Soleus vs. Gastrocnemius)
* **3D Zone:** Posterior Lower Leg — **Upper/Inner Belly (Gastrocnemius)** vs. **Deep/Lower Calf (Soleus)**.
* **Symptoms & Differential Clues:**
  * *Gastrocnemius:* Sudden, sharp, localized pain during push-off or sprinting (often feels like being hit in the upper calf); pain provoked with **straight-knee** stretch/heel raise.
  * *Soleus:* Subacute tightness, cramping, or deep ache during steady-state distance running; often worsens with **bent-knee** calf loading.
* **Red Flags:** Palpable gap/defect in muscle belly, severe swelling/bruising tracking down into ankle, or signs of DVT (warm, swollen, throbbing calf unrelated to mechanical load).
* **Why It Happened & Muscle Weakness Link:**
  * **Primary Deficits:** Inadequate **soleus endurance/strength** (soleus accounts for the majority of running calf strains) or sudden return to speed/hill sessions without progressive eccentric calf capacity.
* **Certified References:**
  * Green B & Pizzari T (2017), *BJSM*; Green B et al. (2022), *JOSPT* (Calf Muscle Strain Injury clinical framework).
* **Rehab & Strengthening Protocol (3–6+ Weeks / 21–42+ Days):**
  * **Days 1–7 (Phase 1 — Protect & Gentle Isometrics):**
    * Avoid aggressive passive calf stretching in the first 7 days.
    * *Bilateral Isometric Calf Hold* (straight-knee for gastroc; bent-knee for soleus): 4 × 30–45s.
  * **Days 8–21 (Phase 2 — Differentiated Heavy Slow Loading | 3×/week):**
    * *Straight-Knee Heel Raises* (progressing double → single-leg): 3–4 × 10–15 reps.
    * *Seated Bent-Knee Soleus Raises* (heavy slow tempo): 3–4 × 10–15 reps.
  * **Days 22–42 (Phase 3 — Plyometrics & Milestone Return-to-Run):**
    * Progress to double-leg → single-leg pogo hops and walk-run progression **only after** walking without limp, matching single-leg calf raise endurance side-to-side, and clearing pain-free low-level hops. *(Note: soleus strains and recurrent strains frequently need 4–6+ weeks before high-speed running).*

---

### Condition 7: Plantar Fasciopathy ("Plantar Fasciitis")
* **3D Zone:** Plantar Foot — **medial-plantar heel tubercle** (underside of heel where fascia attaches).
* **Symptoms & Differential Clues:**
  * Sharp, stabbing heel pain on the **first few steps out of bed in the morning** or after sitting.
  * Often eases after 5–10 minutes of walking, then flares again after long runs or prolonged standing.
  * Pain reproduced by passive great-toe dorsiflexion (**Windlass Test**).
* **Red Flags:** Calcaneal stress fracture (pain on squeezing sides of the heel bone / squeeze test + constant throbbing), or burning/tingling into the toes (tarsal tunnel / Baxter's nerve entrapment).
* **Why It Happened & Muscle Weakness Link:**
  * **Primary Deficits:** Weakness in **intrinsic foot muscles**, **flexor hallucis brevis/longus**, and **gastroc-soleus complex**, plus **limited ankle dorsiflexion** range of motion (Martin et al., 2014/2023; Rathleff et al., 2015).
* **Certified References:**
  * Koc TA, Bise CG, Neville C, Carreira D, Martin RL, et al. (2023), *JOSPT Clinical Practice Guidelines: Heel Pain—Plantar Fasciitis Revision* (updating Martin et al., 2014).
  * Rathleff MS et al. (2015), *Scandinavian Journal of Medicine & Science in Sports* ("High-load strength training improves outcome in patients with plantar fasciitis").
* **Rehab & Strengthening Protocol (8–12 Weeks / 56–84 Days):**
  * **Daily Mobility (Morning & Pre-Run):**
    * *Plantar Fascia Specific Stretch* (cross foot over knee, pull toes back gently): 3 × 30s, 3×/day.
    * *Gastroc & Soleus Calf Stretch*: 2–3 × 30s/side.
  * **Rathleff High-Load Strength Protocol [Every 2nd Day (48h rest) for 12 Weeks]:**
    * *Single-Leg Heel Raise on Step with Rolled Towel Under Toes* (engages windlass mechanism; **3s up / 2s hold at top / 3s down**):
      * **Weeks 1–2 (Days 1–14):** 3 × 12RM (bodyweight, double-leg if needed).
      * **Weeks 3–4 (Days 15–28):** 4 × 10RM (add weighted backpack).
      * **Weeks 5–12 (Days 29–84):** 5 × 8RM (progressively heavier backpack load).
  * **Supportive Adjuncts (Short-Term):** Supportive shoes/heel cup or low-dye taping during acute phase; avoid barefoot walking on hard tile floors while acutely flared.

---

### Condition 8: Posterior Tibial Tendinopathy (Medial Ankle) & Peroneal Tendinopathy (Lateral Ankle)
* **3D Zone:**
  * *Posterior Tibial:* Behind and below the **medial malleolus** (inner ankle bone) down into the medial arch/navicular.
  * *Peroneal:* Behind and below the **lateral malleolus** (outer ankle bone) along the outer foot.
* **Symptoms & Differential Clues:**
  * *Posterior Tibial:* Inner ankle aching, arch fatigue, difficulty performing a pain-free single-leg heel raise ("too many toes" sign if severe).
  * *Peroneal:* Outer ankle pain aggravated by uneven trails, cambered roads, or cutting/push-off.
* **Red Flags:** Navicular bone tenderness (navicular stress fracture — high-risk BSI!), 5th metatarsal base tenderness (Jones/avulsion fracture), or mechanical tendon snapping/subluxation over the fibula.
* **Why It Happened & Muscle Weakness Link:**
  * **Primary Deficits:** Weakness in **tibialis posterior** + **soleus** (medial arch control against overpronation) OR **peroneus longus/brevis** + **hip abductors** (lateral ankle stability against inversion).
* **Certified References:**
  * Alvarez RG et al. (2006), *Foot & Ankle International* (Stage I/II PTTD progressive resistance protocol); PubMed tendinopathy HSR frameworks.
* **Rehab & Strengthening Protocol (8–12 Weeks / 56–84 Days):**
  * **Days 1–28 (Phase 1 — Isolated Tendon Endurance | 3–5×/week):**
    * *Banded Ankle Inversion* (Posterior Tibial) OR *Banded Ankle Eversion* (Peroneal), slow 3s eccentric: 3 × 15 reps (progressing toward higher endurance volume as pain permits).
    * *Seated Bent-Knee Calf Raises*: 3 × 15 reps.
  * **Days 29–84 (Phase 2 — Heavy Slow Resistance | 3×/week):**
    * *Single-Leg Heel Raise* (squeezing a small ball between heels for Posterior Tibial emphasis; slow 3–4s eccentric): 3–4 × 8–12 reps.
    * *Heavy Banded Inversion/Eversion*: 3–4 × 8–12 reps.
    * *Single-Leg Balance + Hip Abduction Control*: 3 × 30–45s.
  * **Days 57–84 (Phase 3 — Return to Run):** Graded walk-run once able to perform 15–20 controlled single-leg heel raises pain-free.

---

### Condition 9: Gluteal Tendinopathy / Greater Trochanteric Pain Syndrome (GTPS)
* **3D Zone:** Lateral Hip — directly over the **greater trochanter** (bony prominence on outer hip).
* **Symptoms & Differential Clues:**
  * Lateral hip aching when **lying on the painful side at night**, sitting with crossed legs, standing on one leg (putting on pants), or running on cambered roads.
  * Pain can radiate slightly down the outer thigh (mimicking ITBS, but centered higher at the hip).
* **Red Flags:** Deep **groin pain** + pain with hip internal rotation (femoral neck stress fracture or hip labral/intra-articular pathology — urgent medical rule-out!).
* **Why It Happened & Muscle Weakness Link:**
  * **Primary Deficits:** **Gluteus medius & minimus** weakness + **compressive tendon overload** (standing with a "hip hang"/pelvic drop, crossing legs, running with narrow crossover step width).
* **Certified References:**
  * Mellor R et al. (2018), *The BMJ*, PMID: `29720374` (**LEAP Trial** — 8 weeks / 14 sessions education + progressive gluteal exercise outperformed corticosteroid injection and wait-and-see at 8 and 52 weeks).
* **Rehab & Strengthening Protocol (8 Weeks / 56 Days — LEAP Trial Principles):**
  * **Rule #1 (Days 1–56 Daily Load Modification):**
    * Stop hip-adduction compression: **no cross-legged sitting**, **no hanging on one hip** while standing, **sleep with a pillow between knees** (or on opposite side), and **stop aggressive IT-band/glute stretching** across the body.
  * **Days 1–14 (Phase 1 — Isometric Analgesia & Activation | Daily):**
    * *Isometric Hip Abduction* (standing wall press or supine belt press, neutral hip): 4–5 × 30–45s hold.
    * *Double-Leg Bridge with Band*: 3 × 12–15 reps.
  * **Days 15–56 (Phase 2 — Progressive Gluteal Strengthening | 3×/week):**
    * *Side-Stepping / Monster Walks with Resistance Band*: 3 × 15 steps each way.
    * *Split Squat / Step-Up (pelvis strictly level)*: 3 × 8–12 reps/side.
    * *Standing Sliding Hip Abduction / Heavy Side-Lying Abduction (slow tempo)*: 3 × 8–12 reps/side.
  * **Gait Cue on Return-to-Run:** Slightly widen step width (avoid running on a "tightrope" crossover gait) to eliminate lateral gluteal tendon compression.

---

### Condition 10: Proximal Hamstring Tendinopathy (PHT) & Hamstring Strain
* **3D Zone:** Upper Posterior Thigh — deep buttock pain right under the **sit bone (ischial tuberosity)** (PHT) vs. **mid-belly posterior thigh** (Hamstring Strain).
* **Symptoms & Differential Clues:**
  * *PHT:* Deep ache under the sit bone aggravated by **prolonged sitting** (driving/desk), **uphill running**, faster pacing, and stretching the hamstring.
  * *Strain:* Sudden acute pull/twinge mid-thigh during sprinting or high-speed strides.
* **Red Flags:** Sciatica-like numbness/tingling shooting below the knee, or complete avulsion with extensive bruising/weakness.
* **Why It Happened & Muscle Weakness Link:**
  * **Primary Deficits:** **Hamstring eccentric strength** deficit + **gluteus maximus** weakness (forcing hamstrings to overwork during hip extension), compounded by compressive hip-flexion loading (deep squats/stretching/steep hills).
* **Certified References:**
  * Goom TSH, Malliaras P, Reiman MP, Purdam CR (2016), *JOSPT*, 46(6):483–493 (4-stage PHT protocol).
  * Askling CM, Tengvar M, Thorstensson A (2013/2014), *BJSM* (**Askling L-Protocol** for hamstring strain).
* **Rehab & Strengthening Protocol:**
  * **For Proximal Hamstring Tendinopathy [8–12 Weeks | Goom et al., 2016]:**
    * *Stage 1 (Days 1–14) — Isometrics (avoid deep hip flexion):* Supine Straight-Leg Bridge Hold or Isometric Hamstring Curl at 30°–45° knee flexion: 4–5 × 30–45s daily.
    * *Stage 2 (Days 15–49) — Isotonic Strength (minimal hip flexion) | 3×/week:* Single-Leg Bridge (3 × 10–15), Prone Hamstring Curl (3–4 × 8–12 slow eccentric), Nordic Hamstring Curl (assisted, 3 × 5–8).
    * *Stage 3 (Days 50–84) — Energy Storage & Hip-Flexion Progression:* Romanian Deadlift (progressing depth as tolerated, 3 × 8–10), Single-Leg Diver, flat strides before hills.
  * **For Acute Hamstring Strain [Askling L-Protocol | 3–6 Weeks]:**
    * *The Extender* (supine 90° hip flexion, slow knee extension): 3 × 12 reps, **2×/day**.
    * *The Diver* (standing single-leg hip hinge with 10°–20° knee bend): 3 × 6 reps, **every 2nd day**.
    * *The Glider* (eccentric backward slide on slider/sock, arms assist return): 3 × 4–10 reps, **every 3rd day**.

---

## 5. Exercise Media Inventory (Needed for Phase 4 Illustrations)

To deliver the user's requirement for **"proper images showing how each exercise should be done"**, Phase 4 will generate/build consistent, clean anatomical demonstration cards for these core movements (reused across conditions):
1. `wall-sit-isometric.png` / `spanish-squat-isometric.png`
2. `side-lying-hip-abduction.png`
3. `banded-clamshell.png`
4. `single-leg-step-down.png`
5. `single-leg-glute-bridge.png`
6. `banded-monster-walk.png`
7. `standing-calf-raise-hsr.png` (straight-knee)
8. `seated-soleus-raise.png` (bent-knee)
9. `rathleff-towel-heel-raise.png` (windlass toe extension)
10. `plantar-fascia-stretch.png`
11. `banded-ankle-inversion-eversion.png`
12. `askling-diver-rdl.png` / `nordic-hamstring-eccentric.png`
