'use client'

import React, { useEffect, useRef } from 'react'
import { AlertTriangle, BookOpen, ExternalLink, X } from 'lucide-react'
import type { InjuryProfile } from '@/types/clinical'

interface RedFlagDialogProps {
  open: boolean
  mode: 'redflags' | 'citations'
  injury: InjuryProfile | null
  onClose: () => void
}

export default function RedFlagDialog({ open, mode, injury, onClose }: RedFlagDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) {
      dialog.showModal()
    } else if (!open && dialog.open) {
      dialog.close()
    }
  }, [open])

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if ('closedBy' in HTMLDialogElement.prototype) return

    let pressedOutside = false
    const outside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect()
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom
    }
    const onDown = (e: PointerEvent) => {
      pressedOutside = outside(e)
    }
    const onUp = (e: PointerEvent) => {
      if (pressedOutside && outside(e)) dialog.close()
    }
    dialog.addEventListener('pointerdown', onDown)
    dialog.addEventListener('pointerup', onUp)
    return () => {
      dialog.removeEventListener('pointerdown', onDown)
      dialog.removeEventListener('pointerup', onUp)
    }
  }, [])

  const titleId = 'clinical-modal-title'

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: 'any' } as Record<string, string>)}
      aria-labelledby={titleId}
      onClose={onClose}
      className="chrome-panel m-auto w-[calc(100%-2rem)] max-w-2xl p-0 text-[var(--text-primary)]"
    >
      <div className="flex items-start justify-between gap-4 border-b border-[var(--border-subtle)] px-6 py-4">
        <div className="flex items-center gap-3">
          {mode === 'redflags' ? (
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-card)] bg-[var(--color-injured-soft)] text-[var(--color-injured-text)]">
              <AlertTriangle className="h-5 w-5" />
            </div>
          ) : (
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-card)] bg-[var(--color-action-soft)] text-[var(--color-action-text)]">
              <BookOpen className="h-5 w-5" />
            </div>
          )}
          <div>
            <h1 id={titleId} className="type-heading text-[var(--text-primary)]">
              {mode === 'redflags'
                ? 'Medical Red-Flag Screening'
                : 'Peer-Reviewed Clinical Citations'}
            </h1>
            <p className="type-body-sm text-[var(--text-muted)]">
              {injury ? injury.name : 'Evidence-Based Sports Medicine Reference'}
            </p>
          </div>
        </div>
        <button
          type="button"
          autoFocus
          onClick={onClose}
          aria-label="Close dialog"
          className="pressable flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--surface-2)] text-[var(--text-secondary)] hover:bg-[var(--border-subtle)] hover:text-[var(--text-primary)] cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="max-h-[70dvh] overflow-y-auto px-6 py-5 space-y-4">
        {mode === 'redflags' && injury && (
          <>
            <div className="rounded-[var(--radius-card)] border border-[var(--color-injured-border)] bg-[var(--color-injured-soft)] p-4 type-body-sm text-[var(--text-primary)]">
              <p className="font-semibold text-[var(--color-injured-text)] mb-2">
                Pause self-guided rehab and consult a sports physician if you notice any of these:
              </p>
              <ul className="list-disc pl-5 space-y-1.5">
                {injury.redFlags.map((flag) => (
                  <li key={flag}>{flag}</li>
                ))}
              </ul>
            </div>
            <div className="surface-card p-4 type-body-sm text-[var(--text-secondary)]">
              <p className="font-semibold text-[var(--text-primary)] mb-1">Clinical Disclaimer</p>
              This application synthesizes published clinical practice guidelines (JOSPT, BJSM,
              Sports Medicine) for personal training and education. It does not replace an
              in-person medical evaluation or imaging.
            </div>
          </>
        )}

        {mode === 'citations' && injury && (
          <div className="space-y-3">
            {injury.citations.map((c) => (
              <article key={c.identifier} className="surface-card p-4 space-y-1.5">
                <h2 className="type-subheading text-[var(--text-primary)]">{c.title}</h2>
                <p className="type-body-sm text-[var(--text-secondary)]">
                  {c.authors} · {c.journal} (<span className="font-mono-num">{c.year}</span>)
                </p>
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <span className="type-body-sm text-[var(--text-muted)]">{c.identifier}</span>
                  <a
                    href={c.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--color-action-text)] hover:underline"
                  >
                    <span>View on PubMed</span>
                    <ExternalLink className="h-4 w-4" />
                  </a>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      <div className="flex justify-end border-t border-[var(--border-subtle)] px-6 py-3.5">
        <button
          type="button"
          onClick={onClose}
          className="pressable type-control min-h-[38px] rounded-full bg-[var(--color-action)] px-5 py-2 text-white hover:bg-[var(--color-action-hover)] cursor-pointer"
        >
          Done
        </button>
      </div>
    </dialog>
  )
}
