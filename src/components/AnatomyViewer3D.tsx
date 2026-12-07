'use client'

import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber'
import { Html, OrbitControls, useGLTF } from '@react-three/drei'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import * as THREE from 'three'
import {
  ANATOMICAL_ZONES,
  formatAnatomyLabel,
  resolveHitToSpot,
} from '@/data/anatomyRegions'
import type { AnatomicalZoneId, InjuryProfile } from '@/types/clinical'
import { Eye, Layers, RotateCcw, Scan } from 'lucide-react'

export type ViewerMode = 'lens' | 'xray' | 'bones'
export type CameraPreset = 'front' | 'back' | 'left' | 'right'

interface AnatomyViewer3DProps {
  selectedZoneId: AnatomicalZoneId | null
  selectedInjury: InjuryProfile | null
  selectedMeshId: string | null
  viewerMode: ViewerMode
  highlightWeakLinks: boolean
  hasDrawerOpen: boolean
  onSelectSpot: (zoneId: AnatomicalZoneId, meshId: string, hitPoint: [number, number, number]) => void
  onChangeMode: (mode: ViewerMode) => void
  onResetView: () => void
}

const SKELETON_SCALE = 1.6
const SKELETON_OFFSET: [number, number, number] = [-0.000044, 0.000609, 0.050941]

const FULL_BODY_POS = new THREE.Vector3(-0.45, 0.25, 11.6)
const FULL_BODY_TARGET = new THREE.Vector3(-0.45, 0.15, 0)

const CAMERA_PRESETS: Record<CameraPreset, { pos: [number, number, number]; target: [number, number, number] }> = {
  front: { pos: [-0.45, 0.25, 11.6], target: [-0.45, 0.15, 0] },
  back: { pos: [-0.45, 0.25, -11.6], target: [-0.45, 0.15, 0] },
  left: { pos: [11.2, 0.15, 0.3], target: [0, 0.05, 0] },
  right: { pos: [-11.2, 0.15, 0.3], target: [0, 0.05, 0] },
}

interface SharedLensUniforms {
  uHoverPoint: { value: THREE.Vector3 }
  uHoverActive: { value: number }
  uLockedPoint: { value: THREE.Vector3 }
  uLockedActive: { value: number }
  uLensRadius: { value: number }
  uFullXray: { value: number }
  uBonesOnly: { value: number }
  uScanY: { value: number }
  uScanActive: { value: number }
}

