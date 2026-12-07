'use client'

import React, { useEffect, useMemo, useState } from 'react'
import dynamic from 'next/dynamic'
import { AnimatePresence, MotionConfig, motion } from 'motion/react'
import { ArrowUpRight, CalendarCheck2, ShieldAlert } from 'lucide-react'
import DiagnosticPanel, { type PanelTab } from '@/components/DiagnosticPanel'
import RedFlagDialog from '@/components/RedFlagDialog'
import RoutineTrackerView, {
  type PersonalRoutineState,
  type RoutineLogEntry,
} from '@/components/RoutineTrackerView'
import { type ViewerMode } from '@/components/AnatomyViewer3D'
import { ANATOMICAL_ZONES, ZONE_LIST } from '@/data/anatomyRegions'
import { INJURIES } from '@/data/injuries'
import type { AnatomicalZoneId } from '@/types/clinical'

const AnatomyViewer3D = dynamic(() => import('@/components/AnatomyViewer3D'), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center bg-black text-xs text-white/70">
      Preparing 3D Runner Stage…
    </div>
  ),
})

const ROUTINE_STORAGE_KEY = 'stride-xray-personal-routine-v1'
type AppSection = 'explorer' | 'routine' | 'science'

const TOP_TABS: { id: AppSection; label: string }[] = [
  { id: 'explorer', label: '3D Explorer' },
  { id: 'routine', label: 'My Routine' },
  { id: 'science', label: 'Research' },
]

