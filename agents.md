# agents.md —— 项目规则（12306 移动端网站）

> 本文件是本项目的强制规则，所有人工编码与 AI 生成代码必须遵守。
> 适用课程：《高级网页设计I》三级项目（网站设计与实现，16 学时）。

## 0. 项目概况

| 项目 | 内容 |
| --- | --- |
| 选题 | 铁路 12306 移动端购票网站（模仿还原 + 自有扩展） |
| 端 | 移动端 H5，不做 PC 响应式；设计稿基准宽度 750px（vw/rem 换算） |
| 技术栈 | HTML5 + CSS3 + 原生 JavaScript（ES6+），禁止任何框架 |
| 后端路径 | 路径 A：Node.js(Express) + SQLite；接口统一返回 JSON |
| 前后端 | 完全分离，前端只通过 fetch 调用接口，不写死数据 |
| 姓名 | 侯雨彤 |
| 学号 | 24002120119 |
| 命名前缀 | **`hyt`** = 本人姓名拼音字母，全小写，所有类名/变量/函数/表名以此开头 |

> `hyt` 为本项目固定前缀，全文不再使用占位符；新增代码若前缀不符，视为命名不规范。

## 1. 命名约定

### 1.1 统一前缀（强制）

类名、变量名、函数名、表名、接口字段外的自定义标识，**必须以 `hyt` 开头**，保证一人一题可区分。

| 类型 | 规则 | 示例 |
| --- | --- | --- |
| CSS 类名 | `hyt-block` / `hyt-block__element` / `hyt-block--modifier` | `.hyt-header`、`.hyt-ticket__price`、`.hyt-tab--active` |
| CSS 自定义属性 | `--hyt-*` | `--hyt-main`、`--hyt-radius` |
| 变量 / 常量 | `hyt` + 小驼峰；常量全大写 | `hytTrainList`、`hytToken`、`HYT_PAGE_SIZE` |
| 函数 | `hyt` + 动词开头小驼峰 | `hytGetTrainList()`、`hytRenderList()`、`hytCheckLogin()` |
| 数据库表 | `hyt_` + 小写下划线 | `hyt_train`、`hyt_order`、`hyt_user` |
| 表字段 | 小写下划线，不用保留字 | `train_no`、`start_time`、`create_time` |
| 页面脚本 | `js/hyt-{page}.js` | `js/hyt-index.js`、`js/hyt-list.js` |
| 样式文件 | `css/hyt.css`（全站唯一外部样式） | `css/hyt.css` |

### 1.2 文件与目录命名

- 全部使用**英文小写**，单词间用 `-`（页面/CSS/JS）或下划线（后端文件）；**禁止中文文件名与目录名**。
- 首页文件名必须为 `index.html`。
- 图片命名：`{模块}-{含义}.png`，如 `banner-01.jpg`、`icon-seat.png`；字体：`iconfont.woff2`。
- 禁止出现 `test.html`、`demo.html`、`1.html`、`新建文件夹` 等临时命名。

## 2. 目录约定

```
project/
├── agents.md           # 本规则文件（根目录，不得删除）
├── README.md           # 项目概况、技术架构、本地运行步骤
├── frontend/           # 前端：页面与静态资源
│   ├── index.html      # 首页：车票查询（一级）
│   ├── list.html       # 车次列表（二级）
│   ├── detail.html     # 车次/席别详情（三级，URL 传参 id）
│   ├── order.html      # 订单填写与确认
│   ├── login.html      # 登录
│   ├── register.html   # 注册
│   ├── profile.html    # 个人中心：我的订单、收藏、设置
│   ├── search.html     # 搜索结果页
│   ├── about.html      # 出行须知/关于
│   ├── pc-*.html       # PC 端独立页面
│   ├── css/
│   │   ├── hyt.css         # 移动端全站唯一样式文件
│   │   └── hyt-pc.css      # PC 端样式
│   ├── js/
│   │   ├── hyt-common.js   # 请求封装、鉴权、公共工具
│   │   ├── hyt-index.js 等  # 各页面脚本，按页面一一对应
│   │   └── hyt-pc-*.js      # PC 端脚本
│   ├── images/         # 全部图片素材（本地）
│   ├── fonts/          # iconfont 字体文件及配套 CSS
│   ├── data/           # 仅路径 C 使用：JSON 数据
│   └── admin/          # 后台管理页
└── backend/            # 路径 A/B：接口与数据库（含建表 SQL）
    ├── server.js · db.js · init-db.js · init.sql
    ├── middleware/ · routes/
    └── package.json
```

