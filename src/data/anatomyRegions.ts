import type { AnatomicalZone, AnatomicalZoneId } from '@/types/clinical'

export const ANATOMICAL_ZONES: Record<AnatomicalZoneId, AnatomicalZone> = {
  'anterior-knee': {
    id: 'anterior-knee',
    name: 'Anterior & Peripatellar Knee',
    shortLabel: 'Front Knee',
    bodyRegionSummary: 'Patella, quadriceps tendon, and patellar tendon below the kneecap.',
    hotspot: [-0.34, -1.6, 0.16],
    cameraTarget: [0, -0.78, 0.04],
    cameraDirection: [-0.26, 0.06, 1.0],
    cameraDistance: 5.4,
    xrayMuscles: ['rectus-femoris', 'vastus-lateralis', 'vastus-medialis', 'vastus-intermedius'],
    xrayBones: ['right-patella', 'left-patella', 'right-femur', 'left-femur', 'right-tibia', 'left-tibia'],
    injuryIds: ['pfps', 'patellar-tendinopathy'],
  },
  'lateral-knee': {
    id: 'lateral-knee',
    name: 'Lateral Knee & Outer Thigh',
    shortLabel: 'Outer Knee',
    bodyRegionSummary: 'Distal iliotibial band (ITB), lateral femoral epicondyle, and TFL.',
    hotspot: [0.52, -1.56, 0.0],
    cameraTarget: [0.05, -0.76, 0.0],
    cameraDirection: [0.92, 0.06, 0.38],
    cameraDistance: 5.5,
    xrayMuscles: ['tensor-fasciae-latae', 'vastus-lateralis', 'gluteus-medius'],
    xrayBones: ['right-femur', 'left-femur', 'right-fibula', 'left-fibula'],
    injuryIds: ['itbs'],
  },
  shin: {
    id: 'shin',
    name: 'Anterior & Medial Shin',
    shortLabel: 'Shin',
    bodyRegionSummary: 'Posteromedial tibial border, tibialis anterior, tibialis posterior, and deep soleus.',
    hotspot: [0.27, -2.35, 0.08],
    cameraTarget: [0, -2.02, 0.04],
    cameraDirection: [0.42, 0.06, 0.9],
    cameraDistance: 4.8,
    xrayMuscles: ['tibialis-anterior', 'tibialis-posterior', 'soleus'],
    xrayBones: ['right-tibia', 'left-tibia', 'right-fibula', 'left-fibula'],
    injuryIds: ['mtss'],
  },
  'calf-achilles': {
    id: 'calf-achilles',
    name: 'Posterior Calf & Achilles Tendon',
    shortLabel: 'Calf & Achilles',
    bodyRegionSummary: 'Gastrocnemius heads, deep soleus muscle, and calcaneal (Achilles) tendon.',
    hotspot: [-0.31, -2.55, -0.34],
    cameraTarget: [-0.04, -2.18, -0.15],
    cameraDirection: [-0.38, 0.06, -0.92],
    cameraDistance: 4.6,
    xrayMuscles: ['calcaneal-tendon', 'gastrocnemius', 'soleus', 'plantaris'],
    xrayBones: ['right-calcaneus', 'left-calcaneus', 'right-tibia', 'left-tibia'],
    injuryIds: ['achilles-tendinopathy', 'calf-strain'],
  },
  'foot-ankle': {
    id: 'foot-ankle',
    name: 'Plantar Foot, Heel & Ankle',
    shortLabel: 'Foot & Ankle',
    bodyRegionSummary: 'Plantar fascia insertion, intrinsic foot muscles, tibialis posterior, and peroneals.',
    hotspot: [0.33, -3.05, -0.02],
    cameraTarget: [0.05, -2.62, 0.05],
    cameraDirection: [0.58, 0.25, 0.78],
    cameraDistance: 4.2,
    xrayMuscles: [
      'flexor-digitorum-brevis',
      'abductor-hallucis',
      'flexor-hallucis-brevis',
      'tibialis-posterior',
      'fibularis-longus',
      'fibularis-brevis',
    ],
    xrayBones: [
      'right-calcaneus',
      'left-calcaneus',
      'right-talus',
      'left-talus',
      'right-navicular',
      'left-navicular',
    ],
    injuryIds: ['plantar-fasciitis', 'ankle-tendinopathy'],
  },
  'lateral-hip': {
    id: 'lateral-hip',
    name: 'Lateral Hip & Gluteal Complex',
    shortLabel: 'Outer Hip',
    bodyRegionSummary: 'Gluteus medius, gluteus minimus, and greater trochanter insertion.',
    hotspot: [-0.57, 0.16, -0.04],
    cameraTarget: [-0.08, -0.58, -0.02],
    cameraDirection: [-0.88, 0.1, -0.46],
    cameraDistance: 5.4,
    xrayMuscles: ['gluteus-medius', 'gluteus-minimus', 'gluteus-maximus', 'tensor-fasciae-latae'],
    xrayBones: ['right-hip-bone', 'left-hip-bone', 'right-femur', 'left-femur'],
    injuryIds: ['gluteal-tendinopathy'],
  },
  'posterior-thigh': {
    id: 'posterior-thigh',
    name: 'Posterior Thigh & Sit-Bone Attachment',
    shortLabel: 'Hamstring',
    bodyRegionSummary: 'Biceps femoris, semitendinosus, semimembranosus, and ischial tuberosity.',
    hotspot: [0.36, -0.82, -0.25],
    cameraTarget: [0.05, -0.75, -0.1],
    cameraDirection: [0.35, 0.06, -0.94],
    cameraDistance: 5.4,
    xrayMuscles: ['biceps-femoris', 'semitendinosus', 'semimembranosus', 'gluteus-maximus'],
    xrayBones: ['right-hip-bone', 'left-hip-bone', 'right-femur', 'left-femur'],
    injuryIds: ['proximal-hamstring'],
  },
}

