# 铁路 12306 移动端购票网站

> **姓名**：侯雨彤 　　**学号**：24002120119 　　**课程**：高级网页设计 I 三级项目

## 1. 项目概况

本项目模仿还原铁路 12306 移动端购票流程，实现车票查询、车次列表、详情查看、在线下单、登录注册、个人中心、出行须知等完整功能；额外包含一个基于 ECharts 的后台管理控制台，支持车次 / 用户 / 订单的增删改查与可视化仪表盘。

- 前台页面 ≥ 9 个（index / list / detail / order / login / register / profile / search / about）
- 后台管理页面 2 个（admin/login.html + admin/index.html，含仪表盘 + 三个实体管理 Tab）
- 数据库 4 张表（`hyt_user` / `hyt_train` / `hyt_order` / `hyt_comment`），均以 `hyt` 为命名前缀
- 后端接口 ≥ 10 个，含登录 / 注册 / 车次列表 / 详情 / 搜索 / 下单 / 后台 CRUD / 仪表盘统计
- 统一 JWT 鉴权，前台拦截 401 自动跳登录，后台路由整体挂 `adminRequired` 返回 403

## 2. 技术架构

| 层 | 技术 | 说明 |
| --- | --- | --- |
| 前端 UI | HTML5 + CSS3 + 原生 JavaScript（ES6+） | **禁止任何框架 / CDN / jQuery / Bootstrap**；750px 基准 vw/rem，语义化标签 Flex 布局 |
| 前端图表 | ECharts 6（本地化 `js/echarts.min.js`） | 仪表盘柱状图 + 双饼图 |
| 前端图标 | 本地 iconfont + SVG 雪碧图 `images/icons.svg` | 覆盖 22 个图标 |
| 后端框架 | Node.js 18+ + Express 4 | 单端口同时 serve 前端静态目录与 `/api/*` |
| 数据库 | sql.js 1.x（SQLite JS 版，纯 JS 不编译） | 内存模式 + `backend/hyt.db` 持久化；建表 SQL 见 `backend/init.sql` |
| 密码加密 | bcryptjs | 演示账号启动时重置为真实 bcrypt 哈希 |
| 鉴权 | jsonwebtoken（HS256，7 天过期） | payload `{ id, role }`；`role=admin` 可访问后台 |
| 跨域 | cors | 开发环境放开 |

### 目录结构

```
项目根/
├── README.md · agents.md · .gitignore
├── frontend/                        （前端：页面 + 静态资源）
│   ├── index.html ... about.html    （9 个前台页）
│   ├── login.html · register.html
│   ├── pc-*.html                    （PC 端页面，独立一套）
│   ├── css/hyt.css · hyt-pc.css     （移动端 / PC 端样式）
│   ├── js/
│   │   ├── hyt-common.js            （请求封装 + 鉴权 + 公共工具）
│   │   ├── hyt-*.js                 （各页面脚本，按页一一对应）
│   │   ├── hyt-pc-*.js              （PC 端脚本）
│   │   └── echarts.min.js           （本地化 ECharts）
│   ├── images/
│   │   ├── icons.svg                （图标雪碧图）
│   │   └── banner-01/02/03.svg      （轮播图）
│   ├── data/                        （banners / notices / trains 等 JSON）
│   └── admin/                       （后台管理）
│       ├── login.html · index.html
│       ├── hyt-admin.css
│       └── admin-login.js · admin.js · admin-table.js
└── backend/                         （Node.js 后端）
    ├── package.json · .gitignore
    ├── server.js · db.js · init-db.js · init.sql
    ├── middleware/auth.js
    ├── routes/user.js · train.js · order.js · admin.js · assistant.js
    └── hyt.db                       （sql.js 持久化，运行后生成）
```

## 3. 本地运行步骤

### 3.1 环境要求

- Node.js ≥ 18
- 现代浏览器（Chrome / Edge / Safari 最新版）

### 3.2 安装依赖

```bash
cd backend
npm install
```

依赖清单见 `backend/package.json`：`express` / `cors` / `body-parser` / `bcryptjs` / `jsonwebtoken` / `sql.js` / `echarts`。

### 3.3 重建数据库（可选）

首次运行或想重置为种子数据时执行：

```bash
node init-db.js
```

该脚本会删除旧的 `hyt.db`、重新建表、灌入 12 条车次 + 2 个演示用户 + 5 条订单。

### 3.4 启动服务

**推荐：双击项目根目录的 `启动本地服务.bat`**。它会检测服务状态，未运行时在后台（无窗口）启动并自动打开后台登录页；关闭该黑窗口不会停止服务。

