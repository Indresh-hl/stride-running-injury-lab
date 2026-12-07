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
      className="glass-chrome-regular m-auto w-[calc(100%-2rem)] max-w-2xl rounded-3xl p-0 text-[#f5f5f7]"
    >
      <div className="flex items-start justify-between gap-4 border-b border-white/10 px-6 py-4">
        <div className="flex items-center gap-3">
          {mode === 'redflags' ? (
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#ff453a]/15 text-[#ff453a]">
              <AlertTriangle className="h-5 w-5" />
            </div>
          ) : (
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#5ac8fa]/15 text-[#5ac8fa]">
              <BookOpen className="h-5 w-5" />
            </div>
          )}
          <div>
            <h1 id={titleId} className="text-lg font-semibold text-white">
              {mode === 'redflags'
                ? 'Medical Red-Flag Screening'
                : 'Peer-Reviewed Clinical Citations'}
            </h1>
            <p className="text-xs text-white/70">
              {injury ? injury.name : 'Evidence-Based Sports Medicine Reference'}
            </p>
          </div>
        </div>
        <button
          type="button"
          autoFocus
          onClick={onClose}
          aria-label="Close dialog"
          className="pressable flex min-h-[32px] min-w-[32px] items-center justify-center rounded-full bg-white/10 text-white/80 hover:bg-white/20 hover:text-white cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="max-h-[70vh] overflow-y-auto px-6 py-5 space-y-4">
        {mode === 'redflags' && injury && (
          <>
            <div className="rounded-2xl border border-[#ff453a]/35 bg-[#231012] p-4 text-sm text-white/90">
              <p className="font-semibold text-[#ff6961] mb-2">
                Pause self-guided rehab and consult a sports physician if you notice any of these:
              </p>
              <ul className="list-disc pl-5 space-y-1.5 text-sm leading-relaxed">
                {injury.redFlags.map((flag) => (
                  <li key={flag}>{flag}</li>
                ))}
              </ul>
            </div>
            <div className="surface-card rounded-2xl p-4 text-xs leading-relaxed text-white/75">
              <p className="font-semibold text-white mb-1">Clinical Disclaimer</p>
              This application synthesizes published clinical practice guidelines (JOSPT, BJSM,
              Sports Medicine) for personal training and education. It does not replace an
              in-person medical evaluation or imaging.
            </div>
          </>
        )}

        {mode === 'citations' && injury && (
          <div className="space-y-3">
            {injury.citations.map((c) => (
              <article key={c.identifier} className="surface-card rounded-2xl p-4">
                <p className="font-mono text-xs text-[#5ac8fa]">
                  {c.journal} ({c.year}) · {c.identifier}
                </p>
                <h2 className="mt-1 text-sm font-semibold text-white">{c.title}</h2>
                <p className="mt-1 text-xs text-white/70">{c.authors}</p>
                <a
                  href={c.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-[#0a84ff] hover:underline"
                >
                  View on PubMed
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </article>
            ))}
          </div>
        )}
      </div>

      <div className="flex justify-end border-t border-white/10 px-6 py-3.5">
        <button
          type="button"
          onClick={onClose}
          className="pressable min-h-[34px] rounded-full bg-[#0a84ff] px-5 py-1.5 text-xs font-semibold text-white hover:bg-[#339aff] cursor-pointer"
        >
          Done
        </button>
      </div>
    </dialog>
  )
}
