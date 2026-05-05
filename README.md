# 运维管理平台 V1

运维管理平台是一个用于管理 Docker 容器的 Web 管理面板，适合部署在内网服务器、NAS、家庭服务器或小型运维环境中使用。

平台通过 Docker Socket 读取和管理本机容器资源，支持容器、镜像、数据卷、网络、应用模板、用户权限和系统日志等常用管理能力。

> 安全提醒：本项目会挂载 Docker Socket，拥有较高主机控制权限。建议只部署在可信内网环境，不要直接暴露到公网。

## 功能简介

- 仪表盘查看服务器资源和容器状态。
- 管理容器启动、停止、暂停、重启、日志和详情。
- 管理 Docker 镜像、数据卷和网络。
- 支持应用模板安装和模板导入。
- 支持多用户登录和权限分配。
- 支持系统日志、变量配置和账户资料管理。
- 支持 Docker Hub 镜像部署。

## 项目结构

- `controllers`：页面和接口控制器。
- `database`：SQLite 数据库模型。
- `public`：前端静态资源。
- `router`：Express 路由配置。
- `templates`：应用商店模板和 Compose 编排文件。
- `utils`：安装、卸载、提示、终端和时间等工具模块。
- `views`：页面模板、弹窗和局部组件。
- `test`：自动化测试用例。

## 服务器要求

- Linux 服务器，推荐 Ubuntu 22.04 或更新版本。
- 已安装 Docker Engine。
- 已安装 Docker Compose 插件。
- 服务器可以访问 Docker Hub 和 Gitee。
- 默认使用端口 `8000`。

## 安装 Docker

如果服务器已经安装 Docker，可以跳过本节。

Ubuntu 服务器可参考下面的命令安装 Docker Engine 和 Compose 插件：

```bash
sudo apt-get update
sudo apt-get install -y ca-certificates curl

sudo install -m 0755 -d /etc/apt/keyrings
sudo curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
sudo chmod a+r /etc/apt/keyrings/docker.asc

echo \
  "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu \
  $(. /etc/os-release && echo "${UBUNTU_CODENAME:-$VERSION_CODENAME}") stable" | \
  sudo tee /etc/apt/sources.list.d/docker.list > /dev/null

sudo apt-get update
sudo apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
```

安装完成后检查版本：

```bash
docker --version
docker compose version
```

## 部署教程

### 1. 获取部署文件

```bash
git clone https://gitee.com/xiao1382/docker-ui.git
cd docker-ui
```

项目默认使用 Docker Hub 镜像 `xiao1382/docker-ui:latest`，不需要在服务器本地构建源码。

### 2. 修改注册密钥和终端密钥路径

打开 `compose.yaml`，修改 `SECRET`：

```yaml
environment:
  PORT: 8000
  SECRET: 请改成你的注册密钥
```

`SECRET` 是注册账号时需要填写的密钥。默认值是 `MrWiskers`，生产环境建议改成自己的复杂字符串。

如果需要使用 Web 终端，请确认宿主机可以通过 SSH 密钥登录 `root` 用户，并在项目目录创建 `.env`：

```bash
cat > .env <<'EOF'
TERMINAL_SSH_KEY_FILE=/root/.ssh/id_ed25519
EOF
```

`TERMINAL_SSH_KEY_FILE` 是宿主机上的私钥路径，容器会只读挂载该文件用于连接宿主机 SSH。

### 3. 启动服务

```bash
docker compose up -d
```

首次启动会自动从 Docker Hub 拉取镜像。

### 4. 查看运行状态

```bash
docker compose ps
docker compose logs -f docker-ui
```

看到服务监听 `8000` 端口后，浏览器访问：

```text
http://服务器IP:8000
```

### 5. 注册管理员账号

首次访问会进入注册页面。

填写账号信息时，`SECRET` 输入你在 `compose.yaml` 中配置的值。第一个注册成功的账号会作为管理员使用。

## 常用命令

启动：

```bash
docker compose up -d
```

停止：

```bash
docker compose down
```

重启：

```bash
docker compose restart
```

查看日志：

```bash
docker compose logs -f docker-ui
```

更新镜像：

```bash
docker compose pull
docker compose up -d
```

## 配置说明

| 配置项 | 默认值 | 说明 |
| --- | --- | --- |
| `PORT` | `8000` | Web 服务监听端口。 |
| `SECRET` | `MrWiskers` | 注册页面使用的注册密钥。 |
| `DB_STORAGE` | `/app/config/db.sqlite` | SQLite 数据库存储位置。 |
| `TERMINAL_SSH_KEY_FILE` | `/root/.ssh/id_ed25519` | 宿主机 SSH 私钥路径，在 `.env` 中配置。 |

## 数据和备份

项目会在运行过程中生成 SQLite 数据库文件。当前部署配置会将数据保存到 `docker-ui-data` 数据卷中，容器重建后数据仍会保留。

备份时建议保存下面内容：

```text
compose.yaml
.env
docker-ui-data 数据卷
```

可以使用下面的命令备份数据卷：

```bash
docker run --rm -v docker-ui-data:/data -v "$PWD":/backup alpine \
  tar czf /backup/docker-ui-data.tar.gz -C /data .
```

恢复后重新启动：

```bash
docker compose up -d
```

## 注意事项

- 不建议直接暴露公网访问。
- 建议通过内网、VPN 或反向代理访问。
- 如果需要公网访问，请自行配置 HTTPS、访问控制和防火墙规则。
- 本项目需要访问 `/var/run/docker.sock`，请只部署在可信服务器上。
