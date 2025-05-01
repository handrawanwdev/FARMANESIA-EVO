# CI/CD Pipeline

FARMANESIA-EVO menggunakan continuous integration dan continuous deployment (CI/CD) pipeline yang terintegrasi antara GitHub Actions dan Netlify untuk mengotomatisasi pengujian, build, dan deployment aplikasi.

## Alur CI/CD

```
[GitHub Repository] → [GitHub Actions] → [Build & Test] → [Netlify Deployment] → [Production/Development Environment]
```

## Konfigurasi GitHub Actions

File utama yang mengatur CI/CD workflow ada di `.github/workflows/ci-cd.yml`. Pipeline ini terdiri dari beberapa job:

### 1. Lint and Test (🧪)

```yaml
lint-and-test:
  name: 🧪 Lint and Test
  runs-on: ubuntu-latest
  
  steps:
    - name: Checkout code
      uses: actions/checkout@v3
      
    - name: Setup Node.js
      uses: actions/setup-node@v3
      with:
        node-version: '16'
        cache: 'npm'
        
    - name: Install dependencies
      run: npm ci
      
    - name: Run linting
      run: npm run lint
      
    - name: Run tests
      run: npm test
```

Job ini melakukan:
- Checkout kode dari repository
- Setup Node.js environment
- Install dependencies
- Jalankan linting untuk memeriksa kualitas kode
- Jalankan unit test untuk memverifikasi fungsionalitas

### 2. Build (🏗️)

```yaml
build:
  name: 🏗️ Build
  needs: lint-and-test
  runs-on: ubuntu-latest
  
  steps:
    - name: Checkout code
      uses: actions/checkout@v3
      
    - name: Setup Node.js
      uses: actions/setup-node@v3
      with:
        node-version: '16'
        cache: 'npm'
        
    - name: Install dependencies
      run: npm ci
    
    - name: Cache Next.js build
      uses: actions/cache@v3
      with:
        path: |
          ${{ github.workspace }}/.next/cache
        key: ${{ runner.os }}-nextjs-${{ hashFiles('**/package-lock.json') }}-${{ hashFiles('**/*.js', '**/*.jsx', '**/*.ts', '**/*.tsx') }}
        restore-keys: |
          ${{ runner.os }}-nextjs-${{ hashFiles('**/package-lock.json') }}-
        
    - name: Build application
      run: npm run build
```

Job ini melakukan:
- Menunggu job lint-and-test selesai
- Cache Next.js build untuk mempercepat proses
- Build aplikasi Next.js

### 3. Deploy ke Development (🚀)

```yaml
deploy-development:
  name: 🚀 Deploy to Development
  if: github.event_name == 'push' && github.ref == 'refs/heads/development'
  needs: build
  runs-on: ubuntu-latest
  
  steps:
    - name: Deploy to Netlify (Development)
      uses: nwtgck/actions-netlify@v2.0
      with:
        publish-dir: '.next'
        production-branch: development
        github-token: ${{ secrets.GITHUB_TOKEN }}
        deploy-message: 'Deploy from GitHub Actions (Development)'
        enable-pull-request-comment: true
        enable-commit-comment: true
        overwrites-pull-request-comment: true
        alias: development
        functions-dir: './netlify/functions'
        enable-commit-status: true
      env:
        NETLIFY_AUTH_TOKEN: ${{ secrets.NETLIFY_AUTH_TOKEN }}
        NETLIFY_SITE_ID: ${{ secrets.NETLIFY_SITE_ID }}
```

Job ini melakukan:
- Hanya berjalan jika push ke branch development
- Deploy ke environment development Netlify
- Menggunakan serverless functions

### 4. Deploy ke Production (🚀)

```yaml
deploy-production:
  name: 🚀 Deploy to Production
  if: github.event_name == 'push' && github.ref == 'refs/heads/main'
  needs: build
  runs-on: ubuntu-latest
  
  steps:
    - name: Deploy to Netlify (Production)
      uses: nwtgck/actions-netlify@v2.0
      with:
        publish-dir: '.next'
        production-branch: main
        github-token: ${{ secrets.GITHUB_TOKEN }}
        deploy-message: 'Deploy from GitHub Actions (Production)'
        enable-pull-request-comment: true
        enable-commit-comment: true
        overwrites-pull-request-comment: true
        functions-dir: './netlify/functions'
        enable-commit-status: true
      env:
        NETLIFY_AUTH_TOKEN: ${{ secrets.NETLIFY_AUTH_TOKEN }}
        NETLIFY_SITE_ID: ${{ secrets.NETLIFY_SITE_ID }}
```

Job ini melakukan:
- Hanya berjalan jika push ke branch main
- Deploy ke environment production Netlify

## Strategi Branch dan Deployment

FARMANESIA-EVO menggunakan strategi branch berikut:

- **main**: Branch production, deployment ke https://farmanesia.id
- **development**: Branch staging, deployment ke https://dev.farmanesia.id
- **feature/\***: Branch pengembangan fitur, memicu preview deployment untuk pull request

## Preview Deployment

Setiap pull request ke branch main atau development akan otomatis men-deploy preview URL dengan perubahan tersebut, memudahkan review perubahan sebelum merge.

## Monitoring dan Notifikasi

Pipeline CI/CD terintegrasi dengan notifikasi:
- Komentar otomatis pada pull request
- Status update pada commit
- Status badge pada README.md

## Troubleshooting CI/CD

Jika terjadi kegagalan pada pipeline:

1. Periksa GitHub Actions logs untuk detail error
2. Pastikan aplikasi berjalan dengan baik secara lokal
3. Verifikasi secrets `NETLIFY_AUTH_TOKEN` dan `NETLIFY_SITE_ID` sudah dikonfigurasi dengan benar
4. Validasi file konfigurasi `.github/workflows/ci-cd.yml` dan `netlify.toml`
