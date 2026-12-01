/**
 * BİYOYAŞ — Anket Soruları ve Canlı Yaşam Tarzı Simülatörü Parametreleri
 * Not: Bu sorular klinik veya epigenetik DNA testi değil, epidemiyolojik
 * risk faktörlerine dayalı istatistiksel simülasyon girdileridir.
 */
const QUIZ_QUESTIONS = [
  {
    id: 'cinsiyet',
    category: 'Temel Profil',
    type: 'choice',
    title: 'Biyolojik cinsiyetiniz nedir?',
    desc: 'Bazal metabolizma hızı (Mifflin-St Jeor) ve popülasyon istatistiksel referans aralığını belirlemek için kullanılır.',
    options: [
      { value: 'erkek', label: 'Erkek', sub: 'Erkek fizyolojik ve istatistiksel referans aralığı' },
      { value: 'kadin', label: 'Kadın', sub: 'Kadın fizyolojik ve istatistiksel referans aralığı' }
    ],
    defaultVal: 'erkek',
    value: 'erkek'
  },
  {
    id: 'dogumTarihi',
    category: 'Temel Profil',
    type: 'date',
    title: 'Doğum tarihiniz nedir?',
    desc: 'Kronolojik yaşınızı ve istatistiksel yaşam ufku aralığını (±5 yıl belirsizlik payıyla) hesaplamak için kullanılır. Sunucuya gönderilmez.',
    defaultVal: '2001-05-15',
    value: '2001-05-15'
  },
  {
    id: 'boy',
    category: 'Vücut Ölçüleri',
    type: 'range',
    title: 'Boyunuz kaç santimetre?',
    desc: 'Vücut Kitle İndeksi (VKİ), sağlıklı kilo aralığı ve bazal metabolizma hızı hesaplamasında kullanılır.',
    unit: 'cm',
    min: 140,
    max: 210,
    step: 1,
    defaultVal: 175,
    value: 175
  },
  {
    id: 'kilo',
    category: 'Vücut Ölçüleri',
    type: 'range',
    title: 'Mevcut kilonuz kaç kilogram?',
    desc: 'Günlük enerji ihtiyacınız (TDEE), su gereksinimi ve aktivite düzeyinize göre protein aralığınız bu değerle hesaplanır.',
    unit: 'kg',
    min: 40,
    max: 160,
    step: 1,
    defaultVal: 75,
    value: 75
  },
  {
    id: 'sigara',
    category: 'Risk Faktörleri',
    type: 'range',
    title: 'Günde ortalama kaç adet sigara içiyorsunuz?',
    desc: 'Hiç kullanmıyorsanız 0 seçin. Kardiyovasküler ve solunum sistemi yaşlanmasında en yüksek istatistiksel ağırlığa sahip değişkendir.',
    unit: 'adet / gün',
    min: 0,
    max: 40,
    step: 1,
    defaultVal: 0,
    value: 0
  },
  {
    id: 'alkol',
    category: 'Risk Faktörleri',
    type: 'range',
    title: 'Haftada ortalama kaç standart kadeh alkol tüketiyorsunuz?',
    desc: 'Karaciğer metabolizması, uyku kalitesi ve uzun vadeli hücresel yenilenme üzerindeki istatistiksel etkiyi modeller.',
    unit: 'kadeh / hafta',
    min: 0,
    max: 21,
    step: 1,
    defaultVal: 2,
    value: 2
  },
  {
    id: 'spor',
    category: 'Fiziksel Aktivite',
    type: 'range',
    title: 'Haftada kaç gün düzenli egzersiz yapıyorsunuz?',
    desc: 'En az 30 dakikalık tempolu yürüyüş, koşu, yüzme veya direnç antrenmanlarını kapsar. Protein çarpanınızı da etkiler.',
    unit: 'gün / hafta',
    min: 0,
    max: 7,
    step: 1,
    defaultVal: 3,
    value: 3
  },
  {
    id: 'beslenme',
    category: 'Beslenme Düzeni',
    type: 'range',
    title: 'Beslenme kalitenizi 1 ile 10 arasında puanlayın',
    desc: '1: Ultra işlenmiş gıda ve ilave şeker ağırlıklı | 10: Sebze, tam tahıl, kaliteli protein ve sağlıklı yağ dengesi.',
    unit: 'puan',
    min: 1,
    max: 10,
    step: 1,
    defaultVal: 6,
    value: 6
  },
  {
    id: 'uyku',
    category: 'Toparlanma & Zihin',
    type: 'range',
    title: 'Günde ortalama kaç saat uyuyorsunuz?',
    desc: 'Epidemiyolojik çalışmalarda en düşük risk aralığı yetişkinler için 7.0 – 8.5 saat bandındadır.',
    unit: 'saat / gün',
    min: 4,
    max: 12,
    step: 0.5,
    defaultVal: 7.5,
    value: 7.5
  },
  {
    id: 'stres',
    category: 'Toparlanma & Zihin',
    type: 'range',
    title: 'Günlük kronik stres düzeyinizi 1 ile 10 arasında puanlayın',
    desc: '1: Sakin ve dengeli | 10: Sürekli yüksek kortizol ve yoğun psikolojik baskı.',
    unit: 'puan',
    min: 1,
    max: 10,
    step: 1,
    defaultVal: 4,
    value: 4
  }
];

/**
 * Canlı "Ya Alışkanlıklarımı Değiştirseydim?" Simülatörü Kontrolleri
 */
const SIMULATOR_FIELDS = [
  { id: 'sigara', label: 'Günlük Sigara Tüketimi', unit: 'adet/gün', min: 0, max: 40, step: 1 },
  { id: 'alkol', label: 'Haftalık Alkol Tüketimi', unit: 'kadeh/hafta', min: 0, max: 21, step: 1 },
  { id: 'spor', label: 'Haftalık Düzenli Egzersiz', unit: 'gün/hafta', min: 0, max: 7, step: 1 },
  { id: 'kilo', label: 'Hedef Kilo', unit: 'kg', min: 40, max: 160, step: 1 },
  { id: 'beslenme', label: 'Beslenme Kalitesi (1-10)', unit: 'puan', min: 1, max: 10, step: 1 },
  { id: 'uyku', label: 'Günlük Uyku Süresi', unit: 'saat', min: 4, max: 12, step: 0.5 },
  { id: 'stres', label: 'Stres Düzeyi (1-10)', unit: 'puan', min: 1, max: 10, step: 1 }
];