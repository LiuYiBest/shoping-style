# Frosted Wallpaper Lab

一个基于 Next.js 15、React 19 和 Canvas 2D 的毛玻璃壁纸编辑器。  
当前版本是纯前端单页应用，支持模板切换、对象编辑、拖拽排版、PNG 导出，以及 JSON 配置导入导出。

## 当前能力

- 4 套内置模板：`candy-glow`、`night-neon`、`soft-daylight`、`minimal-grayblue`
- 4 种画布比例：`16:9`、`4:3`、`9:16`、`1:1`
- 可编辑对象：背景光斑、玻璃卡片、文本
- 画布点击选中、拖拽移动、方向键微调
- 撤销 / 重做、复制、删除、图层顺序调整、快速居中
- `localStorage` 本地自动保存
- PNG 导出
- JSON 配置导出与重新导入

## 技术栈

- `next@15`
- `react@19`
- `react-dom@19`
- 原生 Canvas 2D
- `eslint@9`
- `vitest@3`

## 启动与检查

安装依赖：

```bash
npm install
```

本地开发：

```bash
npm run dev
```

生产构建：

```bash
npm run build
npm run start
```

代码检查：

```bash
npm run lint
npm run test
```

默认开发地址：

```text
http://localhost:3000
```

## 项目结构

```text
app/
  globals.css
  layout.js
  page.js
components/
  GeneratorStudio.jsx
  editor/
    CanvasViewport.jsx
    EditorSidebar.jsx
    EditorToolbar.jsx
    NumberField.jsx
hooks/
  useCanvasInteractions.js
  useEditorState.js
lib/
  editor-options.js
  generator-core.js
  generator-renderer.js
  generator-state.js
tests/
  generator-state.test.js
eslint.config.mjs
vitest.config.mjs
```

## 架构说明

### 页面层

- `app/page.js` 只负责挂载 `GeneratorStudio`
- `app/layout.js` 负责全局样式入口和页面 metadata

### 组件层

- `components/GeneratorStudio.jsx`
  薄容器，只做组装和 ref 管理
- `components/editor/EditorSidebar.jsx`
  左侧控制面板
- `components/editor/EditorToolbar.jsx`
  顶部工具栏
- `components/editor/CanvasViewport.jsx`
  画布视图和预览区域

### Hook 层

- `hooks/useEditorState.js`
  管理状态、历史、本地持久化、导入导出、对象操作
- `hooks/useCanvasInteractions.js`
  管理拖拽、键盘快捷键、命中检测、画布尺寸同步

### 核心逻辑层

- `lib/generator-state.js`
  负责模板、状态归一化、对象创建、选择逻辑、图层操作、状态比较
- `lib/generator-renderer.js`
  负责画布尺寸计算、命中检测、Canvas 渲染、PNG 导出
- `lib/generator-core.js`
  兼容导出层，统一 re-export 状态和渲染模块

## 状态模型

编辑器状态保持以下结构不变：

- `canvas`
- `blobs`
- `glassCards`
- `texts`
- `selection`
- `meta`

这意味着旧的本地缓存和 JSON 配置仍然兼容当前版本。

## 验证状态

当前版本已完成这些检查：

- `npm run lint`
- `npm run test`
- `npm run build`
- `npm run start` 后访问主页，确认：
  - 页面可正常打开
  - `title` 正常
  - `meta description` 正常
  - 中文界面文案显示正常

## 当前限制

- 没有后端，数据仅保存在浏览器本地
- 自动化测试目前只覆盖纯逻辑，不覆盖 UI 自动化和像素比对
- 仍然没有多选、图层锁定、图片层等高级编辑能力

## 提交前建议

提交代码前建议至少执行：

```bash
npm run lint
npm run test
npm run build
```

如果要做人工回归，优先检查：

- 模板切换
- 拖拽移动
- 撤销 / 重做
- JSON 导入导出
- PNG 导出

