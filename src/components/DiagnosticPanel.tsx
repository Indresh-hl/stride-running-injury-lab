'use client'

import React, { useState } from 'react'
import { motion } from 'motion/react'
import {
  AlertTriangle,
  BookOpen,
  CalendarDays,
  Check,
  ChevronRight,
  Clock,
  ShieldAlert,
  Sparkles,
  X,
} from 'lucide-react'
import { ANATOMICAL_ZONES, formatAnatomyLabel } from '@/data/anatomyRegions'
import { EXERCISES } from '@/data/exercises'
import { INJURIES } from '@/data/injuries'
import type { AnatomicalZoneId, InjuryProfile } from '@/types/clinical'

export type PanelTab = 'symptoms' | 'why' | 'rehab'

interface DiagnosticPanelProps {
  selectedZoneId: AnatomicalZoneId
  selectedInjury: InjuryProfile
  selectedMeshId: string | null
  activeTab: PanelTab
  checkedSymptoms: Record<string, boolean>
  highlightWeakLinks: boolean
  activeRoutineInjuryId: string | null
  onSelectInjury: (injuryId: string) => void
  onChangeTab: (tab: PanelTab) => void
  onToggleSymptom: (questionId: string) => void
  onToggleWeakLinks: () => void
  onOpenRedFlags: () => void
  onOpenCitations: () => void
  onStartPersonalRoutine: (injuryId: string) => void
  onClosePanel: () => void
}

const TABS: { id: PanelTab; label: string }[] = [
  { id: 'symptoms', label: 'Symptoms' },
  { id: 'why', label: 'Weakness' },
  { id: 'rehab', label: 'Rehab Plan' },
]

