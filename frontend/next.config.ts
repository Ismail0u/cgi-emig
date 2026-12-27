import type { NextConfig } from "next";

/** Origin of the Wagtail admin: the only site allowed to embed the preview in an iframe. */
const cmsOrigin = process.env.CMS_ORIGIN ?? "http://localhost:8000";

const PREVIEW_PATHS = "preview|api/preview";

const nextConfig: NextConfig = {
  output: "standalone",
  poweredByHeader: false,
  reactStrictMode: true,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
      {
        // Everything except the preview routes may never be framed.
        source: `/((?!${PREVIEW_PATHS}).*)`,
        headers: [{ key: "X-Frame-Options", value: "DENY" }],
      },
      {
        // The preview is shown inside the Wagtail admin (different origin).
        source: "/preview",
        headers: [{ key: "Content-Security-Policy", value: `frame-ancestors 'self' ${cmsOrigin}` }],
      },
      {
        source: "/api/preview",
        headers: [{ key: "Content-Security-Policy", value: `frame-ancestors 'self' ${cmsOrigin}` }],
      },
    ];
  },
};

export default nextConfig;
