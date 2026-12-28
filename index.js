(() => {
  const base = 'https://memory-sync-preview--float10310123.netlify.app/.netlify/functions/shared-memory';
  const panel = document.createElement('details');
  panel.style.cssText = 'position:fixed;left:8px;top:20%;z-index:9999;background:#222;color:#fff;padding:8px;max-width:85vw';
  panel.innerHTML = '<summary>柏宝书同步测试</summary><p>只上传固定假剧情；摘要预览只在本机显示。</p><label>同步令牌 <input type="password" autocomplete="off"></label><button type="button">测试 APK 连接</button><p role="status"></p>';
  const input = panel.querySelector('input');
  const button = panel.querySelector('button');
  const status = panel.querySelector('[role=status]');
  const preview = document.createElement('textarea');
  preview.readOnly = true;
  preview.hidden = true;
  preview.style.cssText = 'display:none;width:95%;height:6em';
  const read = document.createElement('button');
  read.type = 'button';
  read.textContent = '预览当前柏宝书摘要（不上传）';
  read.onclick = () => {
    try {
      const history = globalThis.STBaiBaiBook?.getHistory?.();
      preview.value = typeof history?.text === 'string' ? history.text : '';
      preview.hidden = !preview.value;
      preview.style.display = preview.value ? 'block' : 'none';
      status.textContent = preview.value ? '已在本机读到摘要，未上传。' : '没读到摘要，请打开一段已有摘要的对话。';
    } catch { status.textContent = '读取失败，未上传。'; }
  };
  panel.append(read, preview);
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
