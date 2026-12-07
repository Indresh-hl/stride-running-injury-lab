export type AnatomicalZoneId =
  | 'anterior-knee'
  | 'lateral-knee'
  | 'shin'
  | 'calf-achilles'
  | 'foot-ankle'
  | 'lateral-hip'
  | 'posterior-thigh'

export type PainMonitoringModel = 'silbernagel' | 'bone-stress-strict'

export interface ExerciseDefinition {
  id: string
  name: string
  category: 'isometric' | 'strength' | 'eccentric' | 'mobility' | 'gait-plyo'
  imagePath: string
  targetMuscles: string[]
  equipment: string
  setupCues: string[]
  executionCues: string[]
  commonMistakes: string[]
}

export interface PrescribedExercise {
  exerciseId: string
  sets: string
  reps: string
  tempo: string
  rest: string
  frequencyNote?: string
  clinicalNote: string
}

export interface RehabPhase {
  phaseNumber: 1 | 2 | 3
  title: string
  dayRangeLabel: string
  startDay: number
  endDay: number
  frequency: string
  goal: string
  exercises: PrescribedExercise[]
  progressionCriteria: string[]
}

export interface WeakMuscleLink {
  muscleName: string
  meshIds: string[]
  roleInRunning: string
  whyWeaknessCausesPain: string
}

export interface ClinicalCitation {
  authors: string
  year: number
  title: string
  journal: string
  identifier: string
  url: string
}

export interface SymptomQuestion {
  id: string
  prompt: string
  hint: string
  weight: number
}

export interface InjuryProfile {
  id: string
  name: string
  aka: string
  zoneId: AnatomicalZoneId
  severityTag: 'Overload Tendinopathy' | 'Joint / Fascia Overload' | 'Muscle Strain' | 'Bone Stress Differential'
  painModel: PainMonitoringModel
  xrayTargets: {
    primaryMuscles: string[]
    primaryBones: string[]
    weakLinkMeshes: string[]
  }
  symptomChecklist: SymptomQuestion[]
  symptomsSummary: string[]
  differentialClue: string
  redFlags: string[]
  whyItHappened: {
    summary: string
    loadVsCapacity: string
    biomechanicalFaults: string[]
    weakMuscles: WeakMuscleLink[]
  }
  totalDurationLabel: string
  totalDays: number
  rehabPhases: RehabPhase[]
  returnToRunRules: string[]
  citations: ClinicalCitation[]
}

export interface AnatomicalZone {
  id: AnatomicalZoneId
  name: string
  shortLabel: string
  bodyRegionSummary: string
  /** Normalized body position in unified coordinate space */
  hotspot: [number, number, number]
  /** Camera orbit target framing the full relevant kinetic chain (e.g. hip + knee) */
  cameraTarget: [number, number, number]
  /** Preferred camera direction vector when zooming into this zone */
  cameraDirection: [number, number, number]
  cameraDistance: number
  xrayMuscles: string[]
  xrayBones: string[]
  injuryIds: string[]
}
