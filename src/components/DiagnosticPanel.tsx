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
  { id: 'symptoms', label: '1. Symptoms' },
  { id: 'why', label: '2. Why & Weakness' },
  { id: 'rehab', label: '3. Exercise Plan' },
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
      initial={{ opacity: 0, x: 28, scale: 0.98 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: 28, scale: 0.98 }}
      transition={{ type: 'spring', bounce: 0, duration: 0.36 }}
      className="glass-chrome-regular flex h-full max-h-[calc(100vh-88px)] w-full flex-col overflow-hidden rounded-3xl text-[#f5f5f7]"
    >
      {/* Header Chrome (Functional Layer) */}
      <div className="border-b border-white/10 px-6 pt-5 pb-4 space-y-3.5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#5ac8fa]">
              <span>{zone.shortLabel}</span>
              {selectedMeshId && (
                <>
                  <span className="text-white/30">·</span>
                  <span className="font-mono text-white/75">
                    {formatAnatomyLabel(selectedMeshId)}
                  </span>
                </>
              )}
            </div>
            <h2 className="mt-1 text-lg font-semibold tracking-[-0.015em] text-white">
              {selectedInjury.name}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClosePanel}
            aria-label="Close diagnostic sheet"
            className="pressable flex min-h-[32px] min-w-[32px] shrink-0 items-center justify-center rounded-full bg-white/10 text-white/80 hover:bg-white/20 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Condition Switcher (only when >1 condition maps to this spot) */}
        {zoneInjuries.length > 1 && (
          <div className="flex flex-wrap gap-1.5">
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
                  className={`pressable inline-flex min-h-[28px] items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium cursor-pointer ${
                    active
                      ? 'bg-white text-black'
                      : 'bg-white/10 text-white/80 hover:bg-white/16 hover:text-white'
                  }`}
                >
                  <span>{inj.name.split(' (')[0]}</span>
                  {pct > 0 && (
                    <span
                      className={`font-mono tabular-nums text-xs ${
                        active ? 'text-emerald-700 font-semibold' : 'text-[#30d158]'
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

        {/* Apple Segmented Control with Shared Spring Pill */}
        <div
          role="tablist"
          aria-label="Diagnosis workflow"
          className="relative grid grid-cols-3 rounded-xl bg-black/50 p-1 border border-white/10"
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
                className={`pressable relative z-10 min-h-[30px] rounded-lg py-1.5 text-xs font-medium cursor-pointer ${
                  active ? 'text-white' : 'text-white/65 hover:text-white'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="sheet-tab-pill"
                    transition={{ type: 'spring', bounce: 0.08, duration: 0.28 }}
                    className="absolute inset-0 -z-10 rounded-lg bg-white/16 border border-white/10"
                  />
                )}
                {tab.label}
              </button>
            )
          })}
        </div>
      </div>

      {/* Scrollable Content Layer (Opaque standard cards inside — never glass on glass) */}
      <div className="scroll-edge-fade flex-1 overflow-y-auto px-6 py-5 space-y-5">
        {/* TAB 1: SYMPTOMS */}
        {activeTab === 'symptoms' && (
          <div className="space-y-5">
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2 text-xs text-white/70">
                <span>{selectedInjury.aka}</span>
                <span className="font-mono tabular-nums text-[#5ac8fa]">
                  {selectedInjury.totalDurationLabel}
                </span>
              </div>
              <ul className="space-y-2 text-sm text-white/90">
                {selectedInjury.symptomsSummary.map((s) => (
                  <li key={s} className="flex items-start gap-2.5">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#ff453a]" />
                    <span className="leading-relaxed">{s}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-2 border-t border-white/10 pt-4">
              <p className="text-xs font-medium text-white/70">
                Confirm if this matches your pain:
              </p>
              {selectedInjury.symptomChecklist.map((q) => {
                const checked = Boolean(checkedSymptoms[q.id])
                return (
                  <label
                    key={q.id}
                    htmlFor={q.id}
                    className={`pressable flex items-start gap-3 rounded-2xl p-3.5 cursor-pointer border ${
                      checked
                        ? 'border-[#30d158]/50 bg-[#122019]'
                        : 'surface-card hover:border-white/20'
                    }`}
                  >
                    <input
                      id={q.id}
                      type="checkbox"
                      checked={checked}
                      onChange={() => onToggleSymptom(q.id)}
                      className="mt-0.5 h-4 w-4 rounded accent-[#30d158]"
                    />
                    <div className="text-xs">
                      <span className="font-medium text-white">{q.prompt}</span>
                      <p className="mt-1 text-white/65">{q.hint}</p>
                    </div>
                  </label>
                )
              })}
            </div>

            <div className="surface-card rounded-2xl p-4 text-xs leading-relaxed text-white/80">
              <span className="font-semibold text-[#5ac8fa]">Differential clue: </span>
              {selectedInjury.differentialClue}
            </div>

            <div className="flex items-center justify-between pt-1">
              <div className="flex items-center gap-4 text-xs">
                <button
                  type="button"
                  onClick={onOpenRedFlags}
                  className="pressable inline-flex min-h-[28px] items-center gap-1.5 font-medium text-[#ff453a] hover:opacity-85 cursor-pointer"
                >
                  <ShieldAlert className="h-3.5 w-3.5" />
                  Red Flags
                </button>
                <button
                  type="button"
                  onClick={onOpenCitations}
                  className="pressable inline-flex min-h-[28px] items-center gap-1.5 font-medium text-white/75 hover:text-white cursor-pointer"
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  Research ({selectedInjury.citations.length})
                </button>
              </div>

              <button
                type="button"
                onClick={() => onChangeTab('why')}
                className="pressable inline-flex min-h-[34px] items-center gap-1.5 rounded-full bg-[#0a84ff] px-4 py-2 text-xs font-semibold text-white hover:bg-[#339aff] cursor-pointer"
              >
                Continue to Why
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* TAB 2: WHY IT HAPPENED & WEAKNESS */}
        {activeTab === 'why' && (
          <div className="space-y-5">
            <div className="surface-card flex items-center justify-between gap-3 rounded-2xl p-4">
              <div className="text-xs">
                <span className="font-semibold text-[#ff9f0a]">3D Weak-Muscle Spotlight</span>
                <p className="mt-0.5 text-white/70">
                  Highlight under-conditioned stabilizers in amber.
                </p>
              </div>
              <button
                type="button"
                onClick={onToggleWeakLinks}
                className={`pressable min-h-[30px] shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold cursor-pointer ${
                  highlightWeakLinks
                    ? 'bg-[#ff9f0a] text-black'
                    : 'bg-white/12 text-white hover:bg-white/20'
                }`}
              >
                {highlightWeakLinks ? 'Shown in 3D' : 'Show in 3D'}
              </button>
            </div>

            <div className="space-y-2">
              <h3 className="label-micro font-semibold uppercase text-white/65">
                Why This Happens
              </h3>
              <p className="apple-prose text-sm leading-relaxed text-white/90">
                {selectedInjury.whyItHappened.summary}
              </p>
              <p className="apple-prose text-xs leading-relaxed text-white/68">
                {selectedInjury.whyItHappened.loadVsCapacity}
              </p>
            </div>

            <div className="space-y-2.5 border-t border-white/10 pt-4">
              <h3 className="label-micro font-semibold uppercase text-[#ff9f0a]">
                Weak Muscles Driving This Pain
              </h3>
              {selectedInjury.whyItHappened.weakMuscles.map((wm) => (
                <div key={wm.muscleName} className="surface-card rounded-2xl p-4 space-y-1.5">
                  <div className="text-sm font-semibold text-white">{wm.muscleName}</div>
                  <p className="text-xs leading-relaxed text-white/75">{wm.roleInRunning}</p>
                  <p className="text-xs leading-relaxed text-[#ff8a80]">
                    {wm.whyWeaknessCausesPain}
                  </p>
                </div>
              ))}
            </div>

            <div className="space-y-2 border-t border-white/10 pt-4">
              <h3 className="label-micro font-semibold uppercase text-white/65">
                Training &amp; Form Triggers
              </h3>
              <ul className="space-y-1.5 text-xs text-white/80">
                {selectedInjury.whyItHappened.biomechanicalFaults.map((f) => (
                  <li key={f} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#ff9f0a]" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={() => onChangeTab('rehab')}
                className="pressable inline-flex min-h-[34px] items-center gap-1.5 rounded-full bg-[#0a84ff] px-4 py-2 text-xs font-semibold text-white hover:bg-[#339aff] cursor-pointer"
              >
                Open Exercise Plan
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* TAB 3: REHAB & EXERCISE PLAN */}
        {activeTab === 'rehab' && (
          <div className="space-y-4">
            {/* Program Duration & Single Prominent Action */}
            <div className="surface-card flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4">
              <div>
                <div className="flex items-center gap-1.5 text-xs font-semibold text-white">
                  <CalendarDays className="h-3.5 w-3.5 text-[#30d158]" />
                  <span className="tabular-nums">{selectedInjury.totalDurationLabel}</span>
                </div>
                <p className="mt-1 text-xs text-white/70">
                  {selectedInjury.painModel === 'bone-stress-strict'
                    ? 'Strict 0/10 focal bone pain rule (Warden et al.)'
                    : 'Safe ≤ 3–5/10 VAS + settles in 24h (Silbernagel)'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onStartPersonalRoutine(selectedInjury.id)}
                className={`pressable inline-flex min-h-[32px] items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold cursor-pointer ${
                  activeRoutineInjuryId === selectedInjury.id
                    ? 'bg-[#30d158] text-black'
                    : 'bg-[#0a84ff] text-white hover:bg-[#339aff]'
                }`}
              >
                {activeRoutineInjuryId === selectedInjury.id ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    Tracking Daily
                  </>
                ) : (
                  <>
                    <Sparkles className="h-3.5 w-3.5" />
                    Track Daily Routine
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
                  className={`pressable min-h-[28px] rounded-full px-3 py-1.5 text-xs font-medium cursor-pointer ${
                    selectedPhaseIndex === idx
                      ? 'bg-white text-black'
                      : 'surface-card text-white/75 hover:text-white'
                  }`}
                >
                  Phase {p.phaseNumber} · {p.dayRangeLabel.split(' (')[0]}
                </button>
              ))}
            </div>

            <div className="space-y-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-white">{activePhase.title}</h3>
                <span className="inline-flex items-center gap-1 font-mono text-xs text-[#5ac8fa]">
                  <Clock className="h-3.5 w-3.5" />
                  {activePhase.frequency}
                </span>
              </div>
              <p className="text-xs text-white/70">{activePhase.goal}</p>
            </div>

            {/* Editorial Exercise Cards (Opaque Content Surfaces) */}
            <div className="space-y-3">
              {activePhase.exercises.map((rx, idx) => {
                const ex = EXERCISES[rx.exerciseId]
                if (!ex) return null
                return (
                  <article
                    key={`${activePhase.phaseNumber}-${rx.exerciseId}-${idx}`}
                    className="surface-card overflow-hidden rounded-2xl"
                  >
                    <div className="aspect-[16/10] w-full overflow-hidden bg-[#0b1220]">
                      <img
                        src={ex.imagePath}
                        alt={`${ex.name} posture demonstration`}
                        className="h-full w-full object-cover"
                        loading="lazy"
                      />
                    </div>
                    <div className="p-4 space-y-2.5">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h4 className="text-sm font-semibold text-white">{ex.name}</h4>
                        <span className="font-mono text-xs font-medium text-[#30d158]">
                          {rx.sets} · {rx.reps}
                        </span>
                      </div>
                      <p className="font-mono text-xs text-white/65">
                        Tempo {rx.tempo} · Rest {rx.rest}
                      </p>
                      <ul className="space-y-1 text-xs leading-relaxed text-white/85">
                        {ex.executionCues.map((cue) => (
                          <li key={cue}>• {cue}</li>
                        ))}
                      </ul>
                      <p className="text-xs text-[#ff9f0a]">{rx.clinicalNote}</p>
                    </div>
                  </article>
                )
              })}
            </div>

            <div className="surface-card rounded-2xl p-4 space-y-1.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#5ac8fa]">
                <AlertTriangle className="h-3.5 w-3.5" />
                Return-to-Run Checklist
              </div>
              <ul className="space-y-1 text-xs leading-relaxed text-white/80">
                {selectedInjury.returnToRunRules.map((rule) => (
                  <li key={rule}>• {rule}</li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>
    </motion.aside>
  )
}
