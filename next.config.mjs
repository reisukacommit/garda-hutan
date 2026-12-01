/** @type {import('next').NextConfig} */
function getAllowedDevOrigins() {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "").trim();
  if (!siteUrl) return undefined;
  try {
    const { hostname } = new URL(siteUrl);
    return hostname ? [hostname] : undefined;
  } catch {
    return undefined;
  }
}

const allowedDevOrigins = getAllowedDevOrigins();

const nextConfig = {
  ...(allowedDevOrigins ? { allowedDevOrigins } : {}),
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
