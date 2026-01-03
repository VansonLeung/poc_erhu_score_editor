import { WorkletSynthesizer } from 'spessasynth_lib'

const scaleSteps = {
  rest: null,
  '1': 0,
  '2': 2,
  '3': 4,
  '4': 5,
  '5': 7,
  '6': 9,
  '7': 11,
}

// D4 (Midi 62) is the base for '1' in D Major
const baseMidi = 62 

const listeners = () => new Map([['state', new Set()]])

export class MidiPlayer {
  constructor() {
    this.synth = null
    this.audioCtx = null
    this.isPlaying = false
    this._listeners = listeners()
    this.stopFlag = false
    this.isLoaded = false
    this.loadPromise = null
    this.activeAnimations = new Set()
    this.activeTimeouts = new Set()
  }

  cancelAnimations() {
      this.activeAnimations.forEach(id => cancelAnimationFrame(id))
      this.activeAnimations.clear()
      this.activeTimeouts.forEach(id => clearTimeout(id))
      this.activeTimeouts.clear()
  }

  on(event, callback) {
    if (!this._listeners.has(event)) {
        this._listeners.set(event, new Set())
    }
    this._listeners.get(event).add(callback)
  }

  off(event, callback) {
    this._listeners.get(event)?.delete(callback)
  }

  emit(event, payload) {
    this._listeners.get(event)?.forEach((cb) => cb(payload))
  }

  async ensureLoaded() {
    if (this.isLoaded) return
    if (this.loadPromise) return this.loadPromise

    this.loadPromise = (async () => {
      try {
        console.log('Loading SoundFont with SpessaSynth...')
        
        // 1. Create AudioContext
        this.audioCtx = new (window.AudioContext || window.webkitAudioContext)()
        
        // 2. Load Worklet Processor
        // Use import.meta.env.BASE_URL to handle GitHub Pages subdirectory
        const baseUrl = import.meta.env.BASE_URL || '/'
        await this.audioCtx.audioWorklet.addModule(`${baseUrl}spessasynth_processor.min.js`)
        
        // 3. Fetch SoundFont
        const response = await fetch(`${baseUrl}FS_Erhu_v2.sf2`)
        if (!response.ok) throw new Error(`Failed to fetch SoundFont: ${response.statusText}`)
        const sfBuffer = await response.arrayBuffer()

        // 4. Initialize Synthesizer
        // Note: WorkletSynthesizer(ctx, destinationNode) - defaults to ctx.destination
        this.synth = new WorkletSynthesizer(this.audioCtx)
        // Explicitly connect to destination just in case
        this.synth.connect(this.audioCtx.destination)
        
        await this.synth.soundBankManager.addSoundBank(sfBuffer, "main")
        await this.synth.isReady

        // Log available instruments to help debugging
        console.log('SoundBank List:', this.synth.soundBankManager.soundBankList)
        console.log('Preset List:', this.synth.presetList)
        
        // Try to select the first available program on channel 0
        // If we can find a preset, use it.
        if (this.synth.presetList && this.synth.presetList.length > 0) {
            const firstPreset = this.synth.presetList[0]
            console.log('Using first preset:', firstPreset)
            
            // Send Bank Select messages if available
            // CC 0: Bank Select MSB
            // CC 32: Bank Select LSB
            if (firstPreset.bankMSB !== undefined) {
                this.synth.controllerChange(0, 0, firstPreset.bankMSB)
            }
            if (firstPreset.bankLSB !== undefined) {
                this.synth.controllerChange(0, 32, firstPreset.bankLSB)
            }
            
            // Send Program Change
            this.synth.programChange(0, firstPreset.program) 
            
        } else {
             this.synth.programChange(0, 0) // Fallback
        }

        // Set Volume (CC 7) and Expression (CC 11) to max
        this.synth.controllerChange(0, 7, 127)
        this.synth.controllerChange(0, 11, 127)
        
        // Set Master Volume if available
        if (this.synth.setMasterParameter) {
            // Master volume is usually 0.5 or similar, let's try to boost it or leave default
            // this.synth.setMasterParameter('masterVolume', 1.0) 
        }

        this.isLoaded = true
        console.log('SoundFont loaded successfully.')
      } catch (err) {
        console.error('Failed to load SoundFont:', err)
        this.isLoaded = false
        if (this.audioCtx) {
            try { await this.audioCtx.close() } catch (e) { /* ignore */ }
            this.audioCtx = null
        }
        this.synth = null
      } finally {
        this.loadPromise = null
      }
    })()
    return this.loadPromise
  }

