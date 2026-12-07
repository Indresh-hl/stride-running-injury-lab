'use client'

import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber'
import { OrbitControls, useGLTF } from '@react-three/drei'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import * as THREE from 'three'
import {
  ANATOMICAL_ZONES,
  LOWER_LIMB_MUSCLES,
  TENDON_FASCIA_MESHES,
  formatAnatomyLabel,
  isHeadOrHandBone,
  isHeadOrHandMuscle,
  isLowerLimbBone,
  resolveHitToSpot,
} from '@/data/anatomyRegions'
import type { AnatomicalZoneId, InjuryProfile } from '@/types/clinical'
import { Activity, Bone, RotateCcw, User } from 'lucide-react'

export type ViewerMode = 'body' | 'muscle' | 'bones'
export type CameraPreset = 'front' | 'back' | 'left' | 'right'

interface AnatomyViewer3DProps {
  selectedZoneId: AnatomicalZoneId | null
  selectedInjury: InjuryProfile | null
  selectedMeshId: string | null
  viewerMode: ViewerMode
  highlightWeakLinks: boolean
  hasDrawerOpen: boolean
  onSelectSpot: (
    zoneId: AnatomicalZoneId,
    meshId: string,
    hitPoint: [number, number, number]
  ) => void
  onChangeMode: (mode: ViewerMode) => void
  onResetView: () => void
}

const DESKTOP_FULL_POS: [number, number, number] = [-0.95, -0.22, 13.0]
const DESKTOP_FULL_TARGET: [number, number, number] = [-0.95, -0.32, 0]
const MOBILE_FULL_POS: [number, number, number] = [0, -0.18, 14.8]
const MOBILE_FULL_TARGET: [number, number, number] = [0, -0.3, 0]

const CAMERA_PRESETS: Record<
  CameraPreset,
  { pos: [number, number, number]; target: [number, number, number] }
> = {
  front: { pos: [-0.95, -0.22, 13.0], target: [-0.95, -0.32, 0] },
  back: { pos: [-0.95, -0.22, -13.0], target: [-0.95, -0.32, 0] },
  left: { pos: [12.4, -0.22, 0.3], target: [0, -0.32, 0] },
  right: { pos: [-12.4, -0.22, 0.3], target: [0, -0.32, 0] },
}

function KineticChainArc({
  from,
  to,
}: {
  from: [number, number, number]
  to: [number, number, number]
}) {
  const tubeGeo = useMemo(() => {
    const start = new THREE.Vector3(...from)
    const end = new THREE.Vector3(...to)
    const mid = start.clone().lerp(end, 0.5)
    mid.x += start.x < 0 ? -0.34 : 0.34
    mid.z += 0.24
    const curve = new THREE.QuadraticBezierCurve3(start, mid, end)
    return new THREE.TubeGeometry(curve, 36, 0.015, 10, false)
  }, [from, to])

  useEffect(() => {
    return () => {
      tubeGeo.dispose()
    }
  }, [tubeGeo])

  return (
    <mesh geometry={tubeGeo}>
      <meshStandardMaterial
        color="#d97706"
        emissive="#92400e"
        emissiveIntensity={0.45}
        roughness={0.35}
      />
    </mesh>
  )
}

function useIsCompactViewport() {
  const [compact, setCompact] = useState(false)
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 639px)')
    const sync = () => setCompact(mq.matches)
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])
  return compact
}