/** Map direct 3D mesh clicks on BodyParts3D lower-limb structures to anatomical zones */
export const MESH_TO_ZONE_MAP: Record<string, AnatomicalZoneId> = {
  'rectus-femoris': 'anterior-knee',
  'vastus-medialis': 'anterior-knee',
  'vastus-intermedius': 'anterior-knee',
  sartorius: 'anterior-knee',
  'right-patella': 'anterior-knee',
  'left-patella': 'anterior-knee',

  'tensor-fasciae-latae': 'lateral-knee',
  'vastus-lateralis': 'lateral-knee',

  'tibialis-anterior': 'shin',
  'extensor-digitorum-longus': 'shin',
  'extensor-hallucis-longus': 'shin',
  'right-tibia': 'shin',
  'left-tibia': 'shin',

  'calcaneal-tendon': 'calf-achilles',
  gastrocnemius: 'calf-achilles',
  soleus: 'calf-achilles',
  plantaris: 'calf-achilles',

  'flexor-digitorum-brevis': 'foot-ankle',
  'abductor-hallucis': 'foot-ankle',
  'flexor-hallucis-brevis': 'foot-ankle',
  'quadratus-plantae': 'foot-ankle',
  'tibialis-posterior': 'foot-ankle',
  'fibularis-longus': 'foot-ankle',
  'fibularis-brevis': 'foot-ankle',
  'fibularis-tertius': 'foot-ankle',
  'right-calcaneus': 'foot-ankle',
  'left-calcaneus': 'foot-ankle',
  'right-talus': 'foot-ankle',
  'left-talus': 'foot-ankle',

  'gluteus-medius': 'lateral-hip',
  'gluteus-minimus': 'lateral-hip',
  'right-hip-bone': 'lateral-hip',
  'left-hip-bone': 'lateral-hip',

  'biceps-femoris': 'posterior-thigh',
  semitendinosus: 'posterior-thigh',
  semimembranosus: 'posterior-thigh',
  'gluteus-maximus': 'posterior-thigh',
}

export const LOWER_LIMB_MUSCLES = new Set<string>([
  'iliacus',
  'psoas-major',
  'gluteus-maximus',
  'gluteus-medius',
  'gluteus-minimus',
  'tensor-fasciae-latae',
  'piriformis',
  'gemellus-superior',
  'obturator-internus',
  'gemellus-inferior',
  'quadratus-femoris',
  'obturator-externus',
  'sartorius',
  'rectus-femoris',
  'vastus-lateralis',
  'vastus-medialis',
  'vastus-intermedius',
  'pectineus',
  'adductor-longus',
  'adductor-brevis',
  'adductor-magnus',
  'adductor-minimus',
  'gracilis',
  'biceps-femoris',
  'semitendinosus',
  'semimembranosus',
  'tibialis-anterior',
  'extensor-hallucis-longus',
  'extensor-digitorum-longus',
  'fibularis-tertius',
  'fibularis-longus',
  'fibularis-brevis',
  'gastrocnemius',
  'soleus',
  'plantaris',
  'calcaneal-tendon',
  'popliteus',
  'flexor-digitorum-longus',
  'flexor-hallucis-longus',
  'tibialis-posterior',
  'extensor-digitorum-brevis',
  'extensor-hallucis-brevis',
  'abductor-hallucis',
  'flexor-digitorum-brevis',
  'abductor-digiti-minimi-foot',
  'quadratus-plantae',
  'lumbricals-foot',
  'flexor-hallucis-brevis',
  'adductor-hallucis',
  'flexor-digiti-minimi-brevis-foot',
  'opponens-digiti-minimi-foot',
  'plantar-interossei',
  'dorsal-interossei-foot',
])

