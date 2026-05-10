#!/usr/bin/env bash
set -euo pipefail

mkdir -p /run/mysqld /var/log/flower-shop
chown -R mysql:mysql /run/mysqld /var/lib/mysql

mysqld_safe --datadir=/var/lib/mysql --bind-address=127.0.0.1 >/var/log/flower-shop/mysql.log 2>&1 &
MYSQL_PID=$!

for i in $(seq 1 60); do
  if mysqladmin --protocol=socket -uroot ping >/dev/null 2>&1; then
    break
  fi
  if ! kill -0 "$MYSQL_PID" >/dev/null 2>&1; then
    cat /var/log/flower-shop/mysql.log
    exit 1
  fi
  sleep 1
done

if ! mysqladmin --protocol=socket -uroot ping >/dev/null 2>&1; then
  echo "MySQL did not become ready on 127.0.0.1:3306"
  cat /var/log/flower-shop/mysql.log
  exit 1
fi

mysql --protocol=socket -uroot <<'SQL'
CREATE DATABASE IF NOT EXISTS flower_shop CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER IF NOT EXISTS 'flower'@'127.0.0.1' IDENTIFIED BY 'flower';
CREATE USER IF NOT EXISTS 'flower'@'localhost' IDENTIFIED BY 'flower';
GRANT ALL PRIVILEGES ON flower_shop.* TO 'flower'@'127.0.0.1';
GRANT ALL PRIVILEGES ON flower_shop.* TO 'flower'@'localhost';
FLUSH PRIVILEGES;
SQL

if [ ! -f /var/lib/mysql/.flower_shop_seeded ]; then
  mysql --protocol=socket -uroot < /app/db/init.sql
  touch /var/lib/mysql/.flower_shop_seeded
fi

export SPRING_DATASOURCE_URL="${SPRING_DATASOURCE_URL:-jdbc:mysql://127.0.0.1:3306/flower_shop?useUnicode=true&characterEncoding=UTF-8&serverTimezone=Asia/Shanghai&allowPublicKeyRetrieval=true&useSSL=false}"
export SPRING_DATASOURCE_USERNAME="${SPRING_DATASOURCE_USERNAME:-flower}"
export SPRING_DATASOURCE_PASSWORD="${SPRING_DATASOURCE_PASSWORD:-flower}"

java -jar /opt/flower-shop/app.jar >/var/log/flower-shop/backend.log 2>&1 &
BACKEND_PID=$!

for i in $(seq 1 90); do
  if curl -fsS http://127.0.0.1:8000 >/dev/null 2>&1; then
    break
  fi
  if ! kill -0 "$BACKEND_PID" >/dev/null 2>&1; then
    cat /var/log/flower-shop/backend.log
    exit 1
  fi
  sleep 1
done

nginx -g 'daemon off;' &
NGINX_PID=$!

echo "Flower Shop started"
echo "Frontend: http://localhost:80"
echo "Backend API: http://localhost:8000"
echo "MySQL: 127.0.0.1:3306"

tail -n +1 -f /var/log/flower-shop/backend.log &
TAIL_PID=$!

trap 'kill "$TAIL_PID" "$NGINX_PID" "$BACKEND_PID" "$MYSQL_PID" 2>/dev/null || true' EXIT
wait -n "$NGINX_PID" "$BACKEND_PID" "$MYSQL_PID"
