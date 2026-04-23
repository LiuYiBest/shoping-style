import { RATIO_OPTIONS, SHORTCUT_HINTS, TEXT_ALIGN_OPTIONS, THEME_OPTIONS } from "../../lib/editor-options";
import NumberField from "./NumberField";

export default function EditorSidebar({
  actions,
  exportOptions,
  formatPercent,
  layerEntries,
  onImportClick,
  selected,
  selectionLabel,
  state,
  status
}) {
  return (
    <aside className="control-sidebar">
      <div className="sidebar-header">
        <p className="eyebrow">Frosted Wallpaper Lab</p>
        <h1>毛玻璃壁纸生成器</h1>
        <p className="sidebar-copy">
          Canvas 预览与导出共用同一套渲染逻辑，支持模板、拖拽、多对象编辑，以及 PNG / JSON
          导入导出。
        </p>
      </div>

      <section className="panel-section">
        <div className="section-title">
          <h2>画布</h2>
          <span className="value-chip">{state.canvas.ratio}</span>
        </div>

        <label className="field">
          <span>模板</span>
          <select value={state.meta.template} onChange={(event) => actions.setTemplate(event.target.value)}>
            {actions.TEMPLATE_OPTIONS.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </label>

        <div className="field-grid">
          <label className="field">
            <span>主题</span>
            <select value={state.canvas.theme} onChange={(event) => actions.setTheme(event.target.value)}>
              {THEME_OPTIONS.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>

          <label className="field">
            <span>比例</span>
            <select value={state.canvas.ratio} onChange={(event) => actions.setRatio(event.target.value)}>
              {RATIO_OPTIONS.map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="field-grid">
          <label className="field">
            <span>背景起点</span>
            <input
              type="color"
              value={state.canvas.gradientStart}
              onChange={(event) => actions.setGradientStart(event.target.value)}
            />
          </label>

          <label className="field">
            <span>背景终点</span>
            <input
              type="color"
              value={state.canvas.gradientEnd}
              onChange={(event) => actions.setGradientEnd(event.target.value)}
            />
          </label>
        </div>

        <label className="field">
          <span>画布圆角</span>
          <input
            type="number"
            min="0"
            max="140"
            step="1"
            value={state.canvas.cornerRadius}
            onChange={(event) => actions.setCornerRadius(event.target.value)}
          />
        </label>
      </section>

      <section className="panel-section">
        <div className="section-title">
          <h2>图层</h2>
          <span className="value-chip">{layerEntries.length}</span>
        </div>

        <div className="layer-list">
          {layerEntries.length === 0 ? (
            <p className="empty-state">当前模板还没有可编辑对象。</p>
          ) : (
            layerEntries.map((entry) => (
              <button
                key={entry.id}
                type="button"
                className={`layer-item${
                  state.selection.type === entry.type && state.selection.id === entry.id
                    ? " is-active"
                    : ""
                }`}
                onClick={() => actions.selectObject(entry.type, entry.id)}
              >
                <strong>{entry.label}</strong>
                <span>{entry.detail}</span>
              </button>
            ))
          )}
        </div>
      </section>

      <section className="panel-section">
        <div className="section-title">
          <h2>选中对象</h2>
          <span className="value-chip">{selectionLabel}</span>
        </div>

        <div className="object-actions">
          <button
            type="button"
            className="secondary-btn"
            disabled={!selected || selected.index >= selected.collection.length - 1}
            onClick={() => actions.reorderSelection(1)}
          >
            前移
          </button>
          <button
            type="button"
            className="secondary-btn"
            disabled={!selected || selected.index <= 0}
            onClick={() => actions.reorderSelection(-1)}
          >
            后移
          </button>
          <button type="button" className="secondary-btn" disabled={!selected} onClick={actions.duplicateSelected}>
            复制
          </button>
          <button type="button" className="danger-btn" disabled={!selected} onClick={actions.deleteSelected}>
            删除
          </button>
        </div>

        {selected && (
          <div className="quick-actions">
            <button type="button" className="pill-btn" onClick={() => actions.centerSelected("x")}>
              水平居中
            </button>
            <button type="button" className="pill-btn" onClick={() => actions.centerSelected("y")}>
              垂直居中
            </button>
            <button type="button" className="pill-btn" onClick={() => actions.centerSelected("both")}>
              画布居中
            </button>
          </div>
        )}

        {!selected && (
          <div className="empty-state">点击右侧画布中的对象，或在顶部工具栏中新增一个对象进行编辑。</div>
        )}

        {selected?.type === "glassCard" && (
          <div className="control-group">
            <h3>玻璃卡片</h3>
            <div className="object-actions">
              <button type="button" className="secondary-btn" onClick={actions.fillSelectedCard}>
                铺满当前画布
              </button>
            </div>
            <div className="field-grid">
              <NumberField
                label="X"
                value={formatPercent(selected.item.x)}
                onChange={(value) =>
                  actions.updateSelectedObject((item) => {
                    item.x = Number(value) / 100;
                  })
                }
              />
              <NumberField
                label="Y"
                value={formatPercent(selected.item.y)}
                onChange={(value) =>
                  actions.updateSelectedObject((item) => {
                    item.y = Number(value) / 100;
                  })
                }
              />
            </div>
            <div className="field-grid">
              <NumberField
                label="宽度"
                value={formatPercent(selected.item.w)}
                min="5"
                max="100"
                onChange={(value) =>
                  actions.updateSelectedObject((item) => {
                    item.w = Number(value) / 100;
                  })
                }
              />
              <NumberField
                label="高度"
                value={formatPercent(selected.item.h)}
                min="5"
                max="100"
                onChange={(value) =>
                  actions.updateSelectedObject((item) => {
                    item.h = Number(value) / 100;
                  })
                }
              />
            </div>
            <div className="field-grid">
              <NumberField
                label="圆角"
                value={selected.item.radius}
                min="0"
                max="120"
                step="1"
                onChange={(value) =>
                  actions.updateSelectedObject((item) => {
                    item.radius = Number(value);
                  })
                }
              />
              <NumberField
                label="模糊"
                value={selected.item.blur}
                min="0"
                max="60"
                step="1"
                onChange={(value) =>
                  actions.updateSelectedObject((item) => {
                    item.blur = Number(value);
                  })
                }
              />
            </div>
            <div className="field-grid">
              <NumberField
                label="透明度"
                value={selected.item.opacity.toFixed(2)}
                min="0"
                max="1"
                step="0.01"
                onChange={(value) =>
                  actions.updateSelectedObject((item) => {
                    item.opacity = Number(value);
                  })
                }
              />
              <NumberField
                label="阴影强度"
                value={selected.item.shadowOpacity.toFixed(2)}
                min="0"
                max="1"
                step="0.01"
                onChange={(value) =>
                  actions.updateSelectedObject((item) => {
                    item.shadowOpacity = Number(value);
                  })
                }
              />
            </div>
            <div className="field-grid">
              <label className="field field-toggle">
                <span>显示边框</span>
                <input
                  type="checkbox"
                  checked={selected.item.borderEnabled}
                  onChange={(event) =>
                    actions.updateSelectedObject((item) => {
                      item.borderEnabled = event.target.checked;
                    })
                  }
                />
              </label>
              <NumberField
                label="边框透明度"
                value={selected.item.borderOpacity.toFixed(2)}
                min="0"
                max="1"
                step="0.01"
                onChange={(value) =>
                  actions.updateSelectedObject((item) => {
                    item.borderOpacity = Number(value);
                  })
                }
              />
            </div>
          </div>
        )}

        {selected?.type === "blob" && (
          <div className="control-group">
            <h3>背景光斑</h3>
            <div className="field-grid">
              <NumberField
                label="X"
                value={formatPercent(selected.item.x)}
                onChange={(value) =>
                  actions.updateSelectedObject((item) => {
                    item.x = Number(value) / 100;
                  })
                }
              />
              <NumberField
                label="Y"
                value={formatPercent(selected.item.y)}
                onChange={(value) =>
                  actions.updateSelectedObject((item) => {
                    item.y = Number(value) / 100;
                  })
                }
              />
            </div>
            <div className="field-grid">
              <NumberField
                label="宽度"
                value={formatPercent(selected.item.w)}
                min="4"
                max="120"
                onChange={(value) =>
                  actions.updateSelectedObject((item) => {
                    item.w = Number(value) / 100;
                  })
                }
              />
              <NumberField
                label="高度"
                value={formatPercent(selected.item.h)}
                min="4"
                max="120"
                onChange={(value) =>
                  actions.updateSelectedObject((item) => {
                    item.h = Number(value) / 100;
                  })
                }
              />
            </div>
            <div className="field-grid">
              <label className="field">
                <span>颜色</span>
                <input
                  type="color"
                  value={selected.item.color}
                  onChange={(event) =>
                    actions.updateSelectedObject((item) => {
                      item.color = event.target.value;
                    })
                  }
                />
              </label>
              <NumberField
                label="透明度"
                value={selected.item.opacity.toFixed(2)}
                min="0"
                max="1"
                step="0.01"
                onChange={(value) =>
                  actions.updateSelectedObject((item) => {
                    item.opacity = Number(value);
                  })
                }
              />
            </div>
            <NumberField
              label="模糊半径"
              value={selected.item.blur}
              min="0"
              max="180"
              step="1"
              onChange={(value) =>
                actions.updateSelectedObject((item) => {
                  item.blur = Number(value);
                })
              }
            />
          </div>
        )}

        {selected?.type === "text" && (
          <div className="control-group">
            <h3>文字</h3>
            <label className="field">
              <span>内容</span>
              <textarea
                rows="3"
                value={selected.item.content}
                onChange={(event) =>
                  actions.updateSelectedObject((item) => {
                    item.content = event.target.value;
                  })
                }
              />
            </label>
            <div className="field-grid">
              <NumberField
                label="X"
                value={formatPercent(selected.item.x)}
                onChange={(value) =>
                  actions.updateSelectedObject((item) => {
                    item.x = Number(value) / 100;
                  })
                }
              />
              <NumberField
                label="Y"
                value={formatPercent(selected.item.y)}
                onChange={(value) =>
                  actions.updateSelectedObject((item) => {
                    item.y = Number(value) / 100;
                  })
                }
              />
            </div>
            <div className="field-grid">
              <NumberField
                label="字号"
                value={selected.item.size}
                min="8"
                max="160"
                step="1"
                onChange={(value) =>
                  actions.updateSelectedObject((item) => {
                    item.size = Number(value);
                  })
                }
              />
              <NumberField
                label="透明度"
                value={selected.item.opacity.toFixed(2)}
                min="0"
                max="1"
                step="0.01"
                onChange={(value) =>
                  actions.updateSelectedObject((item) => {
                    item.opacity = Number(value);
                  })
                }
              />
            </div>
            <div className="field-grid">
              <label className="field">
                <span>颜色</span>
                <input
                  type="color"
                  value={selected.item.color}
                  onChange={(event) =>
                    actions.updateSelectedObject((item) => {
                      item.color = event.target.value;
                    })
                  }
                />
              </label>
              <label className="field">
                <span>对齐</span>
                <select
                  value={selected.item.align}
                  onChange={(event) =>
                    actions.updateSelectedObject((item) => {
                      item.align = event.target.value;
                    })
                  }
                >
                  {TEXT_ALIGN_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>
        )}
      </section>

      <section className="panel-section">
        <div className="section-title">
          <h2>保存与导出</h2>
          <span className="value-chip">PNG / JSON</span>
        </div>

        <label className="field">
          <span>导出尺寸</span>
          <select value={state.canvas.exportSize} onChange={(event) => actions.setExportSize(event.target.value)}>
            {exportOptions.map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
        </label>

        <div className="stack-actions">
          <button type="button" className="primary-btn" onClick={actions.exportPngFromSidebar}>
            导出 PNG
          </button>
          <button type="button" className="secondary-btn" onClick={actions.exportConfig}>
            导出配置 JSON
          </button>
          <button type="button" className="secondary-btn" onClick={onImportClick}>
            导入配置
          </button>
        </div>

        <p className="status-text">{status}</p>
      </section>

      <section className="panel-section">
        <div className="section-title">
          <h2>快捷键</h2>
          <span className="value-chip">效率</span>
        </div>
        <div className="shortcut-list">
          {SHORTCUT_HINTS.map((hint) => (
            <span key={hint}>{hint}</span>
          ))}
        </div>
      </section>
    </aside>
  );
}
