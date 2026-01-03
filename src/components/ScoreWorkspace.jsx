import ScoreCanvas from './ScoreCanvas'
import SidebarPanel from './SidebarPanel'

function ScoreWorkspace({
  score,
  selectedNoteId,
  onSelectNote,
  onMetadataChange,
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
  sheetRef,
}) {
  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-4 py-6 lg:flex-row">
      <div className="flex-1">
        <ScoreCanvas
          score={score}
          sheetRef={sheetRef}
          selectedNoteId={selectedNoteId}
          onSelectNote={onSelectNote}
          onAddNote={onAddNote}
          onUpdateNote={onUpdateNote}
          onRemoveNote={onRemoveNote}
          onMoveNote={onMoveNote}
          onMoveNoteArbitrary={onMoveNoteArbitrary}
          onDuplicateNote={onDuplicateNote}
          onPlayNote={onPlayNote}
          onUpdateMeasure={onUpdateMeasure}
          onRemoveMeasure={onRemoveMeasure}
          onMoveMeasure={onMoveMeasure}
          onAddMeasureAfter={onAddMeasureAfter}
          onDuplicateMeasure={onDuplicateMeasure}
          onPlayMeasure={onPlayMeasure}
        />
      </div>
      <div className="w-full lg:w-96">
        <SidebarPanel metadata={score?.metadata} onMetadataChange={onMetadataChange} />
      </div>
    </div>
  )
}

export default ScoreWorkspace
