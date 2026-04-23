# Frosted Wallpaper Lab

一个基于 Next.js 15 和 React 19 的毛玻璃壁纸生成器。当前实现是纯前端单页编辑器，支持模板切换、对象编辑、拖拽排版、PNG 导出，以及 JSON 配置导入导出。

## 当前能力

- 4 套内置模板：`candy-glow`、`night-neon`、`soft-daylight`、`minimal-grayblue`
- 4 种画布比例：`16:9`、`4:3`、`9:16`、`1:1`
- 可编辑对象：背景光斑、毛玻璃卡片、文本
- 直接在画布上点击选中和拖拽移动对象
- 撤销 / 重做、复制、删除、层级调整、居中、方向键微调
- 本地自动保存到 `localStorage`
- PNG 导出
- JSON 配置导出与重新导入

## 技术栈

- `next@15`
- `react@19`
- `react-dom@19`
- 原生 Canvas 2D 渲染

## 启动方式

```bash
npm install
npm run dev
```

默认开发地址：

```text
http://localhost:3000
```

生产构建：

```bash
npm run build
npm run start
```

## 项目结构

```text
app/
  globals.css          全局样式与布局皮肤
  layout.js            根布局和页面 metadata
  page.js              页面入口，直接挂载 GeneratorStudio
components/
  GeneratorStudio.jsx  主编辑器 UI、交互、历史记录、本地持久化
lib/
  generator-core.js    模板、状态归一化、命中检测、Canvas 渲染、导出工具
```

## 代码结构说明

### 1. 页面入口

`app/page.js` 很薄，只负责渲染 `GeneratorStudio`。真正的产品逻辑全部在 `components/GeneratorStudio.jsx` 和 `lib/generator-core.js`。

### 2. 状态模型

编辑器状态由以下几部分组成：

- `canvas`：比例、主题、背景渐变、圆角、导出尺寸
- `blobs`：背景光斑数组
- `glassCards`：毛玻璃卡片数组
- `texts`：文本数组
- `selection`：当前选中对象
- `meta`：模板名、版本、创建时间、更新时间

### 3. 交互层

`components/GeneratorStudio.jsx` 负责：

- 初始化状态
- 从 `localStorage` 恢复上次编辑结果
- 自动保存
- 维护撤销 / 重做历史
- 处理键盘快捷键
- 响应画布拖拽
- 生成控制面板
- 调用底层渲染与导出函数

### 4. 渲染层

`lib/generator-core.js` 负责：

- 创建默认模板和对象
- 约束对象边界
- 归一化导入 JSON
- 计算画布尺寸
- 命中检测
- 绘制背景、光斑、玻璃卡片、文本、选中框
- 导出图片和下载文件

## 运行机制

1. 页面加载后创建默认模板状态。
2. 如果本地存在缓存，则走 `normalizeState()` 恢复。
3. `ResizeObserver` 根据容器尺寸计算实际 Canvas 显示大小。
4. 每次状态变化都会触发 `renderScene()` 重绘。
5. 编辑状态经由防抖后写入 `localStorage`。
6. 导出 PNG 时，创建离屏 canvas 按目标尺寸重新渲染。

## 当前已知限制

- 没有后端，所有数据都只存在浏览器本地。
- 没有自动化测试。
- `GeneratorStudio.jsx` 体量较大，后续拆分成本已经开始上升。
- 状态相等判断使用 `JSON.stringify`，简单直接，但在状态继续变大后会有维护和性能压力。
- 文案、模板和对象编辑逻辑仍是强耦合状态，后续做多语言或插件化会比较吃力。

## 推荐下一步

- 先把 `GeneratorStudio.jsx` 拆成面板组件和编辑器 hooks。
- 给 `generator-core.js` 增加单元测试，至少覆盖状态归一化、图层操作、导出尺寸计算。
- 把模板定义和 UI 文案从主文件中抽离出来，降低后续扩展成本。

