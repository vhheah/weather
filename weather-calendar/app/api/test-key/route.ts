import { NextRequest, NextResponse } from 'next/server';

const LEGACY_HOSTS = [
  { host: 'https://api.qweather.com', label: '旧版公共（api.qweather.com）' },
  { host: 'https://devapi.qweather.com', label: '旧版开发版（devapi.qweather.com）' },
];

function normalizeHost(host: string): string {
  let h = host.trim();
  if (!h.startsWith('http://') && !h.startsWith('https://')) {
    h = `https://${h}`;
  }
  return h.replace(/\/+$/, '');
}

export async function GET(request: NextRequest) {
  const key = request.nextUrl.searchParams.get('key') || '';
  const apiHost = request.nextUrl.searchParams.get('host') || '';
  const city = request.nextUrl.searchParams.get('city') || '西安';
  const debug = request.nextUrl.searchParams.get('debug') === '1';

  if (!key) {
    if (debug) {
      return NextResponse.json({ error: '请先输入 API Key' });
    }
    return new NextResponse(resultPage('❌ 错误', '请先输入 API Key', 'error'), {
      headers: { 'Content-Type': 'text/html; charset=utf-8' },
    });
  }

  const cityMap: Record<string, string> = {
    '西安': '101110101', '北京': '101010100', '上海': '101020100',
    '广州': '101280101', '深圳': '101280601', '杭州': '101210101',
    '成都': '101270101', '武汉': '101200101', '南京': '101190101',
    '重庆': '101040100',
  };

  const locationId = cityMap[city] || '101110101';

  const hostsToTry: { host: string; label: string }[] = [];
  if (apiHost.trim()) {
    hostsToTry.push({ host: normalizeHost(apiHost), label: `自定义 Host（${apiHost.trim()}）` });
  }
  hostsToTry.push(...LEGACY_HOSTS);

  if (debug) {
    const results = [];
    for (const { host, label } of hostsToTry) {
      const url = `${host}/v7/weather/3d?location=${locationId}`;
      try {
        const res = await fetch(url, {
          headers: { 'Accept': 'application/json', 'X-QW-Api-Key': key },
          signal: AbortSignal.timeout(10000),
        });
        const text = await res.text();
        let body;
        try { body = JSON.parse(text); } catch { body = text; }
        results.push({ host, label, httpStatus: res.status, apiCode: body?.code || null, body });
      } catch (err) {
        results.push({ host, label, error: err instanceof Error ? err.message : String(err) });
      }
    }
    return NextResponse.json({
      keyLength: key.length, keyPrefix: key.substring(0, 8) + '...', apiHost: apiHost || '(未提供)',
      city, locationId, authMethod: 'X-QW-Api-Key header', results,
    }, { status: 200 });
  }

  let lastError = '';

  for (let i = 0; i < hostsToTry.length; i++) {
    const { host, label } = hostsToTry[i];
    const isLast = i === hostsToTry.length - 1;

    try {
      const url = `${host}/v7/weather/3d?location=${locationId}`;
      const res = await fetch(url, {
        headers: { 'Accept': 'application/json', 'X-QW-Api-Key': key },
        signal: AbortSignal.timeout(10000),
      });

      let data;
      try {
        const text = await res.text();
        data = JSON.parse(text);
      } catch {
        if (!isLast) continue;
        return new NextResponse(resultPage('❌ 测试失败', '和风天气 API 返回了无法解析的响应，请检查 API Key 格式是否正确', 'error'), {
          headers: { 'Content-Type': 'text/html; charset=utf-8' },
        });
      }

      const isInvalidHost = data?.error?.title === 'Invalid Host' || data?.error?.type?.includes('invalid-host');

      if (isInvalidHost) {
        if (!isLast) continue;
        return new NextResponse(resultPage(
          '⚠️ 需要填写 API Host',
          `您的 API Key 属于和风天气新版 API，\n新版 API 不支持公共域名（api.qweather.com），\n必须使用您的专属 API Host 才能访问。\n\n🔧 解决方法：\n\n1. 打开 console.qweather.com\n2. 点击左侧菜单「设置」\n3. 找到「API Host」，复制您的专属地址\n   （格式如：ab1cd2ef3g.apigw.qweatherapi.com）\n4. 返回本页面，粘贴到「API Host」输入框\n5. 重新点击「测试连接」`,
          'warning'
        ), {
          headers: { 'Content-Type': 'text/html; charset=utf-8' },
        });
      }

      if (!res.ok && res.status !== 200) {
        if (!isLast && (res.status === 401 || res.status === 403)) continue;
        const httpErrors: Record<number, string> = {
          401: 'API Key 无效或已过期，请检查是否正确',
          403: '没有访问权限，请检查 API Key 和 API Host 是否匹配',
          404: '接口不存在',
          429: '请求过于频繁，请稍后重试',
        };
        const msg = httpErrors[res.status] || `HTTP 请求失败 (状态码: ${res.status})`;
        return new NextResponse(resultPage('❌ 测试失败', msg, 'error'), {
          headers: { 'Content-Type': 'text/html; charset=utf-8' },
        });
      }

      if (data.code === '200') {
        const days = data.daily?.length || 0;
        let weatherInfo = `成功获取 ${city} 未来 ${days} 天天气：\n\n`;
        for (const d of data.daily || []) {
          weatherInfo += `📅 ${d.fxDate}  ${d.textDay}  ${d.tempMin}°~${d.tempMax}°\n`;
        }
        weatherInfo += `\n🔗 使用域名：${label}`;
        return new NextResponse(resultPage('✅ API Key 有效！', weatherInfo, 'success'), {
          headers: { 'Content-Type': 'text/html; charset=utf-8' },
        });
      }

      if (!isLast && (data.code === '401' || data.code === '403')) continue;

      const errorMessages: Record<string, string> = {
        '400': '请求参数错误', '401': 'API Key 无效，请检查是否正确',
        '402': '接口超出访问次数限制', '403': '没有访问权限，请检查 API Key 和 API Host 是否匹配',
        '404': '查询的数据不存在', '429': '请求过于频繁，请稍后重试',
        '500': '和风天气服务器内部错误，请稍后重试',
      };
      const code = data.code || '未知';
      const msg = errorMessages[code] || `和风天气返回错误码: ${code}`;
      return new NextResponse(resultPage('❌ 测试失败', msg, 'error'), {
        headers: { 'Content-Type': 'text/html; charset=utf-8' },
      });
    } catch (err) {
      if (!isLast) continue;
      const msg = err instanceof Error ? err.message : '未知错误';
      return new NextResponse(resultPage('❌ 网络错误', `请求和风天气 API 失败: ${msg}\n\n可能原因：网络连接问题或和风天气服务暂不可用`, 'error'), {
        headers: { 'Content-Type': 'text/html; charset=utf-8' },
      });
    }
  }

  return new NextResponse(resultPage('❌ 测试失败', '所有 API 域名均不可用，请稍后重试', 'error'), {
    headers: { 'Content-Type': 'text/html; charset=utf-8' },
  });
}

