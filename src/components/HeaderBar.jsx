import { useRef } from 'react'

function HeaderBar({ metadata, onNew, onLoad, onSave, onExportPdf, onTogglePlay, isPlaying }) {
  const fileInputRef = useRef(null)

  const triggerFile = () => fileInputRef.current?.click()

  const handleFileChange = (event) => {
    const [file] = event.target.files || []
    if (file) {
      onLoad?.(file)
    }
    event.target.value = ''
  }

  return (
    <header className="border-b border-base-300 bg-base-100/80 backdrop-blur">
      <div className="navbar mx-auto max-w-6xl px-4">
        <div className="navbar-start gap-3">
          <div className="flex items-center gap-2">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-primary to-accent shadow-md" aria-hidden />
            <div>
              <p className="font-display text-lg font-semibold leading-tight text-primary">Erhu Score Editor / 二胡简谱编辑器</p>
              <p className="text-xs text-neutral">Jianpu workspace / 简谱工作区</p>
            </div>
          </div>
        </div>
        <div className="navbar-center flex flex-wrap gap-2 text-sm">
          <button className="btn btn-primary btn-sm" onClick={onNew} type="button">
            New / 新建
          </button>
          <button className="btn btn-outline btn-sm" onClick={triggerFile} type="button">
            Load JSON / 载入
          </button>
          <button className="btn btn-outline btn-sm" onClick={onSave} type="button">
            Save JSON / 保存
          </button>
          <button className="btn btn-outline btn-sm" onClick={onExportPdf} type="button">
            Export PDF / 导出PDF
          </button>
          <button
            className={`btn btn-sm ${isPlaying ? 'btn-error' : 'btn-secondary'}`}
            onClick={onTogglePlay}
            type="button"
          >
            {isPlaying ? 'Stop / 停止' : 'Play / 播放'}
          </button>
        </div>
        <div className="navbar-end">
          <div className="text-right">
            <p className="text-xs font-medium text-neutral">{metadata?.title || 'Untitled piece / 未命名'}</p>
            <p className="text-[11px] text-neutral/70">{metadata?.composer || 'Composer unknown / 佚名'}</p>
          </div>
        </div>
      </div>
      <input
        ref={fileInputRef}
        type="file"
        accept="application/json"
        className="hidden"
        onChange={handleFileChange}
      />
    </header>
  )
}

export default HeaderBar
