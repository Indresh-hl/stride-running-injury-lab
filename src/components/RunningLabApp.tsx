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
    <div className="flex h-full w-full items-center justify-center bg-[var(--bg-canvas)] text-sm text-[var(--text-muted)]">
      Preparing 3D Runner Stage…
    </div>
  ),
})

const ROUTINE_STORAGE_KEY = 'stride-xray-personal-routine-v1'
type AppSection = 'explorer' | 'routine' | 'science'

const TOP_TABS: { id: AppSection; label: string; mobileLabel: string }[] = [
  { id: 'explorer', label: '3D Explorer', mobileLabel: '3D Lab' },
  { id: 'routine', label: 'My Routine', mobileLabel: 'Routine' },
  { id: 'science', label: 'Research', mobileLabel: 'Research' },
]

/** Plain-English clinical findings keyed by citation identifier, leading each Research entry */
const CITATION_FINDINGS: Record<string, string> = {
  '49(9):CPG1–CPG95':
    'Combined hip-and-knee strengthening plus cadence retraining lowers patellofemoral joint stress more effectively than knee isolation alone.',
  '33(11):671–676':
    'Runners with patellofemoral pain showed 20%–36% weaker hip abductors and external rotators compared with pain-free controls.',
  'PMID: 20581720':
    'Increasing running step rate by +5% to +10% significantly cuts knee energy absorption, braking impulse, and hip adduction load.',
  '49(19):1277–1283':
    'Heavy isometric holds (5 × 45 s) produce immediate patellar tendon analgesia and reduce cortical muscle inhibition.',
  '45(11):887–898':
    'Progressive Heavy Slow Resistance (HSR) rebuilds patellar tendon load tolerance better than passive rest or stretching.',
  '10(3):169–175':
    'A 6-week gluteus medius strengthening program corrected hip abductor weakness and resolved iliotibial band compression symptoms.',
  '51(7):322–330':
    'Suspected tibial or metatarsal bone stress injuries demand a strict 0/10 focal pain rule and at least 48 hours between impact sessions.',
  '17(20):7457':
    'Diffuse posteromedial shin pain (> 5 cm) is driven by soleus and tibialis posterior fatigue combined with rapid volume spikes.',
  '48(5):A1–A38':
    'Progressive mechanical tendon loading (eccentric or Heavy Slow Resistance) carries the strongest clinical guideline recommendation for Achilles tendinopathy.',
  '43(7):1704–1711':
    'Heavy Slow Resistance (3×/week) matched twice-daily eccentric heel drops for pain and function at 12 and 52 weeks with higher patient satisfaction.',
  '35(6):897–906':
    'Continued running up to ≤ 5/10 pain is safe during Achilles rehabilitation provided morning stiffness settles within 24 hours.',
  '51(16):1189–1194':
    'Prior calf injury, advancing age, and insufficient soleus endurance are the primary predictors of calf strain recurrence.',
  '30(1):174–184':
    'Soleus strains present more subacutely during steady-state distance running and require bent-knee heavy loading before high-speed return.',
  '25(3):e292–e300':
    'High-load heel raises with a rolled towel under the toes (3-2-3 tempo every 2nd day) outperformed plantar stretching alone at 3 months.',
  '53(12):CPG1–CPG39':
    'Plantar fascia-specific stretching paired with progressive windlass strengthening and short-term arch support forms first-line heel pain care.',
  '27(1):2–8':
    'Structured progressive resistance targeting tibialis posterior and calf endurance restored single-leg heel-raise capacity in early PTTD.',
  'PMID: 29720374':
    'Load-management education plus progressive gluteal exercise outperformed corticosteroid injection and wait-and-see at 8 and 52 weeks (LEAP Trial).',
  '46(6):483–493':
    'Limiting deep hip-flexion tendon compression early and staging from isometrics to heavy eccentric work restores sit-bone tendon capacity.',
  '47(15):953–959':
    'Eccentric hamstring loading at lengthened positions (Askling L-Protocol) shortened return-to-sport recovery compared with conventional exercises.',
}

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
  const [viewerMode, setViewerMode] = useState<ViewerMode>('body')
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
    setSelectedMeshId(meshId && meshId !== 'body-surface' ? meshId : zone.xrayMuscles[0] || null)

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
    setViewerMode((prev) => (prev === 'body' ? 'muscle' : prev))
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
      setViewerMode((prev) => (prev === 'body' ? 'muscle' : prev))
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
    setViewerMode('body')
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
      <div className="flex min-h-[100dvh] flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
        <a href="#main-content" className="visually-hidden">
          Skip to main content
        </a>

        <div className="visually-hidden" aria-live="polite" aria-atomic="true">
          {liveAnnouncement}
        </div>

        {/* Top Navigation Bar (Single non-wrapping row across desktop & phone) */}
        <header className="chrome-bar sticky top-0 z-40">
          <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-2 px-3 py-2 sm:gap-4 sm:px-5">
            <button
              type="button"
              onClick={() => {
                setActiveSection('explorer')
                handleResetView()
              }}
              className="pressable flex min-h-[34px] shrink-0 items-center gap-2 text-left cursor-pointer"
            >
              <span className="h-2.5 w-2.5 rounded-full bg-[var(--color-action)]" />
              <span className="font-[family-name:var(--font-display)] text-base font-bold tracking-tight text-[var(--text-primary)]">
                STRIDE
              </span>
            </button>

            <nav
              aria-label="Primary"
              className="relative flex shrink-0 items-center gap-0.5 rounded-full bg-[var(--surface-2)] p-1 border border-[var(--border-subtle)]"
            >
              {TOP_TABS.map((tab) => {
                const active = activeSection === tab.id
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveSection(tab.id)}
                    className={`pressable type-control relative z-10 min-h-[30px] whitespace-nowrap rounded-full px-3 py-1 sm:px-4 cursor-pointer ${
                      active
                        ? 'text-white'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="top-nav-pill"
                        transition={{ type: 'spring', bounce: 0.12, duration: 0.28 }}
                        className="absolute inset-0 -z-10 rounded-full bg-[var(--color-action)]"
                      />
                    )}
                    <span className="hidden sm:inline">{tab.label}</span>
                    <span className="sm:hidden">{tab.mobileLabel}</span>
                  </button>
                )
              })}
            </nav>

            <div className="hidden sm:flex shrink-0 items-center gap-3">
              {routine ? (
                <button
                  type="button"
                  onClick={() => setActiveSection('routine')}
                  className="pressable type-control inline-flex min-h-[34px] items-center gap-1.5 rounded-full bg-[var(--color-action-soft)] border border-[var(--color-action-border)] px-3.5 py-1 text-[var(--color-action-text)] hover:opacity-90 cursor-pointer whitespace-nowrap"
                >
                  <CalendarCheck2 className="h-4 w-4" />
                  <span>Active Routine</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setDialogState({ open: true, mode: 'redflags' })}
                  className="pressable type-control inline-flex min-h-[34px] items-center gap-1.5 text-[var(--text-secondary)] hover:text-[var(--color-injured-text)] cursor-pointer whitespace-nowrap"
                >
                  <ShieldAlert className="h-4 w-4" />
                  <span>Safety Rules</span>
                </button>
              )}
            </div>
          </div>
        </header>

        {/* MAIN STAGE */}
        <main id="main-content" tabIndex={-1} className="relative flex-1">
          {activeSection === 'explorer' && (
            <div className="relative h-[calc(100dvh-54px)] min-h-[560px] w-full overflow-hidden">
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

              {/* Desktop Intro & Pain Zone Selector (Left column, unobstructed 3D figure on right) */}
              <AnimatePresence>
                {!selectedZoneId && (
                  <motion.div
                    key="desktop-intro"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0, transition: { duration: 0.16, ease: 'easeOut' } }}
                    className="pointer-events-none hidden sm:flex absolute inset-y-0 left-0 z-20 max-w-sm flex-col justify-center px-6 lg:px-9"
                  >
                    <h1 className="type-display text-[var(--text-primary)]">
                      Point to the pain. See beneath.
                    </h1>

                    <p className="type-body mt-3.5 text-[var(--text-secondary)]">
                      Inspect the standing runner in{' '}
                      <strong className="font-semibold text-[var(--text-primary)]">Body</strong>,{' '}
                      <strong className="font-semibold text-[var(--text-primary)]">Muscle</strong>, or{' '}
                      <strong className="font-semibold text-[var(--text-primary)]">Skeleton</strong> view. Click any
                      lower-limb spot to isolate the muscle underneath, weak stabilizers, and your daily rehab schedule.
                    </p>

                    <div className="pointer-events-auto mt-6 space-y-2.5">
                      <span className="block text-sm font-medium text-[var(--text-muted)]">
                        Common pain areas
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {ZONE_LIST.map((z) => (
                          <button
                            key={z.id}
                            type="button"
                            onClick={() => handleSelectZoneShortcut(z.id)}
                            className="pressable pressable-lift chrome-dock type-control min-h-[34px] rounded-full px-3.5 py-1.5 text-[var(--text-primary)] hover:border-[var(--border-strong)] cursor-pointer"
                          >
                            {z.shortLabel}
                          </button>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Phone Intro Header & Bottom Chip Rail (keeps center 3D body completely clear) */}
              {!selectedZoneId && (
                <>
                  <div className="pointer-events-none sm:hidden absolute inset-x-0 top-0 z-20 bg-gradient-to-b from-[var(--bg-canvas)]/90 via-[var(--bg-canvas)]/55 to-transparent px-4 pt-3 pb-6">
                    <h1 className="type-heading text-[var(--text-primary)]">
                      Tap a pain zone. See beneath.
                    </h1>
                  </div>

                  <div className="sm:hidden absolute inset-x-0 bottom-[82px] z-20 px-3">
                    <div className="flex items-center gap-1.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden pb-1">
                      {ZONE_LIST.map((z) => (
                        <button
                          key={z.id}
                          type="button"
                          onClick={() => handleSelectZoneShortcut(z.id)}
                          className="pressable chrome-dock type-control min-h-[34px] shrink-0 rounded-full px-3.5 py-1 text-[var(--text-primary)] cursor-pointer"
                        >
                          {z.shortLabel}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {/* Diagnostic Inspector: Right Sidebar on Desktop, Lower Half-Sheet on Phone (keeps 3D scene visible!) */}
              <div className="pointer-events-none absolute inset-x-2 bottom-2 top-auto h-[46dvh] sm:inset-y-4 sm:right-4 sm:left-auto sm:h-auto sm:w-[440px] lg:w-[460px] z-30 flex items-stretch">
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
            <div className="px-4 py-8 sm:px-8 sm:py-10">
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
              className="mx-auto max-w-5xl px-4 py-8 sm:px-8 sm:py-10 space-y-8"
            >
              <div className="space-y-2">
                <h1 id="science-heading" className="type-page-title text-[var(--text-primary)]">
                  Clinical Evidence &amp; Why Injuries Happen
                </h1>
                <p className="type-body text-[var(--text-secondary)]">
                  Every symptom differential, muscle-weakness link, and rehab timeline in STRIDE
                  comes from peer-reviewed sports medicine clinical practice guidelines and
                  randomized trials.
                </p>
              </div>

              {/* Three Foundational Principles */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <article className="surface-card p-5 space-y-2">
                  <h2 className="type-heading text-[var(--text-primary)]">
                    Load vs. Tissue Capacity
                  </h2>
                  <p className="type-body-sm text-[var(--text-secondary)]">
                    Injuries occur when cumulative stride load surpasses tissue tolerance—often
                    because mid-run muscle fatigue drops shock-absorbing capacity in real time.
                  </p>
                  <p className="text-sm text-[var(--text-muted)]">
                    Bertelsen et al. (<span className="font-mono-num">2017</span>)
                  </p>
                </article>

                <article className="surface-card p-5 space-y-2">
                  <h2 className="type-heading text-[var(--color-weak-text)]">
                    Hidden Muscle Weakness
                  </h2>
                  <p className="type-body-sm text-[var(--text-secondary)]">
                    Knee and shin pain frequently stem from{' '}
                    <span className="font-mono-num">20%–36%</span> hip abductor and external rotator
                    weakness (gluteus medius), allowing inward femoral collapse.
                  </p>
                  <p className="text-sm text-[var(--text-muted)]">
                    Ireland (<span className="font-mono-num">2003</span>) · Fredericson (
                    <span className="font-mono-num">2000</span>)
                  </p>
                </article>

                <article className="surface-card p-5 space-y-2">
                  <h2 className="type-heading text-[var(--text-primary)]">
                    Dosage &amp; Pain Thresholds
                  </h2>
                  <p className="type-body-sm text-[var(--text-secondary)]">
                    Tendons rebuild via <span className="font-mono-num">6–12</span> weeks of Heavy
                    Slow Resistance (<span className="font-mono-num">≤ 5/10</span> VAS,{' '}
                    <span className="font-mono-num">24h</span> settle), while bone stress demands a
                    strict <span className="font-mono-num">0/10</span> focal pain limit.
                  </p>
                  <p className="text-sm text-[var(--text-muted)]">
                    Silbernagel (<span className="font-mono-num">2007</span>) · Warden (
                    <span className="font-mono-num">2021</span>)
                  </p>
                </article>
              </div>

              {/* Citations Grouped by Injury, Leading With the Clinical Finding */}
              <div className="space-y-5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h2 className="type-heading text-[var(--text-primary)]">
                    Studies Grouped by Condition
                  </h2>
                  <span className="text-sm text-[var(--text-muted)]">
                    <span className="font-mono-num">19</span> peer-reviewed references
                  </span>
                </div>

                <div className="space-y-4">
                  {INJURIES.map((inj) => (
                    <section
                      key={inj.id}
                      aria-label={inj.name}
                      className="surface-card p-5 space-y-3"
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--border-subtle)] pb-2.5">
                        <h3 className="type-subheading text-[var(--text-primary)]">{inj.name}</h3>
                        <button
                          type="button"
                          onClick={() => {
                            handleSelectInjury(inj.id)
                            setActiveSection('explorer')
                          }}
                          className="text-sm font-medium text-[var(--color-action-text)] hover:underline cursor-pointer"
                        >
                          Inspect in 3D
                        </button>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {inj.citations.map((c) => {
                          const finding = CITATION_FINDINGS[c.identifier] ?? c.title
                          return (
                            <a
                              key={c.identifier}
                              href={c.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="pressable surface-card-nested flex items-start justify-between gap-3 p-4 hover:border-[var(--border-strong)]"
                            >
                              <div className="space-y-1.5 min-w-0">
                                <p className="type-body-sm font-medium text-[var(--text-primary)]">
                                  {finding}
                                </p>
                                <p className="text-sm text-[var(--text-secondary)]">{c.title}</p>
                                <p className="text-sm text-[var(--text-muted)]">
                                  {c.authors} · {c.journal} (
                                  <span className="font-mono-num">{c.year}</span>)
                                </p>
                              </div>
                              <ArrowUpRight className="h-4 w-4 shrink-0 text-[var(--color-action-text)] mt-1" />
                            </a>
                          )
                        })}
                      </div>
                    </section>
                  ))}
                </div>
              </div>

              <p className="type-body-sm text-[var(--text-muted)]">
                3D Anatomy: BodyParts3D, © The Database Center for Life Science, licensed under{' '}
                <a
                  href="https://creativecommons.org/licenses/by-sa/2.1/jp/deed.en"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[var(--color-action-text)] underline"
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
