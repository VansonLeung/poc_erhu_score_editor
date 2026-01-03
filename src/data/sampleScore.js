const baseMetadata = {
  title: 'Moonlit Creek Etude',
  composer: 'Traditional / Practice',
  tempo: 84,
  key: 'D major',
  timeSignature: '4/4',
  tuning: 'standard',
  notes: 'Gentle bow changes; keep tone centered.',
}

const demoMeasures = [
  {
    id: '1',
    beatsPerMeasure: 4,
    key: 'D major',
    notes: [
      { id: '1-1', symbol: '1', octave: 0, duration: 1, bow: 'down', dynamic: 'mf', finger: '1' },
      { id: '1-2', symbol: '2', octave: 0, duration: 1, bow: 'up', dynamic: 'mf', finger: '2' },
      { id: '1-3', symbol: '3', octave: 0, duration: 1, bow: 'down', dynamic: 'mf', finger: '3' },
      { id: '1-4', symbol: '5', octave: 0, duration: 1, bow: 'up', dynamic: 'mf', finger: '4' },
    ],
  },
  {
    id: '2',
    beatsPerMeasure: 4,
    key: 'D major',
    notes: [
      { id: '2-1', symbol: '5', octave: 0, duration: 1, bow: 'down', dynamic: 'mf', finger: '4' },
      { id: '2-2', symbol: '6', octave: 0, duration: 1, bow: 'up', dynamic: 'mf', finger: '1' },
      { id: '2-3', symbol: '5', octave: 0, duration: 1, bow: 'down', dynamic: 'mp', finger: '4' },
      { id: '2-4', symbol: '3', octave: 0, duration: 1, bow: 'up', dynamic: 'mp', finger: '2' },
    ],
  },
  {
    id: '3',
    beatsPerMeasure: 4,
    key: 'D major',
    notes: [
      { id: '3-1', symbol: '2', octave: 0, duration: 2, bow: 'down', dynamic: 'p', finger: '2' },
      { id: '3-2', symbol: '1', octave: 0, duration: 2, bow: 'up', dynamic: 'p', finger: '1' },
    ],
  },
]

export const createEmptyScore = () => ({
  version: '1.0.0',
  metadata: { ...baseMetadata, title: 'Untitled Erhu Study', composer: '' },
  tracks: [
    {
      id: 'main',
      name: 'Lead Erhu',
      instrument: 'erhu',
      measures: [
        {
          id: '1',
          beatsPerMeasure: 4,
          key: baseMetadata.key,
          notes: [],
        },
      ],
    },
  ],
})

export const sampleScore = () => ({
  version: '1.0.0',
  metadata: { ...baseMetadata },
  tracks: [
    {
      id: 'main',
      name: 'Lead Erhu',
      instrument: 'erhu',
      measures: demoMeasures.map((m) => ({ ...m, notes: m.notes.map((n) => ({ ...n })) })),
    },
  ],
})
