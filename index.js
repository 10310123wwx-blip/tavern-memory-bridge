(() => {
  const base = 'https://memory-sync-preview--float10310123.netlify.app/.netlify/functions/shared-memory';
  const panel = document.createElement('details');
  panel.style.cssText = 'position:fixed;left:8px;top:20%;z-index:9999;background:#222;color:#fff;padding:8px;max-width:85vw';
  panel.innerHTML = '<summary>柏宝书同步测试</summary><p>连接测试只发假剧情；真实摘要仅在你点上传并确认后发送。</p><label>同步令牌 <input type="password" autocomplete="off"></label><button type="button">测试 APK 连接</button><p role="status"></p>';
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
  const story = document.createElement('input');
  story.placeholder = '自取剧情编号，如 story-1';
  story.setAttribute('aria-label', '剧情编号');
  const upload = document.createElement('button');
  upload.type = 'button';
  upload.textContent = '上传当前柏宝书摘要';
  upload.onclick = async () => {
    const token = input.value.trim(), id = story.value.trim();
    if (token.length < 32 || !/^[a-z0-9_-]{1,64}$/.test(id) || ['demo','apk-demo'].includes(id)) {
      status.textContent = '请填同步令牌和新的剧情编号（小写字母、数字、横线或下划线）。'; return;
    }
    try {
      const text = globalThis.STBaiBaiBook?.getHistory?.()?.text;
      if (typeof text !== 'string' || !text.trim()) { status.textContent = '当前对话没有可上传的摘要。'; return; }
      const body = JSON.stringify({ text });
      if (new TextEncoder().encode(body).length > 65536) { status.textContent = '摘要超过 64 KB，未上传。'; return; }
      if (!window.confirm(`把当前对话的柏宝书摘要上传到你的小手机测试站点？这会替换编号 ${id} 下原有的酒馆摘要。`)) return;
      input.value = '';
      upload.disabled = true;
      status.textContent = '上传中…';
      const query = new URLSearchParams({ story: id, source: 'tavern' });
      const response = await fetch(`${base}?${query}`, { method: 'PUT', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, body, credentials: 'omit', redirect: 'error', cache: 'no-store', signal: AbortSignal.timeout(10000) });
      status.textContent = response.ok ? `已上传摘要。小手机绑定时请填编号 ${id}。` : `上传失败（${response.status}）。`;
    } catch { status.textContent = '上传结果未确认，请检查网络或在小手机端读回确认。'; }
    finally { upload.disabled = false; }
  };
  const pull = document.createElement('button');
  pull.type = 'button';
  pull.textContent = '读取小手机测试记忆';
  pull.onclick = async () => {
    const token = input.value.trim(), id = story.value.trim();
    if (token.length < 32 || !/^[a-z0-9_-]{1,64}$/.test(id)) {
      status.textContent = '请填写同步令牌和剧情编号。'; return;
    }
    pull.disabled = true;
    preview.value = '';
    preview.hidden = true;
    preview.style.display = 'none';
    status.textContent = '读取中…';
    try {
      const query = new URLSearchParams({ story: id, source: 'phone' });
      const response = await fetch(`${base}?${query}`, { headers: { Authorization: `Bearer ${token}` }, credentials: 'omit', redirect: 'error', cache: 'no-store', signal: AbortSignal.timeout(10000) });
      if (!response.ok) { status.textContent = `读取失败（${response.status}）。`; return; }
      const data = await response.json();
      if (typeof data.memory?.text !== 'string' || !data.memory.text.trim()) { status.textContent = '这个编号还没有小手机记忆。'; return; }
      preview.value = data.memory.text;
      preview.hidden = false;
      preview.style.display = 'block';
      status.textContent = '已读到小手机记忆，仅预览，未写入聊天或柏宝书。';
    } catch { status.textContent = '连接失败，未更改记忆。'; }
    finally { pull.disabled = false; }
  };
  panel.append(read, preview, story, upload, pull);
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
