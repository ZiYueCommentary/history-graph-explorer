# 史脉 · 史料人物关系与事件图谱（纯前端可视化）

纯前端、零构建的史料知识图谱可视化与查询工具，用于展示智能体整理后的**人物关系、事件串联、时间轴演进与史料原文溯源**。

## 技术栈（全部通过 jsDelivr CDN 引入）
- **ECharts 5.5.1**：`https://cdn.jsdelivr.net/npm/echarts@5.5.1/dist/echarts.min.js`（力导向关系图谱渲染）
- **Fuse.js 7.0.0**：`https://cdn.jsdelivr.net/npm/fuse.js@7.0.0/dist/fuse.min.js`（人物、别名、事件模糊检索）
- 原生 HTML / CSS / JavaScript（无需 Node.js 或构建工具）

## 核心功能
1. **双视图切换**：
   - **人物-事件异构图**：人物（圆形）与事件（菱形）作为两类节点，直观呈现“谁通过什么事件串联在一起”。
   - **人物共现关系网**：按共同参与事件权重加粗连线，并叠加静态背景关系（虚线）。
2. **人物串联路径查询**：内置 BFS 最短路径搜索，输入任意两位人物，自动高亮他们通过哪些历史事件产生关联。
3. **时序事件轴与时间过滤**：支持拖动年份区间实时过滤图谱与底部时间轴。
4. **史料溯源与文献异同（Citations & Conflicts）**：点击任意人物、事件或连线，在右侧抽屉查看原文引证与不同史料间的记载冲突。
5. **一键导入 JSON**：支持直接导入智能体生成的 `.json` 数据包进行可视化。

## 运行方式
- **方式一（推荐，本地静态服务器）**：
  ```bash
  python3 -m http.server 8080
  ```
  浏览器访问 `http://localhost:8080`
- **方式二（直接打开）**：
  直接双击 `index.html` 在浏览器中打开（已内置 `data/sample-data.js` 兜底，避免 `file://` 协议下的跨域限制）。

## 智能体输出 JSON 规范
参考 `data/sample-data.json`，顶层包含 `meta`、`persons`、`events`、`relations`、`conflicts` 五个字段。