export const TENDON_FASCIA_MESHES = new Set<string>([
  'calcaneal-tendon',
  'plantaris',
  'tensor-fasciae-latae',
  'fibularis-tertius',
  'flexor-digitorum-brevis',
  'quadratus-plantae',
  'linea-alba',
  'epicranial-aponeurosis',
])

export const HEAD_AND_HAND_MUSCLE_PREFIXES = [
  'frontalis',
  'occipitalis',
  'epicranial-aponeurosis',
  'temporoparietalis',
  'orbicularis-',
  'corrugator-',
  'procerus',
  'nasalis',
  'depressor-',
  'levator-labii',
  'levator-anguli',
  'zygomaticus-',
  'risorius',
  'buccinator',
  'mentalis',
  'masseter',
  'temporalis',
  'medial-pterygoid',
  'lateral-pterygoid',
  'platysma',
  'sternocleidomastoid',
  'digastric',
  'stylohyoid',
  'mylohyoid',
  'geniohyoid',
  'sternohyoid',
  'omohyoid',
  'sternothyroid',
  'thyrohyoid',
  'scalenus-',
  'longus-',
  'rectus-capitis-',
  'splenius-',
  'obliquus-capitis-',
  'abductor-pollicis-brevis',
  'flexor-pollicis-brevis',
  'opponens-pollicis',
  'adductor-pollicis',
  'abductor-digiti-minimi-hand',
  'flexor-digiti-minimi-brevis-hand',
  'opponens-digiti-minimi-hand',
  'lumbricals-hand',
  'palmar-interossei',
  'dorsal-interossei-hand',
]

export function isHeadOrHandMuscle(id: string): boolean {
  return HEAD_AND_HAND_MUSCLE_PREFIXES.some((p) => id.startsWith(p))
}

export function isLowerLimbBone(id: string): boolean {
  return (
    id.includes('hip-bone') ||
    id.includes('femur') ||
    id.includes('patella') ||
    id.includes('tibia') ||
    id.includes('fibula') ||
    id.includes('talus') ||
    id.includes('calcaneus') ||
    id.includes('navicular') ||
    id.includes('cuboid') ||
    id.includes('cuneiform') ||
    id.includes('metatarsal') ||
    id.includes('-toe-') ||
    id.includes('sesamoid-bones-of-the-foot') ||
    id === 'sacrum' ||
    id === 'coccyx'
  )
}

export function isHeadOrHandBone(id: string): boolean {
  return (
    id.includes('skull') ||
    id.includes('frontal') ||
    id.includes('parietal') ||
    id.includes('occipital') ||
    id.includes('temporal') ||
    id.includes('sphenoid') ||
    id.includes('ethmoid') ||
    id.includes('nasal') ||
    id.includes('lacrimal') ||
    id.includes('zygomatic') ||
    id.includes('maxilla') ||
    id.includes('palatine') ||
    id.includes('vomer') ||
    id.includes('mandible') ||
    id.includes('hyoid') ||
    id.includes('finger') ||
    id.includes('thumb') ||
    id.includes('metacarpal') ||
    id.includes('carpal') ||
    id.includes('scaphoid') ||
    id.includes('lunate') ||
    id.includes('triquetrum') ||
    id.includes('pisiform') ||
    id.includes('trapezium') ||
    id.includes('trapezoid') ||
    id.includes('capitate') ||
    id.includes('hamate')
  )
}

export const ZONE_LIST: AnatomicalZone[] = Object.values(ANATOMICAL_ZONES)

export interface ResolvedHit {
  zoneId: AnatomicalZoneId
  hoverLabel: string
}

/**
 * Resolves a 3D raycast hit on body.glb, muscles.glb, or skeleton.glb into a running-injury zone
 * and an accurate anatomical hover label. Returns null for head, neck, torso, arms, and hands
 * so upper-body regions never falsely report lower-limb labels.
 */
