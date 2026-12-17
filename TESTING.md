# 🧪 Test & QA Dokümantasyonu (Real Estate Site Project)

Bu dokümantasyon, **Real Estate Site Project** için tam kapsamlı test mimarisini (Backend xUnit, Frontend Jest, **Playwright E2E**, **Midscene.js** görsel AI E2E ve **Gito** AI kod inceleme entegrasyonu) ve çalıştırma rehberini içerir.

---

## 🏗️ Test Piramidi ve Genel Bakış

| Katman | Araç | Kapsam | Konum |
|---|---|---|---|
| **Backend Unit** | xUnit + Moq + FluentAssertions | Controllers, Services, Repositories, DTO Validation | `RealEstateAPI/Tests/` |
| **Frontend Unit / API / Redux** | Jest + Testing Library | Redux Slices, Axios API servisleri, Yardımcılar | `frontend/__tests__/unit/`, `api/`, `redux/` |
| **Frontend Component** | Jest + React Testing Library | İzole UI bileşenleri | `frontend/__tests__/components/` |
| **Full-Stack E2E** | **Playwright (`@playwright/test`)** | Gerçek tarayıcı, Next.js + .NET API + PostgreSQL/Neon | `frontend/e2e/*.spec.ts` |
| **AI Görsel E2E (Opsiyonel)** | **Midscene.js (`@midscene/web` / CLI)** | Doğal dil ve VLM tabanlı görsel UI doğrulaması | `frontend/e2e/midscene/` |
| **AI PR / Diff İnceleme (CI)** | **Gito (`Nayjest/Gito`)** | PR ve local git diff otomatik kod incelemesi | GitHub Actions / CLI |

---

## 🎭 1. Full-Stack E2E Testleri (Playwright)

Playwright testleri, gerçek Chromium tarayıcısı üzerinde **Next.js (`http://localhost:3000`)**, **.NET 8 Web API (`http://localhost:5202`)** ve **PostgreSQL / Neon** veritabanına karşı çalışır.

### Klasör Yapısı

```text
frontend/
├── playwright.config.ts               # Playwright yapılandırması (tr-TR, HTML/JSON rapor, trace/video)
└── e2e/
    ├── helpers/
    │   └── test-helpers.ts            # Login/Register yardımcıları, API token & test verisi temizliği
    ├── auth-rbac.spec.ts              # Genel sayfalar, hatalı giriş, kayıt + oturum kalıcılığı, /admin RBAC
    ├── listing-moderation.spec.ts     # Çoklu oturum (Satıcı + Admin): İlan oluştur → Onayla/Reddet → Yayınla
    ├── search-and-detail.spec.ts      # Anahtar kelime arama, doğrudan #İlan No arama, detay sayfası
    └── midscene/
        └── listing-moderation.yaml    # Midscene.js görsel AI E2E senaryosu
```

### Ön Koşullar

E2E testlerini çalıştırmadan önce backend ve frontend sunucularının ayakta olduğundan emin olun:

```bash
# 1. Backend (.NET 8 + PostgreSQL/Neon - appsettings.Development.json)
dotnet run --project RealEstateAPI --no-launch-profile --urls http://localhost:5202 --environment Development

# 2. Frontend (Next.js)
cd frontend
npm run dev
```

### Playwright Çalıştırma Komutları

```bash
cd frontend

# İlk kurulum (gerekirse Chromium indirir)
npx playwright install chromium

# Tüm E2E testlerini headless modda çalıştır
npm run test:e2e

# Görünür tarayıcı ile çalıştır (debug için)
npm run test:e2e:headed

# Playwright interaktif UI modunda çalıştır
npm run test:e2e:ui

# Tek bir spec dosyasını çalıştır
npx playwright test e2e/listing-moderation.spec.ts

# Son HTML test raporunu aç
npm run test:e2e:report
```

### Ortam Değişkenleri (Opsiyonel)

| Değişken | Varsayılan | Açıklama |
|---|---|---|
| `E2E_BASE_URL` | `http://localhost:3000` | Frontend adresi |
| `NEXT_PUBLIC_API_URL` | `http://localhost:5202/api` | Backend API adresi (test verisi temizliği için) |
| `E2E_ADMIN_EMAIL` | `admin@realestate.local` | Seed edilmiş admin hesabı |
| `E2E_ADMIN_PASSWORD` | `Admin123!` | Seed edilmiş admin şifresi |

> **Veri Temizliği:** `listing-moderation.spec.ts` benzersiz zaman damgalı kullanıcı ve ilan başlıkları oluşturur; `afterAll` kancası oluşturulan test ilanlarını API üzerinden otomatik siler. Production/geliştirme verisini izole tutmak için ayrı bir **Neon test branch** kullanılması önerilir.

---

## 🧠 2. Görsel AI E2E Testleri (Midscene.js)

