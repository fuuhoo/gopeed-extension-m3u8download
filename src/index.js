/******************************************************************
 *  Gopeed 插件 – master + playlist 合并
 *  media：单文件夹（含 index.m3u8 + ts）
 *  master：每档清晰度一个文件夹（含 index.m3u8 + ts）
 * 测试视频: http://playertest.longtailvideo.com/adaptive/bipbop/gear4/prog_index.m3u8
 * https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8


 ******************************************************************/
gopeed.events.onResolve(async (ctx) => {
  const {
    req: { url: rawUrl },
  } = ctx;
  try {
    const base = new URL(rawUrl);
    const masterName = getBaseName(base); // 外层 master 文件名

    /* 1. 拉取索引 */
    const resp = await fetch(rawUrl, {
      headers: { 'User-Agent': gopeed.settings.ua },
    });
    if (!resp.ok) throw new Error(`fetch m3u8 failed: ${resp.status}`);
    const m3u8Text = await resp.text();

    const files = [];

    /* 2. master playlist → 每档清晰度一个文件夹 */
    if (m3u8Text.includes('#EXT-X-STREAM-INF:')) {
      const variants = parseMasterM3U8(m3u8Text, base);

      for (const v of variants) {
        /* 拉取子 playlist */
        const subResp = await fetch(v.url, {
          headers: { 'User-Agent': gopeed.settings.ua },
        });
        if (!subResp.ok) continue;
        const subText = await subResp.text();
        // gopeed.logger.debug('subText', subText);
        const segments = parseM3U8(subText, new URL(v.url));

        const dir = safeFileName(`${masterName}-${v.name}`); // 清晰度目录

        /* 2.1 子 playlist 重命名为 index.m3u8 放入同一目录 */
        files.push({
          path: dir,
          name: 'index.m3u8',
          req: { url: v.url },
        });

        /* 2.2 该清晰度下的所有 ts / key */
        segments.forEach((seg) => {
          gopeed.logger.debug('seg==00000000000000000000000=>', "url:",seg.url,"path:",seg.path, "fileName:",seg.name);
          files.push({
            path: dir + "/"+seg.path,
            name: seg.name,
            req: { url: seg.url },
          });
        });
      }
    } else {
      /* 3. media playlist → 单文件夹 */
      const segments = parseM3U8(m3u8Text, base);
      const dir = safeFileName(masterName);

      files.push({
        path: dir,
        name: 'index.m3u8',
        req: { url: rawUrl },
      });

      segments.forEach((seg) => {
        files.push({
          path: dir + "/"+seg.path,
          name: safeFileName(seg.name),
          req: { url: seg.url },
        });
      });
    }

    // files.forEach((f) => gopeed.logger.debug(`[M3U8] file ==> ${f.path};;;;;;;;;;;;;;${f.name}`));
    ctx.res = { name: safeFileName(masterName), files };
  } catch (e) {
    gopeed.logger.error(`[M3U8] ${e.message}`);
    throw e;
  }
});

/* ---------- 工具 ---------- */
function getBaseName(urlObj) {
  return (
    urlObj.pathname
      .split('/')
      .pop()
      .replace(/\.m3u8$/i, '')
      .split('?')[0] || 'index'
  );
}
function safeFileName(str) {
  return str
    .replace(/[\/\\?*|"<>:`]/g, '_')
    .replace(/^\.+/, '')
    .trim();
}

/**
 * 解析 media playlist，返回 [{url, path, name}, ...]
 * path 为目录，name 为纯文件名
 */
function parseM3U8(text, base) {
  const lines = text.split(/\r?\n/), result = [];

  for (const l of lines) {
    const line = l.trim();

    /* 1. 密钥行 */
    if (line.startsWith('#EXT-X-KEY:')) {
      const m = line.match(/URI="([^"]+)"/);
      if (m) {
        const keyUrl   = new URL(m[1], base).href;
        const keyPath  = keyUrl.substring(keyUrl.indexOf(base.pathname) + base.pathname.lastIndexOf('/') + 1, keyUrl.lastIndexOf('/'));
        const keyName  = keyUrl.substring(keyUrl.lastIndexOf('/') + 1).split('?')[0];
        result.push({
          url:  keyUrl,
          path: safeFileName(keyPath),
          name: safeFileName(keyName),
        });
      }
      continue;
    }

    /* 2. 跳过空行或标签 */
    if (!line || line.startsWith('#')) continue;
    if (!line.includes('.ts')) continue;

    /* 3. 处理 ts 路径 */
    const absUrl  = new URL(line, base).href;
    const relPath = line.split('?')[0];                      // 去掉参数
    const lastSlash = relPath.lastIndexOf('/');
    const dirPart   = lastSlash >= 0 ? relPath.substring(0, lastSlash) : '';
    const filePart  = relPath.substring(lastSlash + 1);

    result.push({
      url:  absUrl,
      path: safeFileName(dirPart),   // 目录部分
      name: safeFileName(filePart),  // 纯文件名
    });
  }
  return result;
}

/** 解析 master playlist */
function parseMasterM3U8(text, base) {
  const lines = text.split(/\r?\n/),
    list = [];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line.startsWith('#EXT-X-STREAM-INF:')) continue;
    const attr = {};
    line.split(/[,\s]/).forEach((kv) => {
      const [k, v] = kv.split('=');
      if (v) attr[k] = v.replace(/"/g, '');
    });
    const resolution = attr.RESOLUTION || '';
    const bandwidth = Number(attr.BANDWIDTH) || 0;
    const name = attr.NAME || resolution || String(bandwidth);
    const url = new URL(lines[++i], base).href;
    list.push({ name, bandwidth, resolution, url });
  }
  return list;
}

gopeed.events.onDone(() => {
  gopeed.logger.debug('[M3U8] task done');
});
