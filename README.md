# Claude Agent Visualizer

实时可视化 Claude Code Agent Teams 的运行状态。

## 功能特性

- **总大盘**: 查看所有团队和任务的整体状态
- **Team 详情**: 查看单个团队的 agents 和任务情况
- **Agent 详情**: 查看 agent 的详细信息和任务历史
- **实时更新**: 通过 WebSocket 实时推送状态变化
- **图表展示**: 使用 ECharts 展示任务分布和进度

## 技术栈

### 前端
- React 18 + TypeScript
- Vite
- Ant Design
- ECharts
- Socket.IO Client

### 后端
- Node.js + TypeScript
- Express
- Socket.IO
- Chokidar (文件监听)

## 安装

### 前置要求

- Node.js >= 18
- npm 或 pnpm

### 安装依赖

```bash
cd ~/claude-agent-visualizer
npm run install:all
```

## 使用

### 启动开发服务器

```bash
npm run dev
```

这将同时启动:
- 前端开发服务器: http://localhost:3000
- 后端 WebSocket 服务器: http://localhost:3001

### 单独启动

```bash
# 只启动前端
npm run dev:frontend

# 只启动后端
npm run dev:backend
```

## 数据来源

后端服务器会监听以下目录的文件变化:

- **Teams 配置**: `~/.claude/teams/`
- **Tasks 数据**: `~/.claude/tasks/`

当 Claude Code 创建或更新 team/task 时，可视化界面会自动更新。

## 目录结构

```
claude-agent-visualizer/
├── frontend/           # React 前端
│   ├── src/
│   │   ├── components/ # 组件
│   │   ├── contexts/   # React Context
│   │   ├── pages/      # 页面
│   │   └── types/      # TypeScript 类型
│   └── package.json
│
├── backend/            # Node.js 后端
│   ├── src/
│   │   └── index.ts    # 主服务器文件
│   └── package.json
│
└── package.json        # 根 package.json
```

## API 端点

- `GET /health` - 健康检查
- `GET /api/teams` - 获取所有团队
- `GET /api/teams/:name` - 获取特定团队

## WebSocket 事件

### 客户端接收

- `init` - 初始化数据，包含所有团队
- `team_created` - 新团队创建
- `team_updated` - 团队更新
- `team_deleted` - 团队删除
- `task_created` - 任务创建
- `task_updated` - 任务更新
- `task_deleted` - 任务删除
- `agent_added` - Agent 添加
- `agent_updated` - Agent 更新
- `agent_removed` - Agent 移除

## 开发

### 构建前端

```bash
npm run build:frontend
```

### 构建后端

```bash
npm run build:backend
```

## License

MIT
