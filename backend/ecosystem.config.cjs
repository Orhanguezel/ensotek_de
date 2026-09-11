// =============================================================
// Ensotek - Backend PM2 config (Bun + Fastify)
// cwd: /var/www/Ensotek/ensotek_de/backend
// =============================================================

module.exports = {
  apps: [
    {
      name: 'ensotek-backend',
      cwd: '/var/www/Ensotek/ensotek_de/backend',
      script: '/usr/local/bin/bun',
      args: 'dist/index.js',
      exec_mode: 'fork',
      instances: 1,
      watch: false,
      autorestart: true,
      // 2026-09-10: measured 371 MB during SEO inventory caused a 350M restart/502.
      max_memory_restart: '512M',
      min_uptime: '30s',
      max_restarts: 10,
      restart_delay: 5000,
      kill_timeout: 8000,
      listen_timeout: 10000,
      env: {
        NODE_ENV: 'production',
        HOST: '127.0.0.1',
        PORT: '8086',
      },
      combine_logs: true,
      time: true,
    },
  ],
};
