import { NextRequest, NextResponse } from 'next/server';
import { getWeatherForecast, isCitySupported, getSupportedCities } from '@/lib/weather';
import { generateICS } from '@/lib/ics-generator';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const city = searchParams.get('city') || '西安';
    const apiKey = searchParams.get('key') || process.env.QWEATHER_API_KEY || '';
    const apiHost = searchParams.get('host') || process.env.QWEATHER_API_HOST || '';
    const days = Math.min(parseInt(searchParams.get('days') || '3'), 7);

    if (!apiKey) {
      return NextResponse.json(
        { error: '缺少和风天气 API Key', message: '请在 URL 中通过 key 参数传递您的和风天气 API Key，或在服务端配置 QWEATHER_API_KEY 环境变量', example: '/api/weather-calendar?key=YOUR_API_KEY&city=西安' },
        { status: 400 }
      );
    }

    if (!isCitySupported(city)) {
      return NextResponse.json(
        { error: `不支持的城市: ${city}`, supportedCities: getSupportedCities() },
        { status: 400 }
      );
    }

    const forecasts = await getWeatherForecast(city, apiKey, days, apiHost || undefined);
    const icsContent = generateICS(forecasts, city);

    return new NextResponse(icsContent, {
      status: 200,
      headers: {
        'Content-Type': 'text/calendar; charset=utf-8',
        'Content-Disposition': `attachment; filename="weather-${city}.ics"`,
        'Cache-Control': 'public, max-age=10800, stale-while-revalidate=3600',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET',
      },
    });
  } catch (error) {
    console.error('Weather calendar error:', error);
    const message = error instanceof Error ? error.message : '未知错误';
    return NextResponse.json(
      { error: '生成天气日历失败', message, tip: '请检查 API Key 是否有效，以及网络连接是否正常' },
      { status: 500 }
    );
  }
}
