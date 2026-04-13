<div class="card">
    <h2>欢迎回来, <%= user %>! 👋</h2>
    <p>你正在查看受 JWT 保护的页面。</p>
    <p>在这个页面上，Fastify 通过 cookie 获取了 token，并使用 jose 进行了极速验证。</p>
    
    <button hx-post="/logout" style="background: #dc3545;">退出登录</button>
</div>