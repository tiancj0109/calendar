# 启动指南

## 环境要求
- Python 3.8+
- Node.js 16+
- MySQL 5.7+

## 1. 数据库准备
确保 MySQL 服务已启动，并创建数据库（如果未自动创建）：
```sql
CREATE DATABASE calendar_db;
```
*注意：项目默认配置使用 `root:zhongxinyi` 连接本地 MySQL。如需修改，请编辑 `backend/config.py`。*

## 2. 后端启动
进入 `backend` 目录安装依赖并启动：

```bash
cd backend
# 安装依赖
pip install flask flask-sqlalchemy flask-cors pymysql cryptography apscheduler

# 初始化数据库 (首次运行)
python init_db.py

# 启动服务
python app.py
```
后端服务将运行在 `http://localhost:6001`。

## 3. 前端启动
进入 `frontend` 目录安装依赖并启动：

```bash
cd frontend
# 安装依赖
npm install

# 启动开发服务器
npm run dev -- --host
```
前端服务将运行在 `http://localhost:5173/calendar/`。

## 4. 使用说明
1. 访问前端地址。
2. 进入**设置**页面，配置您的 QQ 邮箱和授权码（SMTP）。
3. 添加日程分类（可选）。
4. 在主页点击“新建事件”添加日程。
