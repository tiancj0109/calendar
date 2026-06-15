# 部署文档

本项目采用前后端分离架构，支持通过 Nginx 进行反向代理部署。

## 1. 前端构建
在 `frontend` 目录下运行构建命令：
```bash
npm run build
```
构建产物将生成在 `frontend/dist` 目录下。建议部署路径：`/var/www/calendar/dist`。

## 2. 后端部署
假设后端代码部署在 `/var/www/calendar/backend`。

### 2.1 创建虚拟环境
推荐使用 Python 虚拟环境隔离依赖。

```bash
cd /var/www/calendar/backend

# 创建虚拟环境 (venv)
python3 -m venv venv

# 激活虚拟环境
source venv/bin/activate

# 安装依赖
pip install -r requirements.txt
# 如果没有 requirements.txt，手动安装：
pip install flask flask-sqlalchemy flask-cors pymysql cryptography apscheduler waitress
```

### 2.2 启动服务
使用 Waitress (Windows/Linux 通用) 或 Gunicorn (Linux 推荐) 启动。

**使用 Waitress:**
```bash
# 确保在虚拟环境中
waitress-serve --port=6001 --call app:create_app
```

**使用 Gunicorn (推荐):**
```bash
pip install gunicorn
gunicorn -w 4 -b 127.0.0.1:6001 "app:create_app()"
```

建议使用 `systemd` 管理服务（见下文）。

### 2.3 Systemd 服务配置 (可选)
创建服务文件 `/etc/systemd/system/calendar-backend.service`:

```ini
[Unit]
Description=Calendar Backend Service
After=network.target

[Service]
# 修改为您的实际用户，通常是 root 或 www-data
User=root
Group=root

# 项目路径
WorkingDirectory=/var/www/calendar/backend

# 环境变量 (指向虚拟环境的 bin 目录)
Environment="PATH=/var/www/calendar/backend/venv/bin"

# 启动命令 (使用 waitress)
# --port=6001: 绑定端口
# --call app:create_app: 调用工厂函数
ExecStart=/var/www/calendar/backend/venv/bin/waitress-serve --port=6001 --call app:create_app

# 自动重启
Restart=always

[Install]
WantedBy=multi-user.target
```

启动服务：
```bash
sudo systemctl start calendar-backend
sudo systemctl enable calendar-backend
```

## 3. Nginx 配置
使用 Nginx 作为网关，处理静态资源服务和 API 转发。

```nginx
server {
    listen 80;
    server_name your_domain.com;

    # 前端静态资源
    location /calendar {
        alias /var/www/calendar/dist;
        index index.html;
        try_files $uri $uri/ /calendar/index.html;
    }

    # 后端 API 转发
    location /calendar-api/ {
        # 去除前缀并转发到后端
        rewrite ^/calendar-api/(.*) /api/$1 break;
        proxy_pass http://127.0.0.1:6001;
        
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
}
```

## 4. 路径重写说明
- **前端 Base URL**: `/calendar/` (在 `vite.config.js` 中配置)
- **API 前缀**: 前端请求 `/calendar-api/xxx`，Nginx 重写为 `/api/xxx` 发送给后端。
- **后端前缀**: Flask 应用注册 Blueprint 时使用了 `/api` 前缀 (`app.register_blueprint(api_bp, url_prefix='/api')`)。

## 5. 注意事项
- 确保服务器防火墙开放了 80 端口（或您配置的其他端口）。
- 生产环境建议将 `backend/config.py` 中的 `DEBUG` 关闭，并设置强 `SECRET_KEY`。

## 6. 常见问题排查

### 端口被占用 (Address already in use)
如果启动时报错 `OSError: [Errno 98] Address already in use`，说明端口 6001 已被占用。

**解决方法**:
1. 查找占用进程: `netstat -tunlp | grep 6001`
2. 杀掉进程: `kill -9 <PID>`
3. 重试启动。