function resultPage(title: string, message: string, type: 'success' | 'error' | 'warning') {
  const colors = {
    success: { bg: '#f0fdf4', border: '#86efac', text: '#166534' },
    error: { bg: '#fef2f2', border: '#fca5a5', text: '#991b1b' },
    warning: { bg: '#fffbeb', border: '#fcd34d', text: '#92400e' },
  };
  const { bg: bgColor, border: borderColor, text: textColor } = colors[type];

  return `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>API Key 测试结果</title></head>
<body style="margin:0;padding:40px 20px;font-family:-apple-system,BlinkMacSystemFont,sans-serif;background:#f9fafb;display:flex;align-items:center;justify-content:center;min-height:100vh;">
<div style="max-width:480px;width:100%;background:${bgColor};border:2px solid ${borderColor};border-radius:16px;padding:32px;text-align:center;">
  <h1 style="font-size:24px;color:${textColor};margin:0 0 16px;">${title}</h1>
  <pre style="font-size:14px;color:${textColor};margin:0 0 24px;white-space:pre-wrap;text-align:left;line-height:1.6;">${message}</pre>
  <a href="/" style="display:inline-block;padding:12px 32px;background:#3b82f6;color:white;border-radius:12px;text-decoration:none;font-weight:600;">← 返回配置页面</a>
</div>
</body>
</html>`;
}
