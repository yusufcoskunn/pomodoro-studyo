# Pomodoro Stüdyo — Tasarım Dokümanı

**Tarih:** 2026-12-07  
**Hedef Klasör:** `/Users/yusuf/Desktop/skils/pomodoro-studyo`  
**Teknoloji Yığını:** React 19 + TypeScript + Vite + Tailwind CSS + Lucide Icons + Web Audio API

---

## 1. Amaç ve Gerekçe (Intent & Why)

Geliştiriciler ve öğrenciler için uzun odaklanma seanslarında göz yormayan, dikkat dağıtıcı sekmeler arasında kaybolmadan tek bir ekranda çalışmayı sağlayan modern bir odaklanma stüdyosu. Sıradan renkli sayaç uygulamalarının aksine, analog ses mühendisliği konsollarından ilham alan **Gece Stüdyosu (Taktil Analog)** estetiğiyle Pomodoro zamanlayıcısını, günlük görev takibini ve çevrimdışı çalışan gerçek zamanlı ortam sesi mikserini birleştirir.

---

## 2. Hedefler, Kapsam Dışı Öğeler ve Anti-Hedefler

### Hedefler
- **Tek bakışta akış:** Masaüstünde zamanlayıcı, ses mikseri ve günlük görev listesi aynı anda görünür; sekme geçişi gerekmez.
- **Sapmasız (drift-free) zamanlayıcı:** Sekme arka plana atılsa veya tarayıcı timer'ları yavaşlatsa bile `Date.now()` farkı ile doğru süreyi korur.
- **Sıfır harici ses bağımlılığı:** Yağmur, kafe ve beyaz gürültü tamamen tarayıcı içi Web Audio API ile gerçek zamanlı sentezlenir; kırık bağlantı veya gecikme yaşanmaz.
- **Özgün tipografi ve akıcı mikro etkileşimler:** `JetBrains Mono` (`tabular-nums`) + `IBM Plex Sans` ikilisi, pürüzsüz SVG ilerleme halkası, LED durum göstergeleri ve Zen Modu geçişi.
- **Kalıcı ve erişilebilir:** Tüm ayarlar, görevler, günlük istatistikler ve mikser seviyeleri `localStorage` içinde saklanır; tam klavye navigasyonu, WCAG AA kontrast ve `prefers-reduced-motion` desteği sağlanır.

### Kapsam Dışı (Non-Goals)
- Kullanıcı hesabı, bulut senkronizasyonu veya backend API.
- Çok günlük takvim geçmişi, grafik analitiği veya dışa aktarma.
- Harici MP3/OGG ses dosyaları veya streaming entegrasyonu.
- Aydınlık/koyu tema geçişi (kullanıcı tercihi 3A: tek, kusursuz Gece Stüdyosu teması).
- Tarayıcı masaüstü bildirimleri (`Notification API`).

### Anti-Hedefler (Başarısızlık Sayılacak Durumlar)
- Sıradan mor/mavi SaaS şablonu görünümü.
- UI ikonu olarak emoji kullanılması (tüm ikonlar Lucide SVG olacak).
- Ses kanalı açılıp kapanırken veya fader sürüklenirken çıtırtı (audio click/pop) oluşması.
- Input alanında yazı yazarken `Space`/`R`/`M`/`Z` kısayollarının tetiklenmesi.
- Masaüstü (`1440px`), dizüstü (`1024px`) veya mobil (`375px`) görünümde yatay taşma veya konsol hatası.

---

## 3. Değerlendirilen Yaklaşımlar (Approaches)

