# 后台管理系统前端 (Vue3 + TS + Tailwind)

这是一个极具现代感、响应式的企业级后台管理系统前端模板。


## 🚀 启动指南 (How to Run)
1. 确保已安装 Docker 与 Docker Desktop。
2. 在项目根目录执行以下命令：
   ```bash
   docker compose up --build
   ```
3. 等待构建完成后，在浏览器访问：
   [http://localhost:3000](http://localhost:3000)


## 🧪 测试账号
- **超级管理员**: `admin` / `123456`
- **内容管理员**: `user` / `123456`


## 🛠 技术栈
- **Frontend**: Vue 3 + TypeScript
- **Style**: Tailwind CSS + Vanilla CSS (Glassmorphism)
- **UI Components**: Element Plus
- **State**: Pinia
- **Routing**: Vue Router
- **i18n**: Vue-i18n (中英文一键切换)

## ✨ 核心功能
- **登录系统**: 具备玻璃拟态效果与背景渐变的现代登录页，支持多语言切换。
- **仪表盘**: 响应式数据看板，直观展示管理员信息、访问量等统计数据。
- **CMS 内容管理**: 支持文章发布、编辑、搜索、推荐位切换及状态管理。
- **栏目设置**: 管理栏目列表，支持排序、状态切换及单页/列表模板配置。
- **动态表单收集**: 支持自定义扩展字段（文本/下拉），内置防恶意提交校验逻辑。
- **权限角色**: 模拟超级管理员与普通管理员权限划分，支持用户管理。
- **系统设置**: 集成 SMTP 邮件发送配置及通知模板预览。

---

## 🐳 Docker 说明
- 项目使用 **Node 20 Alpine** 进行多阶段构建。
- 端口映射：`3000` (宿主机) -> `80` (容器 Nginx)。
- 已配置国内镜像源 (`https://registry.npmmirror.com`) 以加速构建。
- Nginx 自动处理 SPA 路由刷新 404 问题。

## 📂 项目结构
```bash
src/
├── assets/          # 静态资源 (Logo, Images)
├── components/      # 公共组件
├── layouts/         # 布局组件 (Sidebar, Header)
├── locales/         # i18n 语言文件 (en, zh)
├── pages/           # 页面试图
│   ├── CMS.vue      # 内容管理
│   ├── Columns.vue  # 栏目管理
│   ├── Dashboard.vue # 仪表盘
│   ├── Forms.vue    # 表单系统
│   ├── Login.vue    # 登录页
│   ├── Roles.vue    # 权限管理
│   └── Settings.vue # 系统设置
├── router/          # 路由配置
├── store/           # Pinia 状态管理
├── style.css        # 全局样式
├── styles/          # Tailwind 自定义配置
├── App.vue          # 根组件
└── main.ts          # 入口文件
```
