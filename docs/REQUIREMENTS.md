Claude Code 与 OpenAI Codex CLI 版本发布情况对比科技感 Web 页面

1. 项目背景与目标

Claude Code CLI（npm 包：@anthropic-ai/claude-code）和 OpenAI Codex CLI（npm 包：@openai/codex）是两款前沿的终端 AI 编码代理工具，迭代频率高，常有每日/每周多个版本发布。

本项目目标：构建一个现代、交互式的单页面 Web 应用，实时从 npm 公共 API 获取过去 1 年的版本发布数据，通过科技感图表可视化展示，核心叙事为“假期会显著阻挡 AI 工具的开发进度”，用真实数据幽默证明“即使是最前沿的 AI 公司，工程师假期也会导致版本发布停滞”。
当前日期：2026 年 1 月 5 日，正好可观察 2025 年圣诞-新年假期后的发布恢复情况。

2. 部署要求（Cloudflare Pages 适配）

- 部署平台：Cloudflare Pages（支持 Next.js 静态导出或 Workers 模式，推荐使用 @cloudflare/next-on-pages 构建为静态站点，实现零成本全球 CDN 部署）。
- 项目结构（Next.js App Router）：

    ```
    /app
    ├── page.tsx            ← 主页面（图表 + UI）
    ├── layout.tsx          ← Root Layout（shadcn/ui + 暗黑模式）
    ├── globals.css         ← Tailwind + shadcn/ui 样式
    /components
    ├── ui/                 ← shadcn/ui 组件（Button, Card, Switch 等）
    ├── ReleaseChart.tsx    ← 图表组件
    /lib
    ├── utils.ts            ← 数据处理工具
    public/
    ├── favicon.ico
    next.config.js
    tailwind.config.ts
    tsconfig.json
    package.json
    ```

- 部署方式：连接 GitHub 仓库，Cloudflare Pages 自动构建（npm run build 使用 next-on-pages 生成静态输出）。
- 兼容性：所有资源 HTTPS，客户端数据获取（浏览器 fetch npm API），无服务器依赖。

3. 技术栈与 UI 框架

- 框架：Next.js 14+（App Router，TypeScript）
- UI 组件：shadcn/ui（基于 Radix UI + Tailwind CSS）
    - 使用 npx shadcn-ui@latest init 初始化
    - 添加必要组件：Button, Card, Switch, Label, Skeleton, Tooltip 等
    - 主题：暗黑模式默认开启（className="dark"），科技感配色（霓虹蓝/紫 + 深黑背景）
- 图表库：Chart.js + react-chartjs-2 + chartjs-plugin-annotation（假期标注）
- 样式：Tailwind CSS（shadcn/ui 依赖）
- 字体：Google Fonts 引入科技感字体（如 Orbitron、Exo 2）

4. 数据来源与处理

- 实时数据获取：客户端（useEffect）从 npm 公共 Registry API 获取：
    - Claude Code：https://registry.npmjs.org/@anthropic-ai/claude-code
    - OpenAI Codex：https://registry.npmjs.org/@openai/codex
    - 解析响应中的 time 对象（包含所有版本 → 发布时间 ISO 字符串）
- 时间范围：默认过去 1 年（从当前日期 2026-01-05 往前推至 2025-01-05），支持未来扩展为可配置。
- 数据过滤：
    - Alpha/Pre-release 版本（如包含 -alpha、-beta、-rc 的版本号）通过按钮控制是否显示。
    - 聚合为每日发布计数（便于观察假期零发布）。
- 错误处理：加载中显示 Skeleton，失败时显示友好提示。

5. 美国主要假期列表（明确标注，覆盖过去1年主要周期）假期基于美国联邦假期（OPM 标准），在图表中用垂直线 + 半透明遮罩 + 幽默标签高亮：

- 2025 年：
    - Martin Luther King Jr. Day: 2025-01-20
    - Presidents' Day: 2025-02-17
    - Memorial Day: 2025-05-26
    - Juneteenth: 2025-06-19
    - Independence Day: 2025-07-04
    - Labor Day: 2025-09-01
    - Columbus Day / Indigenous Peoples' Day: 2025-10-13
    - Veterans Day: 2025-11-11
    - Thanksgiving + Black Friday: 2025-11-27 ~ 2025-11-28
    - Christmas Eve & Christmas: 2025-12-24 ~ 2025-12-25
    - New Year's Eve & Day: 2025-12-31 ~ 2026-01-01
- 2026 年（若数据延伸）：
    - New Year's Day: 2026-01-01
    - Martin Luther King Jr. Day: 2026-01-19
    - （后续类似）
- 假期区域标注幽默文字：如 “Humans on Vacation – AI Progress Paused”

6. 图表与交互设计（强科技感）

- 图表类型：复合图（Line：每日发布数 + Scatter：每个版本点）
    - Claude Code：霓虹蓝系列
    - Codex：电紫系列
    - 点大小区分 major/minor/patch
- 科技感元素（shadcn/ui + Tailwind 实现）：
    - 背景：深黑渐变 Card
    - 发光效果：自定义 CSS shadow-glow
    - 假期：annotation 插件绘制垂直线 + 遮罩 + Tooltip
- 交互功能（shadcn/ui 组件）：
    - Switch + Label： “Include Alpha/Pre-release Versions” 按钮，实时切换数据过滤并重绘图表
    - Hover 数据点：Tooltip 显示版本号 + 精确时间
    - Hover 假期：显示假期名称 + 幽默提示
    - 可选 Button：显示/隐藏某个工具系列
    - 加载动画 + Skeleton
- 页面布局：
    - 主标题（Orbitron 字体）： “Holidays Halt AI Progress”
    - 副标题： “Claude Code vs OpenAI Codex Release Timeline (Past 1 Year)”
    - 底部 Card 结论： “Data shows: Even frontier AI tools pause during holidays. Engineers need rest too.”

7. 交付物清单（直接可部署 Cloudflare Pages）

   1. 完整 Next.js 项目仓库（GitHub）
   2. package.json 包含 shadcn/ui、Chart.js、react-chartjs-2 等依赖
   3. 构建脚本兼容 Cloudflare Pages（next-on-pages 或静态导出）
   4. README：部署步骤 + 如何运行本地 + 数据更新说明
   5. 注释代码：数据获取、过滤 Alpha 版本逻辑、假期数组

8. 使用与分享场景

- 部署后获得永久链接（如 holidays-halt-ai.pages.dev）
- 适合分享到开发者社区（Reddit r/MachineLearning、Hacker News、X、V2EX），兼具数据洞察 + 幽默传播