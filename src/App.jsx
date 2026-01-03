import { useEffect, useRef, useState } from 'react'
import FooterBar from './components/FooterBar'
import HeaderBar from './components/HeaderBar'
import ScoreWorkspace from './components/ScoreWorkspace'
import FingerboardPanel from './components/FingerboardPanel'
import { createEmptyScore, sampleScore } from './data/sampleScore'
import { downloadJson, readJsonFile } from './services/fileService'
import { exportScoreToPdf } from './services/pdfExporter'
import { MidiPlayer } from './services/midiPlayer'
import {
  addMeasureAfter,
  addNoteToMeasure,
  flattenScoreForPlayback,
  moveMeasure,
  moveNoteWithinMeasure,
  moveNoteArbitrary,
  duplicateNote,
  duplicateMeasure,
  removeMeasure,
  removeNoteFromMeasure,
  updateMeasure,
  updateNoteInMeasure,
  updateScoreMetadata,
  keyToSemitoneOffset,
} from './services/scoreTransforms'

function App() {
  const [score, setScore] = useState(sampleScore())
  const [status, setStatus] = useState('Ready')
  const [isPlaying, setIsPlaying] = useState(false)
  const [selectedNoteId, setSelectedNoteId] = useState(null)
  const [playingNote, setPlayingNote] = useState(null)
  const sheetRef = useRef(null)
  const midiPlayerRef = useRef(null)

  useEffect(() => {
    const player = new MidiPlayer()
    midiPlayerRef.current = player

    const handleState = (payload) => {
      setIsPlaying(payload.state === 'playing')
      if (payload.state === 'idle') setPlayingNote(null)
    }

    const handleNote = (payload) => {
        if (payload.status === 'on') {
            setPlayingNote(payload)
        } else {
            // Only clear if it's the same note ending (simple check)
            setPlayingNote(prev => (prev && prev.midi === payload.midi) ? null : prev)
        }
    }

    player.on('state', handleState)
    player.on('note', handleNote)

    return () => {
      player.off('state', handleState)
      player.off('note', handleNote)
      player.stop()
    }
  }, [])

  const handleNew = () => {
    setScore(createEmptyScore())
    setStatus('New score created')
  }

  const handleLoad = async (file) => {
    try {
      const loaded = await readJsonFile(file)
      setScore(loaded)
      setStatus(`Loaded ${file.name}`)
    } catch (err) {
      console.error(err)
      setStatus('Could not load file')
    }
  }

  const handleSave = () => {
    downloadJson(score, `${score.metadata?.title || 'erhu-score'}.json`)
    setStatus('Saved to download')
  }

  const handleMetadataChange = (patch) => {
    setScore((prev) => updateScoreMetadata(prev, patch))
  }

  const handleExportPdf = async () => {
    if (!sheetRef.current) {
      setStatus('Nothing to export yet')
      return
    }
    try {
      setStatus('Exporting PDF...')
      await exportScoreToPdf(sheetRef.current, score.metadata)
      setStatus('PDF exported')
    } catch (err) {
      console.error(err)
      setStatus('PDF export failed')
    }
  }

  const handleAddNote = (measureId, note) => {
    setScore((prev) => addNoteToMeasure(prev, measureId, note))
    setStatus(`Added note to measure ${measureId}`)
  }

  const handleUpdateNote = (measureId, noteId, patch) => {
    setScore((prev) => updateNoteInMeasure(prev, measureId, noteId, patch))
    setStatus('Note updated')
  }

  const handleRemoveNote = (measureId, noteId) => {
    setScore((prev) => removeNoteFromMeasure(prev, measureId, noteId))
    setStatus('Note removed')
    if (selectedNoteId === noteId) setSelectedNoteId(null)
  }

  const handleMoveNote = (measureId, noteId, direction) => {
    setScore((prev) => moveNoteWithinMeasure(prev, measureId, noteId, direction))
    setStatus('Note moved')
  }

  const handleMoveNoteArbitrary = (srcMeasureId, srcNoteId, tgtMeasureId, tgtIndex) => {
    setScore((prev) => moveNoteArbitrary(prev, srcMeasureId, srcNoteId, tgtMeasureId, tgtIndex))
    setStatus('Note moved')
  }

  const handleDuplicateNote = (measureId, noteId) => {
    const newId = `${measureId}-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`
    setScore((prev) => duplicateNote(prev, measureId, noteId, newId))
    setSelectedNoteId(newId)
    setStatus('Note duplicated')
  }

  const handleUpdateMeasure = (measureId, patch) => {
    setScore((prev) => updateMeasure(prev, measureId, patch))
    setStatus('Measure updated')
  }

  const handleRemoveMeasure = (measureId) => {
    setScore((prev) => removeMeasure(prev, measureId))
    setStatus('Measure removed')
  }

  const handleMoveMeasure = (measureId, direction) => {
    setScore((prev) => moveMeasure(prev, measureId, direction))
    setStatus('Measure reordered')
  }

  const handleAddMeasureAfter = (measureId) => {
    setScore((prev) => addMeasureAfter(prev, measureId))
    setStatus('Measure added')
  }

  const handleDuplicateMeasure = (measureId) => {
    setScore((prev) => duplicateMeasure(prev, measureId))
    setStatus('Measure duplicated')
  }

  const handlePlayMeasure = async (measureId) => {
    if (!midiPlayerRef.current) return
    const events = flattenScoreForPlayback(score).filter((evt) => evt.measureId === measureId)
    if (!events.length) {
      setStatus('No notes in this measure')
      return
    }
    try {
      setStatus(`Playing measure ${measureId}...`)
      await midiPlayerRef.current.play(events, score.metadata?.tempo)
      setStatus('Playback finished')
    } catch (err) {
      console.error(err)
      setStatus('Playback failed')
    }
  }

  const handlePlayNote = async (note, measureId) => {
    if (!midiPlayerRef.current) return
    // Create a single event for the note
    const event = {
        symbol: note.symbol,
        octave: note.octave || 0,
        durationBeats: note.duration || 1,
        measureId: measureId,
        accidental: note.accidental,
        vibrato: note.vibrato,
        slide: note.slide,
        slideOffset: note.slideOffset,
        fadeIn: note.fadeIn,
        fadeOut: note.fadeOut,
        finger: note.finger,
    }
    
    // Find measure to get key
    const track = score?.tracks?.[0]
    const measure = track?.measures?.find(m => m.id === measureId)
    const keyLabel = measure?.key || score?.metadata?.key
    
    event.keyOffset = keyToSemitoneOffset(keyLabel)
    
    try {
        await midiPlayerRef.current.play([event], score.metadata?.tempo)
    } catch (e) {
        console.error(e)
    }
  }

  const addQuickNoteToLastMeasure = (symbol) => {
    const track = score?.tracks?.[0]
    const measureId = track?.measures?.[track.measures.length - 1]?.id
    if (!measureId) return
    handleAddNote(measureId, {
      id: `${measureId}-${Date.now()}`,
      symbol,
      octave: 0,
      duration: 1,
      bow: 'down',
      dynamic: 'mf',
      finger: '1',
    })
  }

  useEffect(() => {
    const handleKey = (e) => {
      const tag = e.target?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return

      if (e.key === ' ') {
        e.preventDefault()
        handlePlayToggle()
        return
      }

      if (e.key === 'm') {
        e.preventDefault()
        const track = score?.tracks?.[0]
        const lastId = track?.measures?.[track.measures.length - 1]?.id
        handleAddMeasureAfter(lastId)
        return
      }

      if (['1', '2', '3', '4', '5', '6', '7'].includes(e.key)) {
        e.preventDefault()
        addQuickNoteToLastMeasure(e.key)
        return
      }

      if (e.key === 'r') {
        e.preventDefault()
        addQuickNoteToLastMeasure('rest')
      }
      
      if (e.key === 'Backspace' || e.key === 'Delete') {
          if (selectedNoteId) {
              // We need to find the measure ID for this note
              const track = score?.tracks?.[0]
              let foundMeasureId = null
              track?.measures?.forEach(m => {
                  if (m.notes?.some(n => n.id === selectedNoteId)) {
                      foundMeasureId = m.id
                  }
              })
              if (foundMeasureId) {
                  e.preventDefault()
                  handleRemoveNote(foundMeasureId, selectedNoteId)
              }
          }
      }
    }

    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [score, isPlaying, selectedNoteId])

  const handlePlayToggle = async () => {
    if (!midiPlayerRef.current) return

    if (isPlaying) {
      midiPlayerRef.current.stop()
      setStatus('Playback stopped')
      return
    }

    const events = flattenScoreForPlayback(score)
    if (!events.length) {
      setStatus('Add notes to play')
      return
    }

    try {
      setStatus('Playback...')
      await midiPlayerRef.current.play(events, score.metadata?.tempo)
      setStatus('Playback finished')
    } catch (err) {
      console.error(err)
      setStatus('Playback failed')
    }
  }

  return (
    <div className="h-screen w-screen overflow-hidden bg-base-100 text-neutral flex flex-col">
      {/* Header - Fixed Height */}
      <div className="flex-none">
        <HeaderBar
          metadata={score.metadata}
          onNew={handleNew}
          onLoad={handleLoad}
          onSave={handleSave}
          onExportPdf={handleExportPdf}
          onTogglePlay={handlePlayToggle}
          isPlaying={isPlaying}
        />
      </div>

      {/* Main Content - Flexible Height */}
      <main className="flex-1 flex overflow-hidden">
        {/* Workspace - Scrollable */}
        <div className="flex-1 overflow-y-auto p-4 lg:p-10">
            <ScoreWorkspace
                score={score}
                selectedNoteId={selectedNoteId}
                onSelectNote={setSelectedNoteId}
                onMetadataChange={handleMetadataChange}
                onAddNote={handleAddNote}
                onUpdateNote={handleUpdateNote}
                onRemoveNote={handleRemoveNote}
                onMoveNote={handleMoveNote}
                onMoveNoteArbitrary={handleMoveNoteArbitrary}
                onDuplicateNote={handleDuplicateNote}
                onPlayNote={handlePlayNote}
                onUpdateMeasure={handleUpdateMeasure}
                onRemoveMeasure={handleRemoveMeasure}
                onMoveMeasure={handleMoveMeasure}
                onAddMeasureAfter={handleAddMeasureAfter}
                onDuplicateMeasure={handleDuplicateMeasure}
                onPlayMeasure={handlePlayMeasure}
                sheetRef={sheetRef}
            />
        </div>
        
        {/* Sidebar - Fixed Width, Scrollable */}
        <div className="w-80 flex-none border-l border-base-300 bg-base-200/50 overflow-y-auto">
             <div className="p-4 h-full">
                <FingerboardPanel note={playingNote} />
             </div>
        </div>
      </main>

      {/* Footer - Fixed Height */}
      <div className="flex-none">
        <FooterBar status={status} tempo={score.metadata?.tempo} keyLabel={score.metadata?.key} />
      </div>
    </div>
  )
}

export default App
