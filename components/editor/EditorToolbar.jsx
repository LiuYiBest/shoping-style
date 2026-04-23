export default function EditorToolbar({ canUndo, canRedo, actions }) {
  return (
    <header className="topbar">
      <div className="toolbar-group">
        <button type="button" className="toolbar-btn" onClick={actions.addGlassCard}>
          新建玻璃卡片
        </button>
        <button type="button" className="toolbar-btn" onClick={actions.addText}>
          新建文字
        </button>
        <button type="button" className="toolbar-btn" onClick={actions.addBlob}>
          新建光斑
        </button>
      </div>

      <div className="toolbar-group">
        <button type="button" className="toolbar-btn" disabled={!canUndo} onClick={actions.undo}>
          撤销
        </button>
        <button type="button" className="toolbar-btn" disabled={!canRedo} onClick={actions.redo}>
          重做
        </button>
        <button type="button" className="toolbar-btn" onClick={actions.randomizePalette}>
          随机配色
        </button>
        <button type="button" className="toolbar-btn" onClick={actions.resetTemplate}>
          重置模板
        </button>
      </div>
    </header>
  );
}
