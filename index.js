(() => {
  const base = 'https://memory-sync-preview--float10310123.netlify.app/.netlify/functions/shared-memory';
  const panel = document.createElement('details');
  panel.style.cssText = 'position:fixed;left:8px;top:20%;z-index:9999;background:#222;color:#fff;padding:8px;max-width:85vw';
  panel.innerHTML = '<summary>柏宝书同步测试</summary><p>只上传固定假剧情，不读取或上传真实聊天。</p><label>同步令牌 <input type="password" autocomplete="off"></label><button type="button">测试 APK 连接</button><p role="status"></p>';
  const input = panel.querySelector('input');
  const button = panel.querySelector('button');
  const status = panel.querySelector('[role=status]');
  button.onclick = async () => {
    const token = input.value.trim();
    if (token.length < 32) { status.textContent = '请填写原来的同步令牌'; return; }
    input.value = '';
    button.disabled = true;
    status.textContent = '连接中…';
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const url = `${base}?story=apk-demo&source=tavern`;
      const text = '这是一条由酒馆 APK 上传的测试记忆。';
      const request = options => fetch(url, { ...options, redirect: 'error', cache: 'no-store', credentials: 'omit', signal: AbortSignal.timeout(10000) });
      const put = await request({ method:'PUT', headers:{ ...headers, 'Content-Type':'application/json' }, body:JSON.stringify({text}) });
      if (!put.ok) { status.textContent = `上传失败（${put.status}）`; return; }
      const get = await request({headers});
      status.textContent = get.ok && (await get.json()).memory?.text === text ? '成功：APK 上传并读回了假记忆。' : `读回失败（${get.status}）`;
    } catch { status.textContent = '连接失败：可能被 Netlify 私有访问、跨域或 APK 网络策略拦截。'; }
    finally { button.disabled = false; }
  };
  document.body.append(panel);
})();