| Yaklaşım | Özet | Ödünleşim (Trade-off) | Karar |
|---|---|---|---|
| **1. Asimetrik Stüdyo Konsolu (2 Sütun + Zen Modu)** | Masaüstünde 12 sütunlu ızgara: sol/ana sahnede (`7/12`) Pomodoro zamanlayıcısı, sağda (`5/12`) üstte Ortam Mikseri ve altta Günlük Görevler. Zen Modu'nda sağ panel çekilir, sayaç merkeze oturur. | Çok uzun görev listelerinde sağ görev paneli kendi içinde dikey kaydırma kullanır. | **Seçildi** — Tek bakışta stüdyo masası hissi + tek tıkla tam sadelik. |
| **2. Tek Sütunlu Sahne + Açılır Çekmeceler** | Yalnızca sayaç görünür; Görevler ve Mikser drawer/popover ile açılır. | Görev işaretlerken veya ses dengesini ayarlarken sürekli panel açıp kapama sürtünmesi yaratır. | Elendi |
| **3. 3 Eşit Sütunlu Yatay Masabaşı** | Görevler \| Sayaç \| Mikser yan yana 3 sütun. | 1024px–1280px dizüstü ve yarı-ekran pencerelerde daralır, tipografi sıkışır. | Elendi |

---

## 4. Görsel Tasarım Sistemi (UI/UX Pro Max — "Gece Stüdyosu")

### Renk Token'ları (WCAG AA Doğrulanmış)
Tüm bileşenler raw hex yerine semantik CSS değişkenleri kullanır:

| Token | Değer | Kullanım ve Kontrast Notu |
|---|---|---|
| `--color-bg` | `#111113` | Ana sayfa zemini (OLED-dostu sıcak antrasit) |
| `--color-surface` | `#18181B` | Panel ve kart yüzeyi |
| `--color-surface-elevated` | `#202024` | Input, preset butonu, modal ve hover yüzeyi |
| `--color-border` | `#27272A` | İnce 1px yapısal kenarlıklar |
| `--color-border-strong` | `#3F3F46` | Aktif kontrol kenarlığı |
| `--color-text` | `#F4F4F5` | Birincil metin (`#111113` üzerinde >17:1) |
| `--color-text-muted` | `#A1A1AA` | İkincil metin ve etiketler (`#18181B` üzerinde >6.7:1) |
| `--color-focus` | `#E05A3F` | Odak modu vurgusu, ilerleme halkası, aktif LED |
| `--color-focus-solid` | `#C9452B` | Odak birincil buton dolgusu (`#FFFFFF` metinle ≥4.9:1) |
| `--color-focus-soft` | `rgba(224, 90, 63, 0.14)` | Aktif odak kartı / rozet arka planı |
| `--color-break` | `#34D399` | Kısa mola vurgusu ve buton dolgusu (`#091914` metinle >9:1) |
| `--color-break-soft` | `rgba(52, 211, 153, 0.14)` | Kısa mola rozet arka planı |
| `--color-long-break` | `#38BDF8` | Uzun mola vurgusu ve buton dolgusu (`#081822` metinle >9:1) |
| `--color-long-break-soft` | `rgba(56, 189, 248, 0.14)` | Uzun mola rozet arka planı |
| `--color-danger` | `#EF4444` | Silme / yıkıcı aksiyon hover vurgusu |

### Tipografi
- **Google Fonts:** `JetBrains Mono` (400, 500, 600, 700) ve `IBM Plex Sans` (400, 500, 600, 700).
- **Mono (`--font-mono`):** Ana sayaç (`clamp(3.25rem, 7vw, 5.25rem)`, `font-variant-numeric: tabular-nums`, sıkı harf aralığı `-0.04em`), Pomodoro oranları (`1/4`), mikser yüzdeleri (`65%`), klavye kısayol rozetleri, üst teknik etiketler (`uppercase tracking-[0.12em] text-xs`).
- **Sans (`--font-sans`):** Görev başlıkları (`15px–16px`, `line-height: 1.5`), buton etiketleri, ayar formu, başlıklar.

### Mikro Etkileşimler ve Erişilebilirlik
- İlerleme halkası: Yüksek çözünürlüklü SVG halka + ince dış derece çentikleri (analog saat kadranı göndermesi); çalışırken yumuşak `stroke-dashoffset` geçişi ve aktif faz renginde nefes alan hafif ışık halesi.
- Aktif ses kanalı LED göstergesi: Ses açık ve seviye > 0 iken yumuşak vurgu rengiyle yanar; kapalıyken sönük `#3F3F46`.
- Tüm tıklanabilir öğelerde `cursor-pointer`, belirgin `focus-visible` halkası (`ring-2`), mobilde en az `44x44px` dokunma alanı.
- `@media (prefers-reduced-motion: reduce)` aktifken tüm nefes alma/scale/slide animasyonları devre dışı bırakılır veya anlık geçişe çekilir.

