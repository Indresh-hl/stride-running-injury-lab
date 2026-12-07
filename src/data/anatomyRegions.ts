import type { AnatomicalZone, AnatomicalZoneId } from '@/types/clinical'

export const ANATOMICAL_ZONES: Record<AnatomicalZoneId, AnatomicalZone> = {
  'anterior-knee': {
    id: 'anterior-knee',
    name: 'Anterior & Peripatellar Knee',
    shortLabel: 'Front Knee',
    bodyRegionSummary: 'Patella, quadriceps tendon, and patellar tendon below the kneecap.',
    hotspot: [-0.34, -1.6, 0.16],
    cameraDirection: [-0.28, 0.08, 1.0],
    cameraDistance: 2.35,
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
    cameraDirection: [0.95, 0.08, 0.35],
    cameraDistance: 2.55,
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
    cameraDirection: [0.42, 0.05, 0.9],
    cameraDistance: 2.35,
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
    cameraDirection: [-0.35, 0.06, -1.0],
    cameraDistance: 2.45,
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
    cameraDirection: [0.58, 0.32, 0.85],
    cameraDistance: 2.15,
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
    cameraDirection: [-0.95, 0.12, -0.3],
    cameraDistance: 2.55,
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
    cameraDirection: [0.3, 0.08, -1.0],
    cameraDistance: 2.55,
    xrayMuscles: ['biceps-femoris', 'semitendinosus', 'semimembranosus', 'gluteus-maximus'],
    xrayBones: ['right-hip-bone', 'left-hip-bone', 'right-femur', 'left-femur'],
    injuryIds: ['proximal-hamstring'],
  },
}

/** Map direct 3D mesh clicks on BodyParts3D muscles/bones to the best anatomical zone */
export const MESH_TO_ZONE_MAP: Record<string, AnatomicalZoneId> = {
  // Anterior knee
  'rectus-femoris': 'anterior-knee',
  'vastus-medialis': 'anterior-knee',
  'vastus-intermedius': 'anterior-knee',
  'right-patella': 'anterior-knee',
  'left-patella': 'anterior-knee',

  // Lateral knee / thigh
  'tensor-fasciae-latae': 'lateral-knee',
  'vastus-lateralis': 'lateral-knee',

  // Shin
  'tibialis-anterior': 'shin',
  'extensor-digitorum-longus': 'shin',
  'extensor-hallucis-longus': 'shin',
  'right-tibia': 'shin',
  'left-tibia': 'shin',

  // Calf & Achilles
  'calcaneal-tendon': 'calf-achilles',
  gastrocnemius: 'calf-achilles',
  soleus: 'calf-achilles',
  plantaris: 'calf-achilles',

  // Foot & Ankle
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

  // Lateral hip
  'gluteus-medius': 'lateral-hip',
  'gluteus-minimus': 'lateral-hip',
  'right-hip-bone': 'lateral-hip',
  'left-hip-bone': 'lateral-hip',

  // Posterior thigh
  'biceps-femoris': 'posterior-thigh',
  semitendinosus: 'posterior-thigh',
  semimembranosus: 'posterior-thigh',
  'gluteus-maximus': 'posterior-thigh',
}

export const ZONE_LIST: AnatomicalZone[] = Object.values(ANATOMICAL_ZONES)

/**
 * Automatically identifies the exact anatomical running-injury zone from a 3D raycast hit
 * using both the clicked mesh ID and exact 3D coordinate (works on left & right legs).
 */
export function resolveHitToSpot(
  meshId: string,
  point: [number, number, number]
): AnatomicalZoneId {
  const [x, y, z] = point

  // 1. High-specificity structure overrides first
  if (meshId === 'calcaneal-tendon' || meshId === 'gastrocnemius' || meshId === 'plantaris') {
    return 'calf-achilles'
  }
  if (meshId.includes('patella')) return 'anterior-knee'
  if (meshId === 'gluteus-medius' || meshId === 'gluteus-minimus') return 'lateral-hip'
  if (meshId === 'biceps-femoris' || meshId === 'semitendinosus' || meshId === 'semimembranosus') {
    return 'posterior-thigh'
  }
  if (
    meshId === 'flexor-digitorum-brevis' ||
    meshId === 'abductor-hallucis' ||
    meshId === 'flexor-hallucis-brevis' ||
    meshId.includes('calcaneus') ||
    meshId.includes('talus') ||
    meshId.includes('fibularis')
  ) {
    return y > -2.75 && z < -0.15 ? 'calf-achilles' : 'foot-ankle'
  }

  // 2. Spatial coordinate resolution across the lower kinetic chain
  if (y > -0.25 && y < 0.65) {
    return z < -0.16 && Math.abs(x) < 0.42 ? 'posterior-thigh' : 'lateral-hip'
  }
  if (y >= -1.28 && y <= -0.25) {
    if (z < -0.05) return 'posterior-thigh'
    return Math.abs(x) > 0.46 ? 'lateral-knee' : 'anterior-knee'
  }
  if (y > -1.85 && y < -1.28) {
    if (z < -0.14) return 'calf-achilles'
    return Math.abs(x) > 0.42 && z < 0.08 ? 'lateral-knee' : 'anterior-knee'
  }
  if (y > -2.85 && y <= -1.85) {
    return z <= -0.1 ? 'calf-achilles' : 'shin'
  }
  if (y <= -2.85) {
    return 'foot-ankle'
  }

  return MESH_TO_ZONE_MAP[meshId] ?? 'anterior-knee'
}

export function formatAnatomyLabel(id: string): string {
  return id
    .replace(/^(right|left)-/, '')
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ')
}