**约束**

- 前台页面与后台管理页分开存放（后台放 `frontend/admin/`），后台页不计入 8 页。
- 不提交 `node_modules/`、`.env`、压缩包、截图临时文件；源码包 < 50MB。
- 页面脚本按页拆分，公共逻辑只写在 `hyt-common.js`，禁止重复实现请求函数。

## 3. 代码风格

### 3.1 HTML

- 必须以 `<!DOCTYPE html>` 开头，`<html lang="zh-CN">`，`<meta charset="UTF-8">`。
- `<head>` 必须包含 viewport：
  ` <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover"> `
- 每页结构完整：`<header>` 页头 + `<main>` 主体 + `<footer>` 页脚。
- 语义化标签优先：`header/nav/main/section/article/footer/button`；列表用 `ul>li`。
- 缩进 2 空格；属性使用双引号；图片必须有 `alt`。
- **JS 事件一律在 JS 中 `addEventListener` 绑定**，禁止 `onclick="..."` 内联写法。
- 页面文字必须由 HTML + CSS 实现，**禁止用带文字的截图充当页面图片**。
- 每个 HTML 文件头部注释：

```html
<!--
  文件名：index.html
  姓名：侯雨彤
  学号：24002120119
  时间：2026-12-04
-->
```

### 3.2 CSS

- 全站只引一个外部样式 `css/hyt.css`，禁止 `<style>` 内联大段样式与行内 `style`（动态计算的样式除外）。
- 布局只用 **Flex / Grid**，**禁止 float**；移动端宽度用 `vw / rem / %`，禁止固定 `px` 写死整页宽度。
- 颜色/圆角/间距统一用 `:root` 变量管理，主色系取自 12306 蓝 `#2b6bd6`。
- 选择器层级不超过 3 层，禁止 `!important`（覆盖第三方样式除外，需注释说明）。
- 同一属性组按「定位 → 盒模型 → 排版 → 装饰」顺序书写；属性末尾必须写 `;`。
- 每个 CSS 文件头部注释：

```css
/**
 * 文件名：hyt.css
 * 姓名：侯雨彤
 * 学号：24002120119
 * 时间：2026-12-04
 */
```

### 3.3 JavaScript

- 严格模式 `'use strict';`；使用 `const / let`，禁止 `var`。
- 字符串统一单引号；语句结尾必须有分号；缩进 2 空格。
- 只用 `addEventListener` 绑定事件；DOM 查询缓存到变量，禁止在循环中反复 `querySelector`。
- 异步统一 `async/await`，接口请求一律走公共封装 `hytRequest(url, options)`。
- 用户输入必须校验后再提交；渲染列表统一用模板字符串 + `innerHTML` 前先转义，防 XSS。
- 禁止使用 `alert()` 做交互反馈（表单校验可用页面内提示元素）。
- 每个 JS 文件头部注释：

```js
/**
 * 文件名：hyt-index.js
 * 姓名：侯雨彤
 * 学号：24002120119
 * 时间：2026-12-04
 */
```

## 4. 数据与接口规则

### 4.1 统一响应格式（强制）

```json
{ "code": 0, "message": "ok", "data": {} }
{ "code": 401, "message": "未登录", "data": null }
```

- `code`：0 成功，401 未登录，400 参数错误，500 服务异常。
- 列表数据 `data` 固定为 `{ "total": 100, "page": 1, "size": 10, "list": [] }`。

### 4.2 接口清单（不少于 5 个，必须含列表/详情/搜索）

| 接口 | 方法 | 路径 | 说明 |
| --- | --- | --- | --- |
| 车次列表 | GET | `/api/train/list?page=1&size=10&type=G` | 分页列表 |
| 车次详情 | GET | `/api/train/detail?id=3` | 按 id 返回单条 |
| 车次搜索 | GET | `/api/train/search?kw=北京&page=1` | 关键词分页 |
| 登录 | POST | `/api/user/login` | 返回 token + 用户信息 |
| 注册 | POST | `/api/user/register` | 校验用户名唯一 |
| 下单 | POST | `/api/order/add` | 需 token |
| 后台新增车次 | POST | `/api/admin/train/add` | 需 token |
| 后台修改车次 | PUT | `/api/admin/train/:id` | 需 token |
| 后台删除车次 | DELETE | `/api/admin/train/:id` | 需 token |
| 仪表盘统计 | GET | `/api/admin/stat/overview` | 图表真实数据 |

