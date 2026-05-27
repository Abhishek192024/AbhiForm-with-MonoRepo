/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    esmExternals: true,
  },
  webpack: (config, { isServer }) => {
    if (isServer) {
      config.externals.push(
        'pg',
        'pg-native',
        'pg-hstore',
        'better-sqlite3',
        'sql.js',
        'oracledb',
        'mysql2',
        'mysql',
        'mariadb',
        'mongodb'
      );
    }
    return config;
  },
};

export default nextConfig;
