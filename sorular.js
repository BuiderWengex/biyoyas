/**
 * Anket soruları ve canlı simülatör parametre tanımları
 */
const QUIZ_QUESTIONS = [
  {
    id: 'cinsiyet',
    category: 'Temel Profil',
    type: 'choice',
    title: 'Cinsiyetiniz nedir?',
    desc: 'Metabolizma hızı ve istatistiksel referans aralığını belirlemek için kullanılır.',
    options: [
      { value: 'erkek', label: 'Erkek', sub: 'Erkek fizyolojik referans aralığı' },
      { value: 'kadin', label: 'Kadın', sub: 'Kadın fizyolojik referans aralığı' }
    ],
    defaultVal: 'erkek',
    value: 'erkek'
  },
  {
    id: 'dogumTarihi',
    category: 'Temel Profil',
    type: 'date',
    title: 'Doğum tarihiniz nedir?',
    desc: 'Mevcut yaşınızı ve eğlence amaçlı yaşam ufku projeksiyon tarihinizi hesaplamak için kullanılır. Hiçbir sunucuya kaydedilmez.',
    defaultVal: '2001-05-15',
    value: '2001-05-15'
  },
  {
    id: 'boy',
    category: 'Vücut Ölçüleri',
    type: 'range',
    title: 'Boyunuz kaç santimetre?',
    desc: 'Vücut Kitle İndeksi (VKİ) ve ideal kilo aralığı hesaplamasında kilonuzla birlikte değerlendirilir.',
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
    desc: 'İdeal kilo aralığı, günlük kalori ve kilo × 1.6g protein ihtiyacınızı belirler.',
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
    desc: 'Hiç kullanmıyorsanız 0 olarak bırakabilirsiniz. Damar ve akciğer yaşlanması için en kritik göstergedir.',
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
    title: 'Haftada ortalama kaç kadeh alkol tüketiyorsunuz?',
    desc: 'Karaciğer yükü, uyku mimarisi ve hücresel yenilenme üzerindeki uzun vadeli etkiyi ölçer.',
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
    desc: 'En az 30 dakikalık tempolu yürüyüş, koşu, yüzme veya ağırlık antrenmanlarını kapsar.',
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
    desc: '1: Yoğun işlenmiş gıda, şeker ve fast-food | 10: Sebze, kaliteli protein ve sağlıklı yağ ağırlıklı düzen.',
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
    desc: 'Hücresel onarım ve hormon dengesi için ideal aralık 7 - 8.5 saattir.',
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
    title: 'Günlük stres düzeyinizi 1 ile 10 arasında puanlayın',
    desc: '1: Çok sakin ve dengeli | 10: Sürekli yoğun baskı ve kronik stres.',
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