# 史脉 · 史料人物关系与事件图谱

> 纯前端、零构建的史料知识图谱可视化与查询系统，用于展示智能体整理后的**人物关系、事件串联、时间轴演进与史料原文溯源**。

[![License: MIT](https://img.shields.io/badge/License-MIT-9b2c2c.svg)](LICENSE)

## 核心功能

1. **三视图自由切换**：
   - **人物-事件图**：人物（圆形）与历史事件（菱形）构成异构二分图，直观呈现“谁通过什么事件串联在一起”。
   - **人物关系网**：按阵营分组的环形和弦布局，连线粗细反映共同参与事件数，虚线表示静态背景关系，悬停自动高亮邻接脉络。
   - **君国思维导图**：按国家/阵营、君主核心及血缘/宗亲、臣属/辅佐关系构建树状谱系，支持分支折叠展开。
2. **可视化时间区间轴（默认窗口聚焦）**：
   - 默认仅展示初期时间窗内的活跃人物与关系，避免全量数据铺满导致杂乱。
   - 底部时间轴支持**拖动左右手柄缩放区间**、**拖动中间选区平移浏览**，并可一键切换 **初始窗口 / 全部时间**。
3. **人物串联路径查询**：
   - 内置 BFS 最短路径搜索，选择任意两位人物即可高亮他们通过哪些历史事件产生交集。
4. **模糊检索与史料溯源（Citations & Conflicts）**：
   - 基于 Fuse.js 支持按本名、字号别名（如搜索 `孔明`、`卧龙` 定位 `诸葛亮`）、事件或地点模糊搜索。
   - 点击任意人物、事件或连线，右侧抽屉展示参与者角色、史料原文引证（`citations`）及不同文献的记载异同（`conflicts`）。
5. **一键导入 JSON**：
   - 支持直接导入任意符合规范的 `.json` 数据包，零后端即可替换全套史料图谱。

---

## 技术栈

- **零构建纯前端**：原生 HTML5 / CSS3 / ES6+，无需 Node.js、Webpack 或 Vite。
- **jsDelivr CDN 依赖**：
  - [ECharts 5.5.1](https://cdn.jsdelivr.net/npm/echarts@5.5.1/dist/echarts.min.js)（力导向图、环形关系图、树状思维导图）
  - [Fuse.js 7.0.0](https://cdn.jsdelivr.net/npm/fuse.js@7.0.0/dist/fuse.min.js)（客户端模糊搜索）

---

## 部署到 Vercel

本项目已配置 [vercel.json](vercel.json) 与静态资源缓存/安全响应头，可直接部署到 Vercel：

### 方式一：通过 GitHub 仓库导入（推荐）
1. 将本仓库推送至 GitHub / GitLab / Bitbucket。
2. 登录 [Vercel Dashboard](https://vercel.com/new)，点击 **Add New Project** 并导入该仓库。
3. 构建设置保持默认即可：
   - **Framework Preset**: `Other`
   - **Build Command**: 留空（无需构建）
   - **Output Directory**: `.`（根目录）
4. 点击 **Deploy**，数十秒内即可获得线上访问地址。

### 方式二：使用 Vercel CLI 部署
```bash
npm i -g vercel
vercel --prod
```

---

## 本地运行

- **本地静态服务器（推荐）**：
  ```bash
  python3 -m http.server 8080
  ```
  浏览器访问 `http://localhost:8080`
- **直接打开**：
  直接双击 `index.html` 在浏览器中打开（内置 `data/sample-data.js` 兜底，兼容 `file://` 协议）。

---

## 使用 AI 智能体生成数据集

仓库内置了与前端数据结构 100% 对齐的提示词模板：
- 系统提示词：[prompts/system-prompt.md](prompts/system-prompt.md)
- 示例数据包：[data/sample-data.json](data/sample-data.json)

将 `prompts/system-prompt.md` 中的提示词配置为大模型或智能体的 System Prompt，输入史料文本即可生成标准 JSON，随后点击页面右上角的 **导入 JSON** 即可立即渲染。

---

## 目录结构

```text
history-graph-explorer/
├── index.html               # 页面主入口（jsDelivr CDN + SVG Favicon）
├── vercel.json              # Vercel 静态部署与安全头配置
├── LICENSE                  # MIT 开源许可证
├── README.md                # 项目说明文档
├── css/
│   └── style.css            # 样式与三栏布局、时间区间轴样式
├── js/
│   └── app.js               # 图谱渲染、时间窗过滤、BFS 路径与搜索逻辑
├── data/
│   ├── sample-data.json     # 汉末三国示例 JSON 数据包
│   └── sample-data.js       # file:// 协议离线兜底脚本
└── prompts/
    └── system-prompt.md     # AI 史料抽取系统提示词
```

---

## 开源协议

本项目基于 [MIT License](LICENSE) 开源。
