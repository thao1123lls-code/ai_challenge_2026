/** @type {import('next').NextConfig} */
const nextConfig = {
  webpack: (config, { isServer }) => {
    // Next.js webpack không parse được native addon `.node` của onnxruntime-node.
    // Externalize onnxruntime-node để webpack không đụng tới binary khi build.
    if (isServer) {
      config.externals = config.externals || [];
      config.externals.push({
        'onnxruntime-node': 'commonjs onnxruntime-node',
      });
    }

    return config;
  },
};

export default nextConfig;

