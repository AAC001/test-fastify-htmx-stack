import Fastify from 'fastify';
import fastifyView from '@fastify/view';
import fastifyCookie from '@fastify/cookie';
import fastifyFormbody from '@fastify/formbody';
import ejs from 'ejs';
import { z } from 'zod';
import * as jose from 'jose';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// 1. 解决 ESM 环境下的 __dirname 问题
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const fastify = Fastify({ 
  logger: true // 开启日志以便排查问题
});

// 2. 注册官方插件 (请确保已运行 npm install 安装最新版)
fastify.register(fastifyFormbody);
fastify.register(fastifyCookie);
fastify.register(fastifyView, {
  engine: { ejs },
  // 使用 path.join 确保路径绝对正确
  root: path.join(__dirname, 'views'),
  layout: false // 我们手动在路由中控制 layout
});

// 3. JWT 安全设置 (jose)
const JWT_SECRET = new TextEncoder().encode('your-super-secret-key-32-chars-min!!!');

// 4. 数据验证 (Zod)
const loginSchema = z.object({
  username: z.string().min(3, "用户名至少需要3个字符"),
  password: z.string().min(6, "密码至少需要6个字符")
});

// --- 路由定义 ---

// 首页：登录界面
fastify.get('/', async (request, reply) => {
  return reply.view('layout.ejs', { 
    bodyTemplate: 'index.ejs', 
    error: null 
  });
});

// 处理登录 (HTMX 异步请求)
fastify.post('/login', async (request, reply) => {
  try {
    // Zod 验证
    const { username, password } = loginSchema.parse(request.body);

    // 简单模拟验证
    if (username === 'admin' && password === '123456') {
      // 签发 JWT
      const jwt = await new jose.SignJWT({ user: username })
        .setProtectedHeader({ alg: 'HS256' })
        .setIssuedAt()
        .setExpirationTime('2h')
        .sign(JWT_SECRET);

      // 设置 Cookie 并利用 HTMX 头进行页面跳转
      return reply
        .setCookie('token', jwt, { httpOnly: true, path: '/', sameSite: 'lax' })
        .header('HX-Redirect', '/dashboard') 
        .send('验证通过');
    } else {
      throw new Error("用户名或密码错误");
    }
  } catch (err) {
    let errorMessage = err.message;
    if (err instanceof z.ZodError) {
      errorMessage = err.errors[0].message;
    }
    // 注意：HTMX 请求时，我们只返回 index.ejs 片段，不带 layout
    return reply.view('index.ejs', { error: errorMessage });
  }
});

// 仪表盘 (受保护页面)
fastify.get('/dashboard', async (request, reply) => {
  const token = request.cookies.token;
  
  if (!token) return reply.redirect('/');

  try {
    const { payload } = await jose.jwtVerify(token, JWT_SECRET);
    return reply.view('layout.ejs', { 
      bodyTemplate: 'dashboard.ejs', 
      user: payload.user 
    });
  } catch (err) {
    reply.clearCookie('token');
    return reply.redirect('/');
  }
});

// 退出登录
fastify.post('/logout', async (request, reply) => {
  reply.clearCookie('token');
  return reply.header('HX-Redirect', '/').send();
});

// 启动服务器
const start = async () => {
  try {
    // 监听所有地址，方便在某些环境下访问
    await fastify.listen({ port: 3000, host: '0.0.0.0' });
    console.log('\n🚀 服务器启动成功！');
    console.log('🔗 访问地址: http://localhost:3000');
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

start();