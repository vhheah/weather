import type { DailyForecast } from './weather';
import { getWeatherEmoji } from './weather';

interface ICSEvent {
  date: string;
  summary: string;
  description: string;
  uid: string;
}

export function generateICS(
  forecasts: DailyForecast[],
  cityName: string = '西安',
  calendarName?: string
): string {
  const now = formatICSDate(new Date());
  const name = calendarName || `${cityName}天气预报`;

  const events: ICSEvent[] = forecasts.map((day) => {
    const emoji = getWeatherEmoji(day.iconDay);
    const summary = `${emoji} ${day.textDay} ${day.tempMin}°~${day.tempMax}°`;

    const description = [
      `白天: ${day.textDay}`,
      `夜间: ${day.textNight}`,
      `温度: ${day.tempMin}°C ~ ${day.tempMax}°C`,
      `风向: ${day.windDirDay} ${day.windScaleDay}级`,
      `湿度: ${day.humidity}%`,
      `紫外线指数: ${day.uvIndex}`,
    ].join('\\n');

    return {
      date: day.fxDate,
      summary,
      description,
      uid: `weather-${cityName}-${day.fxDate}@weather-calendar`,
    };
  });

  const icsContent = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Weather Calendar//Weather Forecast//CN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${name}`,
    `X-WR-CALDESC:${cityName}未来天气预报，每日自动更新`,
    'X-WR-TIMEZONE:Asia/Shanghai',
    'REFRESH-INTERVAL;VALUE=DURATION:PT6H',
    'X-PUBLISHED-TTL:PT6H',
    'BEGIN:VTIMEZONE',
    'TZID:Asia/Shanghai',
    'BEGIN:STANDARD',
    'DTSTART:19700101T000000',
    'TZOFFSETFROM:+0800',
    'TZOFFSETTO:+0800',
    'TZNAME:CST',
    'END:STANDARD',
    'END:VTIMEZONE',
    ...events.map((event) => generateEvent(event, now)),
    'END:VCALENDAR',
  ].join('\r\n');

  return icsContent;
}

function generateEvent(event: ICSEvent, timestamp: string): string {
  const dateStr = event.date.replace(/-/g, '');
  const endDate = new Date(event.date);
  endDate.setDate(endDate.getDate() + 1);
  const endDateStr = formatDateOnly(endDate);

  return [
    'BEGIN:VEVENT',
    `DTSTART;VALUE=DATE:${dateStr}`,
    `DTEND;VALUE=DATE:${endDateStr}`,
    `DTSTAMP:${timestamp}`,
    `UID:${event.uid}`,
    `SUMMARY:${event.summary}`,
    `DESCRIPTION:${event.description}`,
    'TRANSP:TRANSPARENT',
    'X-MICROSOFT-CDO-BUSYSTATUS:FREE',
    'CLASS:PUBLIC',
    'END:VEVENT',
  ].join('\r\n');
}

function formatICSDate(date: Date): string {
  return date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
}

function formatDateOnly(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}${month}${day}`;
}
