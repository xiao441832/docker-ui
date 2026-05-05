import fs from 'fs';
import path from 'path';

const appRoot = '/home/docker';
const fallbackIcon = '/img/logo.png';
const icon = (name) => `https://cdn.jsdelivr.net/gh/walkxcode/dashboard-icons/png/${name}.png`;
const appdata = (name, sub = '') => `${appRoot}/${name}${sub ? `/${sub}` : ''}`;

const tz = { name: 'TZ', label: '时区', default: 'Asia/Shanghai', preset: true };
const puid = [
  { name: 'PUID', label: 'PUID', default: '1000', preset: true },
  { name: 'PGID', label: 'PGID', default: '1000', preset: true },
  tz
];

const apps = [
  {
    type: 1,
    name: '1panel',
    title: '1Panel',
    note: '默认端口为 10086。该应用会挂载 Docker Socket 和主机目录，请仅在可信服务器上部署。',
    description: '现代化 Linux 服务器运维管理面板，适合管理网站、数据库、容器和常用服务器组件。',
    logo: icon('1panel'),
    image: '1panel/1panel:latest',
    categories: ['SitePanel'],
    ports: ['10086:10086/tcp'],
    volumes: [
      { bind: '/var/run/docker.sock', container: '/var/run/docker.sock' },
      { bind: '/opt', container: '/opt' },
      { bind: '/root', container: '/root' }
    ],
    env: [tz],
    restart_policy: 'unless-stopped'
  },
  {
    type: 1,
    name: 'baota',
    title: '宝塔面板',
    note: '默认面板端口为 8888，同时预留 80、443、21、888 等常用端口。不同镜像版本初始化方式可能不同，部署后请查看容器日志。',
    description: '常见的网站服务器管理面板，适合管理站点、数据库、计划任务和基础运行环境。',
    logo: fallbackIcon,
    image: 'btpanel/baota:latest',
    categories: ['SitePanel'],
    ports: ['8888:8888/tcp', '888:888/tcp', '80:80/tcp', '443:443/tcp', '21:21/tcp'],
    volumes: [
      { bind: appdata('baota', 'wwwroot'), container: '/www/wwwroot' },
      { bind: appdata('baota', 'panel'), container: '/www/server/panel' },
      { bind: appdata('baota', 'backup'), container: '/www/backup' }
    ],
    env: [tz],
    privileged: true,
    restart_policy: 'unless-stopped'
  },
  {
    type: 1,
    name: 'nginx-proxy-manager',
    title: 'Nginx Proxy Manager',
    note: '管理端口为 81，默认登录信息请以项目官方说明为准。',
    description: '图形化反向代理和证书管理工具，适合统一管理站点入口和 HTTPS 证书。',
    logo: icon('nginx-proxy-manager'),
    image: 'jc21/nginx-proxy-manager:latest',
    categories: ['SitePanel'],
    ports: ['80:80/tcp', '81:81/tcp', '443:443/tcp'],
    volumes: [
      { bind: appdata('nginx-proxy-manager', 'data'), container: '/data' },
      { bind: appdata('nginx-proxy-manager', 'letsencrypt'), container: '/etc/letsencrypt' }
    ],
    env: [tz],
    restart_policy: 'unless-stopped'
  },
  {
    type: 1,
    name: 'halo',
    title: 'Halo 博客',
    note: '默认使用本地 H2 数据库，适合轻量部署。需要 MySQL 或 PostgreSQL 时可在安装前编辑启动命令。',
    description: '开源博客和内容管理系统，适合个人博客、团队站点和内容发布。',
    logo: icon('halo'),
    image: 'halohub/halo:2',
    categories: ['SitePanel'],
    ports: ['8090:8090/tcp'],
    volumes: [{ bind: appdata('halo', 'halo2'), container: '/root/.halo2' }],
    env: [tz],
    command: '--spring.r2dbc.url=r2dbc:h2:file:///root/.halo2/db/halo --spring.sql.init.platform=h2',
    restart_policy: 'unless-stopped'
  },
  {
    type: 1,
    name: 'wordpress',
    title: 'WordPress',
    note: '包含 WordPress 和 MariaDB，首次启动后访问 8088 端口完成初始化。默认数据库密码建议安装前修改。',
    description: '经典建站和内容管理系统，适合博客、官网和内容站点。',
    logo: icon('wordpress'),
    image: 'wordpress:latest',
    categories: ['SitePanel'],
    composePath: 'wordpress'
  },
  {
    type: 1,
    name: 'typecho',
    title: 'Typecho',
    note: '包含 Typecho 和 MySQL，首次启动后访问 8089 端口完成初始化。默认数据库密码建议安装前修改。',
    description: '轻量级博客系统，适合个人博客和简洁内容站点。',
    logo: fallbackIcon,
    image: 'joyqi/typecho:nightly-php8.2-apache',
    categories: ['SitePanel'],
    composePath: 'typecho'
  },
  {
    type: 1,
    name: 'alist',
    title: 'Alist',
    note: '默认端口为 5244，管理员密码请查看容器日志或按官方方式重置。',
    description: '支持多种存储的文件列表和网盘聚合工具，适合统一管理对象存储、网盘和本地目录。',
    logo: icon('alist'),
    image: 'xhofe/alist:latest',
    categories: ['FileCloud'],
    ports: ['5244:5244/tcp'],
    volumes: [{ bind: appdata('alist', 'data'), container: '/opt/alist/data' }],
    env: [tz],
    restart_policy: 'unless-stopped'
  },
  {
    type: 1,
    name: 'cloudreve',
    title: 'Cloudreve',
    note: '默认端口为 5212，适合轻量网盘场景。',
    description: '自托管网盘系统，支持本地存储和多种对象存储。',
    logo: icon('cloudreve'),
    image: 'cloudreve/cloudreve:latest',
    categories: ['FileCloud'],
    ports: ['5212:5212/tcp'],
    volumes: [{ bind: appdata('cloudreve'), container: '/cloudreve' }],
    env: [tz],
    restart_policy: 'unless-stopped'
  },
  {
    type: 1,
    name: 'filebrowser',
    title: 'File Browser',
    note: '默认端口为 8082，默认账户请查看镜像说明或容器日志。',
    description: '轻量文件管理器，适合在浏览器中管理服务器目录。',
    logo: icon('filebrowser'),
    image: 'hurlenko/filebrowser:latest',
    categories: ['FileCloud'],
    ports: ['8082:8080/tcp'],
    volumes: [
      { bind: appdata('filebrowser', 'data'), container: '/data' },
      { bind: appdata('filebrowser', 'config'), container: '/config' }
    ],
    env: [tz],
    restart_policy: 'unless-stopped'
  },
  {
    type: 1,
    name: 'nextcloud',
    title: 'Nextcloud',
    note: '包含 Nextcloud 和 MariaDB，首次启动后访问 8091 端口完成初始化。默认数据库密码建议安装前修改。',
    description: '完整的私有云和协作平台，适合文件同步、日历、联系人和扩展应用。',
    logo: icon('nextcloud'),
    image: 'nextcloud:latest',
    categories: ['FileCloud'],
    composePath: 'nextcloud'
  },
  {
    type: 1,
    name: 'kodbox',
    title: '可道云 KodBox',
    note: '默认端口为 8092，数据保存在 /home/docker/kodbox。',
    description: '国产化文件管理和协作网盘系统，适合团队文档、资料归档和在线文件管理。',
    logo: fallbackIcon,
    image: 'kodcloud/kodbox:latest',
    categories: ['FileCloud'],
    ports: ['8092:80/tcp'],
    volumes: [{ bind: appdata('kodbox'), container: '/var/www/html' }],
    env: [tz],
    restart_policy: 'unless-stopped'
  },
  {
    type: 1,
    name: 'qbittorrent',
    title: 'qBittorrent',
    note: '默认 Web 端口为 8083，下载目录为 /home/docker/downloads。',
    description: '常用 BT 下载工具，提供 Web 管理界面和下载任务管理能力。',
    logo: icon('qbittorrent'),
    image: 'linuxserver/qbittorrent:latest',
    categories: ['DownloadAutomation'],
    ports: ['8083:8080/tcp', '6881:6881/tcp', '6881:6881/udp'],
    volumes: [
      { bind: appdata('qbittorrent', 'config'), container: '/config' },
      { bind: `${appRoot}/downloads`, container: '/downloads' }
    ],
    env: [...puid, { name: 'WEBUI_PORT', label: 'Web 端口', default: '8080', preset: true }],
    restart_policy: 'unless-stopped'
  },
  {
    type: 1,
    name: 'transmission',
    title: 'Transmission',
    note: '默认 Web 端口为 9091，下载目录为 /home/docker/downloads。',
    description: '轻量下载工具，适合 BT/PT 下载和长期运行。',
    logo: icon('transmission'),
    image: 'linuxserver/transmission:latest',
    categories: ['DownloadAutomation'],
    ports: ['9091:9091/tcp', '51413:51413/tcp', '51413:51413/udp'],
    volumes: [
      { bind: appdata('transmission', 'config'), container: '/config' },
      { bind: `${appRoot}/downloads`, container: '/downloads' },
      { bind: appdata('transmission', 'watch'), container: '/watch' }
    ],
    env: puid,
    restart_policy: 'unless-stopped'
  },
  {
    type: 1,
    name: 'aria2-pro',
    title: 'Aria2 Pro',
    note: '包含 Aria2 Pro 和 AriaNg，访问 6880 端口使用 Web 界面。RPC 密钥默认可在 compose 中修改。',
    description: '多协议下载工具，适合 HTTP、BT、磁力链接等下载任务。',
    logo: icon('aria2'),
    image: 'p3terx/aria2-pro:latest',
    categories: ['DownloadAutomation'],
    composePath: 'aria2-pro'
  },
  {
    type: 1,
    name: 'qinglong',
    title: '青龙面板',
    note: '默认端口为 5700，适合脚本任务和定时任务管理。',
    description: '定时任务和自动化脚本管理面板，适合集中管理脚本、依赖和执行日志。',
    logo: fallbackIcon,
    image: 'whyour/qinglong:latest',
    categories: ['DownloadAutomation'],
    ports: ['5700:5700/tcp'],
    volumes: [{ bind: appdata('qinglong', 'data'), container: '/ql/data' }],
    env: [tz],
    restart_policy: 'unless-stopped'
  },
  {
    type: 1,
    name: 'mysql',
    title: 'MySQL',
    note: '默认 root 密码为 ChangeMe123!，部署前建议修改。',
    description: '常用关系型数据库，适合网站、业务系统和开发测试环境。',
    logo: icon('mysql'),
    image: 'mysql:8.4',
    categories: ['Database'],
    ports: ['3306:3306/tcp'],
    volumes: [{ bind: appdata('mysql', 'data'), container: '/var/lib/mysql' }],
    env: [
      { name: 'MYSQL_ROOT_PASSWORD', label: 'Root 密码', default: 'ChangeMe123!', preset: true },
      { name: 'MYSQL_DATABASE', label: '默认数据库', default: 'app', preset: true },
      tz
    ],
    restart_policy: 'unless-stopped'
  },
  {
    type: 1,
    name: 'mariadb',
    title: 'MariaDB',
    note: '默认 root 密码为 ChangeMe123!，部署前建议修改。',
    description: 'MySQL 兼容数据库，适合网站和通用业务数据存储。',
    logo: icon('mariadb'),
    image: 'mariadb:11',
    categories: ['Database'],
    ports: ['3307:3306/tcp'],
    volumes: [{ bind: appdata('mariadb', 'data'), container: '/var/lib/mysql' }],
    env: [
      { name: 'MARIADB_ROOT_PASSWORD', label: 'Root 密码', default: 'ChangeMe123!', preset: true },
      { name: 'MARIADB_DATABASE', label: '默认数据库', default: 'app', preset: true },
      tz
    ],
    restart_policy: 'unless-stopped'
  },
  {
    type: 1,
    name: 'postgresql',
    title: 'PostgreSQL',
    note: '默认用户 postgres，默认密码 ChangeMe123!，部署前建议修改。',
    description: '功能完整的开源关系型数据库，适合业务系统、数据分析和开发环境。',
    logo: icon('postgres'),
    image: 'postgres:16',
    categories: ['Database'],
    ports: ['5432:5432/tcp'],
    volumes: [{ bind: appdata('postgresql', 'data'), container: '/var/lib/postgresql/data' }],
    env: [
      { name: 'POSTGRES_USER', label: '用户名', default: 'postgres', preset: true },
      { name: 'POSTGRES_PASSWORD', label: '密码', default: 'ChangeMe123!', preset: true },
      { name: 'POSTGRES_DB', label: '默认数据库', default: 'app', preset: true },
      tz
    ],
    restart_policy: 'unless-stopped'
  },
  {
    type: 1,
    name: 'redis',
    title: 'Redis',
    note: '默认未设置访问密码，生产环境建议安装后编辑 compose 增加 requirepass。',
    description: '高性能键值数据库，常用于缓存、队列和会话存储。',
    logo: icon('redis'),
    image: 'redis:7-alpine',
    categories: ['Database'],
    ports: ['6379:6379/tcp'],
    volumes: [{ bind: appdata('redis', 'data'), container: '/data' }],
    command: 'redis-server --appendonly yes',
    restart_policy: 'unless-stopped'
  },
  {
    type: 1,
    name: 'mongodb',
    title: 'MongoDB',
    note: '默认管理员账号 admin，默认密码 ChangeMe123!，部署前建议修改。',
    description: '文档数据库，适合 JSON 数据、开发测试和部分业务系统。',
    logo: icon('mongodb'),
    image: 'mongo:7',
    categories: ['Database'],
    ports: ['27017:27017/tcp'],
    volumes: [{ bind: appdata('mongodb', 'data'), container: '/data/db' }],
    env: [
      { name: 'MONGO_INITDB_ROOT_USERNAME', label: '管理员账号', default: 'admin', preset: true },
      { name: 'MONGO_INITDB_ROOT_PASSWORD', label: '管理员密码', default: 'ChangeMe123!', preset: true },
      tz
    ],
    restart_policy: 'unless-stopped'
  },
  {
    type: 1,
    name: 'phpmyadmin',
    title: 'phpMyAdmin',
    note: '默认允许手动输入数据库服务器地址，访问端口为 8084。',
    description: 'MySQL 和 MariaDB 的 Web 管理工具，适合查看、维护和导入导出数据。',
    logo: icon('phpmyadmin'),
    image: 'phpmyadmin:latest',
    categories: ['Database'],
    ports: ['8084:80/tcp'],
    env: [
      { name: 'PMA_ARBITRARY', label: '允许输入数据库地址', default: '1', preset: true },
      { name: 'UPLOAD_LIMIT', label: '上传限制', default: '256M', preset: true },
      tz
    ],
    restart_policy: 'unless-stopped'
  },
  {
    type: 1,
    name: 'adminer',
    title: 'Adminer',
    note: '默认端口为 8085。',
    description: '轻量数据库 Web 管理工具，支持 MySQL、PostgreSQL、SQLite、MongoDB 等多类数据库。',
    logo: icon('adminer'),
    image: 'adminer:latest',
    categories: ['Database'],
    ports: ['8085:8080/tcp'],
    env: [tz],
    restart_policy: 'unless-stopped'
  },
  {
    type: 1,
    name: 'uptime-kuma',
    title: 'Uptime Kuma',
    note: '默认端口为 3001，首次访问创建管理员账号。',
    description: '服务可用性监控工具，适合监控网站、接口、端口和内网服务。',
    logo: icon('uptime-kuma'),
    image: 'louislam/uptime-kuma:1',
    categories: ['OpsMonitoring'],
    ports: ['3001:3001/tcp'],
    volumes: [{ bind: appdata('uptime-kuma', 'data'), container: '/app/data' }],
    env: [tz],
    restart_policy: 'unless-stopped'
  },
  {
    type: 1,
    name: 'watchtower',
    title: 'Watchtower',
    note: '默认每天凌晨 4 点检查更新，并清理旧镜像。该应用会挂载 Docker Socket。',
    description: '容器自动更新工具，可定时检查镜像更新并重建容器。',
    logo: icon('watchtower'),
    image: 'containrrr/watchtower:latest',
    categories: ['OpsMonitoring'],
    volumes: [{ bind: '/var/run/docker.sock', container: '/var/run/docker.sock' }],
    env: [
      { name: 'WATCHTOWER_CLEANUP', label: '清理旧镜像', default: 'true', preset: true },
      { name: 'WATCHTOWER_SCHEDULE', label: '检查计划', default: '0 0 4 * * *', preset: true },
      tz
    ],
    restart_policy: 'unless-stopped'
  },
  {
    type: 1,
    name: 'dockge',
    title: 'Dockge',
    note: '默认端口为 5001，栈目录为 /home/docker/stacks。该应用会挂载 Docker Socket。',
    description: 'Compose 栈管理工具，适合集中管理多个 docker compose 项目。',
    logo: icon('dockge'),
    image: 'louislam/dockge:1',
    categories: ['OpsMonitoring'],
    ports: ['5001:5001/tcp'],
    volumes: [
      { bind: '/var/run/docker.sock', container: '/var/run/docker.sock' },
      { bind: appdata('dockge', 'data'), container: '/app/data' },
      { bind: `${appRoot}/stacks`, container: '/opt/stacks' }
    ],
    env: [
      { name: 'DOCKGE_STACKS_DIR', label: '栈目录', default: '/opt/stacks', preset: true },
      tz
    ],
    restart_policy: 'unless-stopped'
  },
  {
    type: 1,
    name: 'portainer',
    title: 'Portainer CE',
    note: '默认端口为 9000，HTTPS 端口为 9443。该应用会挂载 Docker Socket。',
    description: '经典容器管理面板，适合管理 Docker 环境、镜像、网络、卷和 Compose 栈。',
    logo: icon('portainer'),
    image: 'portainer/portainer-ce:latest',
    categories: ['OpsMonitoring'],
    ports: ['9000:9000/tcp', '9443:9443/tcp'],
    volumes: [
      { bind: '/var/run/docker.sock', container: '/var/run/docker.sock' },
      { bind: appdata('portainer', 'data'), container: '/data' }
    ],
    env: [tz],
    restart_policy: 'unless-stopped'
  },
  {
    type: 1,
    name: 'grafana',
    title: 'Grafana',
    note: '默认端口为 3002，容器内服务端口为 3000。',
    description: '可视化监控看板工具，适合展示指标、日志和告警数据。',
    logo: icon('grafana'),
    image: 'grafana/grafana-oss:latest',
    categories: ['OpsMonitoring'],
    ports: ['3002:3000/tcp'],
    volumes: [{ bind: appdata('grafana', 'data'), container: '/var/lib/grafana' }],
    env: [tz],
    restart_policy: 'unless-stopped'
  },
  {
    type: 1,
    name: 'prometheus',
    title: 'Prometheus',
    note: '默认端口为 9090，默认配置适合入门测试，生产环境建议挂载自定义 prometheus.yml。',
    description: '时序指标采集和监控系统，常与 Grafana 搭配使用。',
    logo: icon('prometheus'),
    image: 'prom/prometheus:latest',
    categories: ['OpsMonitoring'],
    ports: ['9090:9090/tcp'],
    volumes: [{ bind: appdata('prometheus', 'data'), container: '/prometheus' }],
    env: [tz],
    restart_policy: 'unless-stopped'
  },
  {
    type: 1,
    name: 'jellyfin',
    title: 'Jellyfin',
    note: '默认端口为 8096，媒体目录为 /home/docker/media。',
    description: '开源影音媒体服务器，适合家庭影视库、音乐库和多端播放。',
    logo: icon('jellyfin'),
    image: 'jellyfin/jellyfin:latest',
    categories: ['MediaHome'],
    ports: ['8096:8096/tcp'],
    volumes: [
      { bind: appdata('jellyfin', 'config'), container: '/config' },
      { bind: appdata('jellyfin', 'cache'), container: '/cache' },
      { bind: `${appRoot}/media`, container: '/media' }
    ],
    env: [tz],
    restart_policy: 'unless-stopped'
  },
  {
    type: 1,
    name: 'emby',
    title: 'Emby',
    note: '默认端口为 8097，容器内服务端口为 8096，媒体目录为 /home/docker/media。',
    description: '影音媒体服务器，适合家庭影视管理和多设备播放。',
    logo: icon('emby'),
    image: 'emby/embyserver:latest',
    categories: ['MediaHome'],
    ports: ['8097:8096/tcp'],
    volumes: [
      { bind: appdata('emby', 'config'), container: '/config' },
      { bind: `${appRoot}/media`, container: '/mnt/share1' }
    ],
    env: [
      { name: 'UID', label: 'UID', default: '1000', preset: true },
      { name: 'GID', label: 'GID', default: '1000', preset: true },
      { name: 'GIDLIST', label: '附加组', default: '1000', preset: true },
      tz
    ],
    restart_policy: 'unless-stopped'
  },
  {
    type: 1,
    name: 'navidrome',
    title: 'Navidrome',
    note: '默认端口为 4533，音乐目录为 /home/docker/music。',
    description: '轻量音乐服务器，适合个人音乐库和 Subsonic 兼容客户端。',
    logo: icon('navidrome'),
    image: 'deluan/navidrome:latest',
    categories: ['MediaHome'],
    ports: ['4533:4533/tcp'],
    volumes: [
      { bind: appdata('navidrome', 'data'), container: '/data' },
      { bind: `${appRoot}/music`, container: '/music', readonly: true }
    ],
    env: [
      { name: 'ND_SCANSCHEDULE', label: '扫描周期', default: '1h', preset: true },
      { name: 'ND_LOGLEVEL', label: '日志级别', default: 'info', preset: true },
      tz
    ],
    restart_policy: 'unless-stopped'
  },
  {
    type: 1,
    name: 'moviepilot',
    title: 'MoviePilot',
    note: '默认端口为 3003，媒体和下载目录可在安装前按服务器实际路径调整。',
    description: '影音自动化管理工具，适合影视订阅、整理和媒体库联动场景。',
    logo: fallbackIcon,
    image: 'jxxghp/moviepilot-v2:latest',
    categories: ['MediaHome'],
    ports: ['3003:3000/tcp'],
    volumes: [
      { bind: appdata('moviepilot', 'config'), container: '/config' },
      { bind: `${appRoot}/media`, container: '/media' },
      { bind: `${appRoot}/downloads`, container: '/downloads' }
    ],
    env: [
      { name: 'NGINX_PORT', label: 'Web 端口', default: '3000', preset: true },
      { name: 'PORT', label: 'API 端口', default: '3001', preset: true },
      { name: 'PUID', label: 'PUID', default: '1000', preset: true },
      { name: 'PGID', label: 'PGID', default: '1000', preset: true },
      { name: 'UMASK', label: 'UMASK', default: '000', preset: true },
      tz
    ],
    restart_policy: 'unless-stopped'
  }
];