function CameraRig({
  selectedZoneId,
  selectedInjury,
  highlightWeakLinks,
  presetTrigger,
  preset,
  hasDrawerOpen,
  isCompactViewport,
  controlsRef,
  runnerGroupRef,
}: {
  selectedZoneId: AnatomicalZoneId | null
  selectedInjury: InjuryProfile | null
  highlightWeakLinks: boolean
  presetTrigger: number
  preset: CameraPreset | null
  hasDrawerOpen: boolean
  isCompactViewport: boolean
  controlsRef: React.RefObject<OrbitControlsImpl | null>
  runnerGroupRef: React.RefObject<THREE.Group | null>
}) {
  const { camera } = useThree()
  const desiredPos = useRef(new THREE.Vector3(...DESKTOP_FULL_POS))
  const desiredTarget = useRef(new THREE.Vector3(...DESKTOP_FULL_TARGET))
  const isAnimating = useRef(false)
  const introDone = useRef(false)
  const introProgress = useRef(0)

  useEffect(() => {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (reduced) {
      introProgress.current = 1
      introDone.current = true
      if (runnerGroupRef.current) runnerGroupRef.current.position.set(0, 0, 0)
    } else if (runnerGroupRef.current) {
      runnerGroupRef.current.position.set(0, 0, -0.9)
    }
  }, [runnerGroupRef])

  useEffect(() => {
    if (selectedZoneId) {
      const zone = ANATOMICAL_ZONES[selectedZoneId]
      const hasGluteWeakLink =
        highlightWeakLinks &&
        Boolean(selectedInjury?.xrayTargets.weakLinkMeshes.some((m) => m.includes('gluteus')))

      let targetY = zone.cameraTarget[1]
      let dist = zone.cameraDistance

      if (
        hasGluteWeakLink &&
        (selectedZoneId === 'shin' ||
          selectedZoneId === 'calf-achilles' ||
          selectedZoneId === 'foot-ankle')
      ) {
        targetY = -1.42
        dist = Math.max(dist, 6.7)
      }

      const targetX =
        zone.cameraTarget[0] + (hasDrawerOpen && !isCompactViewport ? 0.88 : 0)
      const adjustedY = targetY + (hasDrawerOpen && isCompactViewport ? -1.25 : 0)
      const adjustedDist =
        dist + (hasDrawerOpen && !isCompactViewport ? 0.45 : isCompactViewport ? 2.35 : 0)

      const target = new THREE.Vector3(targetX, adjustedY, zone.cameraTarget[2])
      const dir = new THREE.Vector3(...zone.cameraDirection).normalize()

      desiredTarget.current.copy(target)
      desiredPos.current.copy(target).addScaledVector(dir, adjustedDist)
      isAnimating.current = true
    } else if (presetTrigger === 0) {
      const pos = isCompactViewport ? MOBILE_FULL_POS : DESKTOP_FULL_POS
      const tgt = isCompactViewport ? MOBILE_FULL_TARGET : DESKTOP_FULL_TARGET
      desiredPos.current.set(...pos)
      desiredTarget.current.set(...tgt)
      isAnimating.current = true
    }
  }, [
    selectedZoneId,
    selectedInjury,
    highlightWeakLinks,
    hasDrawerOpen,
    isCompactViewport,
    presetTrigger,
  ])

  useEffect(() => {
    if (preset && presetTrigger > 0) {
      if (preset === 'front' && isCompactViewport && !selectedZoneId) {
        desiredPos.current.set(...MOBILE_FULL_POS)
        desiredTarget.current.set(...MOBILE_FULL_TARGET)
      } else {
        const p = CAMERA_PRESETS[preset]
        desiredPos.current.set(...p.pos)
        desiredTarget.current.set(...p.target)
      }
      isAnimating.current = true
    }
  }, [preset, presetTrigger, isCompactViewport, selectedZoneId])

  useFrame((_, delta) => {
    if (!introDone.current) {
      introProgress.current = Math.min(1, introProgress.current + delta * 1.35)
      const ease = 1 - Math.pow(1 - introProgress.current, 3)
      if (runnerGroupRef.current) {
        runnerGroupRef.current.position.z = -0.9 * (1 - ease)
      }
      if (introProgress.current >= 1) {
        introDone.current = true
      }
    }

    if (isAnimating.current && controlsRef.current) {
      const t = 1 - Math.exp(-5.5 * delta)
      camera.position.lerp(desiredPos.current, t)
      controlsRef.current.target.lerp(desiredTarget.current, t)
      controlsRef.current.update()

      if (
        camera.position.distanceTo(desiredPos.current) < 0.025 &&
        controlsRef.current.target.distanceTo(desiredTarget.current) < 0.025
      ) {
        isAnimating.current = false
      }
    }
  })

  useEffect(() => {
    const ctrl = controlsRef.current
    if (!ctrl) return
    const stopAnim = () => {
      isAnimating.current = false
    }
    ctrl.addEventListener('start', stopAnim)
    return () => ctrl.removeEventListener('start', stopAnim)
  }, [controlsRef])

  return null
}

