<div align="center">

# 📅 智能日历日程邮件提醒系统
### *A Minimal, Beautiful Calendar Schedule Management & Dual Email Reminder System*

[![Backend - Flask](https://img.shields.io/badge/Backend-Flask-000000?style=for-the-badge&logo=flask&logoColor=white)](https://flask.palletsprojects.com/)
[![Frontend - React](https://img.shields.io/badge/Frontend-React-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Build - Vite](https://img.shields.io/badge/Build-Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Styling - Tailwind CSS v4](https://img.shields.io/badge/Styling-Tailwind%20CSS%20v4-38B2AC?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Database - MySQL](https://img.shields.io/badge/Database-MySQL-4479A1?style=for-the-badge&logo=mysql&logoColor=white)](https://www.mysql.com/)

一个专为个人效率打造的**轻量级、极简、美观**的日历日程管理系统。不仅提供优雅的日历看板，更独创了**双重邮件提醒机制**与**智能分类模板引擎**，让您的每一个重要时刻都绝不错过。

[📖 快速启动](#-快速启动) • [⚙️ 系统部署](#-系统部署) • [💡 进阶使用](#-进阶使用)

</div>

---

## 🌟 核心特性

- **📅 极致交互日历**：采用现代化响应式 UI 布局，直观展示事件的月视图看板，支持一键新建、查看、编辑与删除日程，操作流畅顺滑。
- **✉️ 双重智能邮件提醒**：
  - 基于后台高可靠的 `APScheduler` 调度服务，在事件开始前 **5分钟** 与 **3分钟** 分别发送定制提醒邮件，双重保障。
  - 支持 QQ 邮箱等主流 SMTP 邮件服务器配置，安全高效。
- **🏷️ 智能模板引擎 (`{name}` 占位符)**：
  - 支持按分类配置邮件模板。在模板中插入 `{name}` 占位符，发送时会自动匹配并替换为日程标题（如人名）。
  - 完美适配“生日祝福”、“会议通知”等个性化提醒场景。
- **📊 动态数据可视化**：提供直观的仪表盘（Dashboard），动态统计总事件量、即将到来的日程，并以生动的图表展现各分类占比。
- **🔒 隐私与安全设计**：
  - 前端支持对 SMTP 授权码等敏感参数进行**星号脱敏显示**，本地配置安全可控。
  - 无需复杂的账户注册，本地化轻量部署，开箱即用。

---

## 🛠️ 技术架构

本系统采用现代化的**前后端分离**架构进行开发：

* **前端**
  - **核心框架**: React + Vite
  - **界面样式**: Tailwind CSS v4 (极速且现代化的样式表现)
  - **图标系统**: Lucide React
  - **实用工具**: `date-fns` & `lunar-javascript` (支持公农历辅助)
* **后端**
  - **核心框架**: Flask (Python 3.8+)
  - **数据库 ORM**: SQLAlchemy (配套 PyMySQL 驱动)
  - **任务调度**: APScheduler (精确定时发送提醒)
  - **服务网关**: Waitress / Nginx

---

## 🚀 快速启动

### 1. 数据库配置
确保您的 MySQL 服务已启动，并创建数据库：
```sql
CREATE DATABASE calendar_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```
> [!NOTE]
> 项目默认配置使用 `root:zhongxinyi` 连接本地 MySQL。如需自定义，请修改 [backend/config.py](file:///d:/AIproject/google/3/backend/config.py)。

### 2. 后端服务启动
进入 `backend` 目录，安装依赖并初始化：
```bash
cd backend

# 安装依赖
pip install -r requirements.txt
# 或者手动安装
pip install flask flask-sqlalchemy flask-cors pymysql cryptography apscheduler

# 初始化数据库结构 (首次运行)
python init_db.py

# 启动 Flask 开发服务
python app.py
```
*后端服务将运行在 `http://localhost:6001`*

### 3. 前端服务启动
进入 `frontend` 目录，安装 Node 依赖并启动：
```bash
cd frontend

# 安装依赖
npm install

# 启动前端开发服务器
npm run dev -- --host
```
*前端服务将运行在 `http://localhost:5173/calendar/`*

---

## ⚙️ 系统部署

在生产环境中，推荐使用 **Waitress/Gunicorn + Nginx** 的架构进行反向代理部署，详细配置流程如下：

<details>
<summary>📦 点击展开：Nginx 与 Systemd 生产部署指南</summary>

### 1. 前端构建
```bash
cd frontend
npm run build
```
构建后的静态资源会输出到 `frontend/dist`，建议复制到 `/var/www/calendar/dist`。

### 2. 后端配置为守护进程 (Systemd)
在 Linux 服务器上创建服务文件 `/etc/systemd/system/calendar-backend.service`：
```ini
[Unit]
Description=Calendar Backend Service
After=network.target

[Service]
User=root
WorkingDirectory=/var/www/calendar/backend
Environment="PATH=/var/www/calendar/backend/venv/bin"
ExecStart=/var/www/calendar/backend/venv/bin/waitress-serve --port=6001 --call app:create_app
Restart=always

[Install]
WantedBy=multi-user.target
```
启动并启用自启：
```bash
sudo systemctl start calendar-backend
sudo systemctl enable calendar-backend
```

### 3. Nginx 配置文件
```nginx
server {
    listen 80;
    server_name your_domain.com;

    # 前端静态资源托管
    location /calendar {
        alias /var/www/calendar/dist;
        index index.html;
        try_files $uri $uri/ /calendar/index.html;
    }

    # 后端 API 反向代理
    location /calendar-api/ {
        rewrite ^/calendar-api/(.*) /api/$1 break;
        proxy_pass http://127.0.0.1:6001;
        
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
}
```
</details>

---

## 💡 进阶使用

### ✉️ 如何使用 `{name}` 模板占位符？

为了在给不同朋友发送提醒或祝福邮件时，能够个性化地填入名字，您可以使用 `{name}` 占位符功能：

1. **设置模板**：
   - 进入系统 **设置 (Settings)** 页面。
   - 在“添加/编辑分类”中，为该分类填写 **默认邮件内容 (Default Content)**。
   - 在模板文本中使用 `{name}` 占位符。例如：
     > `亲爱的 {name}，祝你生日快乐！希望新的一年里万事如意！`
2. **创建日程**：
   - 返回 **首页**，点击 **新建事件**。
   - **标题** 输入具体名字，例如：`张三`。
   - **分类** 选择刚才配置了模板的“生日”分类。
   - 设定时间并保存。
3. **提醒效果**：
   - 当系统发送提醒邮件时，会自动把 `{name}` 替换成日程标题 `张三`。
   - 最终送达的邮件内容将自动调整为：
     > `【5分钟提醒】 亲爱的 张三，祝你生日快乐！希望新的一年里万事如意！`

---

## 📝 许可证

本项目基于 [MIT License](LICENSE) 许可协议开源。