function createMuscleLensMaterial(
  shared: SharedLensUniforms,
  role: 'normal' | 'pain' | 'weak'
): THREE.ShaderMaterial {
  const roleVal = role === 'pain' ? 1.0 : role === 'weak' ? 2.0 : 0.0
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: true,
    side: THREE.DoubleSide,
    uniforms: {
      ...shared,
      uRole: { value: roleVal },
    },
    vertexShader: `
      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;
      varying vec3 vViewDir;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        vWorldNormal = normalize(mat3(modelMatrix) * normal);
        vViewDir = normalize(cameraPosition - wp.xyz);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 uHoverPoint;
      uniform float uHoverActive;
      uniform vec3 uLockedPoint;
      uniform float uLockedActive;
      uniform float uLensRadius;
      uniform float uFullXray;
      uniform float uBonesOnly;
      uniform float uScanY;
      uniform float uScanActive;
      uniform float uRole;

      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;
      varying vec3 vViewDir;

      void main() {
        vec3 N = normalize(vWorldNormal);
        vec3 V = normalize(vViewDir);
        float ndotv = abs(dot(N, V));
        float fresnel = pow(1.0 - ndotv, 2.2);

        // Studio three-point lighting
        vec3 L1 = normalize(vec3(0.55, 0.8, 0.7));
        vec3 L2 = normalize(vec3(-0.7, 0.25, -0.5));
        float key = max(dot(N, L1), 0.0);
        float rim = max(dot(N, L2), 0.0);

        // Sculptural titanium-graphite physical surface
        vec3 bodyColor = vec3(0.24, 0.27, 0.33) + vec3(0.46, 0.49, 0.56) * key + vec3(0.16, 0.28, 0.42) * rim + vec3(0.20, 0.28, 0.38) * fresnel;

        // Compute lens factor (localized around cursor OR locked spot)
        float hoverMask = 0.0;
        float ringGlow = 0.0;
        if (uHoverActive > 0.5) {
          float d = distance(vWorldPos, uHoverPoint);
          hoverMask = max(hoverMask, 1.0 - smoothstep(uLensRadius * 0.72, uLensRadius, d));
          ringGlow = max(ringGlow, 1.0 - smoothstep(0.0, 0.045, abs(d - uLensRadius * 0.92)));
        }
        if (uLockedActive > 0.5) {
          float d2 = distance(vWorldPos, uLockedPoint);
          float lockRad = uLensRadius * 1.18;
          hoverMask = max(hoverMask, 1.0 - smoothstep(lockRad * 0.72, lockRad, d2));
          ringGlow = max(ringGlow, 0.65 * (1.0 - smoothstep(0.0, 0.045, abs(d2 - lockRad * 0.92))));
        }

        // Intro flash scan beam
        float scanGlow = 0.0;
        if (uScanActive > 0.5) {
          float sd = abs(vWorldPos.y - uScanY);
          scanGlow = 1.0 - smoothstep(0.0, 0.26, sd);
          hoverMask = max(hoverMask, scanGlow * 0.75);
        }

        float xrayAmount = clamp(max(uFullXray, hoverMask), 0.0, 1.0);

        // X-Ray Ghost color (Apple cyan holographic)
        vec3 xrayCyan = vec3(0.18, 0.68, 0.98) * (0.35 + fresnel * 1.35);
        float xrayAlpha = clamp(0.11 + fresnel * 0.44, 0.08, 0.58);

        // Highlighted Role colors inside X-ray or selected state
        vec3 finalColor = bodyColor;
        float finalAlpha = 1.0;

        if (uBonesOnly > 0.5 && uRole < 0.5) {
          discard;
        }

        if (uRole > 1.5) {
          // Weak-link stabilizer muscle (Warm Amber)
          vec3 amber = vec3(0.98, 0.62, 0.06) * (0.45 + 0.65 * key + 0.5 * fresnel);
          finalColor = mix(bodyColor, amber, max(xrayAmount, 0.85));
          finalAlpha = 0.96;
        } else if (uRole > 0.5) {
          // Primary injured/selected muscle (Coral Crimson)
          vec3 coral = vec3(0.98, 0.24, 0.24) * (0.45 + 0.7 * key + 0.45 * fresnel);
          finalColor = mix(bodyColor, coral, max(xrayAmount, 0.78));
          finalAlpha = 0.95;
        } else if (xrayAmount > 0.01) {
          finalColor = mix(bodyColor, xrayCyan, xrayAmount);
          finalAlpha = mix(1.0, xrayAlpha, xrayAmount);
        }

        // Crisp optical scan ring & intro flash highlight
        finalColor += vec3(0.35, 0.82, 1.0) * (ringGlow * 0.85 + scanGlow * 0.9);
        finalAlpha = clamp(finalAlpha + ringGlow * 0.45, 0.06, 1.0);

        gl_FragColor = vec4(finalColor, finalAlpha);
      }
    `,
  })
}

function createBoneLensMaterial(
  shared: SharedLensUniforms,
  highlighted: boolean
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: true,
    side: THREE.DoubleSide,
    uniforms: {
      ...shared,
      uHighlighted: { value: highlighted ? 1.0 : 0.0 },
    },
    vertexShader: `
      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;
      varying vec3 vViewDir;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        vWorldNormal = normalize(mat3(modelMatrix) * normal);
        vViewDir = normalize(cameraPosition - wp.xyz);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 uHoverPoint;
      uniform float uHoverActive;
      uniform vec3 uLockedPoint;
      uniform float uLockedActive;
      uniform float uLensRadius;
      uniform float uFullXray;
      uniform float uBonesOnly;
      uniform float uScanY;
      uniform float uScanActive;
      uniform float uHighlighted;

      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;
      varying vec3 vViewDir;

      void main() {
        float vis = max(uFullXray, uBonesOnly);

        if (uHoverActive > 0.5) {
          float d = distance(vWorldPos, uHoverPoint);
          vis = max(vis, 1.0 - smoothstep(uLensRadius * 0.75, uLensRadius * 0.98, d));
        }
        if (uLockedActive > 0.5) {
          float d2 = distance(vWorldPos, uLockedPoint);
          float lockRad = uLensRadius * 1.18;
          vis = max(vis, 1.0 - smoothstep(lockRad * 0.75, lockRad * 0.98, d2));
        }
        if (uScanActive > 0.5) {
          float sd = abs(vWorldPos.y - uScanY);
          vis = max(vis, 1.0 - smoothstep(0.0, 0.24, sd));
        }

        if (vis < 0.05) discard;

        vec3 N = normalize(vWorldNormal);
        vec3 V = normalize(vViewDir);
        float fresnel = pow(1.0 - abs(dot(N, V)), 1.8);
        vec3 L1 = normalize(vec3(0.5, 0.8, 0.7));
        float key = max(dot(N, L1), 0.0);

        vec3 ivory = vec3(0.76, 0.86, 0.94) * (0.45 + 0.55 * key) + vec3(0.35, 0.78, 1.0) * fresnel * 0.5;
        vec3 focusBone = vec3(0.45, 0.88, 1.0) * (0.65 + 0.45 * key + fresnel * 0.5);
        vec3 col = mix(ivory, focusBone, uHighlighted);

        gl_FragColor = vec4(col, clamp(vis, 0.0, 0.96));
      }
    `,
  })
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
    mid.z += 0.22
    const curve = new THREE.QuadraticBezierCurve3(start, mid, end)
    return new THREE.TubeGeometry(curve, 32, 0.015, 10, false)
  }, [from, to])

  return (
    <mesh geometry={tubeGeo}>
      <meshBasicMaterial color="#ff9f0a" transparent opacity={0.88} />
    </mesh>
  )
}

