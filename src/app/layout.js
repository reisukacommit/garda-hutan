import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "Garda Hutan — Monitoring Kebakaran Hutan, Deforestasi & Aksi Reboisasi",
  description:
    "Platform terpadu pemantauan hutan Indonesia: deteksi titik api, pemantauan cuaca & kualitas udara, komparasi deforestasi, aksi relawan reboisasi, dan asisten cerdas GardaBot AI.",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="id"
      suppressHydrationWarning
      className={`${plusJakarta.variable} ${jetbrainsMono.variable} h-full antialiased dark`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              try {
                const storedTheme = localStorage.getItem('garda_theme');
                if (storedTheme === 'light') {
                  document.documentElement.classList.remove('dark');
                } else {
                  document.documentElement.classList.add('dark');
                }
              } catch (_) {}
            `,
          }}
        />
      </head>
      <body className="min-h-full flex flex-col bg-slate-50 dark:bg-[#090d12] text-slate-900 dark:text-slate-100 selection:bg-emerald-600 selection:text-white transition-colors duration-150">
        {children}
      </body>
    </html>
  );
}
