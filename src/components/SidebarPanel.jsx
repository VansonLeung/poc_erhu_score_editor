function SidebarPanel({ metadata, onMetadataChange }) {
  const updateField = (field, value) => onMetadataChange?.({ [field]: value })

  return (
    <aside className="card border border-base-300 bg-base-100 shadow-sm">
      <div className="card-body gap-4">
        <div>
          <p className="card-title text-sm">Metadata</p>
          <p className="text-xs text-neutral/70">Describe your Jianpu score quickly.</p>
        </div>
        <label className="form-control w-full">
          <span className="label-text">Title</span>
          <input
            className="input input-bordered input-sm"
            value={metadata?.title || ''}
            onChange={(e) => updateField('title', e.target.value)}
            placeholder="Erhu piece title"
          />
        </label>
        <label className="form-control w-full">
          <span className="label-text">Composer</span>
          <input
            className="input input-bordered input-sm"
            value={metadata?.composer || ''}
            onChange={(e) => updateField('composer', e.target.value)}
            placeholder="Composer or source"
          />
        </label>
        <div className="grid grid-cols-2 gap-3">
          <label className="form-control">
            <span className="label-text">Tempo (bpm)</span>
            <input
              type="number"
              min="30"
              max="200"
              className="input input-bordered input-sm"
              value={metadata?.tempo || 80}
              onChange={(e) => updateField('tempo', Number(e.target.value) || 0)}
            />
          </label>
          <label className="form-control">
            <span className="label-text">Time Signature</span>
            <select
              className="select select-bordered select-sm"
              value={metadata?.timeSignature || '4/4'}
              onChange={(e) => updateField('timeSignature', e.target.value)}
            >
              <option>4/4</option>
              <option>3/4</option>
              <option>2/4</option>
              <option>6/8</option>
            </select>
          </label>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <label className="form-control">
            <span className="label-text">Key</span>
            <select
              className="select select-bordered select-sm"
              value={metadata?.key || 'D major'}
              onChange={(e) => updateField('key', e.target.value)}
            >
              <option>D major</option>
              <option>G major</option>
              <option>A major</option>
              <option>C major</option>
            </select>
          </label>
          <label className="form-control">
            <span className="label-text">Tuning</span>
            <select
              className="select select-bordered select-sm"
              value={metadata?.tuning || 'standard'}
              onChange={(e) => updateField('tuning', e.target.value)}
            >
              <option value="standard">Standard (D/A)</option>
              <option value="low">Low (C/G)</option>
              <option value="high">High (E/B)</option>
            </select>
          </label>
        </div>
        <label className="form-control">
          <span className="label-text">Notes</span>
          <textarea
            className="textarea textarea-bordered min-h-20"
            value={metadata?.notes || ''}
            onChange={(e) => updateField('notes', e.target.value)}
            placeholder="Performance notes, bowing details, dynamics"
          />
        </label>
      </div>
    </aside>
  )
}

export default SidebarPanel