---

## 5. Modüller ve Davranış Spesifikasyonu

### 5.1 Üst Bar (Studio Header)
- **Sol:** Stüdyo durum LED'i (çalışırken aktif faz renginde parlar, duraklatıldığında sabit sönük) + **Pomodoro Stüdyo** başlığı.
- **Orta/Sağ:**
  - **Günlük Odak Özeti:** Bugün tamamlanan odak oturumu ve toplam odak dakikası (örn. `2 oturum · 50 dk`). Gece yarısı yerel tarih (`YYYY-MM-DD`) değiştiğinde yeni gün `0 oturum · 0 dk` olarak başlar.
  - **Ayarlar Butonu:** Süre ve otomatik geçiş ayarları modalını açar.
  - **Zen Modu Butonu:** Sağ sütunu gizleyip zamanlayıcıyı ekranın merkezine alır; kısayol `Z` (çıkış `Z` veya `Esc`).

### 5.2 Pomodoro Zamanlayıcı Sahnesi
- **Fazlar ve Varsayılan Süreler:**
  - `Odak` (`focus`): `25` dk (ayarlanabilir: `1–90` dk)
  - `Kısa Mola` (`shortBreak`): `5` dk (ayarlanabilir: `1–30` dk)
  - `Uzun Mola` (`longBreak`): `15` dk (ayarlanabilir: `5–60` dk)
  - **Uzun Mola Aralığı:** Varsayılan her `4` odak oturumundan sonra (`2–8` arası ayarlanabilir).
  - **Otomatik Geçiş (Auto-start):** Varsayılan kapalı (`false`); açıldığında bir faz bittiğinde sıradaki faz otomatik başlar.
- **Sapmasız Zamanlama:** Çalışırken hedef `endTimestamp` tutulur; `200ms` aralıklı tick ile `Math.max(0, endTimestamp - Date.now())` hesaplanır. Duraklatıldığında kalan milisaniye saklanır.
- **Faz Tamamlandığında (`remainingMs === 0`):**
  1. **Bitiş Zili (`[Tasarım Kararı]`):** Ayarlardaki `Bitiş Zili` anahtarı açıksa Web Audio API üzerinden iki notalı sıcak harmonik stüdyo zili çalınır. Bitiş zili ortam mikserinin `Master Mute` (`M`) ve `Master Volume` kanalından **bağımsız** bir ses koluna bağlıdır — yani ortam sesleri kapalıyken de oturum bitiminde zil duyulur. `Başlat` butonuna tıklandığında `AudioContext` tarayıcı kullanıcı etkileşimiyle uyandırılır (`unlock`), böylece kullanıcı miksere hiç dokunmasa bile süre bitiminde zil sorunsuz çalar.
  2. Tamamlanan faz `focus` ise:
     - Günlük istatistik güncellenir (`completedSessions + 1`, `focusedMinutes + settings.focusMinutes`).
     - Aktif görev seçiliyse o görevin `completedPomodoros` değeri `+1` artırılır.
     - Sıradaki faz: tamamlanan odak döngüsü uzun mola aralığının katıysa `longBreak`, değilse `shortBreak`.
  3. Tamamlanan faz mola (`shortBreak` veya `longBreak`) ise sıradaki faz `focus` olur.
- **Kontroller:**
  - Faz seçici sekmeler (`Odak`, `Kısa Mola`, `Uzun Mola`): Tıklandığında o faza geçer ve sayacı o fazın tam süresine sıfırlayıp duraklatır.
  - Birincil buton: `Başlat` / `Duraklat` (`Space`).
  - İkincil butonlar: `Sıfırla` (`R`) ve `Atla` (mevcut fazı tamamlamış saymadan sıradaki faza geçer).
