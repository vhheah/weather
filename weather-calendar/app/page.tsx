'use client';

import { useState } from 'react';
import {
  Calendar,
  Cloud,
  Copy,
  Check,
  ChevronDown,
  ExternalLink,
  Sun,
  CloudRain,
  Snowflake,
  Wind,
  Smartphone,
  Info,
} from 'lucide-react';

const SUPPORTED_CITIES = [
  '西安', '北京', '上海', '广州', '深圳',
  '杭州', '成都', '武汉', '南京', '重庆',
];

const WEATHER_PREVIEW = [
  { date: '今天', emoji: '☀️', text: '晴', temp: '5°~12°' },
  { date: '明天', emoji: '⛅', text: '多云', temp: '3°~10°' },
  { date: '后天', emoji: '🌧️', text: '小雨', temp: '2°~8°' },
  { date: '周四', emoji: '☁️', text: '阴', temp: '4°~9°' },
  { date: '周五', emoji: '☀️', text: '晴', temp: '6°~14°' },
  { date: '周六', emoji: '🌤️', text: '多云转晴', temp: '5°~13°' },
  { date: '周日', emoji: '☀️', text: '晴', temp: '7°~15°' },
];

export default function Home() {
  const [city, setCity] = useState('西安');
  const [apiKey, setApiKey] = useState('');
  const [apiHost, setApiHost] = useState('');
  const [copied, setCopied] = useState(false);
  const [showCityDropdown, setShowCityDropdown] = useState(false);

  const getSubscriptionUrl = () => {
    if (typeof window === 'undefined') return '';
    let url = `${window.location.origin}/api/weather-calendar?city=${encodeURIComponent(city)}`;
    if (apiKey.trim()) url += `&key=${encodeURIComponent(apiKey.trim())}`;
    if (apiHost.trim()) url += `&host=${encodeURIComponent(apiHost.trim())}`;
    return url;
  };

  const getWebcalUrl = () => {
    return getSubscriptionUrl().replace(/^https?:\/\//, 'webcal://');
  };

  const getTestUrl = () => {
    let url = `/api/test-key?key=${encodeURIComponent(apiKey.trim())}&city=${encodeURIComponent(city)}`;
    if (apiHost.trim()) url += `&host=${encodeURIComponent(apiHost.trim())}`;
    return url;
  };

  async function handleCopy() {
    const url = getSubscriptionUrl();
    if (!url) return;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = url;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-orange-50 dark:from-zinc-950 dark:via-zinc-900 dark:to-zinc-950">
      <div className="max-w-4xl mx-auto px-4 py-12 sm:py-20">
        <div className="text-center space-y-4 mb-12">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-400 shadow-lg shadow-blue-200 dark:shadow-blue-900/30">
            <Sun className="w-10 h-10 text-white" strokeWidth={2} />
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold bg-gradient-to-r from-blue-600 via-cyan-500 to-orange-400 bg-clip-text text-transparent">
            天气日历订阅
          </h1>
          <p className="text-lg text-zinc-500 dark:text-zinc-400 max-w-xl mx-auto">
            在苹果日历中订阅天气预报，每天一目了然
          </p>
        </div>

        <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-xl border border-zinc-100 dark:border-zinc-800 p-6 mb-8">
          <div className="flex items-center gap-2 mb-4">
            <Calendar className="w-5 h-5 text-blue-500" />
            <h2 className="text-lg font-semibold text-zinc-800 dark:text-zinc-200">预览效果</h2>
            <span className="text-xs text-zinc-400 ml-auto">示例数据</span>
          </div>
          <div className="grid grid-cols-7 gap-2">
            {WEATHER_PREVIEW.map((day) => (
              <div key={day.date} className="text-center p-3 rounded-xl bg-gradient-to-b from-blue-50 to-white dark:from-zinc-800 dark:to-zinc-900 border border-blue-100 dark:border-zinc-700">
                <div className="text-xs text-zinc-500 dark:text-zinc-400 mb-1">{day.date}</div>
                <div className="text-2xl mb-1">{day.emoji}</div>
                <div className="text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-0.5">{day.text}</div>
                <div className="text-xs text-zinc-500 dark:text-zinc-400">{day.temp}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-xl border border-zinc-100 dark:border-zinc-800 p-6 mb-8">
          <div className="flex items-center gap-2 mb-6">
            <Cloud className="w-5 h-5 text-cyan-500" />
            <h2 className="text-lg font-semibold text-zinc-800 dark:text-zinc-200">配置订阅</h2>
          </div>

          <div className="bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-950/30 dark:to-orange-950/30 rounded-xl border border-amber-200 dark:border-amber-900/50 p-4 mb-6">
            <h3 className="text-sm font-semibold text-amber-700 dark:text-amber-400 mb-2 flex items-center gap-1.5">
              <Info className="w-4 h-4" />
              重要：和风天气已更新为独立 API Host 模式
            </h3>
            <div className="space-y-1.5 text-xs text-zinc-600 dark:text-zinc-400">
              <p>和风天气现在为每个开发者分配<span className="font-semibold text-zinc-800 dark:text-zinc-200">独立的 API 地址</span>，旧版公共域名（api.qweather.com）将于 2026 年停服。</p>
              <p>
                <span className="font-medium text-amber-700 dark:text-amber-400">如何获取：</span>
                登录{' '}
                <a href="https://console.qweather.com/setting" target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:text-blue-600 underline inline-flex items-center gap-0.5">
                  和风天气控制台 → 设置 <ExternalLink className="w-3 h-3" />
                </a>
                ，复制您的 API Host（格式如 <code className="px-1 py-0.5 rounded bg-amber-100 dark:bg-amber-900/40 text-xs">abc123xyz.def.qweatherapi.com</code>）
              </p>
            </div>
          </div>

          <div className="bg-gradient-to-r from-blue-50 to-cyan-50 dark:from-blue-950/30 dark:to-cyan-950/30 rounded-xl border border-blue-100 dark:border-blue-900/50 p-4 mb-6">
            <h3 className="text-sm font-semibold text-blue-700 dark:text-blue-400 mb-2 flex items-center gap-1.5">
              💡 计费方式
            </h3>
            <div className="space-y-1.5 text-xs text-zinc-600 dark:text-zinc-400">
              <p><span className="font-medium text-green-600 dark:text-green-400">免费额度：</span>每月前 <span className="font-semibold text-zinc-800 dark:text-zinc-200">50,000 次</span> 请求完全免费（约每天 1,600 次），个人使用完全够用</p>
              <p><span className="font-medium text-blue-600 dark:text-blue-400">按量计费：</span>超出免费额度后 ¥0.0007/次，用多少付多少</p>
              <p><span className="font-medium text-orange-600 dark:text-orange-400">凭据类型：</span>创建项目时选择 <span className="font-semibold text-zinc-800 dark:text-zinc-200">API KEY</span>（简单易用）</p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">选择城市</label>
              <div className="relative">
                <button type="button" onClick={() => setShowCityDropdown(!showCityDropdown)} className="w-full flex items-center justify-between px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 hover:border-blue-300 dark:hover:border-blue-600 transition-colors">
                  <span>{city}</span>
                  <ChevronDown className={`w-4 h-4 text-zinc-400 transition-transform ${showCityDropdown ? 'rotate-180' : ''}`} />
                </button>
                {showCityDropdown && (
                  <div className="absolute z-10 mt-1 w-full bg-white dark:bg-zinc-800 rounded-xl border border-zinc-200 dark:border-zinc-700 shadow-lg py-1 max-h-48 overflow-auto">
                    {SUPPORTED_CITIES.map((c) => (
                      <button type="button" key={c} onClick={() => { setCity(c); setShowCityDropdown(false); }} className={`w-full text-left px-4 py-2 text-sm hover:bg-blue-50 dark:hover:bg-zinc-700 transition-colors ${c === city ? 'text-blue-600 dark:text-blue-400 font-medium bg-blue-50 dark:bg-zinc-700' : 'text-zinc-700 dark:text-zinc-300'}`}>
                        {c}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                API Host <span className="text-amber-500 text-xs font-normal">（必填 — 新版要求）</span>
              </label>
              <input type="text" value={apiHost} onChange={(e) => setApiHost(e.target.value)} placeholder="例如：abc123xyz.def.qweatherapi.com" className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-300 dark:focus:border-amber-600 transition-colors" />
              <p className="text-xs text-zinc-400 mt-1.5">
                在{' '}
                <a href="https://console.qweather.com/setting" target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:text-blue-600 inline-flex items-center gap-0.5">
                  控制台 → 设置 <ExternalLink className="w-3 h-3" />
                </a>
                {' '}中查看您的独立 API Host 地址
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">API Key</label>
              <input type="text" value={apiKey} onChange={(e) => setApiKey(e.target.value)} placeholder="请输入您的和风天气 API Key" className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-300 dark:focus:border-blue-600 transition-colors" />
              <p className="text-xs text-zinc-400 mt-1.5">
                免费申请：
                <a href="https://console.qweather.com/" target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:text-blue-600 inline-flex items-center gap-0.5">
                  和风天气控制台 <ExternalLink className="w-3 h-3" />
                </a>
                {' '}→ 项目管理 → 创建项目获取 Key
              </p>
            </div>

            {apiKey.trim() ? (
              <a href={getTestUrl()} target="_blank" rel="noopener noreferrer" className="w-full py-3 rounded-xl font-medium transition-all duration-200 flex items-center justify-center gap-2 bg-blue-500 hover:bg-blue-600 text-white active:scale-[0.98] shadow-lg shadow-blue-200 dark:shadow-blue-900/30 no-underline">
                🔍 测试连接
              </a>
            ) : (
              <div className="w-full py-3 rounded-xl font-medium flex items-center justify-center gap-2 bg-zinc-200 dark:bg-zinc-700 text-zinc-500 dark:text-zinc-400 cursor-not-allowed">
                请先输入 API Key
              </div>
            )}
          </div>
        </div>

        {apiKey && (
          <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-xl border border-zinc-100 dark:border-zinc-800 p-6 mb-8">
            <div className="flex items-center gap-2 mb-4">
              <Smartphone className="w-5 h-5 text-green-500" />
              <h2 className="text-lg font-semibold text-zinc-800 dark:text-zinc-200">订阅链接</h2>
            </div>
            <div className="bg-zinc-50 dark:bg-zinc-800 rounded-xl p-4 mb-4 break-all">
              <div className="text-xs text-zinc-400 mb-1">订阅地址：</div>
              <code className="text-sm text-blue-600 dark:text-blue-400">{getSubscriptionUrl()}</code>
            </div>
            <div className="flex gap-3">
              <button type="button" onClick={() => { handleCopy(); }} className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-blue-500 hover:bg-blue-600 text-white font-medium transition-colors shadow-lg shadow-blue-200 dark:shadow-blue-900/30">
                {copied ? (<><Check className="w-4 h-4" />已复制</>) : (<><Copy className="w-4 h-4" />复制链接</>)}
              </button>
              <a href={getWebcalUrl()} className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white font-medium transition-colors shadow-lg shadow-green-200 dark:shadow-green-900/30">
                <Calendar className="w-4 h-4" />
                一键订阅
              </a>
            </div>
          </div>
        )}

        <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-xl border border-zinc-100 dark:border-zinc-800 p-6 mb-8">
          <div className="flex items-center gap-2 mb-4">
            <Calendar className="w-5 h-5 text-purple-500" />
            <h2 className="text-lg font-semibold text-zinc-800 dark:text-zinc-200">使用说明</h2>
          </div>
          <div className="space-y-4">
            <Step number={1} title="注册和风天气" description="前往 console.qweather.com 注册账号，创建项目获取 API Key" />
            <Step number={2} title="获取 API Host" description="在控制台 → 设置页面，复制您的专属 API Host 地址（格式如 abc123.qweatherapi.com）" />
            <Step number={3} title="配置并测试" description='在上方填入 API Host 和 API Key，选择城市，点击"测试连接"确认可用' />
            <Step number={4} title="订阅日历" description='方式一：点击"一键订阅"按钮直接添加到系统日历；方式二：复制链接，在苹果日历 App 中选择「添加账户」→「其他」→「已订阅的日历」，粘贴链接' />
            <Step number={5} title="自动刷新" description="日历会每 6 小时自动刷新天气数据，无需手动操作" />
          </div>
        </div>

        <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-xl border border-zinc-100 dark:border-zinc-800 p-6 mb-8">
          <div className="flex items-center gap-2 mb-4">
            <Wind className="w-5 h-5 text-orange-500" />
            <h2 className="text-lg font-semibold text-zinc-800 dark:text-zinc-200">部署到 Vercel（推荐）</h2>
          </div>
          <div className="space-y-3 text-sm text-zinc-600 dark:text-zinc-400">
            <p>将项目部署到 Vercel，获得一个永久的公网地址，苹果日历即可长期订阅。</p>
            <ol className="list-decimal list-inside space-y-2 pl-1">
              <li>将项目推送到 GitHub 仓库</li>
              <li>前往{' '}<a href="https://vercel.com" target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline">Vercel</a>{' '}导入项目</li>
              <li>在 Vercel 环境变量中设置：<br /><code className="px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-xs">QWEATHER_API_KEY</code> — 您的 API Key<br /><code className="px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-xs">QWEATHER_API_HOST</code> — 您的 API Host</li>
              <li>部署后使用 <code className="px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-xs">https://your-domain.vercel.app/api/weather-calendar?city=西安</code></li>
            </ol>
            <p className="text-xs text-zinc-400 mt-2">💡 在 Vercel 配置环境变量后，订阅链接无需暴露 API Key 和 Host，更安全！</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-12">
          <FeatureCard icon={<CloudRain className="w-6 h-6 text-blue-500" />} title="3天预报" description="显示未来3天天气预报" />
          <FeatureCard icon={<Snowflake className="w-6 h-6 text-cyan-500" />} title="自动刷新" description="每6小时更新一次数据" />
          <FeatureCard icon={<Calendar className="w-6 h-6 text-green-500" />} title="原生体验" description="完美融入苹果日历" />
        </div>

        <div className="text-center text-sm text-zinc-400">
          <p>天气数据来源：和风天气 | 日历格式：iCalendar (RFC 5545)</p>
        </div>
      </div>
    </main>
  );
}

function Step({ number, title, description }: { number: number; title: string; description: string }) {
  return (
    <div className="flex gap-3">
      <div className="flex-shrink-0 w-7 h-7 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-sm font-bold text-blue-600 dark:text-blue-400">
        {number}
      </div>
      <div>
        <h3 className="font-medium text-zinc-800 dark:text-zinc-200 text-sm">{title}</h3>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">{description}</p>
      </div>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) {
  return (
    <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-100 dark:border-zinc-800 p-4 text-center">
      <div className="inline-flex items-center justify-center mb-2">{icon}</div>
      <h3 className="font-medium text-zinc-800 dark:text-zinc-200 text-sm">{title}</h3>
      <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">{description}</p>
    </div>
  );
}