function todayIso(): string {
  const d = new Date()
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export default function RunningLabApp() {
  const [activeSection, setActiveSection] = useState<AppSection>('explorer')
  const [selectedZoneId, setSelectedZoneId] = useState<AnatomicalZoneId | null>(null)
  const [selectedInjuryId, setSelectedInjuryId] = useState<string | null>(null)
  const [selectedMeshId, setSelectedMeshId] = useState<string | null>(null)
  const [viewerMode, setViewerMode] = useState<ViewerMode>('lens')
  const [activeTab, setActiveTab] = useState<PanelTab>('symptoms')
  const [checkedSymptoms, setCheckedSymptoms] = useState<Record<string, boolean>>({})
  const [highlightWeakLinks, setHighlightWeakLinks] = useState<boolean>(false)
  const [dialogState, setDialogState] = useState<{
    open: boolean
    mode: 'redflags' | 'citations'
  }>({ open: false, mode: 'redflags' })
  const [liveAnnouncement, setLiveAnnouncement] = useState<string>('')
  const [routine, setRoutine] = useState<PersonalRoutineState | null>(null)

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(ROUTINE_STORAGE_KEY)
      if (raw) setRoutine(JSON.parse(raw) as PersonalRoutineState)
    } catch {
      // Ignore storage read failures
    }
  }, [])

  const saveRoutine = (next: PersonalRoutineState | null) => {
    setRoutine(next)
    try {
      if (next) window.localStorage.setItem(ROUTINE_STORAGE_KEY, JSON.stringify(next))
      else window.localStorage.removeItem(ROUTINE_STORAGE_KEY)
    } catch {
      // Ignore storage write failures
    }
  }

  const selectedInjury = useMemo(
    () => INJURIES.find((inj) => inj.id === selectedInjuryId) ?? null,
    [selectedInjuryId]
  )

  const handleSelectSpot = (
    zoneId: AnatomicalZoneId,
    meshId: string,
    _point: [number, number, number]
  ) => {
    const zone = ANATOMICAL_ZONES[zoneId]
    setSelectedZoneId(zoneId)
    setSelectedMeshId(meshId || zone.xrayMuscles[0] || null)

    let chosenInjuryId = zone.injuryIds[0] ?? null
    if (zoneId === 'calf-achilles' && meshId === 'soleus') {
      chosenInjuryId = 'calf-strain'
    } else if (zoneId === 'calf-achilles' && meshId === 'calcaneal-tendon') {
      chosenInjuryId = 'achilles-tendinopathy'
    } else if (
      zoneId === 'foot-ankle' &&
      (meshId.includes('fibularis') || meshId === 'tibialis-posterior')
    ) {
      chosenInjuryId = 'ankle-tendinopathy'
    }

    setSelectedInjuryId(chosenInjuryId)
    setActiveTab('symptoms')
    setHighlightWeakLinks(false)
    setLiveAnnouncement(`Identified ${zone.name}.`)
  }

  const handleSelectZoneShortcut = (zoneId: AnatomicalZoneId) => {
    const zone = ANATOMICAL_ZONES[zoneId]
    handleSelectSpot(zoneId, zone.xrayMuscles[0] ?? '', zone.hotspot)
  }

  const handleSelectInjury = (injuryId: string) => {
    setSelectedInjuryId(injuryId)
    const inj = INJURIES.find((i) => i.id === injuryId)
    if (inj) {
      setSelectedZoneId(inj.zoneId)
      setSelectedMeshId(inj.xrayTargets.primaryMuscles[0] ?? null)
      setLiveAnnouncement(`Viewing ${inj.name}.`)
    }
  }

  const handleChangeTab = (tab: PanelTab) => {
    setActiveTab(tab)
    if (tab === 'why') setHighlightWeakLinks(true)
  }

  const handleToggleSymptom = (questionId: string) => {
    setCheckedSymptoms((prev) => ({ ...prev, [questionId]: !prev[questionId] }))
  }

  const handleResetView = () => {
    setSelectedZoneId(null)
    setSelectedInjuryId(null)
    setSelectedMeshId(null)
    setHighlightWeakLinks(false)
    setActiveTab('symptoms')
    setLiveAnnouncement('Returned to full standing runner view.')
  }

  const handleStartPersonalRoutine = (injuryId: string) => {
    const next: PersonalRoutineState = {
      injuryId,
      startDate: todayIso(),
      logs: routine?.injuryId === injuryId ? routine.logs : {},
    }
    saveRoutine(next)
    setActiveSection('routine')
    setLiveAnnouncement('Personal daily routine started.')
  }

  const handleUpdateTodayLog = (entry: RoutineLogEntry) => {
    const base: PersonalRoutineState = routine ?? {
      injuryId: selectedInjury?.id ?? INJURIES[0].id,
      startDate: todayIso(),
      logs: {},
    }
    saveRoutine({
      ...base,
      logs: { ...base.logs, [entry.date]: entry },
    })
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex min-h-screen flex-col bg-black text-[#f5f5f7]">
        <a href="#main-content" className="visually-hidden">
          Skip to main content
        </a>

        <div className="visually-hidden" aria-live="polite" aria-atomic="true">
          {liveAnnouncement}
        </div>

        {/* Apple Liquid Glass Functional Navigation Bar (Monochrome Chrome) */}
        <header className="glass-chrome-regular sticky top-0 z-40 border-x-0 border-t-0">
          <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-5 py-2">
            <button
              type="button"
              onClick={() => {
                setActiveSection('explorer')
                handleResetView()
              }}
              className="pressable flex min-h-[28px] items-center gap-2 text-left cursor-pointer"
            >
              <span className="h-2.5 w-2.5 rounded-full bg-[#0a84ff]" />
              <span className="text-sm font-semibold tracking-tight text-white">STRIDE</span>
            </button>

            <nav
              aria-label="Primary"
              className="relative flex items-center gap-1 rounded-full bg-white/[0.06] p-1 border border-white/8"
            >
              {TOP_TABS.map((tab) => {
                const active = activeSection === tab.id
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveSection(tab.id)}
                    className={`pressable relative z-10 min-h-[28px] rounded-full px-3.5 py-1 text-xs font-medium cursor-pointer ${
                      active ? 'text-black' : 'text-white/75 hover:text-white'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="top-nav-pill"
                        transition={{ type: 'spring', bounce: 0.12, duration: 0.3 }}
                        className="absolute inset-0 -z-10 rounded-full bg-white"
                      />
                    )}
                    {tab.label}
                  </button>
                )
              })}
            </nav>

            <div className="hidden sm:flex items-center gap-3 text-xs">
              {routine ? (
                <button
                  type="button"
                  onClick={() => setActiveSection('routine')}
                  className="pressable inline-flex min-h-[28px] items-center gap-1.5 rounded-full bg-[#30d158]/15 px-3 py-1 font-medium text-[#30d158] hover:bg-[#30d158]/25 cursor-pointer"
                >
                  <CalendarCheck2 className="h-3.5 w-3.5" />
                  Active Routine
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setDialogState({ open: true, mode: 'redflags' })}
                  className="pressable inline-flex min-h-[28px] items-center gap-1.5 text-white/75 hover:text-[#ff453a] cursor-pointer"
                >
                  <ShieldAlert className="h-3.5 w-3.5" />
                  Safety Rules
                </button>
              )}
            </div>
          </div>
        </header>

        {/* MAIN STAGE */}
        <main id="main-content" tabIndex={-1} className="relative flex-1">
          {activeSection === 'explorer' && (
            <div className="relative h-[calc(100vh-50px)] min-h-[580px] w-full overflow-hidden">
              <AnatomyViewer3D
                selectedZoneId={selectedZoneId}
                selectedInjury={selectedInjury}
                selectedMeshId={selectedMeshId}
                viewerMode={viewerMode}
                highlightWeakLinks={highlightWeakLinks}
                hasDrawerOpen={Boolean(selectedZoneId)}
                onSelectSpot={handleSelectSpot}
                onChangeMode={setViewerMode}
                onResetView={handleResetView}
              />

              {/* Choreographed Intro Overlay (Lead -> Support -> Pill Group) */}
              <AnimatePresence>
                {!selectedZoneId && (
                  <motion.div
                    key="editorial-intro"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0, transition: { duration: 0.18, ease: 'easeOut' } }}
                    className="pointer-events-none absolute inset-y-0 left-0 z-20 flex max-w-md flex-col justify-center px-6 sm:px-10"
                  >
                    <motion.div
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.52, ease: [0.23, 1, 0.32, 1] }}
                    >
                      <span className="label-micro inline-block font-medium text-[#5ac8fa]">
                        Runner Biomechanics &amp; Rehab Lab
                      </span>
                      <h1 className="apple-headline mt-2 text-white">
                        Point to the pain. See beneath.
                      </h1>
                    </motion.div>

                    <motion.p
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.45, delay: 0.07, ease: [0.23, 1, 0.32, 1] }}
                      className="apple-prose mt-3.5 text-sm leading-relaxed text-white/72"
                    >
                      Move your cursor over the runner for live X-ray muscle vision. Zoom in and
                      click any painful spot to uncover why it happened, weak stabilizers, and your
                      daily exercise schedule.
                    </motion.p>

                    <motion.div
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.42, delay: 0.12, ease: [0.23, 1, 0.32, 1] }}
                      className="pointer-events-auto mt-6 space-y-2"
                    >
                      <span className="label-micro block font-medium text-white/60">
                        Common pain areas
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {ZONE_LIST.map((z) => (
                          <button
                            key={z.id}
                            type="button"
                            onClick={() => handleSelectZoneShortcut(z.id)}
                            className="pressable pressable-lift glass-chrome-clear min-h-[30px] rounded-full px-3.5 py-1.5 text-xs font-medium text-white/90 hover:bg-white/15 hover:text-white cursor-pointer"
                          >
                            {z.shortLabel}
                          </button>
                        ))}
                      </div>
                    </motion.div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Interruptible Right-Side Liquid Glass Inspector Sheet */}
              <div className="pointer-events-none absolute inset-y-4 right-4 left-4 sm:left-auto z-30 flex w-auto sm:w-[460px] lg:w-[500px] items-stretch">
                <AnimatePresence mode="popLayout">
                  {selectedZoneId && selectedInjury && (
                    <div className="pointer-events-auto w-full h-full">
                      <DiagnosticPanel
                        selectedZoneId={selectedZoneId}
                        selectedInjury={selectedInjury}
                        selectedMeshId={selectedMeshId}
                        activeTab={activeTab}
                        checkedSymptoms={checkedSymptoms}
                        highlightWeakLinks={highlightWeakLinks}
                        activeRoutineInjuryId={routine?.injuryId ?? null}
                        onSelectInjury={handleSelectInjury}
                        onChangeTab={handleChangeTab}
                        onToggleSymptom={handleToggleSymptom}
                        onToggleWeakLinks={() => setHighlightWeakLinks((v) => !v)}
                        onOpenRedFlags={() => setDialogState({ open: true, mode: 'redflags' })}
                        onOpenCitations={() => setDialogState({ open: true, mode: 'citations' })}
                        onStartPersonalRoutine={handleStartPersonalRoutine}
                        onClosePanel={handleResetView}
                      />
                    </div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          )}

          {activeSection === 'routine' && (
            <div className="px-5 py-10 sm:px-8">
              <RoutineTrackerView
                routine={routine}
                onSelectRoutineInjury={(id) =>
                  saveRoutine({ injuryId: id, startDate: todayIso(), logs: {} })
                }
                onUpdateTodayLog={handleUpdateTodayLog}
                onResetRoutine={() =>
                  saveRoutine(
                    routine
                      ? { injuryId: routine.injuryId, startDate: todayIso(), logs: {} }
                      : null
                  )
                }
              />
            </div>
          )}

          {activeSection === 'science' && (
            <section
              aria-labelledby="science-heading"
              className="mx-auto max-w-5xl px-5 py-10 sm:px-8 space-y-8"
            >
              <div>
                <span className="label-micro font-medium text-[#5ac8fa]">
                  Specialist-Published Evidence
                </span>
                <h1 id="science-heading" className="apple-section-title mt-1 text-white">
                  Why Running Injuries Happen
                </h1>
                <p className="apple-prose mt-3 text-sm leading-relaxed text-white/72">
                  Every diagnostic clue, muscle-weakness link, and day-by-day exercise schedule in
                  STRIDE is synthesized from peer-reviewed Clinical Practice Guidelines and
                  randomized clinical trials.
                </p>
              </div>

              {/* Content Layer Opaque Cards (No Glass) */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <article className="surface-card rounded-3xl p-6 space-y-2">
                  <div className="font-mono text-xs text-[#5ac8fa]">Bertelsen et al. (2017)</div>
                  <h2 className="text-base font-semibold text-white">Load vs. Tissue Capacity</h2>
                  <p className="text-xs leading-relaxed text-white/75">
                    Injuries happen when cumulative stride load surpasses tissue tolerance—often
                    because intra-run muscle fatigue drops capacity mid-session.
                  </p>
                </article>

                <article className="surface-card rounded-3xl p-6 space-y-2">
                  <div className="font-mono text-xs text-[#ff9f0a]">
                    Ireland (2003) · Fredericson (2000)
                  </div>
                  <h2 className="text-base font-semibold text-white">Hidden Muscle Weakness</h2>
                  <p className="text-xs leading-relaxed text-white/75">
                    Knee and shin pain frequently stem from 20%–36% hip abductor &amp; external
                    rotator weakness (gluteus medius), allowing inward thigh collapse.
                  </p>
                </article>

                <article className="surface-card rounded-3xl p-6 space-y-2">
                  <div className="font-mono text-xs text-[#30d158]">
                    Silbernagel (2007) · Warden (2021)
                  </div>
                  <h2 className="text-base font-semibold text-white">Dosage &amp; Pain Rules</h2>
                  <p className="text-xs leading-relaxed text-white/75">
                    Tendons rebuild via 6–12 weeks of Heavy Slow Resistance (≤ 5/10 VAS, 24h
                    settle), while bone stress demands a strict 0/10 focal pain threshold.
                  </p>
                </article>
              </div>

              <div className="surface-card rounded-3xl p-6 space-y-4">
                <h2 className="text-base font-semibold text-white">Primary Reference Library</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {INJURIES.flatMap((inj) => inj.citations)
                    .filter(
                      (c, idx, arr) =>
                        arr.findIndex((x) => x.identifier === c.identifier) === idx
                    )
                    .map((c) => (
                      <a
                        key={c.identifier}
                        href={c.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="pressable surface-card-nested flex items-start justify-between gap-3 rounded-2xl p-4 hover:border-white/20"
                      >
                        <div className="space-y-1">
                          <div className="font-mono text-xs text-[#5ac8fa]">
                            {c.journal} ({c.year}) · {c.identifier}
                          </div>
                          <div className="text-xs font-medium text-white">{c.title}</div>
                          <div className="text-xs text-white/65">{c.authors}</div>
                        </div>
                        <ArrowUpRight className="h-4 w-4 shrink-0 text-white/55" />
                      </a>
                    ))}
                </div>
              </div>

              <p className="text-xs text-white/60">
                3D Anatomy: BodyParts3D, © The Database Center for Life Science, licensed under{' '}
                <a
                  href="https://creativecommons.org/licenses/by-sa/2.1/jp/deed.en"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#5ac8fa] underline"
                >
                  CC BY-SA 2.1 Japan
                </a>
                . Educational tool — not a substitute for in-person clinical evaluation.
              </p>
            </section>
          )}
        </main>

        <RedFlagDialog
          open={dialogState.open}
          mode={dialogState.mode}
          injury={selectedInjury ?? INJURIES[0]}
          onClose={() => setDialogState((s) => ({ ...s, open: false }))}
        />
      </div>
    </MotionConfig>
  )
}