- **Aktif Görev Şeridi:** Sayacın altında seçili aktif görevin adını ve `tamamlanan/tahmini` sayacını gösterir; seçili görev yoksa *"Odaklanmak için listeden bir görev seç"* ipucu görünür.
- **Sekme Başlığı (`document.title`):** Çalışırken `MM:SS · Odak — Pomodoro Stüdyo`, duraklatıldığında `Pomodoro Stüdyo`.

### 5.3 Ortam Sesi Mikseri (Web Audio API)
- **Mimari:** Saf TypeScript sınıfı `AmbientAudioEngine` (`src/audio/ambientEngine.ts`), React state'inden bağımsız ses grafiği yönetimi.
- **Autoplay ve Sızıntı Güvenliği:** `AudioContext` ilk kullanıcı etkileşiminde (kanal açma, fader oynatma, preset seçme, master sesi açma veya zamanlayıcıyı `Başlat`ma) oluşturulur/uyandırılır (`ctx.resume()`). Ortam kanalları kendi `masterGain` düğümünden, bitiş zili ise ayrı bir `chimeGain` düğümünden çıkışa (`ctx.destination`) bağlanır. Tüm ortam ses seviyesi değişimleri `linearRampToValueAtTime` (`80ms`) ile yapılır; ani tıklama/çıtırtı oluşmaz. Unmount sırasında düğümler ve `AudioContext` temizlenir.
- **3 Sentez Kanalı:**
  1. **Yağmur (`rain`):** Pembe gürültü tamponu + bandpass/lowpass filtre kombinasyonu + hafif LFO modülasyonlu yağmur yoğunluğu dokusu.
  2. **Kafe (`cafe`):** Sıcak kahverengi gürültü tabanı + orta frekanslı (~400–1200Hz) yavaş dalgalanan sıcak ortam uğultusu katmanı.
  3. **Beyaz Gürültü (`whiteNoise`):** Kulak yorgunluğunu önlemek için ~7.5kHz yumuşak lowpass süzgeçli dengeli beyaz gürültü.
- **Kontroller:**
  - **Üst bar:** Ana Ses (Master) sessize alma butonu (`M`) + Master seviye kaydırıcısı (`0–100%`).
  - **3 Hazır Sahne (Preset):**
    - `Yağmurlu Gece`: Yağmur `70%`, Kafe `0%`, Beyaz Gürültü `15%`
    - `Kafe Köşesi`: Yağmur `20%`, Kafe `65%`, Beyaz Gürültü `0%`
    - `Derin Odak`: Yağmur `35%`, Kafe `0%`, Beyaz Gürültü `40%`
  - **Kanal Satırları:** Her kanal için aç/kapat ikonu + LED göstergesi, kanal adı, taktil range slider (`aria-label` ile), ve `JetBrains Mono` yüzde değeri.
  - **Sayfa Yenileme Davranışı:** Kaydedilmiş kanal seviyeleri UI'da geri yüklenir ancak tarayıcı autoplay politikası gereği sayfa açılışında otomatik ses başlatılmaz; ses motoru "Hazır / Duraklatıldı" durumundadır ve herhangi bir preset/kanal/ses açma etkileşimiyle anında pürüzsüzce başlar.

### 5.4 Günlük Görev Listesi
- **Ekleme Formu:** Görev metni alanı + tahmini Pomodoro sayacı (`1–12`, varsayılan `1`, `-`/`+` adımlayıcı) + `Ekle` butonu (`Enter` ile ekler, boş metin engellenir).
- **Görev Satırı:**
  - Tamamlandı onay kutusu (tamamlanınca üstü çizili ve sönük; tamamlanan görev aktifse aktiflikten düşürülmez veya kullanıcı başka görev seçebilir — karar: görev tamamlanınca aktifse aktif seçim temizlenir).
  - Görev başlığına veya hedef ikonuna tıklayarak **Aktif Görev** seçme (sol kenarda `--color-focus` vurgu çizgisi ve "Aktif" rozeti).
  - `completedPomodoros / estimatedPomodoros` (`JetBrains Mono`) göstergesi + tahmini sayıyı satır içi hızlı artırma/azaltma veya silme butonu (`aria-label`).
