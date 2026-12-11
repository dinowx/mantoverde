export function getSiteUrl() {
  const vercelHost = process.env.VERCEL_ENV === "production"
    ? process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL
    : process.env.VERCEL_ENV === "preview"
      ? process.env.VERCEL_URL
      : undefined;
  const configuredUrl = vercelHost
    ? `${vercelHost.startsWith("http://") || vercelHost.startsWith("https://") ? "" : "https://"}${vercelHost}`
    : process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

  return new URL(configuredUrl).origin;
}
