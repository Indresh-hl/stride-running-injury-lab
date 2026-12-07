import type { ExerciseDefinition } from '@/types/clinical'

export const EXERCISES: Record<string, ExerciseDefinition> = {
  'wall-sit-isometric': {
    id: 'wall-sit-isometric',
    name: 'Isometric Wall Sit / 60° Knee Hold',
    category: 'isometric',
    imagePath: '/exercises/wall-sit-isometric.jpg',
    targetMuscles: ['Quadriceps', 'Patellar Tendon', 'Gluteus Maximus'],
    equipment: 'Smooth wall',
    setupCues: [
      'Stand with your back flat against a wall and feet shoulder-width apart, ~45 cm forward.',
      'Slide down until knees are bent to ~60° (shins vertical, knees tracking over 2nd toe).',
    ],
    executionCues: [
      'Press evenly through mid-foot and heel without letting knees cave inward.',
      'Hold steady for 30–45 seconds while breathing calmly; rest 2 minutes between reps.',
    ],
    commonMistakes: [
      'Sliding below 90° too early, which spikes patellofemoral compression.',
      'Letting knees drift inward (dynamic valgus) during fatigue.',
    ],
  },
  'spanish-squat-isometric': {
    id: 'spanish-squat-isometric',
    name: 'Spanish Squat Isometric Hold',
    category: 'isometric',
    imagePath: '/exercises/spanish-squat-isometric.jpg',
    targetMuscles: ['Patellar Tendon', 'Quadriceps'],
    equipment: 'Heavy resistance strap or non-stretch webbing anchored to a rack',
    setupCues: [
      'Loop a thick strap behind both knees just below the knee crease, anchored firmly in front.',
      'Step back until the strap is taut with shins completely vertical.',
    ],
    executionCues: [
      'Sit your hips straight back to 70°–85° knee flexion while keeping your torso upright.',
      'Hold ~70%–85% effort for 30–45 seconds; rest 2 minutes between sets for tendon analgesia.',
    ],
    commonMistakes: [
      'Leaning chest far forward or letting knees travel ahead of toes.',
      'Using a thin band that pinches the popliteal crease.',
    ],
  },
  'side-lying-hip-abduction': {
    id: 'side-lying-hip-abduction',
    name: 'Side-Lying Hip Abduction (Wall-Guided)',
    category: 'strength',
    imagePath: '/exercises/side-lying-hip-abduction.jpg',
    targetMuscles: ['Gluteus Medius', 'Gluteus Minimus'],
    equipment: 'Exercise mat + wall (optional ankle weight in later weeks)',
    setupCues: [
      'Lie on your uninjured side with heels, glutes, and shoulders lightly touching a wall behind you.',
      'Keep the bottom knee slightly bent for balance and the top leg straight, toes pointed slightly down or neutral.',
    ],
    executionCues: [
      'Lift the top leg ~30°–40° upward while keeping the heel gliding up the wall (slight hip extension).',
      'Lower slowly over 2–3 seconds; avoid rolling your pelvis backward.',
    ],
    commonMistakes: [
      'Rotating toes toward the ceiling and flexing the hip (recruits TFL instead of gluteus medius).',
      'Hiking the waist upward instead of isolating the hip joint.',
    ],
  },
  'banded-clamshell': {
    id: 'banded-clamshell',
    name: 'Banded Clamshell',
    category: 'strength',
    imagePath: '/exercises/banded-clamshell.jpg',
    targetMuscles: ['Gluteus Medius', 'Deep Hip External Rotators'],
    equipment: 'Fabric mini-band above knees',
    setupCues: [
      'Lie on your side with hips stacked vertically, knees bent 45°, and feet stacked together.',
      'Place a resistance band just above both knees.',
    ],
    executionCues: [
      'Keeping feet touching and pelvis motionless, rotate the top knee upward against the band.',
      'Pause 1 second at the top to feel the lateral glute contract, then lower in 2 seconds.',
    ],
    commonMistakes: [
      'Rolling the top hip backward to fake extra range of motion.',
    ],
  },
  'single-leg-step-down': {
    id: 'single-leg-step-down',
    name: 'Controlled Single-Leg Step-Down',
    category: 'strength',
    imagePath: '/exercises/single-leg-step-down.jpg',
    targetMuscles: ['Quadriceps', 'Gluteus Medius', 'Gluteus Maximus'],
    equipment: '15–20 cm (6–8 in) step or box',
    setupCues: [
      'Stand on the injured leg near the edge of a step with pelvis level and hands on hips.',
      'Keep the non-working foot hovering beside the step, toes pulled up.',
    ],
    executionCues: [
      'Slowly bend the stance knee and hinge slightly at the hip over 3 seconds to lightly tap the opposite heel to the floor.',
      'Drive through the stance mid-foot to stand back up while keeping the kneecap aligned over the 2nd toe.',
    ],
    commonMistakes: [
      'Dropping the opposite hip (Trendelenburg drop) or letting the stance knee collapse inward.',
      'Pushing off the floor with the hovering foot instead of controlling the descent.',
    ],
  },
  'split-squat-eccentric': {
    id: 'split-squat-eccentric',
    name: 'Slow-Tempo Split Squat (3s Lower)',
    category: 'strength',
    imagePath: '/exercises/split-squat-eccentric.jpg',
    targetMuscles: ['Quadriceps', 'Patellar Tendon', 'Gluteus Maximus'],
    equipment: 'Bodyweight or dumbbells / 25° slant board option',
    setupCues: [
      'Take a long, hip-width split stance; keep 70%–80% of weight over the front mid-foot.',
      'Keep your torso tall and pelvis facing straight ahead.',
    ],
    executionCues: [
      'Lower straight down for 3 full seconds until the back knee hovers just above the floor.',
      'Pause 1 second at the bottom, then press smoothly up in 1–2 seconds.',
    ],
    commonMistakes: [
      'Walking on a tightrope stance (feet in one line), which causes wobble.',
      'Rushing the lowering phase and bouncing out of the bottom.',
    ],
  },
  'single-leg-glute-bridge': {
    id: 'single-leg-glute-bridge',
    name: 'Single-Leg Glute Bridge',
    category: 'strength',
    imagePath: '/exercises/single-leg-glute-bridge.jpg',
    targetMuscles: ['Gluteus Maximus', 'Hamstrings', 'Posterior Pelvic Stabilizers'],
    equipment: 'Exercise mat',
    setupCues: [
      'Lie on your back with knees bent and heels ~20–25 cm from your glutes.',
      'Draw one knee toward your chest (or extend it) while planting the working heel firmly.',
    ],
    executionCues: [
      'Drive through the planted heel to lift hips until shoulders, hips, and knee form a straight line.',
      'Keep both hip bones level, hold 2 seconds at the top, and lower in 2–3 seconds.',
    ],
    commonMistakes: [
      'Over-arching the lower back instead of extending through the hip.',
      'Placing the foot too far forward, causing hamstring cramping.',
    ],
  },
  'banded-monster-walk': {
    id: 'banded-monster-walk',
    name: 'Lateral Band Walk (Glute Medius Gait Drill)',
    category: 'strength',
    imagePath: '/exercises/banded-monster-walk.jpg',
    targetMuscles: ['Gluteus Medius', 'Gluteus Minimus', 'Hip External Rotators'],
    equipment: 'Mini-band around ankles or just below knees',
    setupCues: [
      'Stand in an athletic quarter-squat stance with feet shoulder-width apart and toes pointing straight ahead.',
      'Keep constant tension on the band—never let feet come completely together.',
    ],
    executionCues: [
      'Step sideways smoothly without swaying your upper torso or rocking side to side.',
      'Complete 15 controlled steps left, then 15 steps right.',
    ],
    commonMistakes: [
      'Turning the toes outward and leading with the foot instead of the hip.',
      'Dragging the trailing foot rather than controlling the return.',
    ],
  },
  'standing-calf-raise-hsr': {
    id: 'standing-calf-raise-hsr',
    name: 'Heavy Slow Resistance Standing Calf Raise',
    category: 'eccentric',
    imagePath: '/exercises/standing-calf-raise-hsr.jpg',
    targetMuscles: ['Gastrocnemius', 'Soleus', 'Achilles Tendon'],
    equipment: 'Step or calf block + backpack/dumbbells (flat floor if Insertional Achilles)',
    setupCues: [
      'Stand with balls of feet on a step edge (or flat floor for insertional Achilles pain), holding a wall lightly for balance.',
      'Keep the working knee completely straight throughout the set.',
    ],
    executionCues: [
      'Press straight up over 3 seconds onto the ball of the big toe (do not roll onto outer toes).',
      'Lower slowly over 3 full seconds below horizontal (or to floor level if insertional).',
    ],
    commonMistakes: [
      'Bouncing at the bottom, which bypasses slow collagen loading.',
      'Dropping the heel below step height during acute insertional Achilles pain.',
    ],
  },
  'seated-soleus-raise': {
    id: 'seated-soleus-raise',
    name: 'Bent-Knee Seated Soleus Calf Raise',
    category: 'eccentric',
    imagePath: '/exercises/seated-soleus-raise.jpg',
    targetMuscles: ['Soleus', 'Achilles Tendon', 'Tibialis Posterior'],
    equipment: 'Chair/bench + dumbbell or heavy plate resting on knee (or seated calf machine)',
    setupCues: [
      'Sit tall with knees bent at 90° and balls of feet on a 5–8 cm block or weight plate.',
      'Place a heavy dumbbell/kettlebell over the lower thigh just above the knee.',
    ],
    executionCues: [
      'Raise your heel smoothly for 3 seconds to full plantarflexion.',
      'Lower slowly for 3 seconds under full control.',
    ],
    commonMistakes: [
      'Using too light a weight—the soleus handles 6–8× bodyweight in running and needs substantial load.',
    ],
  },
  'rathleff-towel-heel-raise': {
    id: 'rathleff-towel-heel-raise',
    name: 'Rathleff Windlass Heel Raise (Towel Under Toes)',
    category: 'eccentric',
    imagePath: '/exercises/rathleff-towel-heel-raise.jpg',
    targetMuscles: ['Plantar Fascia', 'Flexor Hallucis Brevis', 'Gastrocnemius', 'Soleus'],
    equipment: 'Step + tightly rolled hand towel + weighted backpack (Weeks 3–12)',
    setupCues: [
      'Place a rolled towel on the edge of a step so all toes rest dorsiflexed on top of the towel.',
      'Stand on one leg (or two legs in Weeks 1–2 if needed) holding a rail lightly for balance.',
    ],
    executionCues: [
      'Follow the exact Rathleff 3-2-3 tempo: 3 seconds up, 2-second isometric hold at top, 3 seconds down.',
      'Perform every second day (48 hours between sessions) for 12 weeks.',
    ],
    commonMistakes: [
      'Performing every day without the 48-hour collagen recovery window.',
      'Letting the towel flatten so toes are no longer extended.',
    ],
  },
  'plantar-fascia-stretch': {
    id: 'plantar-fascia-stretch',
    name: 'Plantar Fascia Specific Stretch',
    category: 'mobility',
    imagePath: '/exercises/plantar-fascia-stretch.jpg',
    targetMuscles: ['Plantar Fascia', 'Intrinsic Foot Flexors'],
    equipment: 'Chair (performed seated, especially before first morning steps)',
    setupCues: [
      'Sit and cross the painful foot over the opposite thigh.',
      'Cup the base of all five toes with one hand and support the heel/arch with the other.',
    ],
    executionCues: [
      'Gently pull the toes backward toward the shin until a firm stretch is felt along the arch.',
      'Hold 30 seconds × 3 reps (especially before getting out of bed in the morning).',
    ],
    commonMistakes: [
      'Bending the ankle aggressively while ignoring toe extension.',
    ],
  },
  'banded-ankle-inversion-eversion': {
    id: 'banded-ankle-inversion-eversion',
    name: 'Slow Eccentric Banded Ankle Inversion / Eversion',
    category: 'strength',
    imagePath: '/exercises/banded-ankle-inversion-eversion.jpg',
    targetMuscles: ['Tibialis Posterior', 'Fibularis (Peroneus) Longus & Brevis'],
    equipment: 'Resistance band + seated bench',
    setupCues: [
      'Sit with legs extended and loop the band around the forefoot; anchor sideways for inversion (inner ankle) or cross opposite foot for eversion (outer ankle).',
      'Keep your shin stationary so only the foot/ankle moves.',
    ],
    executionCues: [
      'Move the forefoot against resistance smoothly over 2 seconds, pause 1 second, and return slowly over 3–4 seconds.',
    ],
    commonMistakes: [
      'Rotating the entire lower leg and hip instead of isolating the subtalar/ankle joint.',
    ],
  },
  'askling-diver-rdl': {
    id: 'askling-diver-rdl',
    name: 'Single-Leg RDL / Askling Diver',
    category: 'eccentric',
    imagePath: '/exercises/askling-diver-rdl.jpg',
    targetMuscles: ['Biceps Femoris', 'Semitendinosus', 'Gluteus Maximus', 'Gluteus Medius'],
    equipment: 'Bodyweight or single dumbbell',
    setupCues: [
      'Stand tall on the target leg with a soft 10°–20° knee bend and level pelvis.',
    ],
    executionCues: [
      'Hinge forward slowly at the hip while extending the opposite leg straight behind you until torso and back leg are nearly horizontal.',
      'Drive hips forward via glutes and hamstrings to return upright without twisting the pelvis.',
    ],
    commonMistakes: [
      'Rounding the lower back or opening the lifted hip toward the side wall.',
    ],
  },
  'nordic-hamstring-eccentric': {
    id: 'nordic-hamstring-eccentric',
    name: 'Assisted Eccentric Hamstring Lowering / Prone Curl',
    category: 'eccentric',
    imagePath: '/exercises/nordic-hamstring-eccentric.jpg',
    targetMuscles: ['Biceps Femoris', 'Semitendinosus', 'Semimembranosus'],
    equipment: 'Mat + partner/anchored strap (or cable/machine hamstring curl)',
    setupCues: [
      'Kneel on a padded mat with ankles anchored securely and hips extended straight.',
    ],
    executionCues: [
      'Lower your torso forward as slowly as possible (3–5 seconds) while keeping a straight line from knees to shoulders.',
      'Catch yourself on your hands at the bottom and push gently back up without straining.',
    ],
    commonMistakes: [
      'Flexing forward at the hips (sticking glutes back), which unloads the eccentric hamstring tension.',
    ],
  },
}
