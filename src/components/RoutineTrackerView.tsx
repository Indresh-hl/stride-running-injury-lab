'use client'

import React, { useMemo, useState } from 'react'
import {
  CalendarCheck2,
  CheckSquare,
  ChevronDown,
  Download,
  RotateCcw,
  Square,
  TrendingDown,
} from 'lucide-react'
import { EXERCISES } from '@/data/exercises'
import { INJURIES } from '@/data/injuries'

export interface RoutineLogEntry {
  date: string
  morningPainVas: number
  completedExerciseIds: string[]
  notes: string
}

export interface PersonalRoutineState {
  injuryId: string
  startDate: string
  logs: Record<string, RoutineLogEntry>
}

interface RoutineTrackerViewProps {
  routine: PersonalRoutineState | null
  onSelectRoutineInjury: (injuryId: string) => void
  onUpdateTodayLog: (entry: RoutineLogEntry) => void
  onResetRoutine: () => void
}

function todayIso(): string {
  const d = new Date()
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

function daysBetween(startIso: string, endIso: string): number {
  const s = new Date(`${startIso}T00:00:00`)
  const e = new Date(`${endIso}T00:00:00`)
  return Math.max(1, Math.floor((e.getTime() - s.getTime()) / (1000 * 60 * 60 * 24)) + 1)
}

export default function RoutineTrackerView({
  routine,
  onSelectRoutineInjury,
  onUpdateTodayLog,
  onResetRoutine,
}: RoutineTrackerViewProps) {
  const today = todayIso()
  const injury = useMemo(
    () => INJURIES.find((i) => i.id === routine?.injuryId) ?? INJURIES[0],
    [routine]
  )

  const currentDay = routine ? Math.min(injury.totalDays, daysBetween(routine.startDate, today)) : 1
  const currentPhase =
    injury.rehabPhases.find((p) => currentDay >= p.startDay && currentDay <= p.endDay) ??
    injury.rehabPhases[injury.rehabPhases.length - 1]

  const existingTodayLog: RoutineLogEntry = routine?.logs[today] ?? {
    date: today,
    morningPainVas: 2,
    completedExerciseIds: [],
    notes: '',
  }

  const [notesDraft, setNotesDraft] = useState(existingTodayLog.notes)
  const [expandedCues, setExpandedCues] = useState<Record<string, boolean>>({})

  const toggleExercise = (exerciseId: string) => {
    const nextCompleted = existingTodayLog.completedExerciseIds.includes(exerciseId)
      ? existingTodayLog.completedExerciseIds.filter((id) => id !== exerciseId)
      : [...existingTodayLog.completedExerciseIds, exerciseId]

    onUpdateTodayLog({
      ...existingTodayLog,
      completedExerciseIds: nextCompleted,
    })
  }

  const updatePainVas = (vas: number) => {
    onUpdateTodayLog({
      ...existingTodayLog,
      morningPainVas: vas,
    })
  }

  const saveNotes = () => {
    onUpdateTodayLog({
      ...existingTodayLog,
      notes: notesDraft,
    })
  }

  const recentLogs = useMemo(() => {
    if (!routine) return []
    return Object.values(routine.logs)
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, 7)
  }, [routine])

  const exportRoutineJson = () => {
    if (!routine) return
    const blob = new Blob([JSON.stringify(routine, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `running-rehab-${routine.injuryId}-${today}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const progressPct = Math.round((currentDay / injury.totalDays) * 100)

  return (
    <section
      aria-labelledby="personal-tracker-heading"
      className="mx-auto max-w-5xl space-y-6"
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 text-sm font-medium text-[var(--text-secondary)]">
            <CalendarCheck2 className="h-4 w-4 text-[var(--color-action-text)]" />
            <span>Personal Rehab Schedule</span>
          </div>
          <h1 id="personal-tracker-heading" className="type-page-title text-[var(--text-primary)]">
            Daily Recovery Log
          </h1>
          <p className="type-body text-[var(--text-secondary)]">
            Saved automatically on your device. Check off each prescribed movement and record your{' '}
            <span className="font-mono-num">24</span>-hour morning pain before advancing phases.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor="routine-injury-select" className="visually-hidden">
            Active Injury Protocol
          </label>
          <select
            id="routine-injury-select"
            value={injury.id}
            onChange={(e) => onSelectRoutineInjury(e.target.value)}
            className="surface-card type-control min-h-[38px] rounded-full px-4 py-1.5 text-[var(--text-primary)]"
          >
            {INJURIES.map((inj) => (
              <option key={inj.id} value={inj.id} className="bg-[var(--surface-1)] text-[var(--text-primary)]">
                {inj.name} — {inj.totalDurationLabel}
              </option>
            ))}
          </select>

          {routine && (
            <>
              <button
                type="button"
                onClick={exportRoutineJson}
                className="pressable surface-card type-control inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-4 py-1.5 text-[var(--text-primary)] hover:border-[var(--border-strong)] cursor-pointer whitespace-nowrap"
              >
                <Download className="h-4 w-4" />
                <span>Export</span>
              </button>
              <button
                type="button"
                onClick={onResetRoutine}
                className="pressable surface-card type-control inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-4 py-1.5 text-[var(--text-secondary)] hover:text-[var(--color-injured-text)] cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Reset Day 1</span>
              </button>
            </>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Progress & Pain Check Card */}
        <div className="surface-card p-5 space-y-5">
          <div className="space-y-2.5">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-sm font-medium text-[var(--text-muted)]">Progress</span>
              <span className="text-base font-semibold text-[var(--text-primary)]">
                Day <span className="font-mono-num">{currentDay}</span> of{' '}
                <span className="font-mono-num">{injury.totalDays}</span>
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--surface-2)]">
              <div
                className="h-full rounded-full bg-[var(--color-action)] transition-[width] duration-300 ease-[var(--ease-out)]"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <div className="type-body-sm">
              <div className="font-semibold text-[var(--text-primary)]">
                Phase <span className="font-mono-num">{currentPhase.phaseNumber}</span>:{' '}
                {currentPhase.title}
              </div>
              <p className="mt-0.5 text-[var(--text-muted)]">
                {currentPhase.frequency} · {currentPhase.dayRangeLabel}
              </p>
            </div>
          </div>

          <div className="border-t border-[var(--border-subtle)] pt-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="morning-vas" className="text-sm font-medium text-[var(--text-primary)]">
                Morning / 24h Pain (VAS)
              </label>
              <span
                className={`font-mono-num text-base font-semibold ${
                  existingTodayLog.morningPainVas <= 2
                    ? 'text-[var(--text-primary)]'
                    : existingTodayLog.morningPainVas <= 5
                      ? 'text-[var(--color-weak-text)]'
                      : 'text-[var(--color-injured-text)]'
                }`}
              >
                {existingTodayLog.morningPainVas} / 10
              </span>
            </div>
            <input
              id="morning-vas"
              type="range"
              min={0}
              max={10}
              step={1}
              value={existingTodayLog.morningPainVas}
              onChange={(e) => updatePainVas(parseInt(e.target.value, 10))}
              className="w-full cursor-pointer accent-[var(--color-action)]"
            />
            <p className="type-body-sm text-[var(--text-secondary)]">
              {injury.painModel === 'bone-stress-strict'
                ? 'Bone stress: maintain strict 0/10 focal bone pain.'
                : 'Keep daily tendon loading ≤ 5/10 and settled within 24 hours.'}
            </p>
          </div>
        </div>

        {/* Today's Prescribed Exercises + Images + Notes */}
        <div className="lg:col-span-2 surface-card p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="type-heading text-[var(--text-primary)]">
              Today&apos;s Exercises (<span className="font-mono-num">{today}</span>)
            </h2>
            <span className="text-sm text-[var(--text-secondary)]">
              <span className="font-mono-num font-semibold text-[var(--text-primary)]">
                {existingTodayLog.completedExerciseIds.length}
              </span>{' '}
              / <span className="font-mono-num">{currentPhase.exercises.length}</span> completed
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3">
            {currentPhase.exercises.map((rx) => {
              const ex = EXERCISES[rx.exerciseId]
              if (!ex) return null
              const done = existingTodayLog.completedExerciseIds.includes(rx.exerciseId)
              const cuesOpen = Boolean(expandedCues[rx.exerciseId])

              return (
                <div
                  key={rx.exerciseId}
                  className={`rounded-[var(--radius-card)] border transition-colors ${
                    done
                      ? 'border-[var(--color-action-border)] bg-[var(--color-action-soft)]'
                      : 'surface-card-nested'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center gap-3.5 p-3.5">
                    <div className="aspect-[4/3] w-full sm:w-32 shrink-0 overflow-hidden rounded-[8px] bg-[var(--bg-canvas)]">
                      <img
                        src={ex.imagePath}
                        alt={`${ex.name} posture demonstration`}
                        className="h-full w-full object-cover"
                        loading="lazy"
                      />
                    </div>

                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex items-start justify-between gap-3">
                        <button
                          type="button"
                          onClick={() => toggleExercise(rx.exerciseId)}
                          className="pressable flex items-start gap-2.5 text-left cursor-pointer"
                        >
                          {done ? (
                            <CheckSquare className="mt-0.5 h-5 w-5 shrink-0 text-[var(--color-action-text)]" />
                          ) : (
                            <Square className="mt-0.5 h-5 w-5 shrink-0 text-[var(--text-muted)]" />
                          )}
                          <span className="type-subheading text-[var(--text-primary)]">
                            {ex.name}
                          </span>
                        </button>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pl-7 text-sm">
                        <span className="font-mono-num font-semibold text-[var(--text-primary)]">
                          {rx.sets} · {rx.reps}
                        </span>
                        <span className="text-[var(--text-muted)]">Tempo: {rx.tempo}</span>
                      </div>

                      <div className="pl-7 pt-0.5">
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedCues((prev) => ({
                              ...prev,
                              [rx.exerciseId]: !prev[rx.exerciseId],
                            }))
                          }
                          className="inline-flex items-center gap-1 text-sm font-medium text-[var(--color-action-text)] hover:underline cursor-pointer"
                        >
                          <span>{cuesOpen ? 'Hide form cues' : 'Show form cues'}</span>
                          <ChevronDown
                            className={`h-4 w-4 transition-transform ${
                              cuesOpen ? 'rotate-180' : ''
                            }`}
                          />
                        </button>
                      </div>
                    </div>
                  </div>

                  {cuesOpen && (
                    <div className="border-t border-[var(--border-subtle)] px-4 py-3 space-y-1.5 type-body-sm text-[var(--text-secondary)]">
                      {ex.executionCues.map((cue) => (
                        <p key={cue}>• {cue}</p>
                      ))}
                      <p className="font-medium text-[var(--text-primary)] pt-1">
                        {rx.clinicalNote}
                      </p>
                    </div>
                  )}
                </div>
              )
            })}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-[var(--border-subtle)] pt-4">
            <div className="space-y-2">
              <label
                htmlFor="session-notes"
                className="block text-sm font-medium text-[var(--text-primary)]"
              >
                Session Notes
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="session-notes"
                  type="text"
                  value={notesDraft}
                  onChange={(e) => setNotesDraft(e.target.value)}
                  placeholder="Weight, cadence, pain feel…"
                  className="surface-card-nested min-w-0 flex-1 rounded-full px-4 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
                />
                <button
                  type="button"
                  onClick={saveNotes}
                  className="pressable type-control min-h-[38px] shrink-0 whitespace-nowrap rounded-full bg-[var(--color-action)] px-4 py-2 text-white hover:bg-[var(--color-action-hover)] cursor-pointer"
                >
                  Save Note
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <span className="flex items-center gap-1.5 text-sm font-medium text-[var(--text-primary)]">
                <TrendingDown className="h-4 w-4 text-[var(--text-secondary)]" />
                <span>Recent 7-Day Log</span>
              </span>
              {recentLogs.length === 0 ? (
                <p className="type-body-sm text-[var(--text-muted)]">
                  Check off an exercise to record today&apos;s session.
                </p>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {recentLogs.map((l) => (
                    <span
                      key={l.date}
                      className="surface-card-nested rounded-full px-3 py-1 text-sm text-[var(--text-secondary)]"
                    >
                      <span className="font-mono-num">{l.date.slice(5)}</span> · VAS{' '}
                      <span className="font-mono-num font-semibold text-[var(--text-primary)]">
                        {l.morningPainVas}
                      </span>{' '}
                      · <span className="font-mono-num">{l.completedExerciseIds.length}</span> ex
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