export function resolveHitToSpot(
  meshId: string,
  point: [number, number, number]
): ResolvedHit | null {
  const [x, y, z] = point

  // Reject head, neck, torso, and hanging arms/hands immediately
  if (y > 0.56 || Math.abs(x) > 0.72) {
    return null
  }
  if (meshId !== 'body-surface' && !LOWER_LIMB_MUSCLES.has(meshId) && !isLowerLimbBone(meshId)) {
    return null
  }

  // 1. Specific anatomical mesh overrides
  if (meshId === 'calcaneal-tendon' || meshId === 'gastrocnemius' || meshId === 'plantaris') {
    return { zoneId: 'calf-achilles', hoverLabel: 'Calf & Achilles' }
  }
  if (meshId === 'soleus') {
    return z > -0.11 && y < -2.0
      ? { zoneId: 'shin', hoverLabel: 'Medial Shin (Deep Soleus)' }
      : { zoneId: 'calf-achilles', hoverLabel: 'Calf & Achilles' }
  }
  if (meshId.includes('patella')) {
    return { zoneId: 'anterior-knee', hoverLabel: 'Front Knee (Patella)' }
  }
  if (meshId === 'gluteus-medius' || meshId === 'gluteus-minimus') {
    return { zoneId: 'lateral-hip', hoverLabel: 'Outer Hip' }
  }
  if (meshId === 'gluteus-maximus') {
    return Math.abs(x) > 0.44
      ? { zoneId: 'lateral-hip', hoverLabel: 'Outer Hip' }
      : { zoneId: 'posterior-thigh', hoverLabel: 'Posterior Hip & Hamstring' }
  }
  if (meshId === 'biceps-femoris' || meshId === 'semitendinosus' || meshId === 'semimembranosus') {
    return { zoneId: 'posterior-thigh', hoverLabel: 'Hamstring' }
  }
  if (meshId === 'rectus-femoris' || meshId === 'vastus-medialis' || meshId === 'vastus-intermedius') {
    return {
      zoneId: 'anterior-knee',
      hoverLabel: y > -1.24 ? 'Anterior Thigh (Quad)' : 'Front Knee',
    }
  }
  if (meshId === 'vastus-lateralis' || meshId === 'tensor-fasciae-latae') {
    return {
      zoneId: 'lateral-knee',
      hoverLabel: y > -1.24 ? 'Outer Thigh (ITB)' : 'Outer Knee',
    }
  }
  if (
    meshId === 'tibialis-anterior' ||
    meshId === 'extensor-digitorum-longus' ||
    meshId === 'extensor-hallucis-longus' ||
    meshId.includes('tibia')
  ) {
    return { zoneId: 'shin', hoverLabel: 'Shin' }
  }
  if (
    meshId === 'flexor-digitorum-brevis' ||
    meshId === 'abductor-hallucis' ||
    meshId === 'flexor-hallucis-brevis' ||
    meshId.includes('calcaneus') ||
    meshId.includes('talus') ||
    meshId.includes('fibularis') ||
    meshId === 'tibialis-posterior'
  ) {
    return y > -2.75 && z < -0.15
      ? { zoneId: 'calf-achilles', hoverLabel: 'Calf & Achilles' }
      : { zoneId: 'foot-ankle', hoverLabel: 'Foot & Ankle' }
  }

  // 2. Spatial coordinate resolution for body-surface & femur/hip bones
  if (y > -0.22 && y <= 0.56) {
    if (z < -0.16 && Math.abs(x) < 0.42) {
      return { zoneId: 'posterior-thigh', hoverLabel: 'Upper Hamstring' }
    }
    return { zoneId: 'lateral-hip', hoverLabel: 'Outer Hip' }
  }

  if (y > -1.24 && y <= -0.22) {
    if (z < -0.05) return { zoneId: 'posterior-thigh', hoverLabel: 'Hamstring' }
    if (Math.abs(x) > 0.45) return { zoneId: 'lateral-knee', hoverLabel: 'Outer Thigh (ITB)' }
    return { zoneId: 'anterior-knee', hoverLabel: 'Anterior Thigh (Quad)' }
  }

  if (y > -1.85 && y <= -1.24) {
    if (z < -0.13) return { zoneId: 'calf-achilles', hoverLabel: 'Upper Calf' }
    if (Math.abs(x) > 0.41 && z < 0.08) return { zoneId: 'lateral-knee', hoverLabel: 'Outer Knee' }
    return { zoneId: 'anterior-knee', hoverLabel: 'Front Knee' }
  }

  if (y > -2.85 && y <= -1.85) {
    return z <= -0.1
      ? { zoneId: 'calf-achilles', hoverLabel: 'Calf & Achilles' }
      : { zoneId: 'shin', hoverLabel: 'Shin' }
  }

  if (y <= -2.85) {
    return { zoneId: 'foot-ankle', hoverLabel: 'Foot & Ankle' }
  }

  const mapped = MESH_TO_ZONE_MAP[meshId]
  return mapped ? { zoneId: mapped, hoverLabel: ANATOMICAL_ZONES[mapped].shortLabel } : null
}

export function formatAnatomyLabel(id: string): string {
  if (id === 'body-surface') return 'Surface Anatomy'
  return id
    .replace(/^(right|left)-/, '')
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ')
}
