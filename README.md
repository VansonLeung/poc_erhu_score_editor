## Erhu Score Sheet Editor (Jianpu)

Vite + React (JavaScript) + TailwindCSS + DaisyUI scaffold for editing, previewing, exporting, and playing simplified Erhu scores (Jianpu).

<img width="2053" height="1145" alt="image" src="https://github.com/user-attachments/assets/1140f70f-4f7c-45ad-b26b-4dbacba87c7f" />


### Quick start
- Install deps: `npm install`
- Dev server: `npm run dev`
- Lint: `npm run lint`
- Build: `npm run build`

### Features
- Jianpu-focused score model with editable metadata (title, composer, tempo, key, tuning, notes).
- Local load/save via JSON upload/download (no backend required).
- PDF export of the current sheet view (jsPDF + html2canvas).
- Simple Web Audio–based playback with optional Web MIDI fallback hook points.
- Responsive header/workspace/footer layout tuned for desktop/tablet.

### JSON schema (current draft)
```json
{
	"version": "1.0.0",
	"metadata": {
		"title": "Moonlit Creek Etude",
		"composer": "Traditional / Practice",
		"tempo": 84,
		"key": "D major",
		"timeSignature": "4/4",
		"tuning": "standard",
		"notes": "Gentle bow changes; keep tone centered."
	},
	"tracks": [
		{
			"id": "main",
			"name": "Lead Erhu",
			"instrument": "erhu",
			"measures": [
				{
					"id": "1",
					"beatsPerMeasure": 4,
					"notes": [
						{ "id": "1-1", "symbol": "1", "octave": 0, "duration": 1, "bow": "down", "dynamic": "mf" }
					]
				}
			]
		}
	]
}
```

### Structure (key files)
- src/App.jsx: top-level wiring and callbacks.
- src/components/: header/footer/workspace + Jianpu canvas and sidebar editor.
- src/data/sampleScore.js: sample and empty score factories.
- src/services/: file IO, PDF export, MIDI/WebAudio playback, score transforms.

### Notes
- MIDI playback uses browser AudioContext with a simple sine synth. Hook additional soundfonts or Web MIDI devices inside `MidiPlayer`.
- Export fidelity comes from rendering the on-screen layout; engraving-quality rules can be added later.
