import express from 'express';
import session from 'express-session';
import memorystore from 'memorystore';
import ejs from 'ejs';
import Docker from 'dockerode';
import { createServer } from 'http';
import { router } from './router/index.js';
import { sequelize } from './database/models.js';
import { attachTerminalServer } from './utils/terminal.js';

export const docker = new Docker();

// 会话配置，内存存储，24 小时清理一次过期会话
const MemoryStore = memorystore(session);
const sessionMiddleware = session({
    store: new MemoryStore({ checkPeriod: 86400000 }),
    secret: process.env.SECRET || "keyboard cat",
    resave: false,
    saveUninitialized: false,
    cookie:{
        secure: false,
        httpOnly: false,
        maxAge: 3600000 * 8 // 8 小时
    }
});

const app = express();
const PORT = process.env.PORT || 8000;
app.set('view engine', 'html');
app.engine('html', ejs.renderFile);
app.use('/vendor/@xterm/xterm', express.static('node_modules/@xterm/xterm'));
app.use('/vendor/@xterm/addon-fit', express.static('node_modules/@xterm/addon-fit'));
app.use([
    express.static('public'),
    express.urlencoded({ extended: true }),
    sessionMiddleware,
    router
]);

const server = createServer(app);
attachTerminalServer(server, sessionMiddleware);

server.listen(PORT, async () => {
    async function init() {
        try { await sequelize.authenticate().then(
            () => { console.log('数据库连接: ✔️') }); }
            catch { console.log('数据库连接: ❌'); }
        try { await sequelize.sync().then(
            () => { console.log('模型同步: ✔️') }); }
            catch { console.log('模型同步: ❌'); } }
        await init().then(() => {
            console.log(`服务已启动: http://localhost:${PORT}`);
    });
});
