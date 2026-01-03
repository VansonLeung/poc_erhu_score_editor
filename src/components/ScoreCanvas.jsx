import { useState, useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'

const octaveOptions = [-1, 0, 1, 2, 3, 4]
const fingerOptions = ['open', '1', '2', '3', '4']
const keyChoices = ['C major', 'G major', 'D major', 'A major', 'E major', 'F major', 'Bb major']
const noteOptions = ['1', '2', '3', '4', '5', '6', '7', 'rest']

function JianpuNote({ note, isSelected, onSelect, onPlay, onDragStart, onDragOver, onDrop }) {
  const octaveDots = (octave) => {
    const val = Number(octave) || 0
    if (val === 0) return { above: 0, below: 0 }
    return val > 0 ? { above: val, below: 0 } : { above: 0, below: Math.abs(val) }
  }

  const dots = octaveDots(note.octave)
  const isRest = note.symbol === 'rest'

  // Jianpu duration lines (underlines)
  // 0.5 (eighth) -> 1 line
  // 0.25 (sixteenth) -> 2 lines
  // Dotted notes (0.75, 0.375) share the underline count of their base
  const getDurationLines = (dur) => {
    if (dur >= 1) return 0
    if (dur >= 0.5) return 1
    if (dur >= 0.25) return 2
    return 3
  }
  const durationLines = getDurationLines(note.duration)

  // Jianpu extension dashes (for notes > 1 beat)
  const getExtensionDashes = (dur) => {
    if (dur <= 1) return 0
    return Math.floor(dur) - 1
  }
  const extensionDashes = getExtensionDashes(note.duration)

  // Check for dotted notes
  const isDotted = [1.5, 0.75, 0.375].includes(note.duration)

  return (
    <div
      className={`relative flex cursor-pointer flex-col items-center justify-center rounded-xl border p-2 shadow-sm transition-all hover:shadow-md min-w-[80px] h-24 select-none
        ${isSelected ? 'border-primary bg-primary/10 ring-2 ring-primary ring-offset-2' : 'border-base-200 bg-base-100'}
      `}
      onClick={(e) => {
        e.stopPropagation()
        onSelect?.()
        onPlay?.()
      }}
      onMouseEnter={() => onPlay?.()}
      draggable
      onDragStart={(e) => onDragStart?.(e, note.id)}
      onDragOver={onDragOver}
      onDrop={(e) => onDrop?.(e, note.id)}
    >
      {/* Visual Preview */}
      <div className="flex flex-col items-center justify-center leading-none relative w-full h-full">
        {/* Bowing Mark */}
        {note.bow && (
            <div className="absolute top-0 text-xs font-bold text-neutral-600">
                {note.bow === 'down' && '∏'}
                {note.bow === 'up' && '∨'}
                {note.bow === 'slur' && '⌒'}
                {note.bow === 'staccato' && '.'}
            </div>
        )}

        {/* Vibrato Mark */}
        {note.vibrato && (
            <div className="absolute top-2 text-lg text-primary font-bold">~</div>
        )}
        
        {/* Finger Mark */}
        {note.finger && note.finger !== 'open' && (
            <div className="absolute top-3 text-[10px] text-neutral-500 font-mono">
                {note.finger}
            </div>
        )}

        {/* Octave Dots (Above) */}
        <div className="flex gap-0.5 text-[10px] text-neutral-800 h-3 mt-4">
          {Array.from({ length: dots.above }).map((_, idx) => (
            <span key={`a-${idx}`}>•</span>
          ))}
        </div>

        {/* Note Symbol + Extension Dashes */}
        <div className="flex items-baseline gap-1">
            {/* Accidental */}
            {note.accidental && (
                <span className="text-sm font-bold text-neutral-700 -mr-1 mb-2">
                    {note.accidental === '#' ? '♯' : '♭'}
                </span>
            )}
            {/* Slide Mark */}
            {/* Slide In (Before Note) */}
            {(note.slide === 'in-up' || note.slide === 'swift-in-up' || (note.slide?.includes('from-offset') && (note.slideOffset || 0) < 0)) && <span className="text-xs text-secondary mr-0.5">↗</span>}
            {(note.slide === 'in-down' || note.slide === 'swift-in-down' || (note.slide?.includes('from-offset') && (note.slideOffset || 0) > 0)) && <span className="text-xs text-secondary mr-0.5">↘</span>}

            <span className={`font-display text-2xl font-semibold ${isRest ? 'text-neutral-400' : 'text-neutral-900'}`}>
            {isRest ? '0' : note.symbol}
            </span>
            {/* Dashes for long notes */}
            {Array.from({ length: extensionDashes }).map((_, idx) => (
                <span key={`d-${idx}`} className="text-xl font-normal text-neutral-900">-</span>
            ))}
            {/* Dot for dotted notes */}
            {isDotted && (
                 <span className="text-xl font-bold text-neutral-900">.</span>
            )}
            
            {/* Slide Mark */}
            {/* Slide Out (After Note) */}
            {(note.slide === 'up' || note.slide === 'swift-up' || note.slide === 'slide-end-up' || (note.slide?.includes('to-offset') && (note.slideOffset || 0) > 0)) && <span className="text-xs text-secondary ml-0.5">↗</span>}
            {(note.slide === 'down' || note.slide === 'swift-down' || note.slide === 'slide-end-down' || (note.slide?.includes('to-offset') && (note.slideOffset || 0) < 0)) && <span className="text-xs text-secondary ml-0.5">↘</span>}
        </div>

        {/* Octave Dots (Below) */}
        <div className="flex gap-0.5 text-[10px] text-neutral-800 h-3">
          {Array.from({ length: dots.below }).map((_, idx) => (
            <span key={`b-${idx}`}>•</span>
          ))}
        </div>

        {/* Duration Lines (Underlines) */}
        <div className="flex flex-col gap-[2px] w-8 items-center">
             {Array.from({ length: durationLines }).map((_, idx) => (
                <div key={`l-${idx}`} className="h-[2px] w-full bg-neutral-800 rounded-full"></div>
            ))}
        </div>

        {/* Fade Marks */}
        {(note.fadeIn || note.fadeOut) && (
            <div className="absolute bottom-0.5 text-[10px] text-neutral-500 flex gap-1 font-bold">
                {note.fadeIn && <span>&lt;</span>}
                {note.fadeOut && <span>&gt;</span>}
            </div>
        )}
      </div>
    </div>
  )
}

function NoteEditPanel({ note, onUpdate, onDuplicate, onRemove, onPlay }) {
  const [position, setPosition] = useState({ x: 0, y: 0 })
  const [isDragging, setIsDragging] = useState(false)
  const dragStartRef = useRef({ x: 0, y: 0 })

  useEffect(() => {
    const handleMouseMove = (e) => {
      if (!isDragging) return
      const dx = e.clientX - dragStartRef.current.x
      const dy = e.clientY - dragStartRef.current.y
      setPosition(prev => ({ x: prev.x + dx, y: prev.y + dy }))
      dragStartRef.current = { x: e.clientX, y: e.clientY }
    }

    const handleMouseUp = () => {
      setIsDragging(false)
    }

    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove)
      window.addEventListener('mouseup', handleMouseUp)
    }
    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('mouseup', handleMouseUp)
    }
  }, [isDragging])

  if (!note) return null

  return (
    <div 
      className="fixed z-50 flex w-80 flex-col gap-3 rounded-2xl border border-base-300 bg-base-100 p-4 shadow-2xl animate-in slide-in-from-top-4 fade-in duration-200"
      style={{ 
        left: '24px', 
        top: '24px', 
        transform: `translate(${position.x}px, ${position.y}px)`,
        maxHeight: '80vh',
        overflowY: 'auto'
      }}
    >
      <div 
        className="flex items-center justify-between border-b border-base-200 pb-2 cursor-grab active:cursor-grabbing select-none"
        onMouseDown={(e) => {
            setIsDragging(true)
            dragStartRef.current = { x: e.clientX, y: e.clientY }
        }}
      >
        <span className="font-bold text-neutral-700">Edit Note</span>
        <div className="flex gap-1" onMouseDown={(e) => e.stopPropagation()}>
            <button className="btn btn-circle btn-ghost btn-xs text-primary" onClick={onPlay} title="Play Note">
                ▶
            </button>
            <button className="btn btn-circle btn-ghost btn-xs" onClick={onDuplicate} title="Duplicate">
                ❐
            </button>
            <button className="btn btn-circle btn-ghost btn-xs text-error" onClick={onRemove} title="Delete">
                ✕
            </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="form-control">
            <label className="label py-0"><span className="label-text text-xs">Pitch / 音高</span></label>
            <div className="join w-full">
                <select
                    className="select select-bordered select-sm join-item w-1/3"
                    value={note.accidental || ''}
                    onChange={(e) => onUpdate({ accidental: e.target.value })}
                >
                    <option value="">Nat</option>
                    <option value="#">#</option>
                    <option value="b">b</option>
                </select>
                <select
                    className="select select-bordered select-sm join-item w-1/3"
                    value={note.symbol}
                    onChange={(e) => onUpdate({ symbol: e.target.value })}
                >
                    {noteOptions.map(opt => <option key={opt} value={opt}>{opt === 'rest' ? '0' : opt}</option>)}
                </select>
                <select
                    className="select select-bordered select-sm join-item w-1/3"
                    value={note.octave || 0}
                    onChange={(e) => onUpdate({ octave: Number(e.target.value) })}
                >
                    {octaveOptions.map(o => <option key={o} value={o}>{o > 0 ? `+${o}` : o < 0 ? o : 'Mid'}</option>)}
                </select>
            </div>
        </div>

        <div className="form-control">
            <label className="label py-0"><span className="label-text text-xs">Duration / 时值</span></label>
            <input
                type="number"
                min="0.25"
                step="0.25"
                className="input input-bordered input-sm w-full"
                value={note.duration || 1}
                onChange={(e) => onUpdate({ duration: Number(e.target.value) || 1 })}
            />
        </div>

        <div className="form-control">
            <label className="label py-0"><span className="label-text text-xs">Bow / 运弓</span></label>
            <select
                className="select select-bordered select-sm w-full"
                value={note.bow || ''}
                onChange={(e) => onUpdate({ bow: e.target.value })}
            >
                <option value="">-</option>
                <option value="down">Down ∏</option>
                <option value="up">Up ∨</option>
                <option value="slur">Slur ⌒</option>
                <option value="staccato">Stac .</option>
            </select>
        </div>

        <div className="form-control">
            <label className="label py-0"><span className="label-text text-xs">Finger / 指法</span></label>
            <select
                className="select select-bordered select-sm w-full"
                value={note.finger || 'open'}
                onChange={(e) => onUpdate({ finger: e.target.value })}
            >
                {fingerOptions.map(f => <option key={f} value={f}>{f}</option>)}
            </select>
        </div>
        
        <div className="form-control col-span-2">
            <label className="label py-0"><span className="label-text text-xs">Dynamic / 力度</span></label>
            <div className="join w-full justify-center">
                {['p', 'mp', 'mf', 'f', 'ff'].map(d => (
                    <input
                        key={d}
                        className="join-item btn btn-xs"
                        type="radio"
                        name="dynamic"
                        aria-label={d}
                        checked={note.dynamic === d}
                        onChange={() => onUpdate({ dynamic: d })}
                    />
                ))}
            </div>
        </div>

        {/* Effects Group */}
        <div className="col-span-2 border-t border-base-200 pt-2 mt-1">
            <span className="text-xs font-bold text-neutral-500 uppercase tracking-wider block mb-2">Effects / 效果</span>
            <div className="grid grid-cols-2 gap-2">
                <label className="label cursor-pointer justify-start gap-2 py-0">
                    <input 
                        type="checkbox" 
                        className="checkbox checkbox-xs checkbox-primary"
                        checked={note.vibrato || false}
                        onChange={(e) => onUpdate({ vibrato: e.target.checked })}
                    />
                    <span className="label-text text-xs">Vibrato (~)</span>
                </label>
                
                <div className="form-control">
                    <select 
                        className="select select-bordered select-xs w-full"
                        value={note.slide || 'none'}
                        onChange={(e) => onUpdate({ slide: e.target.value })}
                    >
                        <option value="none">No Slide</option>
                        <option value="up">Slide Out Up (↗)</option>
                        <option value="down">Slide Out Down (↘)</option>
                        <option value="in-up">Slide In Up (↗)</option>
                        <option value="in-down">Slide In Down (↘)</option>
                        <option value="swift-up">Swift Slide Out Up (↗)</option>
                        <option value="swift-down">Swift Slide Out Down (↘)</option>
                        <option value="swift-in-up">Swift Slide In Up (↗)</option>
                        <option value="swift-in-down">Swift Slide In Down (↘)</option>
                        <option value="slide-end-up">Slide Out Up (End) (↗)</option>
                        <option value="slide-end-down">Slide Out Down (End) (↘)</option>
                        <option value="slide-to-offset">Slide Out Custom...</option>
                        <option value="slide-from-offset">Slide In Custom...</option>
                        <option value="swift-slide-to-offset">Swift Slide Out Custom...</option>
                        <option value="swift-slide-from-offset">Swift Slide In Custom...</option>
                    </select>
                    {note.slide && note.slide.includes('offset') && (
                        <div className="mt-1 flex items-center gap-1">
                            <span className="text-[10px] text-neutral-500 whitespace-nowrap">Offset (semi):</span>
                            <input 
                                type="number" 
                                step="0.5" 
                                className="input input-bordered input-xs w-full" 
                                value={note.slideOffset || 0} 
                                onChange={(e) => onUpdate({ slideOffset: Number(e.target.value) })} 
                                placeholder="+/- semitones"
                            />
                        </div>
                    )}
                </div>

                <label className="label cursor-pointer justify-start gap-2 py-0">
                    <input 
                        type="checkbox" 
                        className="checkbox checkbox-xs checkbox-secondary"
                        checked={note.fadeIn || false}
                        onChange={(e) => onUpdate({ fadeIn: e.target.checked })}
                    />
                    <span className="label-text text-xs">Fade In (&lt;)</span>
                </label>

                <label className="label cursor-pointer justify-start gap-2 py-0">
                    <input 
                        type="checkbox" 
                        className="checkbox checkbox-xs checkbox-secondary"
                        checked={note.fadeOut || false}
                        onChange={(e) => onUpdate({ fadeOut: e.target.checked })}
                    />
                    <span className="label-text text-xs">Fade Out (&gt;)</span>
                </label>
            </div>
        </div>
      </div>
    </div>
  )
}