**开机自启**：注册表 `HKCU\Software\Microsoft\Windows\CurrentVersion\Run` 中的 `hyt-12306-backend` 项会在登录时立即拉起 `backend/start-backend.vbs`；服务在后台无窗口运行，进程异常退出 5 秒内自动重启，所以重开电脑后直接访问页面即可。日志写入 `backend/server.log`。

> 只保留注册表这一处自启入口，不再使用 Windows「启动」文件夹的快捷方式，避免同一份服务被两个入口重复拉起。

> 刚登录系统时服务需要几秒启动，若此时打开页面出现"无法访问"，等几秒刷新即可，或直接双击 `启动本地服务.bat`（会等待服务就绪后再打开页面，最多等 60 秒）。

如需临时关闭自启，删除注册表项即可：

```bat
reg delete "HKCU\Software\Microsoft\Windows\CurrentVersion\Run" /v hyt-12306-backend /f
```

也可以手动前台运行（方便看报错）：

```bash
cd backend
node server.js
```

控制台将输出：

```
========================================
 铁路 12306 后端已启动
 前端目录 : C:\Users\lenovo\Desktop\铁路12306\frontend
 访问地址 : http://localhost:8119
 后端 API : http://localhost:8119/api/...
 演示账号 : hyt / 123456 (用户)
 管理员   : admin / 123456
========================================
```

### 3.5 访问地址

| 页面 | URL |
| --- | --- |
| 前台首页 | http://localhost:8119/ |
| 车次列表 | http://localhost:8119/list.html |
| 车次详情 | http://localhost:8119/detail.html?id=1 |
| 用户登录 | http://localhost:8119/login.html |
| 个人中心 | http://localhost:8119/profile.html |
| 后台登录 | http://localhost:8119/admin/login.html |
| 后台仪表盘 | http://localhost:8119/admin/index.html（需 admin 登录） |
| 健康检查 | http://localhost:8119/api/health（返回 code=0 表示服务正常） |

### 3.6 演示账号

| 账号 | 密码 | 角色 | 用途 |
| --- | --- | --- | --- |
| `hyt` | `123456` | 普通用户 | 前台登录 / 下单 / 个人中心 |
| `admin` | `123456` | 管理员 | 后台登录 / CRUD / 仪表盘 |

> 密码使用 bcrypt 哈希存储，每次 server 启动时自动重置为 `123456`（方便演示）。

## 4. 统一响应格式

所有 `/api/*` 接口严格遵循：

```json
{ "code": 0, "message": "ok", "data": { } }
```

| code | 含义 |
| --- | --- |
| 0 | 成功 |
| 400 | 参数错误 / 业务校验失败 |
| 401 | 未登录 / token 失效 |
| 403 | 无权限（普通用户访问后台） |
| 404 | 资源不存在 |
| 500 | 服务器异常 |

列表型接口 `data` 固定为 `{ total, page, size, list }`。

## 5. 提交包自查

- ✅ `node_modules/` 已排除（`backend/.gitignore`）
- ✅ 源码 < 50MB，无压缩包 / 截图临时文件
- ✅ 目录与文件名全英文小写 / kebab-case
- ✅ 全局搜索 `http://` / `https://cdn` 无在线引用（ECharts、图标、字体均本地化）
- ✅ 类名 / 变量 / 函数 / 表名均带 `hyt` 前缀
- ✅ 每个 HTML / CSS / JS 文件头含姓名、学号、时间注释

## 6. 开机自启方式更新（2026-12-18）

当前版本改用 Windows 任务计划 `hyt-12306-backend` 在当前用户登录时启动后端，取代第 3.4 节早期使用的注册表 `Run` 项。`backend/install-autostart.ps1` 负责登记任务、校正脚本真实路径并清理旧启动项；双击 `启动本地服务.bat` 会自动执行该配置。任务允许多次失败重启且不限运行时长，守护脚本继续负责 Node 异常退出后的恢复。

任务配置的两个关键点：

- `DisallowStartIfOnBatteries` / `StopIfGoingOnBatteries` 均为 `false`。笔记本用电池开机时，Windows 默认会跳过任务，这正是此前重启后后台打不开的原因。
- 除登录触发外，另有每 2 分钟一次的重复触发作为兜底自愈：任务被跳过或进程中途退出时，最迟 2 分钟内自动恢复。实测强制结束 Node 与守护进程后，无需任何手动操作，23 秒内自动恢复。

因此开机登录后直接访问 `http://localhost:8119/admin/login.html` 即可，`启动本地服务.bat` 仅作为手动兜底保留。