export default function DiagnosticPanel({
  selectedZoneId,
  selectedInjury,
  selectedMeshId,
  activeTab,
  checkedSymptoms,
  highlightWeakLinks,
  activeRoutineInjuryId,
  onSelectInjury,
  onChangeTab,
  onToggleSymptom,
  onToggleWeakLinks,
  onOpenRedFlags,
  onOpenCitations,
  onStartPersonalRoutine,
  onClosePanel,
}: DiagnosticPanelProps) {
  const [selectedPhaseIndex, setSelectedPhaseIndex] = useState(0)

  const zone = ANATOMICAL_ZONES[selectedZoneId]
  const zoneInjuries = INJURIES.filter((inj) => zone.injuryIds.includes(inj.id))

  const getMatchPct = (inj: InjuryProfile) => {
    const maxScore = inj.symptomChecklist.reduce((acc, q) => acc + q.weight, 0)
    const earned = inj.symptomChecklist.reduce(
      (acc, q) => acc + (checkedSymptoms[q.id] ? q.weight : 0),
      0
    )
    return maxScore ? Math.round((earned / maxScore) * 100) : 0
  }

  const activePhase =
    selectedInjury.rehabPhases[
      Math.min(selectedPhaseIndex, selectedInjury.rehabPhases.length - 1)
    ]

  return (
    <motion.aside
      key="diagnostic-sheet"
      aria-label="Clinical Injury Analysis"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 16 }}
      transition={{ type: 'spring', bounce: 0, duration: 0.32 }}
      className="chrome-panel flex h-full w-full flex-col overflow-hidden text-[var(--text-primary)]"
    >
      {/* Compact Header Chrome (~18-22% max height at laptop viewports) */}
      <div className="shrink-0 border-b border-[var(--border-subtle)] px-4 pt-3 pb-2.5 sm:px-5 sm:pt-3.5 sm:pb-3 space-y-2">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5 text-sm font-medium text-[var(--text-muted)]">
              <span className="text-[var(--text-secondary)]">{zone.shortLabel}</span>
              {selectedMeshId && selectedMeshId !== 'body-surface' && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{formatAnatomyLabel(selectedMeshId)}</span>
                </>
              )}
            </div>
            <h2 className="type-heading mt-0.5 truncate text-[var(--text-primary)]">
              {selectedInjury.name}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClosePanel}
            aria-label="Close diagnostic sheet"
            className="pressable flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--surface-2)] text-[var(--text-secondary)] hover:bg-[var(--border-subtle)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Condition Switcher (only when >1 condition maps to this spot) */}
        {zoneInjuries.length > 1 && (
          <div className="flex flex-wrap items-center gap-1.5">
            {zoneInjuries.map((inj) => {
              const active = inj.id === selectedInjury.id
              const pct = getMatchPct(inj)
              return (
                <button
                  key={inj.id}
                  type="button"
                  onClick={() => {
                    onSelectInjury(inj.id)
                    setSelectedPhaseIndex(0)
                  }}
                  className={`pressable type-control inline-flex min-h-[30px] items-center gap-1.5 rounded-full px-3 py-1 cursor-pointer ${
                    active
                      ? 'bg-[var(--text-primary)] text-white'
                      : 'bg-[var(--surface-2)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <span>{inj.name.split(' (')[0]}</span>
                  {pct > 0 && (
                    <span
                      className={`font-mono-num text-sm ${
                        active ? 'text-[var(--color-action)] font-semibold' : 'text-[var(--color-action-text)]'
                      }`}
                    >
                      {pct}%
                    </span>
                  )}
                </button>
              )
            })}
          </div>
        )}

        {/* Segmented Control */}
        <div
          role="tablist"
          aria-label="Diagnosis workflow"
          className="relative grid grid-cols-3 rounded-[10px] bg-[var(--surface-2)] p-1 border border-[var(--border-subtle)]"
        >
          {TABS.map((tab) => {
            const active = activeTab === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onChangeTab(tab.id)}
                className={`pressable type-control relative z-10 min-h-[32px] rounded-lg py-1 cursor-pointer ${
                  active
                    ? 'text-[var(--text-primary)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="sheet-tab-pill"
                    transition={{ type: 'spring', bounce: 0.08, duration: 0.25 }}
                    className="absolute inset-0 -z-10 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)] shadow-sm"
                  />
                )}
                {tab.label}
              </button>
            )
          })}
        </div>
      </div>

      {/* Scrollable Content Layer */}
      <div className="scroll-edge-fade flex-1 overflow-y-auto px-4 py-4 sm:px-5 sm:py-4 space-y-5">
        {/* TAB 1: SYMPTOMS */}
        {activeTab === 'symptoms' && (
          <div className="space-y-4">
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-[var(--text-muted)]">
                <span>{selectedInjury.aka}</span>
                <span className="font-mono-num text-[var(--text-secondary)]">
                  {selectedInjury.totalDurationLabel}
                </span>
              </div>
              <ul className="space-y-2 type-body-sm text-[var(--text-primary)]">
                {selectedInjury.symptomsSummary.map((s) => (
                  <li key={s} className="flex items-start gap-2.5">
                    <span
                      aria-hidden="true"
                      className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--color-injured)]"
                    />
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-2 border-t border-[var(--border-subtle)] pt-4">
              <p className="text-sm font-medium text-[var(--text-secondary)]">
                Confirm if this matches your pain:
              </p>
              {selectedInjury.symptomChecklist.map((q) => {
                const checked = Boolean(checkedSymptoms[q.id])
                return (
                  <label
                    key={q.id}
                    htmlFor={q.id}
                    className={`pressable flex items-start gap-3 rounded-[var(--radius-card)] p-3.5 cursor-pointer border ${
                      checked
                        ? 'border-[var(--color-injured-border)] bg-[var(--color-injured-soft)]'
                        : 'surface-card hover:border-[var(--border-strong)]'
                    }`}
                  >
                    <input
                      id={q.id}
                      type="checkbox"
                      checked={checked}
                      onChange={() => onToggleSymptom(q.id)}
                      className="mt-1 h-4 w-4 shrink-0 rounded accent-[var(--color-action)]"
                    />
                    <div className="type-body-sm space-y-1">
                      <span className="font-medium text-[var(--text-primary)]">{q.prompt}</span>
                      <p className="text-[var(--text-secondary)]">{q.hint}</p>
                    </div>
                  </label>
                )
              })}
            </div>

            <div className="surface-card p-4 type-body-sm text-[var(--text-secondary)]">
              <span className="font-semibold text-[var(--text-primary)]">Differential clue: </span>
              {selectedInjury.differentialClue}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="flex items-center gap-4 text-sm">
                <button
                  type="button"
                  onClick={onOpenRedFlags}
                  className="pressable inline-flex min-h-[34px] items-center gap-1.5 font-medium text-[var(--color-injured-text)] hover:opacity-85 cursor-pointer"
                >
                  <ShieldAlert className="h-4 w-4" />
                  <span>Red Flags</span>
                </button>
                <button
                  type="button"
                  onClick={onOpenCitations}
                  className="pressable inline-flex min-h-[34px] items-center gap-1.5 font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  <BookOpen className="h-4 w-4" />
                  <span>
                    Research (<span className="font-mono-num">{selectedInjury.citations.length}</span>)
                  </span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => onChangeTab('why')}
                className="pressable type-control inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-[var(--color-action)] px-4 py-2 text-white hover:bg-[var(--color-action-hover)] cursor-pointer whitespace-nowrap"
              >
                <span>See Weak Links</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* TAB 2: WHY IT HAPPENED & WEAKNESS */}
        {activeTab === 'why' && (
          <div className="space-y-4">
            <div className="surface-card flex items-center justify-between gap-3 p-4">
              <div className="type-body-sm">
                <span className="font-semibold text-[var(--color-weak-text)]">
                  3D Weak-Muscle Spotlight
                </span>
                <p className="mt-0.5 text-[var(--text-secondary)]">
                  Highlight under-conditioned stabilizers in amber.
                </p>
              </div>
              <button
                type="button"
                onClick={onToggleWeakLinks}
                className={`pressable type-control min-h-[34px] shrink-0 rounded-full px-3.5 py-1.5 cursor-pointer whitespace-nowrap ${
                  highlightWeakLinks
                    ? 'bg-[var(--color-weak)] text-white font-semibold'
                    : 'bg-[var(--surface-2)] text-[var(--text-primary)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)]'
                }`}
              >
                {highlightWeakLinks ? 'Shown in 3D' : 'Show in 3D'}
              </button>
            </div>

            <div className="space-y-2">
              <h3 className="type-subheading text-[var(--text-primary)]">Why This Happens</h3>
              <p className="type-body text-[var(--text-secondary)]">
                {selectedInjury.whyItHappened.summary}
              </p>
              <p className="type-body-sm text-[var(--text-muted)]">
                {selectedInjury.whyItHappened.loadVsCapacity}
              </p>
            </div>

            <div className="space-y-2.5 border-t border-[var(--border-subtle)] pt-4">
              <h3 className="type-subheading text-[var(--color-weak-text)]">
                Weak Muscles Driving This Pain
              </h3>
              {selectedInjury.whyItHappened.weakMuscles.map((wm) => (
                <div key={wm.muscleName} className="surface-card p-4 space-y-1.5">
                  <div className="type-subheading text-[var(--text-primary)]">{wm.muscleName}</div>
                  <p className="type-body-sm text-[var(--text-secondary)]">{wm.roleInRunning}</p>
                  <p className="type-body-sm text-[var(--color-injured-text)]">
                    {wm.whyWeaknessCausesPain}
                  </p>
                </div>
              ))}
            </div>

            <div className="space-y-2 border-t border-[var(--border-subtle)] pt-4">
              <h3 className="type-subheading text-[var(--text-primary)]">
                Training &amp; Form Triggers
              </h3>
              <ul className="space-y-1.5 type-body-sm text-[var(--text-secondary)]">
                {selectedInjury.whyItHappened.biomechanicalFaults.map((f) => (
                  <li key={f} className="flex items-start gap-2.5">
                    <span
                      aria-hidden="true"
                      className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--text-muted)]"
                    />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={() => onChangeTab('rehab')}
                className="pressable type-control inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-[var(--color-action)] px-4 py-2 text-white hover:bg-[var(--color-action-hover)] cursor-pointer whitespace-nowrap"
              >
                <span>Open Rehab Plan</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* TAB 3: REHAB & EXERCISE PLAN */}
        {activeTab === 'rehab' && (
          <div className="space-y-4">
            <div className="surface-card flex flex-wrap items-center justify-between gap-3 p-4">
              <div>
                <div className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
                  <CalendarDays className="h-4 w-4 text-[var(--color-action-text)]" />
                  <span className="font-mono-num">{selectedInjury.totalDurationLabel}</span>
                </div>
                <p className="mt-1 type-body-sm text-[var(--text-secondary)]">
                  {selectedInjury.painModel === 'bone-stress-strict'
                    ? 'Strict 0/10 focal bone pain rule (Warden et al.)'
                    : 'Safe ≤ 3–5/10 VAS + settles in 24h (Silbernagel)'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onStartPersonalRoutine(selectedInjury.id)}
                className={`pressable type-control inline-flex min-h-[36px] items-center gap-1.5 rounded-full px-4 py-1.5 cursor-pointer whitespace-nowrap ${
                  activeRoutineInjuryId === selectedInjury.id
                    ? 'bg-[var(--surface-2)] text-[var(--text-primary)] border border-[var(--color-action-border)]'
                    : 'bg-[var(--color-action)] text-white hover:bg-[var(--color-action-hover)]'
                }`}
              >
                {activeRoutineInjuryId === selectedInjury.id ? (
                  <>
                    <Check className="h-4 w-4 text-[var(--color-action-text)]" />
                    <span>Tracking Daily</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    <span>Track Daily Routine</span>
                  </>
                )}
              </button>
            </div>

            {/* Phase Selector Pills */}
            <div className="flex flex-wrap gap-1.5">
              {selectedInjury.rehabPhases.map((p, idx) => (
                <button
                  key={p.phaseNumber}
                  type="button"
                  onClick={() => setSelectedPhaseIndex(idx)}
                  className={`pressable type-control min-h-[32px] rounded-full px-3.5 py-1.5 cursor-pointer ${
                    selectedPhaseIndex === idx
                      ? 'bg-[var(--text-primary)] text-white'
                      : 'surface-card text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  Phase <span className="font-mono-num">{p.phaseNumber}</span> ·{' '}
                  {p.dayRangeLabel.split(' (')[0]}
                </button>
              ))}
            </div>

            <div className="space-y-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="type-subheading text-[var(--text-primary)]">{activePhase.title}</h3>
                <span className="inline-flex items-center gap-1.5 text-sm text-[var(--text-muted)]">
                  <Clock className="h-4 w-4" />
                  <span>{activePhase.frequency}</span>
                </span>
              </div>
              <p className="type-body-sm text-[var(--text-secondary)]">{activePhase.goal}</p>
            </div>

            {/* Unified Exercise Cards */}
            <div className="space-y-3">
              {activePhase.exercises.map((rx, idx) => {
                const ex = EXERCISES[rx.exerciseId]
                if (!ex) return null
                return (
                  <article
                    key={`${activePhase.phaseNumber}-${rx.exerciseId}-${idx}`}
                    className="surface-card overflow-hidden"
                  >
                    <div className="aspect-[4/3] w-full overflow-hidden bg-[var(--bg-canvas)]">
                      <img
                        src={ex.imagePath}
                        alt={`${ex.name} posture demonstration`}
                        className="h-full w-full object-cover"
                        loading="lazy"
                      />
                    </div>
                    <div className="p-4 space-y-2">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h4 className="type-subheading text-[var(--text-primary)]">{ex.name}</h4>
                        <span className="font-mono-num text-sm font-semibold text-[var(--text-primary)]">
                          {rx.sets} · {rx.reps}
                        </span>
                      </div>
                      <p className="text-sm text-[var(--text-muted)]">
                        Tempo: {rx.tempo} · Rest: {rx.rest}
                      </p>
                      <ul className="space-y-1 type-body-sm text-[var(--text-secondary)]">
                        {ex.executionCues.map((cue) => (
                          <li key={cue} className="flex items-start gap-2">
                            <span
                              aria-hidden="true"
                              className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--text-muted)]"
                            />
                            <span>{cue}</span>
                          </li>
                        ))}
                      </ul>
                      <p className="type-body-sm font-medium text-[var(--text-primary)] border-t border-[var(--border-subtle)] pt-2">
                        {rx.clinicalNote}
                      </p>
                    </div>
                  </article>
                )
              })}
            </div>

            <div className="surface-card p-4 space-y-2">
              <div className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
                <AlertTriangle className="h-4 w-4 text-[var(--color-action-text)]" />
                <span>Return-to-Run Checklist</span>
              </div>
              <ul className="space-y-1.5 type-body-sm text-[var(--text-secondary)]">
                {selectedInjury.returnToRunRules.map((rule) => (
                  <li key={rule} className="flex items-start gap-2">
                    <span
                      aria-hidden="true"
                      className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--text-muted)]"
                    />
                    <span>{rule}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>
    </motion.aside>
  )
}