  noteToMidi(note) {
    const step = scaleSteps[note.symbol]
    if (step === undefined || step === null) return null
    const octaveOffset = (note.octave || 0) * 12
    const keyOffset = note.keyOffset || 0
    
    let accidentalOffset = 0
    if (note.accidental === '#') accidentalOffset = 1
    if (note.accidental === 'b') accidentalOffset = -1

    // Calculate semitone offset from base
    const semitone = step + octaveOffset + keyOffset + accidentalOffset
    return baseMidi + semitone
  }

  async play(events, tempo = 80) {
    if (!events?.length) return
    await this.ensureLoaded()
    
    // Resume AudioContext if suspended (browser autoplay policy)
    if (this.audioCtx && this.audioCtx.state === 'suspended') {
        console.log('Resuming AudioContext...')
        await this.audioCtx.resume()
    }
    console.log('AudioContext State:', this.audioCtx?.state)

    this.stopFlag = false
    this.isPlaying = true
    this.emit('state', { state: 'playing' })

    const beatDurationMs = 60000 / Math.max(tempo, 30)

    for (const evt of events) {
      if (this.stopFlag) break
      const midiNote = this.noteToMidi(evt)
      if (midiNote !== null) {
        await this.playNote(evt, midiNote, evt.durationBeats * beatDurationMs)
      } else {
        await this.wait(evt.durationBeats * beatDurationMs)
      }
    }

    this.isPlaying = false
    this.emit('state', { state: 'idle' })
  }

  wait(durationMs) {
    return new Promise((resolve) => setTimeout(resolve, durationMs))
  }