[Midscene.js](https://midscenejs.com/), DOM seçicileri yerine Vision-Language Model (VLM) kullanarak ekranı bir insan gibi okuyup doğal dil komutlarıyla (`ai`, `aiAssert`, `aiQuery`) E2E testi yürütür. Tasarım değişikliklerinde (CSS/metin güncellemelerinde) kırılgan seçici sorunlarını azaltır.

Hazır senaryo: `frontend/e2e/midscene/listing-moderation.yaml`

### Midscene CLI ile Çalıştırma

```bash
cd frontend

# OpenAI veya uyumlu VLM API anahtarı ile çalıştırın
export OPENAI_API_KEY="sk-..."
npx @midscene/cli e2e/midscene/listing-moderation.yaml
```

Playwright içinde doğrudan kullanmak isterseniz `@midscene/web` paketini ekleyip `PlaywrightAgent(page)` ile aynı tarayıcı oturumunda `agent.aiAction(...)` ve `agent.aiAssert(...)` çağırabilirsiniz.

---

## 🤖 3. AI Kod İnceleme & PR Kalitesi (Gito)

[Gito (`Nayjest/Gito`)](https://github.com/Nayjest/Gito), PR'lardaki ve yerel branch farklarındaki (diff) mantık hatalarını, eksik validasyonları ve güvenlik risklerini otomatik inceleyen açık kaynaklı bir AI kod inceleme aracıdır.

### Yerel Kullanım

```bash
pip install gito.bot

# Mevcut branch'teki değişiklikleri incele
export OPENAI_API_KEY="sk-..."   # veya ANTHROPIC_API_KEY / GOOGLE_API_KEY
gito review
```

### GitHub Actions Entegrasyonu (Playwright + Unit + Gito)

```yaml
name: Full QA Pipeline

on: [push, pull_request]

jobs:
  backend-unit:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-dotnet@v4
        with:
          dotnet-version: '8.0.x'
      - run: dotnet test RealEstateAPI/RealEstateAPI.csproj

  frontend-unit:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '22'
      - run: npm ci
        working-directory: frontend
      - run: npm test -- __tests__/unit __tests__/api __tests__/redux --runInBand --no-coverage
        working-directory: frontend

  playwright-e2e:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '22'
      - run: npm ci && npx playwright install --with-deps chromium
        working-directory: frontend
      # Not: CI ortamında PostgreSQL/Neon test branch + API + Next.js başlatıldıktan sonra:
      - run: npm run test:e2e
        working-directory: frontend
      - uses: actions/upload-artifact@v4
        if: always()
        with:
          name: playwright-report
          path: frontend/playwright-report/

  gito-review:
    if: github.event_name == 'pull_request'
    runs-on: ubuntu-latest
    permissions:
      contents: read
      pull-requests: write
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0
      - uses: Nayjest/Gito@v3
        with:
          github_token: ${{ secrets.GITHUB_TOKEN }}
          openai_api_key: ${{ secrets.OPENAI_API_KEY }}
```

---

## ⚙️ 4. Backend Unit Testleri (.NET 8 / xUnit)

Konum: `RealEstateAPI/Tests/Unit/` (18 dosya, 273 test)

```text
RealEstateAPI/Tests/Unit/
├── Controllers/      (9 dosya: AdminUser, Auth, Comment, Favorite, Health, Listing, Message, PhoneVerification, UserSettings)
├── Repositories/     (3 dosya: Auth, Comment, Favorite)
├── Services/         (5 dosya: Auth, Comment, Email, Favorite, Message)
└── DTOValidationTests.cs
```

### Çalıştırma

```bash
# Tüm backend testlerini çalıştır
dotnet test RealEstateAPI/RealEstateAPI.csproj

# Belirli bir test sınıfını çalıştır
dotnet test RealEstateAPI/RealEstateAPI.csproj --filter "FullyQualifiedName~AuthServiceTests"
```

---

## 🧩 5. Frontend Unit & Component Testleri (Jest)

Konum: `frontend/__tests__/` (38 dosya)

- **Unit / Redux / API (`__tests__/unit`, `__tests__/api`, `__tests__/redux`):** 16 dosya, 234 test.
- **Component & Integration (`__tests__/components`, `__tests__/integration`):** 23 dosya (UI yeniden tasarımı sonrası güncel DOM metinlerine göre güncellenmesi gereken eski testler mevcuttur; detaylar için `TEST_RESULTS.md` dosyasına bakın).

### Çalıştırma

```bash
cd frontend

# Hızlı ve kararlı Unit + API + Redux testleri
npm test -- __tests__/unit __tests__/api __tests__/redux --runInBand --no-coverage

# Belirli bir bileşen testini çalıştır
npm test -- __tests__/components/AuthGuard.test.tsx --no-coverage
```

---

## ✅ Yeni Özellik Ekleme Checklist'i

- [ ] Backend iş mantığı ve controller için xUnit testi eklendi mi?
- [ ] Redux slice / API çağrısı için Jest unit testi eklendi mi?
- [ ] Kritik kullanıcı akışı (auth, ilan, moderasyon, arama) için Playwright E2E testi eklendi veya güncellendi mi?
- [ ] Hassas bağlantı bilgileri (`RealEstateAPI/appsettings.Development.json`) `.gitignore` kapsamında mı?
- [ ] PR öncesi `gito review` veya kod incelemesi yapıldı mı?

---

**Son Güncelleme:** 16 Aralık 2026  
**Güncel Test Sonuçları:** `TEST_RESULTS.md`
