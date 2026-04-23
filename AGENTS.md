# AGENTS

这个文件给后续接手本项目的人类开发者和 AI 协作者使用。目标是让接手者快速定位代码入口、理解边界，并在不破坏兼容性的前提下继续改动。

## 建议阅读顺序

1. `package.json`
2. `app/page.js`
3. `components/GeneratorStudio.jsx`
4. `hooks/useEditorState.js`
5. `hooks/useCanvasInteractions.js`
6. `lib/generator-state.js`
7. `lib/generator-renderer.js`
8. `app/globals.css`

## 项目事实

- 这是一个纯前端 Next.js App Router 项目
- 当前只有一个页面
- `GeneratorStudio` 已经降为薄容器，业务逻辑不应再重新堆回这个文件
- 当前正确性核心在 `lib/generator-state.js`
- 当前视觉与导出一致性的核心在 `lib/generator-renderer.js`

## 责任边界

### `components/`

适合放这里的内容：

- 视图结构
- 表单控件
- 面板布局
- 事件接线

不适合放这里的内容：

- 模板定义
- 状态归一化
- 图层算法
- Canvas 几何逻辑

### `hooks/`

适合放这里的内容：

- React 状态管理
- 本地持久化
- 撤销 / 重做
- 键盘交互
- 拖拽流程

### `lib/generator-state.js`

适合放这里的内容：

- 初始模板
- 对象创建
- 状态归一化
- 对象约束
- 图层与选择操作
- 状态相等比较

### `lib/generator-renderer.js`

适合放这里的内容：

- 画布尺寸计算
- 命中检测
- Canvas 绘制
- 导出 PNG

## 兼容性约束

以下约束默认不能破坏：

- `STORAGE_KEY` 保持不变
- 状态结构保持：`canvas / blobs / glassCards / texts / selection / meta`
- 模板 key 保持不变
- 比例 key 保持不变
- 预览与导出继续共用同一套渲染逻辑

## 修改原则

- 所有导入状态必须走 `normalizeState()`
- 新增对象类型时，至少同步检查：
  `create*`、`normalize*`、`getCollection()`、`getSelectedObject()`、`createLayerEntries()`、`hitTest()`、`renderScene()`、侧栏编辑 UI
- 比例相关逻辑继续统一走 `RATIO_MAP` 和 `getCanvasSize()`
- 导出尺寸继续统一走 `EXPORT_SIZE_MAP`
- 画布对象坐标继续保持为相对值，不改成像素值

## 当前验证命令

```bash
npm run lint
npm run test
npm run build
```

## 提交前检查

- 确认 `npm run lint` 通过
- 确认 `npm run test` 通过
- 确认 `npm run build` 通过
- 如涉及交互改动，手动检查模板切换、拖拽、撤销重做、JSON 导入导出、PNG 导出

## 当前测试覆盖

`tests/generator-state.test.js` 已覆盖：

- `normalizeState()`
- `duplicateSelectedObject()`
- `deleteSelection()`
- `reorderSelection()`
- `centerSelectedObject()`
- `getCanvasSize()`

后续新增核心状态行为时，默认要同步补测试。