- 路径与参数用小写英文，RESTful 风格；后台接口必须校验 token，未登录返回 401。
- 主数据（列表页、详情页）必须由接口/JSON 驱动，**禁止在 HTML 里写死数据**。
- **禁止图表数据写死**，必须取自统计接口。

### 4.3 数据库（不少于 3 个实体）

`hyt_train`（车次）、`hyt_order`（订单）、`hyt_user`（用户），可选 `hyt_comment`（评论）。
每表必须导出建表 SQL + 测试数据；关联字段命名统一为 `user_id`、`train_id`。

## 5. 登录与鉴权规则

- token 存 `localStorage`（键名 `hyt_token`），刷新后仍保持登录。
- 请求头携带 `Authorization: Bearer <token>`。
- `hytRequest` 统一拦截：`code === 401` 时清除 token 并跳转 `login.html?redirect=当前页`。
- 后台页面加载第一步校验 token，未登录直接跳登录页；**前后端双重校验**。
- 密码必须加密存储（bcrypt 或加盐哈希）；或实现图形验证码，二者至少 1 项。

## 6. 资源与合规约束（红线）

- **禁止 CDN**：图片、图标、字体、库文件全部下载到本地目录。
- **禁止框架**：Vue、React、jQuery、Bootstrap、任何 UI 组件库与 CSS 框架一律不可用。
- 允许库：ECharts、Swiper、animate.css、本地 iconfont（需下载至 `js/` 或 `fonts/`）。
- 自定义图标（iconfont）使用不少于 **3 处**，且清晰不失真。
- 每个页面必须有独立可辨识的样式，禁止直接套用未定制的模板样式。

## 7. 交互与动效要求

- JS 效果不少于 6 个，至少覆盖 3 种：轮播图、tab 选项卡、滚动监听（导航吸顶/返回顶部）、本地存储（搜索历史/收藏）、表单校验、搜索过滤。
- 动画不少于 3 处，canvas / transition / animation 至少覆盖 2 种；时长 0.2–0.4s，缓动优先 `ease` / `cubic-bezier`，不得干扰操作。
- 每个效果需在报告表 3 中登记：编号、类型、用途、触发方式、关键代码。

## 8. 版本与提交规则

- 使用 Git 管理，完成一个功能提交一次，**禁止一次性 push**，提交次数 ≥ 3。
- commit message 遵循 Conventional Commits：

```
feat: 新增车次列表分页接口
fix: 修复详情页 id 解析失败
docs: 补充接口文档请求示例
style: 统一卡片圆角与间距
refactor: 抽取公共请求封装
```

- 推送前自查 `git status`，确认无 `node_modules/`、`.env`、临时截图。

## 9. 交付前自查清单

| 检查项 | 要求 |
| --- | --- |
| 页面 | 前台 ≥ 8 页，含首页/列表/详情/登录/注册/个人中心，首页为 `index.html` |
| viewport | 每页 `<head>` 均已设置，无重复或错误 |
| 结构 | 每页含页头、主体、页脚 |
| 传参 | 详情页从 `location.search` / `URLSearchParams` 取 id 后请求详情接口 |
| 接口 | ≥ 5 个，含列表/详情/搜索，响应格式统一 |
| 鉴权 | 清除 token 后访问后台页与后台接口均被拦截（返回 401） |
| 图表 | 仪表盘图表由统计接口驱动，Network 有真实请求 |
| 资源 | 全局搜索 `http` / `cdn` 无在线引用 |
| 命名 | 无中文文件名，类名/变量/函数/表名均带 `hyt` 前缀 |
| 注释 | 每个 html/css/js 文件头含姓名、学号、时间 |
| 文档 | 根目录有 `agents.md`、`README.md`、提示词记录、接口文档、数据库文档 |
| 依赖 | 无 `node_modules/`、无无关文件 |