function AnatomicalMaleRig({
  selectedZoneId,
  selectedInjury,
  selectedMeshId,
  viewerMode,
  highlightWeakLinks,
  runnerGroupRef,
  onHoverSpot,
  onSelectSpot,
}: {
  selectedZoneId: AnatomicalZoneId | null
  selectedInjury: InjuryProfile | null
  selectedMeshId: string | null
  viewerMode: ViewerMode
  highlightWeakLinks: boolean
  runnerGroupRef: React.RefObject<THREE.Group | null>
  onHoverSpot: (
    info: { zoneId: AnatomicalZoneId; hoverLabel: string; meshId: string } | null
  ) => void
  onSelectSpot: (
    zoneId: AnatomicalZoneId,
    meshId: string,
    point: [number, number, number]
  ) => void
}) {
  const bodyGltf = useGLTF('/models/body.glb')
  const musclesGltf = useGLTF('/models/muscles.glb')
  const skeletonGltf = useGLTF('/models/skeleton.glb')

  const bodyMeshes = useMemo(() => {
    const list: { id: string; geometry: THREE.BufferGeometry }[] = []
    bodyGltf.scene.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh
        if (mesh.geometry) list.push({ id: mesh.name || 'body-surface', geometry: mesh.geometry })
      }
    })
    return list
  }, [bodyGltf])

  const muscleMeshes = useMemo(() => {
    const list: { id: string; geometry: THREE.BufferGeometry }[] = []
    musclesGltf.scene.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh
        const id = mesh.name || obj.parent?.name || ''
        if (id && mesh.geometry) list.push({ id, geometry: mesh.geometry })
      }
    })
    return list
  }, [musclesGltf])

  const boneMeshes = useMemo(() => {
    const list: { id: string; geometry: THREE.BufferGeometry }[] = []
    skeletonGltf.scene.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh
        const id = mesh.name || obj.parent?.name || ''
        if (id && mesh.geometry) list.push({ id, geometry: mesh.geometry })
      }
    })
    return list
  }, [skeletonGltf])

  const materials = useMemo(() => {
    // Realistic human skin tone + matte athletic compression shorts/briefs (isolated to pelvis, never touching hands)
    const bodyHuman = new THREE.MeshPhysicalMaterial({
      color: '#d49a7b',
      roughness: 0.58,
      metalness: 0.0,
      clearcoat: 0.04,
      clearcoatRoughness: 0.6,
    })
    bodyHuman.onBeforeCompile = (shader) => {
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vBodyWorldPos;')
        .replace(
          '#include <worldpos_vertex>',
          '#include <worldpos_vertex>\nvBodyWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;'
        )
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vBodyWorldPos;')
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
           float shortsTop = 1.0 - smoothstep(0.11, 0.14, vBodyWorldPos.y);
           float shortsBottom = smoothstep(-0.68, -0.64, vBodyWorldPos.y);
           float shortsWidth = 1.0 - smoothstep(0.60, 0.65, abs(vBodyWorldPos.x));
           float shortsMask = shortsTop * shortsBottom * shortsWidth;
           float waistBand = smoothstep(0.06, 0.09, vBodyWorldPos.y) * shortsTop * shortsWidth;
           vec3 fabricCol = mix(vec3(0.032, 0.042, 0.065), vec3(0.065, 0.08, 0.115), waistBand);
           diffuseColor.rgb = mix(diffuseColor.rgb, fabricCol, shortsMask);`
        )
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <roughnessmap_fragment>',
        `#include <roughnessmap_fragment>
         float rTop = 1.0 - smoothstep(0.11, 0.14, vBodyWorldPos.y);
         float rBot = smoothstep(-0.68, -0.64, vBodyWorldPos.y);
         float rWid = 1.0 - smoothstep(0.60, 0.65, abs(vBodyWorldPos.x));
         roughnessFactor = mix(roughnessFactor, 0.84, rTop * rBot * rWid);`
      )
    }

    return {
      bodyHuman,

      // Distinct anatomical tissue tones in Muscle layer
      muscleRedPrimary: new THREE.MeshStandardMaterial({
        color: '#a3363b',
        roughness: 0.56,
        metalness: 0.02,
      }),
      muscleRedDeep: new THREE.MeshStandardMaterial({
        color: '#8c2a2e',
        roughness: 0.6,
        metalness: 0.02,
      }),
      // Muted context tone when another specific muscle is clicked so the clicked muscle pops cleanly
      muscleSubduedA: new THREE.MeshStandardMaterial({
        color: '#8e5558',
        roughness: 0.68,
        metalness: 0.0,
      }),
      muscleSubduedB: new THREE.MeshStandardMaterial({
        color: '#7d494c',
        roughness: 0.7,
        metalness: 0.0,
      }),
      tendonPale: new THREE.MeshStandardMaterial({
        color: '#e3dacb',
        roughness: 0.45,
        metalness: 0.02,
      }),
      muscleUpperMuted: new THREE.MeshStandardMaterial({
        color: '#cbd5e1',
        roughness: 0.72,
        metalness: 0.0,
        transparent: true,
        opacity: 0.58,
      }),

      // Clicked / selected muscle stands out unmistakably from all other muscles
      muscleClicked: new THREE.MeshStandardMaterial({
        color: '#e11d48',
        emissive: '#9f1239',
        emissiveIntensity: 0.55,
        roughness: 0.34,
        metalness: 0.04,
      }),
      // Weak-link stabilizer muscle (Amber ONLY for weak links)
      muscleWeak: new THREE.MeshStandardMaterial({
        color: '#f59e0b',
        emissive: '#92400e',
        emissiveIntensity: 0.42,
        roughness: 0.38,
        metalness: 0.04,
      }),

      // Ivory Skeleton materials on white background
      boneIvory: new THREE.MeshStandardMaterial({
        color: '#ded5c3',
        roughness: 0.52,
        metalness: 0.02,
      }),
      boneHeadHandMuted: new THREE.MeshStandardMaterial({
        color: '#cbd5e1',
        roughness: 0.7,
        metalness: 0.0,
        transparent: true,
        opacity: 0.52,
      }),
      boneHighlight: new THREE.MeshStandardMaterial({
        color: '#93c5fd',
        emissive: '#1668e3',
        emissiveIntensity: 0.35,
        roughness: 0.4,
        metalness: 0.04,
      }),
    }
  }, [])

  useEffect(() => {
    return () => {
      Object.values(materials).forEach((m) => m.dispose())
    }
  }, [materials])

  const activeZone = selectedZoneId ? ANATOMICAL_ZONES[selectedZoneId] : null

  const weakLinkSet = useMemo(() => {
    const s = new Set<string>()
    if (highlightWeakLinks && selectedInjury) {
      selectedInjury.xrayTargets.weakLinkMeshes.forEach((m) => s.add(m))
    }
    return s
  }, [highlightWeakLinks, selectedInjury])

  const boneHighlightSet = useMemo(() => {
    const s = new Set<string>(activeZone?.xrayBones ?? [])
    selectedInjury?.xrayTargets.primaryBones.forEach((b) => s.add(b))
    return s
  }, [activeZone, selectedInjury])

  const handlePointerMove = (e: ThreeEvent<PointerEvent>, meshId: string) => {
    e.stopPropagation()
    const pt: [number, number, number] = [e.point.x, e.point.y, e.point.z]
    const hit = resolveHitToSpot(meshId, pt)
    if (!hit) {
      document.body.style.cursor = 'auto'
      onHoverSpot(null)
      return
    }
    document.body.style.cursor = 'pointer'
    onHoverSpot({ zoneId: hit.zoneId, hoverLabel: hit.hoverLabel, meshId })
  }

  const handlePointerOut = () => {
    document.body.style.cursor = 'auto'
    onHoverSpot(null)
  }

  const handleClick = (e: ThreeEvent<MouseEvent>, meshId: string) => {
    e.stopPropagation()
    const pt: [number, number, number] = [e.point.x, e.point.y, e.point.z]
    const hit = resolveHitToSpot(meshId, pt)
    if (!hit) return
    onSelectSpot(hit.zoneId, meshId, pt)
  }

  const showHipToKneeArc =
    highlightWeakLinks &&
    selectedInjury &&
    (selectedInjury.zoneId === 'anterior-knee' ||
      selectedInjury.zoneId === 'lateral-knee' ||
      selectedInjury.zoneId === 'shin') &&
    selectedInjury.xrayTargets.weakLinkMeshes.some((m) => m.includes('gluteus'))

  const showBody = viewerMode === 'body'
  const showMuscles = viewerMode === 'muscle'
  const showBones = viewerMode === 'bones' || viewerMode === 'muscle'
  const hasSelectedMuscle = Boolean(selectedZoneId && selectedMeshId)

  return (
    <group ref={runnerGroupRef} onPointerOut={handlePointerOut}>
      {/* Layer 1: Realistic Standing Male Body with Athletic Compression Shorts */}
      {showBody && (
        <group>
          {bodyMeshes.map(({ id, geometry }) => (
            <mesh
              key={id}
              name={id}
              geometry={geometry}
              material={materials.bodyHuman}
              onPointerMove={(e) => handlePointerMove(e, id)}
              onClick={(e) => handleClick(e, id)}
            />
          ))}
        </group>
      )}

      {/* Layer 2: Muscular & Tendon System (Clicked muscle distinctly highlighted from all others) */}
      {showMuscles && (
        <group>
          {muscleMeshes.map(({ id, geometry }, idx) => {
            if (isHeadOrHandMuscle(id)) return null

            const isLower = LOWER_LIMB_MUSCLES.has(id)
            const isWeak = weakLinkSet.has(id)
            const isClickedMuscle = Boolean(selectedZoneId) && id === selectedMeshId

            let mat: THREE.Material
            if (isClickedMuscle) {
              mat = materials.muscleClicked
            } else if (isWeak) {
              mat = materials.muscleWeak
            } else if (!isLower) {
              mat = materials.muscleUpperMuted
            } else if (TENDON_FASCIA_MESHES.has(id)) {
              mat = materials.tendonPale
            } else if (hasSelectedMuscle) {
              mat = idx % 2 === 0 ? materials.muscleSubduedA : materials.muscleSubduedB
            } else {
              mat = idx % 2 === 0 ? materials.muscleRedPrimary : materials.muscleRedDeep
            }

            return (
              <mesh
                key={id}
                name={id}
                geometry={geometry}
                material={mat}
                onPointerMove={isLower ? (e) => handlePointerMove(e, id) : undefined}
                onClick={isLower ? (e) => handleClick(e, id) : undefined}
              />
            )
          })}
        </group>
      )}

      {/* Layer 3: Skeletal System (Unified Coordinate Space) */}
      {showBones && (
        <group>
          {boneMeshes.map(({ id, geometry }) => {
            if (viewerMode === 'muscle' && !isLowerLimbBone(id)) return null

            const isHighlighted =
              Boolean(selectedZoneId) &&
              (id === selectedMeshId || (viewerMode === 'bones' && boneHighlightSet.has(id)))
            const isHeadHand = isHeadOrHandBone(id)

            const mat = isHighlighted
              ? materials.boneHighlight
              : isHeadHand
                ? materials.boneHeadHandMuted
                : materials.boneIvory

            return (
              <mesh
                key={id}
                name={id}
                geometry={geometry}
                material={mat}
                onPointerMove={
                  viewerMode === 'bones' ? (e) => handlePointerMove(e, id) : undefined
                }
                onClick={viewerMode === 'bones' ? (e) => handleClick(e, id) : undefined}
              />
            )
          })}
        </group>
      )}

      {/* Weak-Link Kinetic Chain Vector */}
      {showHipToKneeArc && activeZone && (
        <KineticChainArc from={[-0.57, 0.16, -0.04]} to={activeZone.hotspot} />
      )}
    </group>
  )
}

const MODE_OPTIONS: {
  id: ViewerMode
  label: string
  icon: React.ComponentType<{ className?: string }>
}[] = [
  { id: 'body', label: 'Body', icon: User },
  { id: 'muscle', label: 'Muscle', icon: Activity },
  { id: 'bones', label: 'Skeleton', icon: Bone },
]

export default function AnatomyViewer3D({
  selectedZoneId,
  selectedInjury,
  selectedMeshId,
  viewerMode,
  highlightWeakLinks,
  hasDrawerOpen,
  onSelectSpot,
  onChangeMode,
  onResetView,
}: AnatomyViewer3DProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const controlsRef = useRef<OrbitControlsImpl | null>(null)
  const runnerGroupRef = useRef<THREE.Group | null>(null)
  const isCompactViewport = useIsCompactViewport()

  const [hoveredSpot, setHoveredSpot] = useState<{
    zoneId: AnatomicalZoneId
    hoverLabel: string
    meshId: string
  } | null>(null)
  const [preset, setPreset] = useState<CameraPreset | null>(null)
  const [presetTrigger, setPresetTrigger] = useState(0)
  const [isVisible, setIsVisible] = useState(true)

  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          setIsVisible(entry.isIntersecting && document.visibilityState === 'visible')
        }
      },
      { rootMargin: '150px' }
    )
    observer.observe(el)
    const onVis = () => setIsVisible(document.visibilityState === 'visible')
    document.addEventListener('visibilitychange', onVis)
    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', onVis)
    }
  }, [])

  const triggerPreset = (p: CameraPreset) => {
    setPreset(p)
    setPresetTrigger((n) => n + 1)
  }

  return (
    <div
      ref={containerRef}
      className="relative h-full w-full select-none overflow-hidden bg-[var(--bg-canvas)]"
    >
      {/* Subtle White Daylight Studio Floor Vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_65%_at_55%_48%,rgba(226,232,240,0.42)_0%,rgba(255,255,255,0)_74%)]"
      />

      {/* Minimal Top-Center Hover Readout (appears ONLY on lower-limb hover) */}
      <div
        className={`pointer-events-none absolute inset-x-0 top-3.5 z-20 flex justify-center px-4 transition-[padding] duration-300 ease-[var(--ease-out)] ${
          hasDrawerOpen ? 'sm:pr-[476px]' : ''
        }`}
      >
        {hoveredSpot && (
          <div className="chrome-dock flex items-center gap-2 rounded-full px-4 py-1.5 text-sm">
            <span className="h-2 w-2 rounded-full bg-[var(--color-action)]" />
            <span className="font-semibold text-[var(--text-primary)]">
              {hoveredSpot.hoverLabel}
            </span>
            {hoveredSpot.meshId !== 'body-surface' && (
              <>
                <span className="text-[var(--text-muted)]">·</span>
                <span className="text-[var(--text-secondary)]">
                  {formatAnatomyLabel(hoveredSpot.meshId)}
                </span>
              </>
            )}
            <span className="hidden sm:inline text-[var(--text-muted)]">· Click to isolate</span>
          </div>
        )}
      </div>

      {/* Three.js Canvas on White Studio Ground */}
      <Canvas
        dpr={[1, 2]}
        frameloop={isVisible ? 'always' : 'demand'}
        camera={{ position: DESKTOP_FULL_POS, fov: 36, near: 0.1, far: 60 }}
        gl={{
          antialias: true,
          alpha: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.02,
        }}
        className="h-full w-full"
      >
        {/* Daylight 3-Point Anatomical Studio Lighting */}
        <hemisphereLight args={['#ffffff', '#cbd5e1', 1.05]} />
        <directionalLight position={[4.5, 6.5, 6.0]} intensity={1.55} color="#fffaf4" />
        <directionalLight position={[-5.5, 2.5, -4.5]} intensity={0.9} color="#dbeafe" />
        <directionalLight position={[0.0, -2.0, 5.5]} intensity={0.5} color="#f8fafc" />

        {/* Subtle Neutral Ground Ring beneath feet */}
        <group position={[0, -3.36, 0]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.92, 0.96, 72]} />
            <meshBasicMaterial color="#94a3b8" transparent opacity={0.42} />
          </mesh>
        </group>

        <Suspense fallback={null}>
          <AnatomicalMaleRig
            selectedZoneId={selectedZoneId}
            selectedInjury={selectedInjury}
            selectedMeshId={selectedMeshId}
            viewerMode={viewerMode}
            highlightWeakLinks={highlightWeakLinks}
            runnerGroupRef={runnerGroupRef}
            onHoverSpot={setHoveredSpot}
            onSelectSpot={onSelectSpot}
          />
        </Suspense>

        <CameraRig
          selectedZoneId={selectedZoneId}
          selectedInjury={selectedInjury}
          highlightWeakLinks={highlightWeakLinks}
          preset={preset}
          presetTrigger={presetTrigger}
          hasDrawerOpen={hasDrawerOpen}
          isCompactViewport={isCompactViewport}
          controlsRef={controlsRef}
          runnerGroupRef={runnerGroupRef}
        />

        <OrbitControls
          ref={controlsRef}
          enableDamping
          dampingFactor={0.08}
          minDistance={2.4}
          maxDistance={17}
          target={DESKTOP_FULL_TARGET}
        />
      </Canvas>

      {/* Stage Dock: Bottom single-row on Desktop & initial Mobile; Top single-row on Mobile when half-sheet is open */}
      <div
        className={`pointer-events-none absolute inset-x-0 z-20 flex flex-col items-center gap-1.5 px-2.5 sm:px-4 transition-[padding,top,bottom] duration-300 ease-[var(--ease-out)] ${
          hasDrawerOpen
            ? 'top-2.5 sm:top-auto sm:bottom-5 sm:pr-[476px]'
            : 'bottom-2.5 sm:bottom-4'
        }`}
      >
        <div className="pointer-events-auto chrome-dock flex max-w-full flex-nowrap items-center gap-0.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden rounded-full p-1">
          {MODE_OPTIONS.map(({ id, label, icon: Icon }) => {
            const active = viewerMode === id
            return (
              <button
                key={id}
                type="button"
                onClick={() => onChangeMode(id)}
                className={`pressable type-control flex min-h-[32px] shrink-0 whitespace-nowrap items-center gap-1 rounded-full px-3 py-1 sm:px-3.5 cursor-pointer ${
                  active
                    ? 'bg-[var(--color-action)] text-white'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Icon className="hidden sm:inline h-3.5 w-3.5 shrink-0" />
                <span>{label}</span>
              </button>
            )
          })}

          <span
            aria-hidden="true"
            className="mx-0.5 hidden sm:inline-block h-4 w-px shrink-0 bg-[var(--border-subtle)]"
          />

          <div className="hidden sm:flex shrink-0 items-center gap-0.5">
            {(['front', 'back', 'left', 'right'] as CameraPreset[]).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => triggerPreset(p)}
                className="pressable type-control min-h-[32px] whitespace-nowrap rounded-full px-2.5 py-1 capitalize text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                {p}
              </button>
            ))}
          </div>

          {selectedZoneId && (
            <button
              type="button"
              onClick={() => {
                onResetView()
                triggerPreset('front')
              }}
              className="pressable type-control flex min-h-[32px] shrink-0 whitespace-nowrap items-center gap-1 rounded-full bg-[var(--surface-2)] px-2.5 py-1 sm:px-3 text-[var(--text-primary)] hover:bg-[var(--border-subtle)] cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5 shrink-0" />
              <span>Reset</span>
            </button>
          )}
        </div>

        {!selectedZoneId && (
          <p className="text-center text-sm text-[var(--text-muted)]">
            <span className="hidden sm:inline">
              Drag to rotate · Switch Body, Muscle, or Skeleton · Click any muscle or limb to identify it
            </span>
            <span className="sm:hidden">
              Drag to rotate · Tap any leg zone to inspect
            </span>
          </p>
        )}
      </div>
    </div>
  )
}

useGLTF.preload('/models/body.glb')
useGLTF.preload('/models/muscles.glb')
useGLTF.preload('/models/skeleton.glb')
