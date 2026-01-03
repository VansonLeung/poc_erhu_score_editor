export const updateScoreMetadata = (score, patch) => ({
  ...score,
  metadata: { ...score.metadata, ...patch },
})

export const flattenScoreForPlayback = (score) => {
  const track = score?.tracks?.[0]
  if (!track) return []
  const events = []

  track.measures?.forEach((measure) => {
    measure.notes?.forEach((note) => {
      events.push({
        symbol: note.symbol,
        octave: note.octave || 0,
        durationBeats: note.duration || 1,
        measureId: measure.id,
        keyOffset: keyToSemitoneOffset(measure.key || score?.metadata?.key),
        finger: note.finger,
        accidental: note.accidental,
        vibrato: note.vibrato,
        slide: note.slide,
        slideOffset: note.slideOffset,
        fadeIn: note.fadeIn,
        fadeOut: note.fadeOut,
      })
    })
  })

  return events
}

export const addNoteToMeasure = (score, measureId, note) => {
  const track = score?.tracks?.[0]
  if (!track) return score
  return {
    ...score,
    tracks: score.tracks.map((t) => {
      if (t.id !== track.id) return t
      return {
        ...t,
        measures: t.measures.map((m) =>
          m.id === measureId ? { ...m, notes: [...(m.notes || []), note] } : m,
        ),
      }
    }),
  }
}

export const updateNoteInMeasure = (score, measureId, noteId, patch) => {
  const track = score?.tracks?.[0]
  if (!track) return score
  return {
    ...score,
    tracks: score.tracks.map((t) =>
      t.id !== track.id
        ? t
        : {
            ...t,
            measures: t.measures.map((m) =>
              m.id === measureId
                ? {
                    ...m,
                    notes: (m.notes || []).map((n) => (n.id === noteId ? { ...n, ...patch } : n)),
                  }
                : m,
            ),
          },
    ),
  }
}

export const removeNoteFromMeasure = (score, measureId, noteId) => {
  const track = score?.tracks?.[0]
  if (!track) return score
  return {
    ...score,
    tracks: score.tracks.map((t) =>
      t.id !== track.id
        ? t
        : {
            ...t,
            measures: t.measures.map((m) =>
              m.id === measureId ? { ...m, notes: (m.notes || []).filter((n) => n.id !== noteId) } : m,
            ),
          },
    ),
  }
}

export const moveNoteWithinMeasure = (score, measureId, noteId, direction) => {
  const track = score?.tracks?.[0]
  if (!track) return score
  return {
    ...score,
    tracks: score.tracks.map((t) => {
      if (t.id !== track.id) return t
      return {
        ...t,
        measures: t.measures.map((m) => {
          if (m.id !== measureId) return m
          const notes = [...(m.notes || [])]
          const idx = notes.findIndex((n) => n.id === noteId)
          if (idx === -1) return m
          const swapWith = direction === 'left' ? idx - 1 : idx + 1
          if (swapWith < 0 || swapWith >= notes.length) return m
          ;[notes[idx], notes[swapWith]] = [notes[swapWith], notes[idx]]
          return { ...m, notes }
        }),
      }
    }),
  }
}

export const moveNoteArbitrary = (score, srcMeasureId, srcNoteId, tgtMeasureId, tgtIndex) => {
  const track = score?.tracks?.[0]
  if (!track) return score

  let noteToMove = null
  track.measures.some((m) => {
    if (m.id === srcMeasureId) {
      noteToMove = m.notes?.find((n) => n.id === srcNoteId)
      return true
    }
    return false
  })

  if (!noteToMove) return score

  return {
    ...score,
    tracks: score.tracks.map((t) => {
      if (t.id !== track.id) return t
      return {
        ...t,
        measures: t.measures.map((m) => {
          if (srcMeasureId === tgtMeasureId && m.id === srcMeasureId) {
            const notes = [...(m.notes || [])]
            const oldIndex = notes.findIndex((n) => n.id === srcNoteId)
            if (oldIndex === -1) return m
            const [removed] = notes.splice(oldIndex, 1)
            let actualTgt = tgtIndex
            if (oldIndex < tgtIndex) actualTgt -= 1
            if (actualTgt < 0) actualTgt = 0
            if (actualTgt > notes.length) actualTgt = notes.length
            notes.splice(actualTgt, 0, removed)
            return { ...m, notes }
          }

          if (m.id === srcMeasureId) {
            return { ...m, notes: (m.notes || []).filter((n) => n.id !== srcNoteId) }
          }

          if (m.id === tgtMeasureId) {
            const notes = [...(m.notes || [])]
            let actualTgt = tgtIndex
            if (actualTgt < 0) actualTgt = 0
            if (actualTgt > notes.length) actualTgt = notes.length
            notes.splice(actualTgt, 0, noteToMove)
            return { ...m, notes }
          }

          return m
        }),
      }
    }),
  }
}

