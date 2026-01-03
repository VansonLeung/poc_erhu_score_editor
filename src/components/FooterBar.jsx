function FooterBar({ status, tempo, keyLabel }) {
  return (
    <footer className="border-t border-base-300 bg-base-100/90">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm text-neutral">
        <div className="flex items-center gap-2">
          <span className="badge badge-secondary badge-sm" aria-hidden />
          <span className="font-medium">Status:</span>
          <span>{status}</span>
        </div>
        <div className="flex gap-4">
          <span className="flex items-center gap-1">
            <span className="badge badge-ghost badge-sm" aria-hidden />
            Tempo: {tempo || '—'} bpm
          </span>
          <span className="flex items-center gap-1">
            <span className="badge badge-ghost badge-sm" aria-hidden />
            Key: {keyLabel || '—'}
          </span>
        </div>
      </div>
    </footer>
  )
}

export default FooterBar