- **Üst/Alt Bilgi:** Toplam ilerleme (`tamamlanan/toplam`) ve en az 1 tamamlanmış görev varsa `Tamamlananları temizle` butonu.
- **Boş Durum:** Sakin, emojisiz bir yönlendirme metni.

### 5.5 Klavye Kısayolları ve Ayarlar Modalı
- **Kısayollar:**
  - `Space`: Başlat / Duraklat
  - `R`: Aktif fazı sıfırla
  - `M`: Ortam mikseri ana sesi aç / kapat
  - `Z`: Zen Modu aç / kapat
  - `Esc`: Açık modalı kapat (modal kapalıysa Zen Modu'ndan çık)
- **Koruma:** Odak bir `<input>`, `<textarea>`, `<select>` veya `contentEditable` öğesindeyken ya da Ayarlar modalı açıkken (`Esc` hariç) tek tuş kısayolları tetiklenmez.
- **Ayarlar Modalı:** Focus / Kısa Mola / Uzun Mola süreleri, Uzun Mola Aralığı, Otomatik Geçiş anahtarı ve Bitiş Zili anahtarı. `Esc` veya dış tıklama ile kapanır; değişiklikler anında `localStorage`'a yazılır ve aktif faz duraklatılmışsa/henüz başlamamışsa yeni süreye güncellenir.

### 5.6 Kalıcılık (`localStorage`)
- Tek sürüm anahtarı: `pomodoro-studyo:v1`.
- Saklanan alanlar: `settings`, `tasks`, `activeTaskId`, `dailyStats` (`{ date: 'YYYY-MM-DD', completedSessions, focusedMinutes }`), `mixer` (`{ masterVolume, channels: { rain, cafe, whiteNoise }, activePreset }`).
- **Sayfa Yenilemede Sayaç Durumu (`[Tasarım Kararı]`):** Aktif/duraklatılmış geri sayım durumu (`remainingMs`, `endTimestamp`, uzun mola döngü sayacı) bilerek `localStorage`'a yazılmaz; sayfa yenilendiğinde sayaç temiz bir duraklatılmış `Odak` oturumuyla başlar (ancak ayarlar, görevler, günlük istatistik ve mikser seviyeleri korunur). Arka plan sekmelerinde sapmasız çalışma ise `Date.now()` ile sekme açık kaldığı sürece garanti edilir.
- Bozuk JSON veya eksik alanlarda güvenli varsayılanlara düşülür (hata fırlatmaz).

### 5.7 Duyarlı (Responsive) Yerleşim
- **Masaüstü (`≥1024px`):** `max-w-7xl` (`1280px`) merkezlenmiş kapsayıcı, 12 sütunlu ızgara (`lg:col-span-7` Zamanlayıcı, `lg:col-span-5` sağ sütun: üstte Mikser, altta Görevler). Zen Modu'nda sağ sütun gizlenir, zamanlayıcı tam merkezlenir.
- **Tablet (`768px–1023px`) ve Mobil (`375px–767px`):** Tek sütun dikey akış: Üst Bar → Zamanlayıcı → Günlük Görevler → Ortam Sesi Mikseri. Yatay kaydırma kesinlikle oluşmaz (`overflow-x: clip`).

---

## 6. Geliştiriciye (Builder) Bırakılan Detaylar
- Web Audio API filtrelerinin kesin kesim frekansları (Hz), Q faktörleri ve LFO hızlarının akustik ince ayarı.
- Bileşenlerin alt klasör organizasyonu ve yardımcı hook içi implementasyon detayları.
- Tailwind CSS utility sınıflarının kompozisyonu ve birim/bileşen test dosyalarının iç yapısı.
- Doğrulama aşamasında Playwright (`/webapp-testing`) ile masaüstü (`1440×900`) ve mobil (`375×812`) ekran görüntüsü alma ve konsol/taşma kontrolü.
