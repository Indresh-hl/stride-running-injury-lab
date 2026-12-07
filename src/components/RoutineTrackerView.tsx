'use client'

import React, { useMemo, useState } from 'react'
import {
  CalendarCheck2,
  CheckSquare,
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
    <section aria-labelledby="personal-tracker-heading" className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#30d158]">
            <CalendarCheck2 className="h-4 w-4" />
            Personal Rehab Schedule
          </span>
          <h1 id="personal-tracker-heading" className="apple-section-title mt-1 text-white">
            Daily Recovery Log
          </h1>
          <p className="apple-prose mt-2 text-sm text-white/70">
            Saved automatically on your device. Check off each prescribed movement and record your
            24-hour morning pain before advancing phases.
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
            className="surface-card min-h-[34px] rounded-full px-4 py-1.5 text-xs font-medium text-white"
          >
            {INJURIES.map((inj) => (
              <option key={inj.id} value={inj.id} className="bg-[#111318] text-white">
                {inj.name} ({inj.totalDurationLabel})
              </option>
            ))}
          </select>

          {routine && (
            <>
              <button
                type="button"
                onClick={exportRoutineJson}
                className="pressable surface-card inline-flex min-h-[34px] items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium text-white hover:border-white/25 cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                Export
              </button>
              <button
                type="button"
                onClick={onResetRoutine}
                className="pressable surface-card inline-flex min-h-[34px] items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium text-white/75 hover:text-[#ff453a] cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Day 1
              </button>
            </>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Content Layer Cards (Opaque surface-card, never Liquid Glass) */}
        <div className="surface-card rounded-3xl p-6 space-y-4">
          <div className="flex items-baseline justify-between">
            <span className="text-xs font-medium text-white/65">Progress</span>
            <span className="font-mono text-base font-semibold text-[#30d158]">
              Day {currentDay} of {injury.totalDays}
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#0a84ff] to-[#30d158] transition-[width] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)]"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <div className="text-xs text-white/85">
            <div className="font-semibold text-white">
              Phase {currentPhase.phaseNumber}: {currentPhase.title}
            </div>
            <p className="mt-1 text-white/65">
              {currentPhase.frequency} · {currentPhase.dayRangeLabel}
            </p>
          </div>

          <div className="border-t border-white/10 pt-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <label htmlFor="morning-vas" className="text-xs font-medium text-white">
                Morning / 24h Pain (VAS)
              </label>
              <span
                className={`font-mono text-sm font-semibold ${
                  existingTodayLog.morningPainVas <= 2
                    ? 'text-[#30d158]'
                    : existingTodayLog.morningPainVas <= 5
                      ? 'text-[#ff9f0a]'
                      : 'text-[#ff453a]'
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
              className="w-full cursor-pointer accent-[#30d158]"
            />
            <p className="text-xs text-white/65">
              {injury.painModel === 'bone-stress-strict'
                ? 'Bone stress: maintain strict 0/10 focal bone pain.'
                : 'Keep daily tendon loading ≤ 5/10 and settled within 24 hours.'}
            </p>
          </div>
        </div>

        <div className="lg:col-span-2 surface-card rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-white">Today&apos;s Exercises ({today})</h2>
            <span className="font-mono text-xs text-white/70">
              {existingTodayLog.completedExerciseIds.length} / {currentPhase.exercises.length} done
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {currentPhase.exercises.map((rx) => {
              const ex = EXERCISES[rx.exerciseId]
              if (!ex) return null
              const done = existingTodayLog.completedExerciseIds.includes(rx.exerciseId)
              return (
                <button
                  key={rx.exerciseId}
                  type="button"
                  onClick={() => toggleExercise(rx.exerciseId)}
                  className={`pressable flex items-start gap-3 rounded-2xl border p-4 text-left cursor-pointer ${
                    done
                      ? 'border-[#30d158]/50 bg-[#122019]'
                      : 'surface-card-nested hover:border-white/20'
                  }`}
                >
                  {done ? (
                    <CheckSquare className="mt-0.5 h-5 w-5 shrink-0 text-[#30d158]" />
                  ) : (
                    <Square className="mt-0.5 h-5 w-5 shrink-0 text-white/45" />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-medium text-white">{ex.name}</div>
                    <div className="mt-1 font-mono text-xs text-[#5ac8fa]">
                      {rx.sets} · {rx.reps}
                    </div>
                    <div className="mt-0.5 text-xs text-white/65">Tempo {rx.tempo}</div>
                  </div>
                </button>
              )
            })}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-white/10 pt-4">
            <div className="space-y-1.5">
              <label htmlFor="session-notes" className="text-xs font-medium text-white/80">
                Session Notes
              </label>
              <div className="flex gap-2">
                <input
                  id="session-notes"
                  type="text"
                  value={notesDraft}
                  onChange={(e) => setNotesDraft(e.target.value)}
                  placeholder="Weight, cadence, pain feel…"
                  className="surface-card-nested flex-1 rounded-full px-4 py-1.5 text-xs text-white placeholder:text-white/45"
                />
                <button
                  type="button"
                  onClick={saveNotes}
                  className="pressable min-h-[32px] rounded-full bg-[#0a84ff] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#339aff] cursor-pointer"
                >
                  Save Note
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="flex items-center gap-1.5 text-xs font-medium text-white/80">
                <TrendingDown className="h-3.5 w-3.5 text-[#30d158]" />
                Recent 7-Day Log
              </span>
              {recentLogs.length === 0 ? (
                <p className="text-xs text-white/60">
                  Check off an exercise to record today&apos;s session.
                </p>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {recentLogs.map((l) => (
                    <span
                      key={l.date}
                      className="surface-card-nested rounded-full px-2.5 py-1 font-mono text-xs text-white/85"
                    >
                      {l.date.slice(5)} · VAS {l.morningPainVas} · {l.completedExerciseIds.length} ex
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