  playNote(noteEvent, midiNote, durationMs) {
    return new Promise((resolve) => {
      // Emit note start event
      this.emit('note', { ...noteEvent, midi: midiNote, status: 'on' })

      if (this.isLoaded && this.synth) {
        // Cancel any pending animations from previous notes
        this.cancelAnimations()

        // Reset controllers to default before playing
        this.synth.controllerChange(0, 1, 0)      // Modulation (Vibrato) off
        this.synth.controllerChange(0, 11, 127)   // Expression max
        this.synth.pitchWheel(0, 8192)             // Pitch Bend center

        // Apply Vibrato
        if (noteEvent.vibrato) {
             this.synth.controllerChange(0, 1, 70) // Moderate vibrato
        }

        // Handle Fades (Expression CC 11)
        if (noteEvent.fadeIn) {
            this.synth.controllerChange(0, 11, 0)
            this.animateController(0, 11, 0, 127, durationMs)
        } else if (noteEvent.fadeOut) {
            this.synth.controllerChange(0, 11, 127)
            this.animateController(0, 11, 127, 0, durationMs)
        }

        // Handle Slides (Pitch Bend)
        // Standard range is usually +/- 2 semitones (0-16383, center 8192)
        // 1 semitone = 4096 units
        const center = 8192
        const semitone = 4096
        const slideType = noteEvent.slide
        const isSwift = slideType?.includes('swift')
        const slideDuration = isSwift ? Math.min(durationMs / 2, 150) : durationMs

        if (slideType === 'up' || slideType === 'swift-up') {
            // Slide Out Up: Start center, go up 2 semitones (approx)
            this.animatePitchBend(0, center, center + 2 * semitone, slideDuration)
        } else if (slideType === 'down' || slideType === 'swift-down') {
            // Slide Out Down: Start center, go down 2 semitones
            this.animatePitchBend(0, center, center - 2 * semitone, slideDuration)
        } else if (slideType === 'in-up' || slideType === 'swift-in-up') {
            // Slide In Up: Start low (-2 semitones), go to center
            this.synth.pitchWheel(0, center - 2 * semitone)
            this.animatePitchBend(0, center - 2 * semitone, center, slideDuration)
        } else if (slideType === 'in-down' || slideType === 'swift-in-down') {
            // Slide In Down: Start high (+2 semitones), go to center
            this.synth.pitchWheel(0, center + 2 * semitone)
            this.animatePitchBend(0, center + 2 * semitone, center, slideDuration)
        } else if (slideType === 'slide-end-up') {
            // Slide Out Up (End): Wait 70%, then slide up
            const delay = durationMs * 0.7
            const dur = durationMs - delay
            const id = setTimeout(() => {
                this.animatePitchBend(0, center, center + 2 * semitone, dur)
            }, delay)
            this.activeTimeouts.add(id)
        } else if (slideType === 'slide-end-down') {
            // Slide Out Down (End): Wait 70%, then slide down
            const delay = durationMs * 0.7
            const dur = durationMs - delay
            const id = setTimeout(() => {
                this.animatePitchBend(0, center, center - 2 * semitone, dur)
            }, delay)
            this.activeTimeouts.add(id)
        } else if (slideType?.includes('to-offset')) {
            // Slide Out To Offset
            const offset = noteEvent.slideOffset || 0
            const target = Math.max(0, Math.min(16383, center + offset * semitone))
            this.animatePitchBend(0, center, target, slideDuration)
        } else if (slideType?.includes('from-offset')) {
            // Slide In From Offset
            const offset = noteEvent.slideOffset || 0
            // If offset is -2, we start at -2 and go to 0.
            const start = Math.max(0, Math.min(16383, center + offset * semitone))
            this.synth.pitchWheel(0, start)
            this.animatePitchBend(0, start, center, slideDuration)
        }

        console.log(`Playing note: ${midiNote} for ${durationMs}ms`)
        this.synth.noteOn(0, midiNote, 100)
        
        setTimeout(() => {
          this.synth.noteOff(0, midiNote)
          this.cancelAnimations() // Ensure animations stop when note ends
          this.emit('note', { ...noteEvent, midi: midiNote, status: 'off' })
          resolve()
        }, durationMs)
      } else {
        console.warn('Synth not loaded or ready')
        setTimeout(() => {
            this.emit('note', { ...noteEvent, midi: midiNote, status: 'off' })
            resolve()
        }, durationMs)
      }
    })
  }

  animateController(channel, controller, start, end, duration) {
      const startTime = performance.now()
      const step = () => {
          const now = performance.now()
          const progress = Math.min((now - startTime) / duration, 1)
          const value = Math.floor(start + (end - start) * progress)
          
          if (this.synth && this.isPlaying) {
              this.synth.controllerChange(channel, controller, value)
          }

          if (progress < 1 && this.isPlaying) {
              const id = requestAnimationFrame(step)
              this.activeAnimations.add(id)
          }
      }
      const id = requestAnimationFrame(step)
      this.activeAnimations.add(id)
  }

  animatePitchBend(channel, start, end, duration) {
      const startTime = performance.now()
      const step = () => {
          const now = performance.now()
          const progress = Math.min((now - startTime) / duration, 1)
          const value = Math.floor(start + (end - start) * progress)
          
          if (this.synth && this.isPlaying) {
              this.synth.pitchWheel(channel, value)
          }

          if (progress < 1 && this.isPlaying) {
              const id = requestAnimationFrame(step)
              this.activeAnimations.add(id)
          }
      }
      const id = requestAnimationFrame(step)
      this.activeAnimations.add(id)
  }

  stop() {
    this.stopFlag = true
    this.isPlaying = false
    // Silence all notes
    if (this.synth) {
        // SpessaSynth doesn't have a global "stop all" easily accessible in the basic example,
        // but we can iterate or just let them decay. 
        // For now, we just stop the loop.
        // Actually, we can try to send noteOff to all active notes if we tracked them,
        // or just rely on the loop stopping.
        // A simple way to silence is to panic or reset, but that might be heavy.
        // Let's just stop the sequencer loop.
    }
    this.emit('state', { state: 'idle' })
  }
}
