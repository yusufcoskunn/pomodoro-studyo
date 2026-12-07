# Pomodoro Stüdyo

Geliştiriciler ve öğrenciler için **Gece Stüdyosu (Taktil Analog)** estetiğiyle tasarlanmış; sapmasız Pomodoro zamanlayıcısı, günlük görev takibi ve tarayıcı içi **Web Audio API** ortam sesi mikseri içeren odaklanma web uygulaması.

## Özellikler

* **Sapmasız Pomodoro Zamanlayıcısı:** Sekme arka plana atılsa bile şaşmayan `Date.now()` tabanlı sayaç, özelleştirilebilir `Odak / Kısa Mola / Uzun Mola` süreleri, uzun mola döngü göstergesi ve isteğe bağlı otomatik geçiş.
* **Web Audio API Ortam Sesi Mikseri:** Harici MP3/CDN bağımlılığı olmadan gerçek zamanlı sentezlenen **Yağmur**, **Kafe** ve **Beyaz Gürültü** kanalları, 80ms yumuşak ses geçişleri, ana ses kontrolü, hazır sahneler (*Yağmurlu Gece*, *Kafe Köşesi*, *Derin Odak*) ve ortam sesinden bağımsız bitiş zili.
* **Günlük Görev Listesi:** Görev ekleme, tahmini Pomodoro sayacı (`1–12`), aktif görevi zamanlayıcıya bağlama ve tamamlanan oturumları otomatik işleme.
* **Zen Modu & Klavye Kısayolları:** Dikkat dağıtan panelleri gizleyen tek tık Zen Modu; `Space` (başlat/duraklat), `R` (sıfırla), `M` (sessiz), `Z` (Zen Modu), `Esc` (modal/Zen çıkış).
* **Otomatik Kalıcılık & Erişilebilirlik:** `localStorage` (`pomodoro-studyo:v1`) ile gece yarısı sıfırlama korumalı kayıt, WCAG AA kontrast, `prefers-reduced-motion` ve masaüstü/mobil duyarlı yerleşim.

## Teknoloji Yığını

* **React 19** + **TypeScript** + **Vite**
* **Tailwind CSS v4** (`@tailwindcss/vite`)
* **Lucide React** (SVG ikonlar)
* **Web Audio API** (sıfır harici ses dosyası)
* **Vitest** + **React Testing Library**

## Kurulum ve Çalıştırma

```bash
npm install
npm run dev
```

### Komutlar

| Komut | Açıklama |
|---|---|
| `npm run dev` | Yerel geliştirme sunucusunu başlatır |
| `npm run build` | TypeScript kontrolü yapar ve `dist/` üretim paketini oluşturur |
| `npm run preview` | Üretim paketini yerelde önizler |
| `npm test` | Vitest birim ve entegrasyon testlerini çalıştırır |

## Proje Yapısı

```text
pomodoro-studyo/
├── docs/superpowers/       # Tasarım dokümanı ve uygulama planı
├── src/
│   ├── audio/              # Web Audio API ortam sesi ve zil motoru
│   ├── components/         # StudioHeader, TimerStage, AmbientMixer, TaskList, SettingsModal
│   ├── hooks/              # usePomodoroTimer, useTasks, useAmbientMixer
│   ├── types/              # Paylaşılan tipler ve varsayılan sabitler
│   └── utils/              # Güvenli localStorage ve tarih yardımcıları
├── index.html
└── vite.config.ts
```
