/** @type {import('next').NextConfig} */
// Cấu hình CHẠY THỬ. Web Cozy có next.config.js riêng (tiêu đề bảo mật, v.v.) — tệp này không được đồng bộ sang đó.
module.exports = {
  reactStrictMode: false,
  // thư viện kho tệp Google chỉ chạy ở máy chủ; không bó vào gói trình duyệt (giống web Cozy)
  webpack: (config, { isServer }) => {
    if (!isServer) config.resolve.fallback = { ...config.resolve.fallback, fs: false, net: false, tls: false };
    return config;
  },
};
