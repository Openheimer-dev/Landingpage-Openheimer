/** @type {import('next').NextConfig} */
const nextConfig = { poweredByHeader: false, experimental:{serverActions:{bodySizeLimit:'3mb'},globalNotFound:true} };
export default nextConfig;
