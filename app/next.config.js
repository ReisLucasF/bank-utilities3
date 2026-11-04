/** @type {import('next').NextConfig} */
const isProd = process.env.NODE_ENV === "production";
const { version } = require("./package.json");

const withPWA = require("next-pwa")({
  dest: "public",
  disable: !isProd,
});

module.exports = withPWA({
  reactStrictMode: true,
  env: {
    NEXT_PUBLIC_APP_VERSION: version,
  },
});
