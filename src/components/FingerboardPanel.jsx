import React from 'react'

const FingerboardPanel = ({ note }) => {
  // Determine active fingers based on the note's finger attribute
  // '1' -> 1 active
  // '2' -> 1, 2 active
  // '3' -> 1, 2, 3 active
  // '4' -> 1, 2, 3, 4 active
  // 'open' -> 0 active
  
  const fingerMap = {
      '1': 1,
      '2': 2,
      '3': 3,
      '4': 4,
      'open': 0
  }

  const rawFinger = note?.finger
  // Convert to string to ensure map lookup works for both numbers and strings
  const fingerKey = rawFinger !== undefined && rawFinger !== null ? String(rawFinger) : null
  const activeCount = fingerKey ? (fingerMap[fingerKey] || 0) : 0
  
  const isRest = note?.symbol === 'rest'
  const isIdle = !note

  return (
    <div className="flex h-full w-full flex-col items-center bg-neutral-900 p-6 text-neutral-content shadow-xl rounded-xl">
      <h3 className="mb-8 text-sm font-bold uppercase tracking-widest text-neutral-500">Fingering</h3>
      
      {/* Finger Visualization */}
      <div className="flex flex-col gap-4 w-24">
          {[1, 2, 3, 4].map((num) => {
              const isActive = !isIdle && !isRest && num <= activeCount
              return (
                  <div key={num} className="flex items-center gap-4">
                      {/* Finger Label */}
                      <span className={`text-xs font-mono font-bold w-4 text-right ${isActive ? 'text-primary' : 'text-neutral-600'}`}>
                          {num}
                      </span>
                      
                      {/* Finger Indicator */}
                      <div 
                        className={`
                            w-12 h-12 rounded-full border-2 flex items-center justify-center transition-all duration-150
                            ${isActive 
                                ? 'bg-primary border-primary shadow-[0_0_15px_rgba(var(--p),0.6)] scale-110' 
                                : 'bg-neutral-800 border-neutral-700 scale-100'
                            }
                        `}
                      >
                          {isActive && (
                              <div className="w-8 h-8 rounded-full bg-white/20 blur-sm"></div>
                          )}
                      </div>
                  </div>
              )
          })}
      </div>

      {/* Status Text */}
      <div className="mt-12 text-center">
          {isIdle ? (
              <span className="text-neutral-500 text-sm">Idle</span>
          ) : isRest ? (
              <span className="text-neutral-400 text-sm">Rest</span>
          ) : (
              <div className="flex flex-col gap-1">
                  <span className="text-2xl font-display font-bold text-white">
                      {note.symbol}
                  </span>
                  <span className="text-xs text-primary font-bold uppercase tracking-wider">
                      {note.finger === 'open' ? 'Open String' : `${note.finger} Finger${activeCount > 1 ? 's' : ''}`}
                  </span>
                  {note.midi && (
                      <span className="text-[10px] text-neutral-600 font-mono">MIDI: {note.midi}</span>
                  )}
              </div>
          )}
      </div>
    </div>
  )
}

export default FingerboardPanel
