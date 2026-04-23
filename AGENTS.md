# AGENTS

这个文件给后续接手本项目的人类开发者和 AI 协作者使用。目标不是介绍产品，而是缩短理解代码和安全改动的时间。

## 先读哪里

按这个顺序进入项目：

1. `package.json`
2. `app/page.js`
3. `components/GeneratorStudio.jsx`
4. `lib/generator-core.js`
5. `app/globals.css`

## 项目事实

- 这是一个纯前端 Next.js App Router 项目。
- 当前只有一个页面。
- 主功能全部集中在一个客户端组件 `GeneratorStudio`。
- 真正的“业务核心”不是 JSX，而是 `lib/generator-core.js`。
- 仓库当前目录里未发现 `.git`，不要假设可以依赖 git 历史做追溯。

## 责任边界

### `components/GeneratorStudio.jsx`

适合放这里的内容：

- React 状态
- 事件处理
- 快捷键
- 画布拖拽
- 本地持久化
- 控制面板 UI

不适合继续堆在这里的内容：

- 模板定义
- 图形几何算法
- 渲染细节
- 可复用对象变换逻辑

### `lib/generator-core.js`

适合放这里的内容：

- 初始状态和模板
- 数据归一化
- 几何约束
- 图层操作
- Canvas 渲染
- 导出工具

新增能力如果同时影响“状态结构 + 画布渲染 + 控件编辑”，优先先改这里，再回到组件接线。

## 修改原则

- 不要跳过 `normalizeState()`。任何可导入状态都必须经过归一化。
- 新增对象类型时，至少同步检查这几处：
  `create*`、`normalize*`、`getCollection()`、`getSelectedObject()`、`createLayerEntries()`、`hitTest()`、`renderScene()`、面板编辑 UI。
- 导出尺寸应继续统一由 `EXPORT_SIZE_MAP` 管理，不要把尺寸散落进组件。
- 比例相关逻辑应继续统一走 `RATIO_MAP` 和 `getCanvasSize()`。
- 画布上的对象坐标目前是相对值，不是像素值；改动时不要破坏这个约定。
- 保持“编辑预览”和“导出重绘”使用同一套渲染函数，这是当前实现最重要的正确性来源。

## 改动前后建议检查

改动前：

- 确认是否只影响 UI，还是会改状态结构。
- 确认是否需要兼容旧 JSON 配置。

改动后：

- 手动验证模板切换。
- 手动验证拖拽、撤销、重做。
- 手动验证 JSON 导入导出。
- 手动验证 PNG 导出尺寸是否正确。
- 至少执行一次 `npm run build`。

## 优先级最高的工程问题

- `GeneratorStudio.jsx` 过大，维护成本高。
- 缺少测试，尤其是 `generator-core.js` 的状态和渲染辅助逻辑。
- 模板、文案、控件结构耦合在一起，不利于扩展。

## 文档约定

后续如果功能有新增，优先同步更新：

- `README.md`：面向使用者和新接手开发者
- `PLANS.md`：面向后续迭代安排
- `HANDOFF.md`：面向阶段性交接