const composeTemplates = {
  wordpress: `version: '3.8'
services:
  wordpress:
    image: wordpress:latest
    container_name: wordpress
    restart: unless-stopped
    ports:
      - "8088:80"
    environment:
      WORDPRESS_DB_HOST: wordpress-db:3306
      WORDPRESS_DB_USER: wordpress
      WORDPRESS_DB_PASSWORD: ChangeMe123!
      WORDPRESS_DB_NAME: wordpress
      TZ: Asia/Shanghai
    volumes:
      - /home/docker/wordpress/html:/var/www/html
    depends_on:
      - wordpress-db
  wordpress-db:
    image: mariadb:11
    container_name: wordpress-db
    restart: unless-stopped
    environment:
      MARIADB_DATABASE: wordpress
      MARIADB_USER: wordpress
      MARIADB_PASSWORD: ChangeMe123!
      MARIADB_ROOT_PASSWORD: ChangeMeRoot123!
      TZ: Asia/Shanghai
    volumes:
      - /home/docker/wordpress/db:/var/lib/mysql
`,
  typecho: `version: '3.8'
services:
  typecho:
    image: joyqi/typecho:nightly-php8.2-apache
    container_name: typecho
    restart: unless-stopped
    ports:
      - "8089:80"
    environment:
      TZ: Asia/Shanghai
    volumes:
      - /home/docker/typecho/html:/app/usr
    depends_on:
      - typecho-db
  typecho-db:
    image: mysql:8.4
    container_name: typecho-db
    restart: unless-stopped
    environment:
      MYSQL_DATABASE: typecho
      MYSQL_USER: typecho
      MYSQL_PASSWORD: ChangeMe123!
      MYSQL_ROOT_PASSWORD: ChangeMeRoot123!
      TZ: Asia/Shanghai
    volumes:
      - /home/docker/typecho/db:/var/lib/mysql
`,
  nextcloud: `version: '3.8'
services:
  nextcloud:
    image: nextcloud:latest
    container_name: nextcloud
    restart: unless-stopped
    ports:
      - "8091:80"
    environment:
      MYSQL_HOST: nextcloud-db
      MYSQL_DATABASE: nextcloud
      MYSQL_USER: nextcloud
      MYSQL_PASSWORD: ChangeMe123!
      TZ: Asia/Shanghai
    volumes:
      - /home/docker/nextcloud/html:/var/www/html
    depends_on:
      - nextcloud-db
  nextcloud-db:
    image: mariadb:11
    container_name: nextcloud-db
    restart: unless-stopped
    command: --transaction-isolation=READ-COMMITTED --binlog-format=ROW
    environment:
      MARIADB_DATABASE: nextcloud
      MARIADB_USER: nextcloud
      MARIADB_PASSWORD: ChangeMe123!
      MARIADB_ROOT_PASSWORD: ChangeMeRoot123!
      TZ: Asia/Shanghai
    volumes:
      - /home/docker/nextcloud/db:/var/lib/mysql
`,
  'aria2-pro': `version: '3.8'
services:
  aria2-pro:
    image: p3terx/aria2-pro:latest
    container_name: aria2-pro
    restart: unless-stopped
    ports:
      - "6800:6800"
      - "6888:6888"
      - "6888:6888/udp"
    environment:
      PUID: 1000
      PGID: 1000
      UMASK_SET: "022"
      RPC_SECRET: ChangeMe123!
      RPC_PORT: 6800
      LISTEN_PORT: 6888
      DISK_CACHE: 64M
      IPV6_MODE: "false"
      UPDATE_TRACKERS: "true"
      CUSTOM_TRACKER_URL: ""
      TZ: Asia/Shanghai
    volumes:
      - /home/docker/aria2-pro/config:/config
      - /home/docker/downloads:/downloads
  ariang:
    image: p3terx/ariang:latest
    container_name: ariang
    restart: unless-stopped
    ports:
      - "6880:6880"
    depends_on:
      - aria2-pro
`
};

for (const [name, content] of Object.entries(composeTemplates)) {
  const dir = path.join('templates', 'compose', name);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'compose.yaml'), content, 'utf8');
}

fs.writeFileSync(
  path.join('templates', 'json', 'default.json'),
  `${JSON.stringify({ version: '2', templates: apps }, null, 2)}\n`,
  'utf8'
);