export const duplicateNote = (score, measureId, noteId, newId) => {
  const track = score?.tracks?.[0]
  if (!track) return score
  return {
    ...score,
    tracks: score.tracks.map((t) => {
      if (t.id !== track.id) return t
      return {
        ...t,
        measures: t.measures.map((m) => {
          if (m.id !== measureId) return m
          const notes = [...(m.notes || [])]
          const idx = notes.findIndex((n) => n.id === noteId)
          if (idx === -1) return m
          const original = notes[idx]
          const copy = { ...original, id: newId || `${measureId}-${Date.now()}-${Math.random().toString(36).substr(2, 5)}` }
          notes.splice(idx + 1, 0, copy)
          return { ...m, notes }
        }),
      }
    }),
  }
}

export const duplicateMeasure = (score, measureId) => {
  const track = score?.tracks?.[0]
  if (!track) return score
  const measures = []
  for (const m of track.measures || []) {
    measures.push(m)
    if (m.id === measureId) {
      // Create a deep copy of the measure
      const newMeasureId = `${Date.now()}-${Math.random().toString(36).substr(2, 5)}`
      const newNotes = (m.notes || []).map(note => ({
        ...note,
        id: `${newMeasureId}-${Date.now()}-${Math.random().toString(36).substr(2, 5)}` // Ensure unique note IDs
      }))
      
      measures.push({
        ...m,
        id: newMeasureId,
        notes: newNotes
      })
    }
  }
  return {
    ...score,
    tracks: score.tracks.map((t) => (t.id === track.id ? { ...t, measures } : t)),
  }
}

export const addMeasureAfter = (score, afterMeasureId) => {
  const track = score?.tracks?.[0]
  if (!track) return score
  const newId = `${Date.now()}`
  let inserted = false
  const measures = []
  for (const m of track.measures || []) {
    measures.push(m)
    if (m.id === afterMeasureId) {
      measures.push({ id: newId, beatsPerMeasure: m.beatsPerMeasure || 4, key: m.key || track.key, notes: [] })
      inserted = true
    }
  }
  if (!inserted) {
    measures.push({ id: newId, beatsPerMeasure: 4, key: track.key || score?.metadata?.key, notes: [] })
  }
  return {
    ...score,
    tracks: score.tracks.map((t) => (t.id === track.id ? { ...t, measures } : t)),
  }
}

export const updateMeasure = (score, measureId, patch) => {
  const track = score?.tracks?.[0]
  if (!track) return score
  return {
    ...score,
    tracks: score.tracks.map((t) =>
      t.id !== track.id
        ? t
        : {
            ...t,
            measures: t.measures.map((m) => (m.id === measureId ? { ...m, ...patch } : m)),
          },
    ),
  }
}

export const removeMeasure = (score, measureId) => {
  const track = score?.tracks?.[0]
  if (!track) return score
  const remaining = (track.measures || []).filter((m) => m.id !== measureId)
  return {
    ...score,
    tracks: score.tracks.map((t) => (t.id === track.id ? { ...t, measures: remaining.length ? remaining : [{ id: '1', beatsPerMeasure: 4, notes: [] }] } : t)),
  }
}

export const moveMeasure = (score, measureId, direction) => {
  const track = score?.tracks?.[0]
  if (!track) return score
  const measures = [...(track.measures || [])]
  const idx = measures.findIndex((m) => m.id === measureId)
  if (idx === -1) return score
  const swapWith = direction === 'up' ? idx - 1 : idx + 1
  if (swapWith < 0 || swapWith >= measures.length) return score
  ;[measures[idx], measures[swapWith]] = [measures[swapWith], measures[idx]]
  return {
    ...score,
    tracks: score.tracks.map((t) => (t.id === track.id ? { ...t, measures } : t)),
  }
}

const keyOffsets = {
  'C major': -2,
  'G major': -5,
  'D major': 0,
  'A major': 2,
  'E major': 4,
  'F major': -1,
  'Bb major': -3,
}

export const keyToSemitoneOffset = (keyLabel) => keyOffsets[keyLabel] ?? 0