function MeasureEditor({
  measure,
  selectedNoteId,
  onSelectNote,
  onAddNote,
  onUpdateNote,
  onRemoveNote,
  onMoveNote,
  onMoveNoteArbitrary,
  onUpdateMeasure,
  onRemoveMeasure,
  onMoveMeasure,
  onAddMeasureAfter,
  onDuplicateMeasure,
  onPlayMeasure,
  onPlayNote,
  signature,
  keyLabel,
}) {
  const [draft, setDraft] = useState({ symbol: '1', octave: 0, duration: 1, bow: 'down', dynamic: 'mf', finger: '1' })

  const handleChange = (field, value) => setDraft((prev) => ({ ...prev, [field]: value }))

  const handleAdd = () => {
    if (!draft.symbol) return
    onAddNote?.(measure.id, {
      id: `${measure.id}-${Date.now()}`,
      ...draft,
      duration: Number(draft.duration) || 1,
      octave: Number(draft.octave) || 0,
    })
  }

  const handleDragStart = (e, noteId) => {
    e.dataTransfer.setData('text/plain', JSON.stringify({ measureId: measure.id, noteId }))
    e.dataTransfer.effectAllowed = 'move'
  }

  const handleDragOver = (e) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
  }

  const handleDrop = (e, targetNoteId) => {
    e.preventDefault()
    const data = e.dataTransfer.getData('text/plain')
    if (!data) return
    try {
        const { measureId: srcMeasureId, noteId: srcNoteId } = JSON.parse(data)
        // Find index of target note
        const targetIndex = measure.notes.findIndex(n => n.id === targetNoteId)
        if (targetIndex !== -1) {
            onMoveNoteArbitrary?.(srcMeasureId, srcNoteId, measure.id, targetIndex)
        }
    } catch (err) {
        console.error('Drop failed', err)
    }
  }
  
  const handleDropOnMeasure = (e) => {
      // Only handle if dropped on empty space, not on a note (which bubbles up)
      if (e.target !== e.currentTarget) return
      e.preventDefault()
      const data = e.dataTransfer.getData('text/plain')
      if (!data) return
      try {
          const { measureId: srcMeasureId, noteId: srcNoteId } = JSON.parse(data)
          // Append to end
          onMoveNoteArbitrary?.(srcMeasureId, srcNoteId, measure.id, measure.notes?.length || 0)
      } catch (err) {
          console.error('Drop failed', err)
      }
  }

  return (
    <div 
        className="rounded-2xl border border-base-300 bg-base-100/90 p-4 shadow-sm transition-all hover:shadow-md"
        onDragOver={handleDragOver}
        onDrop={handleDropOnMeasure}
    >
      {/* Measure Header */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-base-200 pb-3">
        <div className="flex items-center gap-3">
          <span className="badge badge-neutral font-mono font-bold">M{measure.id}</span>
          <div className="flex items-center gap-2">
             <label className="flex items-center gap-1 text-xs text-neutral-600">
               <span className="hidden sm:inline">Beats:</span>
               <input
                type="number"
                min="1"
                max="12"
                className="input input-bordered input-xs w-12 text-center"
                value={measure.beatsPerMeasure || signature}
                onChange={(e) => onUpdateMeasure?.(measure.id, { beatsPerMeasure: Number(e.target.value) || 4 })}
                title="Beats per measure"
              />
             </label>
             <select
              className="select select-bordered select-xs w-24"
              value={measure.key || keyLabel}
              onChange={(e) => onUpdateMeasure?.(measure.id, { key: e.target.value })}
              title="Key Signature"
            >
              {keyChoices.map((k) => (
                <option key={k}>{k}</option>
              ))}
            </select>
          </div>
        </div>
        
        <div className="flex items-center gap-1">
            <div className="join">
                <button className="btn btn-ghost btn-xs join-item" onClick={() => onMoveMeasure?.(measure.id, 'up')} title="Move Up">↑</button>
                <button className="btn btn-ghost btn-xs join-item" onClick={() => onMoveMeasure?.(measure.id, 'down')} title="Move Down">↓</button>
            </div>
            <div className="divider divider-horizontal mx-0 my-1"></div>
            <button className="btn btn-ghost btn-xs gap-1 text-primary" onClick={() => onPlayMeasure?.(measure.id)}>
              ▶ <span className="hidden sm:inline">Play</span>
            </button>
            <button className="btn btn-ghost btn-xs gap-1 text-error" onClick={() => onRemoveMeasure?.(measure.id)}>
              × <span className="hidden sm:inline">Del</span>
            </button>
            <button className="btn btn-ghost btn-xs gap-1" onClick={() => onDuplicateMeasure?.(measure.id)}>
              <span className="hidden sm:inline">Dup</span>
            </button>
            <button className="btn btn-ghost btn-xs gap-1" onClick={() => onAddMeasureAfter?.(measure.id)}>
              + <span className="hidden sm:inline">Add</span>
            </button>
        </div>
      </div>

      {/* Add Note Toolbar */}
      <div className="mb-4 flex flex-col gap-2 rounded-xl bg-base-200/50 p-3">
        <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-neutral-500 uppercase tracking-wider">Add New Note</span>
            <button className="btn btn-primary btn-xs btn-wide" type="button" onClick={handleAdd}>
                + Add Note / 添加
            </button>
        </div>
        
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-6">
            {/* Pitch Group */}
            <div className="form-control col-span-2 sm:col-span-1 md:col-span-2">
                <label className="label py-0"><span className="label-text text-[10px]">Note / 音符</span></label>
                <div className="join w-full">
                    <select
                        className="select select-bordered select-xs join-item w-1/3"
                        value={draft.accidental || ''}
                        onChange={(e) => handleChange('accidental', e.target.value)}
                    >
                        <option value="">-</option>
                        <option value="#">#</option>
                        <option value="b">b</option>
                    </select>
                    <select
                        className="select select-bordered select-xs join-item w-1/3"
                        value={draft.symbol}
                        onChange={(e) => handleChange('symbol', e.target.value)}
                    >
                        <option value="rest">0</option>
                        {[1, 2, 3, 4, 5, 6, 7].map((n) => <option key={n} value={n}>{n}</option>)}
                    </select>
                    <select
                        className="select select-bordered select-xs join-item w-1/3"
                        value={draft.octave}
                        onChange={(e) => handleChange('octave', e.target.value)}
                    >
                        {octaveOptions.map((o) => (
                        <option key={o} value={o}>{o > 0 ? `+${o}` : o < 0 ? o : 'Mid'}</option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Rhythm Group */}
            <div className="form-control">
                <label className="label py-0"><span className="label-text text-[10px]">Dur / 时值</span></label>
                <input
                    type="number"
                    min="0.25"
                    step="0.25"
                    className="input input-bordered input-xs w-full"
                    value={draft.duration}
                    onChange={(e) => handleChange('duration', e.target.value)}
                />
            </div>

            {/* Expression Group */}
            <div className="form-control">
                <label className="label py-0"><span className="label-text text-[10px]">Bow / 运弓</span></label>
                <select
                    className="select select-bordered select-xs w-full"
                    value={draft.bow}
                    onChange={(e) => handleChange('bow', e.target.value)}
                >
                    <option value="down">Down ∏</option>
                    <option value="up">Up ∨</option>
                    <option value="slur">Slur ⌒</option>
                    <option value="staccato">Stac .</option>
                </select>
            </div>
            <div className="form-control">
                <label className="label py-0"><span className="label-text text-[10px]">Dyn / 力度</span></label>
                <select
                    className="select select-bordered select-xs w-full"
                    value={draft.dynamic}
                    onChange={(e) => handleChange('dynamic', e.target.value)}
                >
                    <option value="p">p</option>
                    <option value="mp">mp</option>
                    <option value="mf">mf</option>
                    <option value="f">f</option>
                    <option value="ff">ff</option>
                </select>
            </div>
            <div className="form-control">
                <label className="label py-0"><span className="label-text text-[10px]">Finger / 指法</span></label>
                <select
                    className="select select-bordered select-xs w-full"
                    value={draft.finger}
                    onChange={(e) => handleChange('finger', e.target.value)}
                >
                    {fingerOptions.map((f) => <option key={f} value={f}>{f}</option>)}
                </select>
            </div>
        </div>
      </div>

      {/* Notes Grid */}
      <div className="flex flex-wrap gap-2">
        {(measure.notes || []).map((note) => (
          <JianpuNote
            key={note.id}
            note={note}
            isSelected={selectedNoteId === note.id}
            onSelect={() => onSelectNote?.(note.id)}
            onPlay={() => onPlayNote?.(note, measure.id)}
            onDragStart={handleDragStart}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
          />
        ))}
        {!measure.notes?.length && (
            <div className="w-full flex h-24 items-center justify-center rounded-xl border border-dashed border-base-300 bg-base-50 text-sm text-neutral-400">
                No notes in this measure yet
            </div>
        )}
      </div>
    </div>
  )
}

function ScoreCanvas({
  score,
  sheetRef,
  selectedNoteId,
  onSelectNote,
  onAddNote,
  onUpdateNote,
  onRemoveNote,
  onMoveNote,
  onMoveNoteArbitrary,
  onDuplicateNote,
  onPlayNote,
  onUpdateMeasure,
  onRemoveMeasure,
  onMoveMeasure,
  onAddMeasureAfter,
  onDuplicateMeasure,
  onPlayMeasure,
}) {
  const track = score?.tracks?.[0]
  
  // Find selected note object
  let selectedNote = null
  let selectedMeasureId = null
  if (selectedNoteId) {
      track?.measures?.forEach(m => {
          const n = m.notes?.find(note => note.id === selectedNoteId)
          if (n) {
              selectedNote = n
              selectedMeasureId = m.id
          }
      })
  }

  return (
    <section
      ref={sheetRef}
      className="card h-full border border-base-300 bg-base-200/60 shadow-sm backdrop-blur"
    >
      <div className="card-body gap-4">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <div>
            <p className="font-display text-2xl font-semibold text-ink-800">{score?.metadata?.title}</p>
            <p className="text-sm text-neutral/70">{score?.metadata?.composer || 'Unknown composer'}</p>
          </div>
          <div className="flex flex-wrap gap-2 text-xs text-neutral/70">
            <span className="badge badge-outline">Tempo {score?.metadata?.tempo} bpm</span>
            <span className="badge badge-outline">{score?.metadata?.timeSignature}</span>
            <span className="badge badge-outline">Key {score?.metadata?.key}</span>
          </div>
        </div>

        {!track || !track.measures?.length ? (
          <div className="alert alert-info">
            <span>Add measures and notes to view the Jianpu score.</span>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex justify-end">
              <button
                className="btn btn-secondary btn-sm"
                type="button"
                onClick={() => onAddMeasureAfter?.(track.measures[track.measures.length - 1]?.id)}
              >
                Add measure
              </button>
            </div>
            {track.measures.map((measure) => (
              <MeasureEditor
                key={measure.id}
                measure={measure}
                signature={score?.metadata?.timeSignature}
                keyLabel={score?.metadata?.key}
                selectedNoteId={selectedNoteId}
                onSelectNote={onSelectNote}
                onAddNote={onAddNote}
                onUpdateNote={onUpdateNote}
                onRemoveNote={onRemoveNote}
                onMoveNote={onMoveNote}
                onMoveNoteArbitrary={onMoveNoteArbitrary}
                onUpdateMeasure={onUpdateMeasure}
                onRemoveMeasure={onRemoveMeasure}
                onMoveMeasure={onMoveMeasure}
                onAddMeasureAfter={onAddMeasureAfter}
                onDuplicateMeasure={onDuplicateMeasure}
                onPlayMeasure={onPlayMeasure}
                onPlayNote={onPlayNote}
              />
            ))}
          </div>
        )}
      </div>

      {/* Floating Edit Panel */}
      {selectedNote && createPortal(
          <NoteEditPanel
            note={selectedNote}
            onUpdate={(patch) => onUpdateNote?.(selectedMeasureId, selectedNote.id, patch)}
            onDuplicate={() => onDuplicateNote?.(selectedMeasureId, selectedNote.id)}
            onRemove={() => onRemoveNote?.(selectedMeasureId, selectedNote.id)}
            onPlay={() => onPlayNote?.(selectedNote, selectedMeasureId)}
          />,
          document.body
      )}
    </section>
  )
}

export default ScoreCanvas
