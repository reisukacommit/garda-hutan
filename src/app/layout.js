import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "Garda Hutan — Monitoring Kebakaran Hutan, Deforestasi & Aksi Reboisasi",
  description:
    "Platform terpadu pemantauan kebakaran hutan (karhutla), deteksi penggundulan hutan (deforestasi) di Indonesia dengan heatmap spasial, aksi volunteer penanaman ulang pohon, dan asisten cerdas GardaBot AI.",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="id"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased dark`}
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
