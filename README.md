# 🤖 AI Agent Platform

[![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.3.5-brightgreen.svg)](https://spring.io/projects/spring-boot)
[![Java](https://img.shields.io/badge/Java-17-orange.svg)](https://www.oracle.com/java/)
[![React](https://img.shields.io/badge/React-19-blue.svg)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6-blue.svg)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-38bdf8.svg)](https://tailwindcss.com/)
[![License](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

**企业级 AI Agent 平台** — 基于 Spring Boot 3 + React 19 的全栈应用，支持创建、管理和使用多个 AI Agent，每个 Agent 可配置不同的模型、系统提示词和工具集。

---

## ✨ 功能特性

### 🎯 核心功能
- **多 Agent 管理** — 创建、编辑、删除多个 AI Agent，每个 Agent 独立配置
- **智能对话** — 与 Agent 实时对话，支持 SSE 流式响应
- **工具调用** — Agent 可自动调用工具完成复杂任务（ReAct 模式）
- **对话历史** — 完整的对话记录管理，支持多轮对话

### 🛠️ 内置工具
| 工具 | 功能 |
|------|------|
| 🔢 **计算器** | 数学表达式求值 |
| 🕐 **日期时间** | 查询当前日期时间（支持时区） |
| 🌤️ **天气查询** | 查询全球城市天气（wttr.in） |
| 🔍 **网页搜索** | 搜索互联网信息（DuckDuckGo） |

### 🔐 安全特性
- JWT 认证 + Spring Security
- BCrypt 密码加密
- 用户数据隔离
- CORS 安全配置

---

## 🏗️ 技术架构

```
┌──────────────────────────────────────┐
│           Frontend (React 19)         │
│  TypeScript + Tailwind + React Router │
│         SSE Streaming Chat            │
└──────────────┬───────────────────────┘
               │ REST API / SSE
┌──────────────▼───────────────────────┐
│        Backend (Spring Boot 3.3)      │
│   Spring Security + JPA + WebFlux     │
│         AI Agent Core (ReAct)         │
└──────────────┬───────────────────────┘
               │
┌──────────────▼───────────────────────┐
│     Database (H2 / MySQL / PG)        │
│         OpenAI API (GPT-4o)           │
└──────────────────────────────────────┘
```

### 后端技术栈
- **Spring Boot 3.3.5** — 企业级 Java 框架
- **Spring Security** — 认证与授权
- **Spring Data JPA** — ORM 数据访问
- **Spring WebFlux** — 响应式 HTTP 客户端
- **H2 / MySQL / PostgreSQL** — 多数据库支持
- **JJWT** — JSON Web Token
- **Lombok** — 代码简化

### 前端技术栈
- **React 19** — UI 框架
- **TypeScript** — 类型安全
- **Vite 6** — 构建工具
- **Tailwind CSS 3** — 原子化 CSS
- **React Router 7** — 路由
- **React Markdown** — Markdown 渲染

---

## 🚀 快速开始

### 环境要求
- **Java 17+**
- **Maven 3.8+**
- **Node.js 18+** (推荐 Bun)
- **OpenAI API Key** (或兼容的 API)

### 1. 克隆项目

```bash
git clone https://github.com/Brown3037/ai-agent-platform.git
cd ai-agent-platform
```

### 2. 配置环境变量

```bash
# 后端配置
cd backend
cp .env.example .env
```

编辑 `backend/.env`：

```env
# OpenAI 配置（必填）
OPENAI_API_KEY=sk-your-api-key-here
OPENAI_BASE_URL=https://api.openai.com/v1
OPENAI_MODEL=gpt-4o-mini

# JWT 配置
JWT_SECRET=your-jwt-secret-key-change-in-production
JWT_EXPIRATION=86400000

# 服务器配置
PORT=8080
```

### 3. 启动后端

```bash
cd backend
mvn spring-boot:run
```

后端启动后访问：`http://localhost:8080`

H2 控制台：`http://localhost:8080/h2`

### 4. 启动前端

```bash
cd frontend

# 使用 npm
npm install
npm run dev

# 或使用 bun
bun install
bun run dev
```

前端启动后访问：`http://localhost:5173`

---

## 📚 API 文档

### 认证接口

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | `/api/auth/register` | 用户注册 |
| POST | `/api/auth/login` | 用户登录 |
| GET | `/api/auth/me` | 获取当前用户信息 |

### Agent 接口

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/agents` | 获取 Agent 列表 |
| POST | `/api/agents` | 创建 Agent |
| GET | `/api/agents/{id}` | 获取 Agent 详情 |
| PUT | `/api/agents/{id}` | 更新 Agent |
| DELETE | `/api/agents/{id}` | 删除 Agent |

### 对话接口

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/agents/{id}/conversations` | 获取对话列表 |
| POST | `/api/agents/{id}/conversations` | 创建对话 |
| GET | `/api/conversations/{id}/messages` | 获取消息列表 |
| POST | `/api/conversations/{id}/chat` | 发送消息（SSE 流式） |
| DELETE | `/api/conversations/{id}` | 删除对话 |

---

## 📁 项目结构

```
ai-agent-platform/
├── backend/                          # Java Spring Boot 后端
│   ├── pom.xml                       # Maven 配置
│   ├── .env.example                  # 环境变量模板
│   └── src/main/
│       ├── java/com/aiagent/
│       │   ├── AiAgentApplication.java    # 启动类
│       │   ├── config/                    # 配置（Security, CORS, OpenAI）
│       │   ├── model/                     # 数据模型（JPA Entity）
│       │   ├── repository/                # 数据访问层（JPA Repository）
│       │   ├── dto/                       # 数据传输对象
│       │   │   ├── request/               # 请求 DTO
│       │   │   └── response/              # 响应 DTO
│       │   ├── service/                   # 业务逻辑层
│       │   ├── controller/                # 控制器层（REST API）
│       │   ├── agent/                     # AI Agent 核心
│       │   │   └── tools/                 # Agent 工具集
│       │   ├── security/                  # 安全（JWT）
│       │   └── exception/                 # 异常处理
│       └── resources/
│           └── application.yml            # Spring 配置
│
├── frontend/                         # React 19 前端
│   ├── package.json                  # 依赖管理
│   ├── vite.config.ts                # Vite 配置
│   ├── tailwind.config.js            # Tailwind 配置
│   └── src/
│       ├── main.tsx                   # 入口文件
│       ├── App.tsx                    # 路由配置
│       ├── types/                    # TypeScript 类型定义
│       ├── services/                 # API 服务层
│       ├── hooks/                    # 自定义 Hooks
│       ├── components/               # 通用组件
│       └── pages/                    # 页面组件
│
├── README.md                         # 项目文档
└── .gitignore                        # Git 忽略配置
```

---

## 🔧 多数据库配置

### 使用 MySQL

```bash
# 设置环境变量或修改 application.yml
spring.profiles.active=mysql
MYSQL_HOST=localhost
MYSQL_PORT=3306
MYSQL_DB=aiagent
MYSQL_USER=root
MYSQL_PASSWORD=yourpassword
```

### 使用 PostgreSQL

```bash
spring.profiles.active=postgres
PG_HOST=localhost
PG_PORT=5432
PG_DB=aiagent
PG_USER=postgres
PG_PASSWORD=yourpassword
```

---

## 🧠 AI Agent 工作原理

本项目使用 **ReAct (Reasoning + Acting)** 模式实现 AI Agent：

```
用户提问 → LLM 分析 → 需要工具？
                        ├─ 是 → 调用工具 → 获取结果 → 重新分析
                        └─ 否 → 生成回答 → 流式返回
```

### Agent 循环流程：
1. 用户发送消息
2. 系统将消息历史 + 系统提示词 + 可用工具发送给 LLM
3. LLM 决定是直接回答还是调用工具
4. 如调用工具，执行工具并返回结果，重复步骤 2-3
5. LLM 生成最终回答，通过 SSE 流式返回给前端

---

## 📝 License

MIT License — 详见 [LICENSE](LICENSE) 文件。

---

## 👨‍💻 作者

**AI Agent Platform** — 企业级 AI Agent 管理平台

---

⭐ 如果这个项目对你有帮助，请给一个 Star！
