#!/bin/bash

echo "🚀 Memulai setup sistem Farmanesia Multi-Partner..."

# Pastikan docker berjalan
echo "✅ Memeriksa docker..."
if ! docker info > /dev/null 2>&1; then
  echo "❌ Docker tidak berjalan. Mohon jalankan docker terlebih dahulu."
  exit 1
fi

# Navigasi ke direktori server
cd server

# Install dependencies backend
echo "📦 Menginstall dependencies backend..."
npm install

# Setup prisma dan database
echo "🛠️ Setup database schema..."
npm run prisma:generate

# Buat migration prisma jika belum ada
if [ ! -d "./prisma/migrations" ] || [ -z "$(ls -A ./prisma/migrations)" ]; then
  echo "🔄 Membuat database migration..."
  npm run prisma:migrate
else
  echo "✅ Database migration sudah ada."
fi

# Back to root directory
cd ..

# Bangun dan jalankan container
echo "🐳 Membangun dan menjalankan container..."
docker-compose down
docker-compose build
docker-compose up -d

# Tunggu database siap
echo "⏳ Menunggu database siap..."
sleep 5

# Setup database
echo "🌱 Menjalankan seed database..."
docker-compose exec farmanesia-backend npm run db:seed

echo "🎉 Setup Farmanesia Multi-Partner selesai!"
echo ""
echo "📋 Informasi sistem:"
echo "- Frontend: http://localhost:7000"
echo "- Backend API: http://localhost:3001/api"
echo "- Database: PostgreSQL di port 5432"
echo ""
echo "🔐 Informasi login:"
echo "- Admin: admin / admin123 -> /admins/dashboard"
echo "- Manager: manager / manager123 -> /admin/dashboard"
echo "- Pharmacist: pharmacist / pharmacist123 -> /inventory"
echo "- Cashier: cashier / cashier123 -> /pos/kasir"
