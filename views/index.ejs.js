<div class="card" id="login-form-container">
    <h2>系统登录</h2>
    
    <% if (typeof error !== 'undefined' && error) { %>
        <div class="error">⚠️ <%= error %></div>
    <% } %>

    <form hx-post="/login" hx-target="#login-form-container" hx-swap="outerHTML">
        <label>用户名 (输入 admin)</label>
        <input type="text" name="username" required>
        
        <label>密码 (输入 123456)</label>
        <input type="password" name="password" required>
        
        <button type="submit">登录 (无刷新提交)</button>
    </form>
</div>