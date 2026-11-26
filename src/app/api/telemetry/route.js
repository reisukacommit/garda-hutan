import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const STATIONS = [
  { id: "kalteng", name: "Palangka Raya (Kalteng)", province: "Kalimantan Tengah", lat: -2.21, lng: 113.92 },
  { id: "riau", name: "Pekanbaru / Dumai (Riau)", province: "Riau", lat: 0.51, lng: 101.45 },
  { id: "sumsel", name: "Palembang / OKI (Sumsel)", province: "Sumatera Selatan", lat: -2.99, lng: 104.76 },
  { id: "kalbar", name: "Pontianak / Ketapang (Kalbar)", province: "Kalimantan Barat", lat: -0.03, lng: 109.33 },
  { id: "jambi", name: "Muaro Jambi (Jambi)", province: "Jambi", lat: -1.61, lng: 103.61 },
  { id: "papua", name: "Merauke (Papua Selatan)", province: "Papua Selatan", lat: -8.49, lng: 140.40 },
  { id: "kaltim", name: "Balikpapan / IKN (Kaltim)", province: "Kalimantan Timur", lat: -1.24, lng: 116.86 },
  { id: "aceh", name: "Meulaboh / Rawa Tripa (Aceh)", province: "Aceh", lat: 4.14, lng: 96.13 },
];

function decodeWmoWeather(code) {
  if (code == null) return { label: "Tidak diketahui", category: "unknown" };
  if (code === 0) return { label: "Cerah", category: "clear" };
  if (code <= 3) return { label: code === 1 ? "Cerah Berawan" : code === 2 ? "Berawan Sebagian" : "Berawan", category: "cloudy" };
  if (code === 45 || code === 48) return { label: "Berkabut / Asap", category: "fog" };
  if (code >= 51 && code <= 57) return { label: "Gerimis", category: "rain" };
  if (code >= 61 && code <= 67) return { label: code >= 65 ? "Hujan Lebat" : "Hujan Ringan", category: "rain" };
  if (code >= 80 && code <= 82) return { label: "Hujan Deras", category: "rain" };
  if (code >= 95) return { label: "Badai Petir", category: "storm" };
  return { label: "Berawan", category: "cloudy" };
}

export async function GET() {
  try {
    const telemetryResults = await Promise.all(
      STATIONS.map(async (st) => {
        try {
          const [aqiRes, weatherRes] = await Promise.all([
            fetch(
              `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${st.lat}&longitude=${st.lng}&current=pm10,pm2_5,carbon_monoxide,us_aqi&timezone=Asia%2FJakarta`,
              { next: { revalidate: 600 } }
            ),
            fetch(
              `https://api.open-meteo.com/v1/forecast?latitude=${st.lat}&longitude=${st.lng}&current=temperature_2m,apparent_temperature,relative_humidity_2m,precipitation,cloud_cover,weather_code,wind_speed_10m,wind_direction_10m&timezone=Asia%2FJakarta`,
              { next: { revalidate: 600 } }
            ),
          ]);

          const aqiData = aqiRes.ok ? await aqiRes.json() : null;
          const weatherData = weatherRes.ok ? await weatherRes.json() : null;

          if (!aqiData?.current && !weatherData?.current) {
            throw new Error("Empty Open-Meteo response");
          }

          const pm25 = aqiData?.current?.pm2_5 ?? null;
          const pm10 = aqiData?.current?.pm10 ?? null;
          const usAqi = aqiData?.current?.us_aqi ?? null;
          const co = aqiData?.current?.carbon_monoxide ?? null;

          const temp = weatherData?.current?.temperature_2m ?? null;
          const feelsLike = weatherData?.current?.apparent_temperature ?? null;
          const humidity = weatherData?.current?.relative_humidity_2m ?? null;
          const precipitation = weatherData?.current?.precipitation ?? null;
          const cloudCover = weatherData?.current?.cloud_cover ?? null;
          const weatherCode = weatherData?.current?.weather_code ?? null;
          const windSpeed = weatherData?.current?.wind_speed_10m ?? null;
          const windDir = weatherData?.current?.wind_direction_10m ?? null;
          const weatherInfo = decodeWmoWeather(weatherCode);

          // Hitung FDRS (Fire Danger Rating System) dari suhu & kelembapan nyata
          let fireRisk = "RENDAH";
          if (humidity != null && temp != null) {
            if (humidity < 60 && temp > 33) fireRisk = "EKSTREM";
            else if (humidity < 70 && temp > 31) fireRisk = "TINGGI";
            else if (temp > 29 && humidity < 80) fireRisk = "SEDANG";
          }

          let airQualityStatus = "N/A";
          if (usAqi != null) {
            if (usAqi > 200) airQualityStatus = "BERBAHAYA";
            else if (usAqi > 150) airQualityStatus = "SANGAT TIDAK SEHAT";
            else if (usAqi > 100) airQualityStatus = "TIDAK SEHAT";
            else if (usAqi > 50) airQualityStatus = "SEDANG";
            else airQualityStatus = "BAIK";
          }

          return {
            ...st,
            status: "ONLINE",
            pm25,
            pm10,
            usAqi,
            co,
            airQualityStatus,
            temp,
            feelsLike,
            humidity,
            precipitation,
            cloudCover,
            weatherCode,
            weatherLabel: weatherInfo.label,
            weatherCategory: weatherInfo.category,
            windSpeed,
            windDir,
            fireRisk,
            updatedAt: weatherData?.current?.time || aqiData?.current?.time || new Date().toISOString(),
          };
        } catch {
          return {
            ...st,
            status: "OFFLINE",
            pm25: null,
            pm10: null,
            usAqi: null,
            co: null,
            airQualityStatus: "OFFLINE",
            temp: null,
            feelsLike: null,
            humidity: null,
            precipitation: null,
            cloudCover: null,
            weatherCode: null,
            weatherLabel: "Offline",
            weatherCategory: "unknown",
            windSpeed: null,
            windDir: null,
            fireRisk: "N/A",
            updatedAt: new Date().toISOString(),
          };
        }
      })
    );

    return NextResponse.json({
      success: true,
      source: "Open-Meteo Weather Forecast & European Atmosphere Monitoring (Real-Time)",
      timestamp: new Date().toISOString(),
      stations: telemetryResults,
    });
  } catch (error) {
    console.error("Telemetry API failed:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch telemetry" },
      { status: 500 }
    );
  }
}
