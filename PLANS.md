# PLANS

## 当前基线

项目已经具备一个可运行的 MVP 级编辑器，基础闭环完整：

- 模板初始化
- 实时画布预览
- 图层选择和拖拽
- 属性面板编辑
- 撤销 / 重做
- 本地持久化
- PNG 导出
- JSON 导入导出

## 短期计划

### P1. 拆分主组件

目标：

- 降低 `components/GeneratorStudio.jsx` 的维护压力
- 把“状态管理”和“面板渲染”拆开

建议拆分方向：

- `CanvasViewport`
- `EditorTopbar`
- `SidebarCanvasPanel`
- `SidebarSelectionPanel`
- `SidebarExportPanel`
- `useEditorHistory`
- `useCanvasInteractions`

### P2. 建立最小测试集

优先覆盖：

- `normalizeState()`
- `reorderSelection()`
- `deleteSelection()`
- `duplicateSelectedObject()`
- `centerSelectedObject()`
- `getCanvasSize()`

目标不是一开始追求高覆盖率，而是先保护核心状态变换逻辑。

### P3. 抽离静态配置

建议把以下内容从主逻辑里抽离：

- 模板定义
- 颜色预设
- 中英文文案
- 导出尺寸配置

这样可以降低后续扩展模板、做国际化、做素材包时的改动成本。

## 中期计划

### M1. 增加更多对象类型

可选方向：

- 图片层
- 图标层
- 描边形状
- 噪点纹理层

前提：

- 先稳定现有状态模型
- 先补测试

### M2. 增加更细的编辑能力

可选方向：

- 旋转
- 缩放手柄
- 多选
- 锁定图层
- 显隐图层

### M3. 预设与作品管理

可选方向：

- 本地作品列表
- 模板收藏
- 一键生成多尺寸导出

## 风险清单

- 如果继续在一个组件里堆功能，后续每次改动都会更脆弱。
- 如果不先补测试，状态结构一旦调整，JSON 导入兼容性很容易悄悄损坏。
- 如果新增对象类型但不统一改 `generator-core.js` 的相关入口，选择、拖拽、渲染会出现不一致。

## 本轮建议落点

如果下一轮继续开发，建议按这个顺序推进：

1. 组件拆分
2. 核心测试
3. 配置抽离
4. 新对象类型