function CameraAndIntroRig({
  selectedZoneId,
  lockedPoint,
  presetTrigger,
  preset,
  hasDrawerOpen,
  controlsRef,
  sharedUniforms,
  runnerGroupRef,
}: {
  selectedZoneId: AnatomicalZoneId | null
  lockedPoint: [number, number, number] | null
  presetTrigger: number
  preset: CameraPreset | null
  hasDrawerOpen: boolean
  controlsRef: React.RefObject<OrbitControlsImpl | null>
  sharedUniforms: SharedLensUniforms
  runnerGroupRef: React.RefObject<THREE.Group | null>
}) {
  const { camera } = useThree()
  const desiredPos = useRef(FULL_BODY_POS.clone())
  const desiredTarget = useRef(FULL_BODY_TARGET.clone())
  const isAnimating = useRef(false)
  const introProgress = useRef(0)
  const introDone = useRef(false)

  // Check reduced motion preference once
  useEffect(() => {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (reduced) {
      introProgress.current = 1
      introDone.current = true
      sharedUniforms.uScanActive.value = 0
      if (runnerGroupRef.current) runnerGroupRef.current.position.set(0, 0, 0)
    } else {
      sharedUniforms.uScanActive.value = 1
      sharedUniforms.uScanY.value = 3.5
      if (runnerGroupRef.current) runnerGroupRef.current.position.set(0, 0, -1.5)
    }
  }, [sharedUniforms, runnerGroupRef])

  useEffect(() => {
    if (selectedZoneId) {
      const zone = ANATOMICAL_ZONES[selectedZoneId]
      const focusY = lockedPoint ? lockedPoint[1] : zone.hotspot[1]
      const focusZ = lockedPoint ? lockedPoint[2] * 0.45 : zone.hotspot[2] * 0.4
      const target = new THREE.Vector3(hasDrawerOpen ? 0.38 : 0, focusY, focusZ)
      const dir = new THREE.Vector3(...zone.cameraDirection).normalize()
      desiredTarget.current.copy(target)
      desiredPos.current.copy(target).addScaledVector(dir, zone.cameraDistance + 1.35)
      isAnimating.current = true
    } else if (presetTrigger === 0) {
      desiredPos.current.copy(FULL_BODY_POS)
      desiredTarget.current.copy(FULL_BODY_TARGET)
      isAnimating.current = true
    }
  }, [selectedZoneId, lockedPoint, hasDrawerOpen, presetTrigger])

  useEffect(() => {
    if (preset && presetTrigger > 0) {
      const p = CAMERA_PRESETS[preset]
      desiredPos.current.set(...p.pos)
      desiredTarget.current.set(...p.target)
      isAnimating.current = true
    }
  }, [preset, presetTrigger])

  useFrame((_, delta) => {
    // 1. Cinematic entrance: runner glides into stage + single top-to-bottom X-ray flash scan
    if (!introDone.current) {
      introProgress.current = Math.min(1, introProgress.current + delta * 0.95)
      const ease = 1 - Math.pow(1 - introProgress.current, 3)
      if (runnerGroupRef.current) {
        runnerGroupRef.current.position.z = -1.5 * (1 - ease)
      }
      sharedUniforms.uScanY.value = 3.5 - ease * 7.2
      if (introProgress.current >= 1) {
        introDone.current = true
        sharedUniforms.uScanActive.value = 0
      }
    }

    // 2. Smooth camera framing tween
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
  highlightWeakLinks,
  sharedUniforms,
  runnerGroupRef,
  onHoverSpot,
  onSelectSpot,
}: {
  selectedZoneId: AnatomicalZoneId | null
  selectedInjury: InjuryProfile | null
  selectedMeshId: string | null
  highlightWeakLinks: boolean
  sharedUniforms: SharedLensUniforms
  runnerGroupRef: React.RefObject<THREE.Group | null>
  onHoverSpot: (info: { zoneId: AnatomicalZoneId; meshId: string; point: [number, number, number] } | null) => void
  onSelectSpot: (zoneId: AnatomicalZoneId, meshId: string, point: [number, number, number]) => void
}) {
  const musclesGltf = useGLTF('/models/muscles.glb')
  const skeletonGltf = useGLTF('/models/skeleton.glb')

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
    return {
      muscleNormal: createMuscleLensMaterial(sharedUniforms, 'normal'),
      musclePain: createMuscleLensMaterial(sharedUniforms, 'pain'),
      muscleWeak: createMuscleLensMaterial(sharedUniforms, 'weak'),
      boneNormal: createBoneLensMaterial(sharedUniforms, false),
      boneHighlight: createBoneLensMaterial(sharedUniforms, true),
    }
  }, [sharedUniforms])

  useEffect(() => {
    return () => {
      Object.values(materials).forEach((m) => m.dispose())
    }
  }, [materials])

  const activeZone = selectedZoneId ? ANATOMICAL_ZONES[selectedZoneId] : null

  const primarySet = useMemo(() => {
    const s = new Set<string>()
    if (selectedInjury) {
      selectedInjury.xrayTargets.primaryMuscles.forEach((m) => s.add(m))
    } else if (activeZone) {
      activeZone.xrayMuscles.forEach((m) => s.add(m))
    }
    if (selectedMeshId) s.add(selectedMeshId)
    return s
  }, [activeZone, selectedInjury, selectedMeshId])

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
    sharedUniforms.uHoverPoint.value.copy(e.point)
    sharedUniforms.uHoverActive.value = 1
    document.body.style.cursor = 'crosshair'
    const zoneId = resolveHitToSpot(meshId, pt)
    onHoverSpot({ zoneId, meshId, point: pt })
  }

  const handlePointerOut = () => {
    sharedUniforms.uHoverActive.value = 0
    document.body.style.cursor = 'auto'
    onHoverSpot(null)
  }

  const handleClick = (e: ThreeEvent<MouseEvent>, meshId: string) => {
    e.stopPropagation()
    const pt: [number, number, number] = [e.point.x, e.point.y, e.point.z]
    const zoneId = resolveHitToSpot(meshId, pt)
    onSelectSpot(zoneId, meshId, pt)
  }

  const showHipToKneeArc =
    highlightWeakLinks &&
    selectedInjury &&
    (selectedInjury.zoneId === 'anterior-knee' ||
      selectedInjury.zoneId === 'lateral-knee' ||
      selectedInjury.zoneId === 'shin') &&
    selectedInjury.xrayTargets.weakLinkMeshes.some((m) => m.includes('gluteus'))

  return (
    <group ref={runnerGroupRef}>
      {/* Muscular System with Localized Cursor X-Ray Lens */}
      <group onPointerOut={handlePointerOut}>
        {muscleMeshes.map(({ id, geometry }) => {
          const mat = weakLinkSet.has(id)
            ? materials.muscleWeak
            : primarySet.has(id) && selectedZoneId
              ? materials.musclePain
              : materials.muscleNormal

          return (
            <mesh
              key={id}
              name={id}
              geometry={geometry}
              material={mat}
              onPointerMove={(e) => handlePointerMove(e, id)}
              onClick={(e) => handleClick(e, id)}
            />
          )
        })}
      </group>

      {/* Skeletal System (Revealed inside X-Ray Lens or Full X-Ray / Bones modes) */}
      <group scale={SKELETON_SCALE} position={SKELETON_OFFSET}>
        {boneMeshes.map(({ id, geometry }) => {
          const mat = boneHighlightSet.has(id)
            ? materials.boneHighlight
            : materials.boneNormal
          return (
            <mesh
              key={id}
              name={id}
              geometry={geometry}
              material={mat}
              onPointerMove={(e) => handlePointerMove(e, id)}
              onClick={(e) => handleClick(e, id)}
            />
          )
        })}
      </group>

      {/* Weak-Link Kinetic Chain Vector */}
      {showHipToKneeArc && activeZone && (
        <KineticChainArc from={[-0.57, 0.16, -0.04]} to={activeZone.hotspot} />
      )}
    </group>
  )
}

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

  const [hoveredSpot, setHoveredSpot] = useState<{
    zoneId: AnatomicalZoneId
    meshId: string
    point: [number, number, number]
  } | null>(null)
  const [lockedPoint, setLockedPoint] = useState<[number, number, number] | null>(null)
  const [preset, setPreset] = useState<CameraPreset | null>(null)
  const [presetTrigger, setPresetTrigger] = useState(0)
  const [isVisible, setIsVisible] = useState(true)

  // Stable shared uniforms object updated imperatively at 60fps
  const sharedUniforms = useMemo<SharedLensUniforms>(
    () => ({
      uHoverPoint: { value: new THREE.Vector3() },
      uHoverActive: { value: 0 },
      uLockedPoint: { value: new THREE.Vector3() },
      uLockedActive: { value: 0 },
      uLensRadius: { value: 0.72 },
      uFullXray: { value: 0 },
      uBonesOnly: { value: 0 },
      uScanY: { value: 3.5 },
      uScanActive: { value: 1 },
    }),
    []
  )

  useEffect(() => {
    sharedUniforms.uFullXray.value = viewerMode === 'xray' ? 1 : 0
    sharedUniforms.uBonesOnly.value = viewerMode === 'bones' ? 1 : 0
  }, [viewerMode, sharedUniforms])

  useEffect(() => {
    if (selectedZoneId) {
      const pt = lockedPoint ?? ANATOMICAL_ZONES[selectedZoneId].hotspot
      sharedUniforms.uLockedPoint.value.set(...pt)
      sharedUniforms.uLockedActive.value = 1
    } else {
      sharedUniforms.uLockedActive.value = 0
      setLockedPoint(null)
    }
  }, [selectedZoneId, lockedPoint, sharedUniforms])

  // Pause WebGL render loop when offscreen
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

  const handleSelectSpotInternal = (
    zoneId: AnatomicalZoneId,
    meshId: string,
    point: [number, number, number]
  ) => {
    setLockedPoint(point)
    onSelectSpot(zoneId, meshId, point)
  }

  const triggerPreset = (p: CameraPreset) => {
    setPreset(p)
    setPresetTrigger((n) => n + 1)
  }

  return (
    <div ref={containerRef} className="relative h-full w-full select-none overflow-hidden bg-black">
      {/* Subtle Apple-style Radial Ambient Glow behind the figure */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_55%_65%_at_50%_46%,rgba(41,151,255,0.11)_0%,rgba(0,0,0,0)_72%)]"
      />

      {/* Minimal Top-Center Hover Readout (Apple Clear Liquid Glass — appears ONLY on hover) */}
      <div
        className={`pointer-events-none absolute inset-x-0 top-3.5 z-20 flex justify-center px-4 transition-[padding] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] ${
          hasDrawerOpen ? 'sm:pr-[520px]' : ''
        }`}
      >
        {hoveredSpot && (
          <div className="glass-chrome-clear flex items-center gap-2.5 rounded-full px-4 py-1.5 text-xs shadow-xl">
            <span className="h-2 w-2 rounded-full bg-[#5ac8fa]" />
            <span className="font-semibold text-white">
              {ANATOMICAL_ZONES[hoveredSpot.zoneId].shortLabel}
            </span>
            <span className="text-white/30">·</span>
            <span className="font-mono text-[#5ac8fa]">
              {formatAnatomyLabel(hoveredSpot.meshId)}
            </span>
            <span className="hidden sm:inline text-white/70">· Click to diagnose</span>
          </div>
        )}
      </div>

      {/* Three.js Canvas */}
      <Canvas
        dpr={[1, 2]}
        frameloop={isVisible ? 'always' : 'demand'}
        camera={{ position: [-0.45, 0.25, 11.6], fov: 36, near: 0.1, far: 60 }}
        gl={{ antialias: true, alpha: true }}
        className="h-full w-full"
      >
        {/* Minimal Floor Reflection Ring */}
        <group position={[0, -3.35, 0]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.98, 1.02, 72]} />
            <meshBasicMaterial color="#5ac8fa" transparent opacity={0.32} />
          </mesh>
        </group>

        <Suspense
          fallback={
            <Html center>
              <div className="spatial-pill rounded-full px-5 py-2.5 text-xs font-medium text-white/90">
                Preparing 3D Runner Anatomy…
              </div>
            </Html>
          }
        >
          <AnatomicalMaleRig
            selectedZoneId={selectedZoneId}
            selectedInjury={selectedInjury}
            selectedMeshId={selectedMeshId}
            highlightWeakLinks={highlightWeakLinks}
            sharedUniforms={sharedUniforms}
            runnerGroupRef={runnerGroupRef}
            onHoverSpot={setHoveredSpot}
            onSelectSpot={handleSelectSpotInternal}
          />
        </Suspense>

        <CameraAndIntroRig
          selectedZoneId={selectedZoneId}
          lockedPoint={lockedPoint}
          preset={preset}
          presetTrigger={presetTrigger}
          hasDrawerOpen={hasDrawerOpen}
          controlsRef={controlsRef}
          sharedUniforms={sharedUniforms}
          runnerGroupRef={runnerGroupRef}
        />

        <OrbitControls
          ref={controlsRef}
          enableDamping
          dampingFactor={0.075}
          minDistance={1.8}
          maxDistance={15}
          target={[-0.45, 0.15, 0]}
        />
      </Canvas>

      {/* Bottom Floating Apple Liquid Glass Dock (Monochrome Controls) */}
      <div
        className={`pointer-events-none absolute inset-x-0 bottom-5 z-20 flex flex-col items-center gap-2.5 px-4 transition-[padding] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] ${
          hasDrawerOpen ? 'sm:pr-[520px]' : ''
        }`}
      >
        <div className="pointer-events-auto glass-chrome-clear flex flex-wrap items-center justify-center gap-1 rounded-full p-1">
          <button
            type="button"
            onClick={() => onChangeMode('lens')}
            className={`pressable flex min-h-[28px] items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium cursor-pointer ${
              viewerMode === 'lens'
                ? 'bg-white text-black'
                : 'text-white/80 hover:text-white hover:bg-white/10'
            }`}
          >
            <Eye className="h-3.5 w-3.5" />
            Cursor X-Ray
          </button>
          <button
            type="button"
            onClick={() => onChangeMode('xray')}
            className={`pressable flex min-h-[28px] items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium cursor-pointer ${
              viewerMode === 'xray'
                ? 'bg-white text-black'
                : 'text-white/80 hover:text-white hover:bg-white/10'
            }`}
          >
            <Scan className="h-3.5 w-3.5" />
            Full X-Ray
          </button>
          <button
            type="button"
            onClick={() => onChangeMode('bones')}
            className={`pressable flex min-h-[28px] items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium cursor-pointer ${
              viewerMode === 'bones'
                ? 'bg-white text-black'
                : 'text-white/80 hover:text-white hover:bg-white/10'
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            Skeleton
          </button>

          <span aria-hidden="true" className="mx-1 h-4 w-px bg-white/20" />

          {(['front', 'back', 'left', 'right'] as CameraPreset[]).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => triggerPreset(p)}
              className="pressable min-h-[28px] rounded-full px-2.5 py-1.5 text-xs font-medium capitalize text-white/75 hover:bg-white/10 hover:text-white cursor-pointer"
            >
              {p}
            </button>
          ))}

          {selectedZoneId && (
            <button
              type="button"
              onClick={() => {
                setLockedPoint(null)
                onResetView()
                triggerPreset('front')
              }}
              className="pressable flex min-h-[28px] items-center gap-1 rounded-full bg-white/12 px-3 py-1.5 text-xs font-medium text-white hover:bg-white/20 cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" />
              Reset
            </button>
          )}
        </div>

        {!selectedZoneId && (
          <p className="text-center text-xs text-white/65">
            Drag to rotate · Move cursor over any limb for live X-ray · Click any spot to diagnose
          </p>
        )}
      </div>
    </div>
  )
}

useGLTF.preload('/models/muscles.glb')
useGLTF.preload('/models/skeleton.glb')
