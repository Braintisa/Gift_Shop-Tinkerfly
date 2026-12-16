/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: false,
  // Resolve canonical URLs and not-found results before sending catalog HTML.
  htmlLimitedBots: /.*/,
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "www\\.tinkerfly\\.lk" }],
        destination: "https://tinkerfly.lk/:path*",
        permanent: true,
      },
      { source: "/Index", destination: "/", permanent: true },
    ];
  },
  async headers() {
    const noindex = [{ key: "X-Robots-Tag", value: "noindex, nofollow" }];
    return [{ source: "/admin/:path*", headers: noindex }, { source: "/NotFound", headers: noindex }];
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "i.ibb.co", port: "", pathname: "/**", search: "" },
      {
        protocol: "https",
        hostname: "**.imgbb.com",
      },
      {
        protocol: "https",
        hostname: "**.imgur.com",
      },
    ],
  },
};

export default nextConfig;

