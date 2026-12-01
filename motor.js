/**
 * BİYOYAŞ — Bilimsel Metabolizma Motoru, İstatistiksel Yaşam Tarzı Simülatörü ve Çok Sayfalı Arayüz Kontrolcüsü
 * Hesaplamalar kullanıcının tarayıcısında yerel olarak gerçekleştirilir; sağlık girdileri sunucuya kaydedilmez.
 */
const SITE_URL = 'https://biyoyas.com';

const TURKISH_MONTHS = [
  'Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran',
  'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'
];

const HealthEngine = {
  // 0. Doğum Tarihinden Kronolojik Yaş ve ±5 Yıl Belirsizlik Aralıklı Yaşam Ufku Hesaplama
  calculateAgeInfo(birthDateStr) {
    const fallback = '2001-05-15';
    const parts = (birthDateStr || fallback).split('-').map(Number);
    const year = parts[0] || 2001;
    const month = (parts[1] || 5) - 1;
    const day = parts[2] || 15;

    const birthDate = new Date(year, month, day);
    const now = new Date();

    let ageYears = now.getFullYear() - birthDate.getFullYear();
    const mDiff = now.getMonth() - birthDate.getMonth();
    if (mDiff < 0 || (mDiff === 0 && now.getDate() < birthDate.getDate())) {
      ageYears--;
    }

    ageYears = Math.max(15, Math.min(100, ageYears));
    const exactAge = Math.max(
      15,
      Math.round(((now - birthDate) / (365.2425 * 24 * 60 * 60 * 1000)) * 10) / 10
    );

    return {
      birthDate,
      ageYears,
      exactAge
    };
  },

  calculateProjectedDate(birthDateStr, totalLifespanYears) {
    const info = this.calculateAgeInfo(birthDateStr);
    const msPerYear = 365.2425 * 24 * 60 * 60 * 1000;
    const targetDate = new Date(info.birthDate.getTime() + totalLifespanYears * msPerYear);

    const day = targetDate.getDate();
    const monthName = TURKISH_MONTHS[targetDate.getMonth()];
    const year = targetDate.getFullYear();

    // Epidemiyolojik modeller bireysel genetik varyasyon nedeniyle ±5 yıl belirsizlik payı içerir
    const uncertaintyMargin = 5;
    const minYear = year - uncertaintyMargin;
    const maxYear = year + uncertaintyMargin;

    return {
      fullText: `${monthName} ${minYear} – ${maxYear} (±${uncertaintyMargin} Yıl)`,
      shortText: `${minYear} – ${maxYear}`,
      centralDateText: `${day} ${monthName} ${year}`,
      yearRange: `${minYear}–${maxYear}`,
      uncertaintyMargin
    };
  },

  // 1. VKİ (WHO Standardı) ve İdeal Kilo Aralığı Hesaplama
  calculateBMI(weightKg, heightCm) {
    const heightM = heightCm / 100.0;
    const bmi = weightKg / (heightM * heightM);
    const idealMin = Math.round(18.5 * heightM * heightM * 10) / 10;
    const idealMax = Math.round(24.9 * heightM * heightM * 10) / 10;

    let status = 'Normal Aralık';
    let badgeClass = 'bg-emerald-100 text-emerald-800';
    let diffText = 'WHO sağlıklı aralığında';

    if (bmi < 18.5) {
      status = 'Düşük Kilo';
      badgeClass = 'bg-amber-100 text-amber-800';
      diffText = `+${(idealMin - weightKg).toFixed(1)} kg alınabilir`;
    } else if (bmi <= 24.9) {
      status = 'Normal Aralık';
      badgeClass = 'bg-emerald-100 text-emerald-800';
      diffText = 'WHO sağlıklı aralığında';
    } else if (bmi <= 29.9) {
      status = 'Fazla Kilolu';
      badgeClass = 'bg-amber-100 text-amber-800';
      diffText = `-${(weightKg - idealMax).toFixed(1)} kg verilmeli`;
    } else if (bmi <= 34.9) {
      status = '1. Derece Obezite';
      badgeClass = 'bg-rose-100 text-rose-800';
      diffText = `-${(weightKg - idealMax).toFixed(1)} kg verilmeli`;
    } else {
      status = 'İleri Derece Obezite';
      badgeClass = 'bg-rose-100 text-rose-800';
      diffText = `-${(weightKg - idealMax).toFixed(1)} kg verilmeli`;
    }

    return {
      value: bmi.toFixed(1),
      numeric: bmi,
      status,
      badgeClass,
      idealMin,
      idealMax,
      diffText
    };
  },

  // 2. Kalori (Mifflin-St Jeor) ve ISSN / EFSA Uyumlu Dinamik Protein-Makro Motoru
  calculateMetabolic(gender, weightKg, heightCm, age, exerciseDays, goal = 'maintain') {
    let bmr = (10 * weightKg) + (6.25 * heightCm) - (5 * age);
    bmr += gender === 'kadin' ? -161 : 5;
    bmr = Math.round(bmr);

    // Fiziksel Aktivite Düzeyi (PAL) Çarpanları
    let multiplier = 1.2;
    if (exerciseDays >= 1 && exerciseDays <= 2) multiplier = 1.325;
    else if (exerciseDays >= 3 && exerciseDays <= 4) multiplier = 1.45;
    else if (exerciseDays >= 5 && exerciseDays <= 6) multiplier = 1.6;
    else if (exerciseDays === 7) multiplier = 1.75;

    const tdee = Math.round(bmr * multiplier);

    let targetCalories = tdee;
    let goalTitle = 'Form Koruma';
    if (goal === 'cut') {
      const minSafe = gender === 'kadin' ? 1250 : 1500;
      targetCalories = Math.max(minSafe, tdee - 450);
      goalTitle = 'Yağ Yakımı';
    } else if (goal === 'bulk') {
      targetCalories = tdee + 300;
      goalTitle = 'Kas Kazanımı';
    }

    // Bilimsel Protein Çarpanı (EFSA 0.83 g/kg temel referansı & ISSN 1.4-2.0 g/kg egzersiz rehberi)
    let proteinMultiplier = 0.9;
    let proteinSourceNote = 'EFSA Temel Yetişkin Referansı (Hareketsiz Yaşam)';

    if (goal === 'cut') {
      // Kalori açığında yağsız kas kütlesini korumak için protein artırılır (ISSN)
      proteinMultiplier = exerciseDays >= 3 ? 1.8 : 1.6;
      proteinSourceNote = 'ISSN Kalori Açığı Kas Koruma Standardı';
    } else if (goal === 'bulk') {
      // Kas protein sentezini (MPS) desteklemek için ISSN 1.6 - 1.8 g/kg aralığı
      proteinMultiplier = exerciseDays >= 3 ? 1.8 : 1.6;
      proteinSourceNote = 'ISSN Kas Protein Sentezi (Hipertrofi) Standardı';
    } else {
      // Form koruma: aktivite yoğunluğuna göre kademeli artış
      if (exerciseDays === 0) {
        proteinMultiplier = 0.9;
        proteinSourceNote = 'EFSA Temel Yetişkin Referansı (~0.83–0.9 g/kg)';
      } else if (exerciseDays <= 2) {
        proteinMultiplier = 1.2;
        proteinSourceNote = 'Hafif Aktivite Dengeli Protein Aralığı';
      } else if (exerciseDays <= 4) {
        proteinMultiplier = 1.4;
        proteinSourceNote = 'ISSN Orta Düzey Egzersiz Standardı (1.4 g/kg)';
      } else {
        proteinMultiplier = 1.6;
        proteinSourceNote = 'ISSN Yoğun Antrenman Standardı (1.6 g/kg)';
      }
    }

    const protein = Math.round(weightKg * proteinMultiplier);
    const proteinKcal = protein * 4;

    // Hormonal denge ve yağda çözünen vitaminler için sağlıklı yağ oranı
    const fatMultiplier = goal === 'cut' ? 0.8 : 0.85;
    const fat = Math.round(weightKg * fatMultiplier);
    const fatKcal = fat * 9;

    // Kalan enerjiden karbonhidrat hesaplaması
    const remainingKcal = Math.max(160, targetCalories - proteinKcal - fatKcal);
    const carbs = Math.round(remainingKcal / 4);
    const carbsKcal = carbs * 4;

    return {
      bmr,
      tdee,
      targetCalories,
      goalTitle,
      proteinMultiplier,
      proteinSourceNote,
      macros: {
        protein,
        proteinKcal,
        carbs,
        carbsKcal,
        fat,
        fatKcal
      }
    };
  },

  // 3. Günlük Su İhtiyacı (EFSA / IOM Hidrasyon Yaklaşımı)
  calculateWater(weightKg, activeMinutesPerDay) {
    const baseLiters = weightKg * 0.033;
    const activityLiters = (activeMinutesPerDay / 30) * 0.35;
    const totalLiters = Math.round((baseLiters + activityLiters) * 100) / 100;
    const glasses = Math.round(totalLiters / 0.2);
    return {
      liters: totalLiters.toFixed(2),
      glasses
    };
  },

  // 4. Vücut Yağ Oranı (Hodgdon & Beckett US Navy Antropometrik Formülü)
  calculateBodyFatNavy(gender, heightCm, neckCm, waistCm, hipCm) {
    let bf = 0;
    if (gender === 'erkek') {
      const diff = Math.max(1, waistCm - neckCm);
      bf = 495 / (1.0324 - 0.19077 * Math.log10(diff) + 0.15456 * Math.log10(heightCm)) - 450;
    } else {
      const diff = Math.max(1, waistCm + hipCm - neckCm);
      bf = 495 / (1.29579 - 0.35004 * Math.log10(diff) + 0.22100 * Math.log10(heightCm)) - 450;
    }

    bf = Math.max(3, Math.min(60, Math.round(bf * 10) / 10));

    let category = 'Normal / Dengeli';
    let badgeClass = 'bg-emerald-100 text-emerald-800';

    if (gender === 'erkek') {
      if (bf < 6) { category = 'Temel Yağ (Çok Düşük)'; badgeClass = 'bg-amber-100 text-amber-800'; }
      else if (bf <= 17) { category = 'Atletik / Fit Aralık'; badgeClass = 'bg-emerald-100 text-emerald-800'; }
      else if (bf <= 24) { category = 'Ortalama / Kabul Edilebilir'; badgeClass = 'bg-sky-100 text-sky-800'; }
      else { category = 'Yüksek Yağ Oranı'; badgeClass = 'bg-rose-100 text-rose-800'; }
    } else {
      if (bf < 14) { category = 'Temel Yağ (Çok Düşük)'; badgeClass = 'bg-amber-100 text-amber-800'; }
      else if (bf <= 24) { category = 'Atletik / Fit Aralık'; badgeClass = 'bg-emerald-100 text-emerald-800'; }
      else if (bf <= 31) { category = 'Ortalama / Kabul Edilebilir'; badgeClass = 'bg-sky-100 text-sky-800'; }
      else { category = 'Yüksek Yağ Oranı'; badgeClass = 'bg-rose-100 text-rose-800'; }
    }

    return { percentage: bf.toFixed(1), category, badgeClass };
  },

  // 5. Yaşam Tarzı Temelli İstatistiksel Biyolojik Yaş & Yaşam Ufku Analizi
  calculateFullReport(data) {
    const ageInfo = this.calculateAgeInfo(data.dogumTarihi);
    const yas = ageInfo.ageYears;

    // TÜİK & WHO Türkiye yaşam beklentisi referans ortalamaları
    const baseExpectancy = data.cinsiyet === 'kadin' ? 81.2 : 76.5;
    let omur = baseExpectancy;
    let skor = 75.0;
    const factors = [];

    // VKİ Etkisi
    const bmiObj = this.calculateBMI(data.kilo, data.boy);
    const vki = bmiObj.numeric;
    if (vki >= 18.5 && vki <= 24.9) {
      omur += 2.2;
      skor += 7;
      factors.push({ text: '+2.2 Yıl: İdeal VKİ Aralığı', positive: true });
    } else if (vki >= 25.0 && vki <= 29.9) {
      omur -= 1.4;
      skor -= 5;
      factors.push({ text: '-1.4 Yıl: Fazla Kilo', positive: false });
    } else if (vki >= 30.0 && vki <= 34.9) {
      omur -= 3.8;
      skor -= 13;
      factors.push({ text: '-3.8 Yıl: 1. Derece Obezite', positive: false });
    } else if (vki >= 35.0) {
      omur -= 7.0;
      skor -= 22;
      factors.push({ text: '-7.0 Yıl: İleri Obezite Riski', positive: false });
    } else {
      omur -= 1.8;
      skor -= 7;
      factors.push({ text: '-1.8 Yıl: Düşük Kilo', positive: false });
    }

    // Sigara Etkisi
    if (data.sigara === 0) {
      omur += 1.5;
      skor += 5;
      factors.push({ text: '+1.5 Yıl: Sigarasız Yaşam', positive: true });
    } else {
      const sigaraLoss = Math.round((1.5 + data.sigara * 0.24) * 10) / 10;
      omur -= sigaraLoss;
      skor -= 5 + data.sigara * 1.05;
      factors.push({ text: `-${sigaraLoss} Yıl: Sigara Tüketimi`, positive: false });
    }

    // Spor Etkisi
    if (data.spor >= 3) {
      const sporGain = Math.round(data.spor * 0.65 * 10) / 10;
      omur += sporGain;
      skor += data.spor * 2.2;
      factors.push({ text: `+${sporGain} Yıl: Düzenli Egzersiz`, positive: true });
    } else if (data.spor === 0) {
      omur -= 1.5;
      skor -= 6;
      factors.push({ text: '-1.5 Yıl: Hareketsiz Yaşam', positive: false });
    } else {
      omur += data.spor * 0.5;
      skor += data.spor * 1.8;
    }

    // Beslenme Etkisi
    if (data.beslenme >= 8) {
      omur += 1.8;
      skor += 6;
      factors.push({ text: '+1.8 Yıl: Dengeli Beslenme', positive: true });
    } else if (data.beslenme <= 3) {
      omur -= 2.2;
      skor -= 8;
      factors.push({ text: '-2.2 Yıl: İşlenmiş Gıda Ağırlığı', positive: false });
    }

    // Uyku Etkisi
    if (data.uyku >= 7.0 && data.uyku <= 8.5) {
      omur += 1.3;
      skor += 4;
      factors.push({ text: '+1.3 Yıl: Optimal Uyku Süresi', positive: true });
    } else if (data.uyku < 6.0 || data.uyku > 10.0) {
      omur -= 2.2;
      skor -= 9;
      factors.push({ text: '-2.2 Yıl: Düzensiz Uyku Süresi', positive: false });
    }

    // Alkol Etkisi
    if (data.alkol > 4) {
      const alkolLoss = Math.round((data.alkol - 4) * 0.32 * 10) / 10;
      omur -= alkolLoss;
      skor -= (data.alkol - 4) * 1.1;
      factors.push({ text: `-${alkolLoss} Yıl: Yüksek Alkol Tüketimi`, positive: false });
    }

    // Stres Etkisi
    if (data.stres > 6) {
      const stresLoss = Math.round((data.stres - 5) * 0.55 * 10) / 10;
      omur -= stresLoss;
      skor -= (data.stres - 5) * 2.8;
      factors.push({ text: `-${stresLoss} Yıl: Kronik Stres Yükü`, positive: false });
    } else if (data.stres <= 3) {
      omur += 1.0;
      skor += 4;
      factors.push({ text: '+1.0 Yıl: Düşük Stres Yükü', positive: true });
    }

    skor = Math.max(5, Math.min(100, Math.round(skor)));
    const tahminiOmur = Math.max(yas + 1.0, Math.round(omur * 10) / 10);
    const minOmur = Math.max(yas + 0.5, Math.round((tahminiOmur - 5) * 10) / 10);
    const maxOmur = Math.round((tahminiOmur + 5) * 10) / 10;
    const kalanYil = Math.round((tahminiOmur - yas) * 10) / 10;
    const horizonDate = this.calculateProjectedDate(data.dogumTarihi, tahminiOmur);

    // İstatistiksel Yaşam Tarzı Yaşı (Epigenetik test değil, yaşam tarzı risk farkı modelidir)
    const deltaFromBase = tahminiOmur - baseExpectancy;
    const biyolojikYas = Math.max(15, Math.round((yas - deltaFromBase) * 10) / 10);
    const yasFarki = Math.round((yas - biyolojikYas) * 10) / 10;
    const agingSpeed = (biyolojikYas / yas).toFixed(2);

    let archetype = { title: 'Dengeli Potansiyel', tag: 'SAĞLIKLI RİTİM', shortTag: 'DENGELİ PROFİL' };
    if (skor >= 82) {
      archetype = { title: 'Düşük Riskli Yaşam Profili', tag: 'ÜST %10 RİTİM', shortTag: 'ELİT RİTİM' };
    } else if (skor >= 62) {
      archetype = { title: 'Dengeli Potansiyel', tag: 'SAĞLIKLI RİTİM', shortTag: 'DENGELİ PROFİL' };
    } else if (skor >= 42) {
      archetype = { title: 'Gelişime Açık Profil', tag: 'OPTİMİZASYON GEREKLİ', shortTag: 'GELİŞİM MODU' };
    } else {
      archetype = { title: 'Yüksek Alışkanlık Stresi', tag: 'DEĞİŞİM SİNYALİ', shortTag: 'RİSK SİNYALİ' };
    }

    const metabolic = this.calculateMetabolic(data.cinsiyet, data.kilo, data.boy, yas, data.spor, 'maintain');
    const water = this.calculateWater(data.kilo, (data.spor * 35) / 7);

    return {
      yas,
      skor,
      tahminiOmur,
      minOmur,
      maxOmur,
      kalanYil,
      horizonDate,
      biyolojikYas,
      yasFarki,
      agingSpeed,
      archetype,
      bmi: bmiObj,
      metabolic,
      water,
      factors
    };
  }
};

/**
 * Kaydırıcı (Range Input) Dolgu Çubuğu Senkronizasyonu
 */
function updateSliderFill(slider) {
  if (!slider) return;
  const min = parseFloat(slider.min) || 0;
  const max = parseFloat(slider.max) || 100;
  const val = parseFloat(slider.value) || 0;
  const percent = Math.max(0, Math.min(100, ((val - min) / (max - min)) * 100));
  slider.style.setProperty('--range-progress', `${percent}%`);
}

/**
 * Sosyal Paylaşım Kartı (1080x1350 PNG) Üretici
 */
function downloadStoryCardPNG(report) {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1350;
  const ctx = canvas.getContext('2d');

  // Arka Plan Gradyanı
  const bgGrad = ctx.createLinearGradient(0, 0, 1080, 1350);
  bgGrad.addColorStop(0, '#0F172A');
  bgGrad.addColorStop(0.65, '#162238');
  bgGrad.addColorStop(1, '#090D16');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, 1080, 1350);

  // Üst Zümrüt Yeşili Şerit
  ctx.fillStyle = '#10B981';
  ctx.fillRect(0, 0, 1080, 16);

  // Dekoratif Çember Işığı
  ctx.fillStyle = 'rgba(16, 185, 129, 0.10)';
  ctx.beginPath();
  ctx.arc(900, 220, 270, 0, Math.PI * 2);
  ctx.fill();

  // Marka Başlığı
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 44px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('BİYOYAŞ', 80, 115);

  ctx.fillStyle = '#6EE7B7';
  ctx.font = '700 20px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('YAŞAM TARZI TEMELLİ İSTATİSTİKSEL SİMÜLASYON', 80, 152);

  // Arketip Rozeti
  ctx.fillStyle = '#10B981';
  ctx.beginPath();
  ctx.roundRect(80, 200, 380, 52, 26);
  ctx.fill();

  ctx.fillStyle = '#0F172A';
  ctx.font = '800 20px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(report.archetype.tag, 110, 234);

  // Ana Başlık
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 48px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(report.archetype.title, 80, 325);

  // Kimlik vs Tahmini Yaşam Tarzı Yaşı Kartı
  ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
  ctx.beginPath();
  ctx.roundRect(80, 380, 920, 355, 32);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Sol: Kimlik Yaşı
  ctx.fillStyle = '#CBD5E1';
  ctx.font = '700 24px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('KİMLİK YAŞI', 140, 455);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 108px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(`${report.yas}`, 140, 585);

  // Orta Ok
  ctx.fillStyle = '#10B981';
  ctx.font = '800 64px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('→', 465, 565);

  // Sağ: Simüle Biyolojik Yaş
  ctx.fillStyle = '#6EE7B7';
  ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('SİMÜLE BİYOLOJİK YAŞ', 585, 455);

  ctx.fillStyle = report.yasFarki >= 0 ? '#34D399' : '#FDA4AF';
  ctx.font = '800 112px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(`${report.biyolojikYas}`, 585, 585);

  // Fark Alt Yazısı
  let diffHeadline = 'Kronolojik yaşınla uyumlu yaşam tarzı profili';
  if (report.yasFarki > 0.3) diffHeadline = `Alışkanlık skoru gerçek yaşından ${report.yasFarki} yıl daha genç!`;
  else if (report.yasFarki < -0.3) diffHeadline = `Alışkanlık yükü gerçek yaşından ${Math.abs(report.yasFarki)} yıl daha yüksek!`;

  ctx.fillStyle = '#E2E8F0';
  ctx.font = '700 25px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(diffHeadline, 140, 682);

  // 3 Alt Metrik Kutusu
  const metrics = [
    { label: 'YAŞAM SKORU', val: `${report.skor} / 100`, color: '#34D399' },
    { label: 'UFUK ARALIĞI (±5Y)', val: `${report.horizonDate.shortText}`, color: '#FFFFFF' },
    { label: 'YAŞLANMA HIZI', val: `${report.agingSpeed}x`, color: '#6EE7B7' }
  ];

  metrics.forEach((m, idx) => {
    const x = 80 + idx * 315;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
    ctx.beginPath();
    ctx.roundRect(x, 780, 290, 200, 24);
    ctx.fill();

    ctx.fillStyle = '#94A3B8';
    ctx.font = '700 19px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(m.label, x + 24, 840);

    ctx.fillStyle = m.color;
    ctx.font = '800 32px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(m.val, x + 24, 918);
  });

  // Alt Meydan Okuma & Site Bağlantısı Şeridi
  ctx.fillStyle = '#10B981';
  ctx.beginPath();
  ctx.roundRect(80, 1040, 920, 145, 28);
  ctx.fill();

  ctx.fillStyle = '#0F172A';
  ctx.font = '800 34px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Senin yaşam tarzı yaşın kaç?', 130, 1105);

  ctx.fillStyle = '#064E3B';
  ctx.font = '700 24px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Ücretsiz test et: biyoyas.com • 60 saniyede analizini gör', 130, 1148);

  // Bilimsel Sınırlılık Notu
  ctx.fillStyle = '#94A3B8';
  ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('İstatistiksel farkındalık simülasyonudur; klinik tanı veya kesin ömür tahmini değildir.', 120, 1255);

  const link = document.createElement('a');
  link.download = `biyoyas-analiz-${report.biyolojikYas}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

/**
 * Çok Sayfalı (MPA) Uygulama Başlatıcısı
 */
document.addEventListener('DOMContentLoaded', () => {
  const urlParams = new URLSearchParams(window.location.search);

  function showToast(msg) {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.remove('opacity-0');
    setTimeout(() => toast.classList.add('opacity-0'), 2600);
  }

  // Yasal Uyarı Modal Kontrolleri (Varsa bağla)
  const legalModal = document.getElementById('legal-modal');
  const openLegalBtn = document.getElementById('open-legal-modal');
  if (legalModal && openLegalBtn) {
    openLegalBtn.addEventListener('click', () => {
      legalModal.classList.remove('hidden');
      legalModal.classList.add('flex');
    });
    ['close-legal-modal', 'accept-legal-modal'].forEach(id => {
      const btn = document.getElementById(id);
      if (btn) {
        btn.addEventListener('click', () => {
          legalModal.classList.add('hidden');
          legalModal.classList.remove('flex');
        });
      }
    });
  }

  // Mobil Menü Aç/Kapa Desteği (Çok sayfalı navigasyon için)
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const mobileMenuPanel = document.getElementById('mobile-menu-panel');
  if (mobileMenuBtn && mobileMenuPanel) {
    mobileMenuBtn.addEventListener('click', () => {
      mobileMenuPanel.classList.toggle('hidden');
    });
  }

  // =========================================================
  // BÖLÜM A: ANA SAYFA BİYOLOJİK YAŞ TESTİ & SİMÜLATÖRÜ
  // =========================================================
  const quizSection = document.getElementById('quiz-section');
  const resultSection = document.getElementById('result-section');

  if (quizSection && resultSection && typeof QUIZ_QUESTIONS !== 'undefined') {
    let currentStep = 0;
    let baseReport = null;
    let simValues = {};

    const questionCard = document.getElementById('question-card');
    const questionCategory = document.getElementById('question-category');
    const stepIndicator = document.getElementById('step-indicator');
    const percentIndicator = document.getElementById('percent-indicator');
    const progressBar = document.getElementById('progress-bar');
    const questionTitle = document.getElementById('question-title');
    const questionDesc = document.getElementById('question-desc');
    const choiceContainer = document.getElementById('choice-container');
    const dateContainer = document.getElementById('date-container');
    const birthDateInput = document.getElementById('birth-date-input');
    const calculatedAgeBadge = document.getElementById('calculated-age-badge');
    const numericContainer = document.getElementById('numeric-container');
    const manualInput = document.getElementById('manual-input');
    const unitLabel = document.getElementById('unit-label');
    const rangeSlider = document.getElementById('range-slider');
    const minLabel = document.getElementById('min-label');
    const maxLabel = document.getElementById('max-label');
    const prevBtn = document.getElementById('prev-btn');
    const nextBtn = document.getElementById('next-btn');

    function updateBirthDatePreview() {
      const q = QUIZ_QUESTIONS.find(item => item.id === 'dogumTarihi');
      if (!q || !birthDateInput) return;
      if (birthDateInput.value) {
        q.value = birthDateInput.value;
      } else {
        birthDateInput.value = q.value;
      }
      const info = HealthEngine.calculateAgeInfo(q.value);
      if (calculatedAgeBadge) {
        calculatedAgeBadge.textContent = `${info.ageYears} Yaş`;
      }
    }

    if (birthDateInput) {
      birthDateInput.addEventListener('input', updateBirthDatePreview);
      birthDateInput.addEventListener('change', updateBirthDatePreview);
    }

    function renderQuestion() {
      const q = QUIZ_QUESTIONS[currentStep];
      const total = QUIZ_QUESTIONS.length;
      const stepNum = currentStep + 1;
      const percent = Math.round((stepNum / total) * 100);

      questionCard.classList.remove('fade-slide');
      void questionCard.offsetWidth;
      questionCard.classList.add('fade-slide');

      questionCategory.textContent = q.category;
      stepIndicator.textContent = `ADIM ${stepNum} / ${total}`;
      percentIndicator.textContent = `Tamamlanma: %${percent}`;
      progressBar.style.width = `${(stepNum / total) * 100}%`;

      questionTitle.textContent = q.title;
      questionDesc.textContent = q.desc;

      choiceContainer.classList.add('hidden');
      dateContainer.classList.add('hidden');
      numericContainer.classList.add('hidden');

      if (q.type === 'choice') {
        choiceContainer.classList.remove('hidden');
        choiceContainer.innerHTML = '';

        q.options.forEach(opt => {
          const isSelected = q.value === opt.value;
          const iconSvg = opt.value === 'erkek'
            ? '<svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24"><circle cx="10" cy="14" r="5"/><path stroke-linecap="round" stroke-linejoin="round" d="M19 5l-5.4 5.4M14 5h5v5"/></svg>'
            : '<svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24"><circle cx="12" cy="9" r="5"/><path stroke-linecap="round" stroke-linejoin="round" d="M12 14v7M9 18h6"/></svg>';

          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = `p-5 rounded-xl border-2 text-left transition-all duration-150 cursor-pointer ${
            isSelected
              ? 'border-brand-emerald bg-emerald-50/50 shadow-sm -translate-y-0.5'
              : 'border-slate-200 bg-slate-50 hover:border-brand-navy/40 hover:bg-white'
          }`;
          btn.innerHTML = `
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-3">
                <span class="w-9 h-9 rounded-lg flex items-center justify-center ${
                  isSelected ? 'bg-brand-emerald text-slate-950' : 'bg-white text-brand-navy border border-slate-200'
                }">
                  ${iconSvg}
                </span>
                <span class="text-base font-extrabold text-brand-navy">${opt.label}</span>
              </div>
              <span class="w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                isSelected ? 'border-brand-emeraldDark' : 'border-slate-300'
              }">
                ${isSelected ? '<span class="w-2.5 h-2.5 rounded-full bg-brand-emeraldDark"></span>' : ''}
              </span>
            </div>
            <p class="text-xs text-slate-500 mt-2.5 pl-12">${opt.sub}</p>
          `;
          btn.addEventListener('click', () => {
            q.value = opt.value;
            renderQuestion();
          });
          choiceContainer.appendChild(btn);
        });
      } else if (q.type === 'date') {
        dateContainer.classList.remove('hidden');
        birthDateInput.value = q.value;
        updateBirthDatePreview();
      } else {
        numericContainer.classList.remove('hidden');

        unitLabel.textContent = q.unit;
        rangeSlider.min = q.min;
        rangeSlider.max = q.max;
        rangeSlider.step = q.step;
        rangeSlider.value = q.value;
        updateSliderFill(rangeSlider);

        manualInput.min = q.min;
        manualInput.max = q.max;
        manualInput.step = q.step;
        manualInput.value = q.value;

        minLabel.textContent = `En az: ${q.min} ${q.unit}`;
        maxLabel.textContent = `En fazla: ${q.max} ${q.unit}`;
      }

      prevBtn.classList.toggle('hidden', currentStep === 0);

      if (currentStep === total - 1) {
        nextBtn.textContent = 'Analizi Tamamla ve Sonucu Gör ✓';
        nextBtn.className = 'px-7 py-3.5 rounded-xl text-sm font-extrabold text-slate-950 bg-brand-emerald hover:bg-brand-emeraldDark hover:text-white shadow-md transition cursor-pointer';
      } else {
        nextBtn.textContent = 'Sonraki Soru →';
        nextBtn.className = 'px-7 py-3.5 rounded-xl text-sm font-bold text-white bg-brand-navy hover:bg-brand-navyLight shadow-md transition cursor-pointer';
      }
    }

    rangeSlider.addEventListener('input', (e) => {
      const q = QUIZ_QUESTIONS[currentStep];
      const val = parseFloat(e.target.value);
      q.value = val;
      manualInput.value = val;
      updateSliderFill(rangeSlider);
    });

    function syncManualInput() {
      const q = QUIZ_QUESTIONS[currentStep];
      if (q.type === 'date') {
        updateBirthDatePreview();
        return;
      }
      if (q.type !== 'range') return;
      let val = parseFloat(manualInput.value);
      if (isNaN(val)) {
        val = q.value;
      } else {
        val = Math.max(q.min, Math.min(q.max, val));
        val = q.step === 1 ? Math.round(val) : Math.round(val * 2) / 2;
      }
      q.value = val;
      manualInput.value = val;
      rangeSlider.value = val;
      updateSliderFill(rangeSlider);
    }

    manualInput.addEventListener('change', syncManualInput);
    manualInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        syncManualInput();
        nextBtn.click();
      }
    });

    nextBtn.addEventListener('click', () => {
      syncManualInput();
      if (currentStep < QUIZ_QUESTIONS.length - 1) {
        currentStep++;
        renderQuestion();
      } else {
        showResults();
      }
    });

    prevBtn.addEventListener('click', () => {
      syncManualInput();
      if (currentStep > 0) {
        currentStep--;
        renderQuestion();
      }
    });

    function showResults() {
      delete resultSection.dataset.editing;
      const data = {};
      QUIZ_QUESTIONS.forEach(q => { data[q.id] = q.value; });

      baseReport = HealthEngine.calculateFullReport(data);
      simValues = { ...data };

      quizSection.classList.add('hidden');
      resultSection.classList.remove('hidden');

      document.getElementById('res-archetype-tag').textContent = baseReport.archetype.tag;
      document.getElementById('res-archetype-title').textContent = baseReport.archetype.title;
      document.getElementById('res-real-age').textContent = `${baseReport.yas} Yaş`;
      document.getElementById('res-bio-age-inline').textContent = `${baseReport.biyolojikYas} Yaş`;

      const maxBarAge = Math.max(baseReport.yas, baseReport.biyolojikYas, 60);
      document.getElementById('res-age-bar-real').style.width = `${Math.min(100, (baseReport.yas / maxBarAge) * 100)}%`;
      document.getElementById('res-age-bar-bio').style.width = `${Math.min(100, (baseReport.biyolojikYas / maxBarAge) * 100)}%`;

      const bioAgeEl = document.getElementById('res-bio-age');
      const bioDiffEl = document.getElementById('res-bio-diff');
      const bioBarEl = document.getElementById('res-age-bar-bio');
      bioAgeEl.textContent = `${baseReport.biyolojikYas}`;

      if (baseReport.yasFarki > 0.3) {
        bioAgeEl.className = 'text-5xl sm:text-6xl font-extrabold text-emerald-400 mt-2 tracking-tight';
        bioDiffEl.className = 'text-sm sm:text-base font-bold text-emerald-400 mt-1.5';
        bioDiffEl.textContent = `Yaşam tarzı skorunuz kimlik yaşınızdan ${baseReport.yasFarki} yıl daha genç!`;
        bioBarEl.className = 'h-full bg-brand-emerald rounded-full transition-all duration-500';
      } else if (baseReport.yasFarki < -0.3) {
        bioAgeEl.className = 'text-5xl sm:text-6xl font-extrabold text-amber-300 mt-2 tracking-tight';
        bioDiffEl.className = 'text-sm sm:text-base font-bold text-amber-300 mt-1.5';
        bioDiffEl.textContent = `Alışkanlık yükünüz kimlik yaşınızdan ${Math.abs(baseReport.yasFarki)} yıl daha yüksek`;
        bioBarEl.className = 'h-full bg-amber-400 rounded-full transition-all duration-500';
      } else {
        bioAgeEl.className = 'text-5xl sm:text-6xl font-extrabold text-sky-300 mt-2 tracking-tight';
        bioDiffEl.className = 'text-sm sm:text-base font-bold text-sky-200 mt-1.5';
        bioDiffEl.textContent = 'Yaşam tarzı profiliniz kronolojik yaşınızla uyumlu';
        bioBarEl.className = 'h-full bg-sky-400 rounded-full transition-all duration-500';
      }

      // Biyolojik Yaş Kartı İçi & Bandı: ±5 Yıl Belirsizlik Aralıklı Yaşam Ufku
      const heroHorizonEl = document.getElementById('res-hero-horizon');
      if (heroHorizonEl) {
        heroHorizonEl.textContent = baseReport.horizonDate.fullText;
      }
      const horizonDateEl = document.getElementById('res-horizon-date');
      if (horizonDateEl) {
        horizonDateEl.textContent = baseReport.horizonDate.fullText;
      }
      const remainingEl = document.getElementById('res-remaining');
      if (remainingEl) {
        remainingEl.textContent = `İstatistiksel beklenti aralığı: ${baseReport.minOmur} – ${baseReport.maxOmur} yaş (~${baseReport.kalanYil} yıl)`;
      }

      // Yaşam Skoru
      const scoreEl = document.getElementById('res-score');
      const badgeEl = document.getElementById('res-score-badge');
      const scoreBar = document.getElementById('res-score-bar');
      scoreEl.textContent = `${baseReport.skor} / 100`;
      scoreBar.style.width = `${baseReport.skor}%`;
      scoreEl.className = 'text-2xl sm:text-3xl font-extrabold mt-1.5';

      if (baseReport.skor >= 80) {
        scoreEl.classList.add('text-brand-emeraldDark');
        scoreBar.className = 'h-full bg-brand-emerald rounded-full transition-all duration-500';
        badgeEl.textContent = 'Düşük Riskli Profil';
      } else if (baseReport.skor >= 60) {
        scoreEl.classList.add('text-brand-navy');
        scoreBar.className = 'h-full bg-brand-navy rounded-full transition-all duration-500';
        badgeEl.textContent = 'Dengeli Profil';
      } else if (baseReport.skor >= 40) {
        scoreEl.classList.add('text-amber-600');
        scoreBar.className = 'h-full bg-amber-500 rounded-full transition-all duration-500';
        badgeEl.textContent = 'Geliştirilebilir';
      } else {
        scoreEl.classList.add('text-rose-600');
        scoreBar.className = 'h-full bg-rose-500 rounded-full transition-all duration-500';
        badgeEl.textContent = 'Yüksek Riskli Alışkanlıklar';
      }

      // Projeksiyon Süresi & Yaşlanma Hızı
      document.getElementById('res-lifespan').textContent = `${baseReport.minOmur}–${baseReport.maxOmur} Yıl`;

      const speedNum = parseFloat(baseReport.agingSpeed);
      const speedEl = document.getElementById('res-aging-speed');
      const speedDescEl = document.getElementById('res-aging-speed-desc');
      speedEl.textContent = `${baseReport.agingSpeed}x`;
      if (speedNum < 0.98) {
        const pct = Math.round((1 - speedNum) * 100);
        speedDescEl.className = 'text-xs font-bold text-brand-emeraldDark mt-2';
        speedDescEl.textContent = `Referanstan %${pct} daha yavaş`;
      } else if (speedNum > 1.02) {
        const pct = Math.round((speedNum - 1) * 100);
        speedDescEl.className = 'text-xs font-bold text-amber-600 mt-2';
        speedDescEl.textContent = `Referanstan %${pct} daha hızlı`;
      } else {
        speedDescEl.className = 'text-xs font-semibold text-slate-500 mt-2';
        speedDescEl.textContent = 'Standart referans hızı';
      }

      // VKİ & Dinamik Metabolik Özet
      document.getElementById('res-bmi').textContent = baseReport.bmi.value;
      document.getElementById('res-bmi-status').textContent = baseReport.bmi.status;
      document.getElementById('res-ideal-weight').textContent = `${baseReport.bmi.idealMin} – ${baseReport.bmi.idealMax} kg`;
      document.getElementById('res-weight-diff').textContent = baseReport.bmi.diffText;
      document.getElementById('res-tdee').textContent = `${baseReport.metabolic.tdee.toLocaleString('tr-TR')} kcal/gün`;
      document.getElementById('res-bmr').textContent = `BMH: ${baseReport.metabolic.bmr}`;
      document.getElementById('res-protein-water').textContent =
        `${baseReport.metabolic.macros.protein}g Prot • ${baseReport.water.liters}L Su`;

      const proteinTagEl = document.getElementById('res-protein-tag');
      if (proteinTagEl) {
        proteinTagEl.textContent = `Kilo × ${baseReport.metabolic.proteinMultiplier}g`;
      }

      // Alt Hesaplayıcı Sayfalarına Kişisel Verilerle Geçiş Bağlantısı (Varsa güncelle)
      const queryStr = `?cinsiyet=${encodeURIComponent(data.cinsiyet)}&yas=${baseReport.yas}&boy=${data.boy}&kilo=${data.kilo}&spor=${data.spor}`;
      const calLink = document.getElementById('link-to-calorie');
      if (calLink) calLink.href = `kalori-makro-hesaplama.html${queryStr}`;
      const bmiLink = document.getElementById('link-to-bmi');
      if (bmiLink) bmiLink.href = `vki-ideal-kilo-hesaplama.html${queryStr}`;
      const bfLink = document.getElementById('link-to-bodyfat');
      if (bfLink) bfLink.href = `vucut-yag-orani-hesaplama.html${queryStr}`;
      const waterLink = document.getElementById('link-to-water');
      if (waterLink) waterLink.href = `gunluk-su-ihtiyaci-hesaplama.html${queryStr}`;

      // Sosyal Kart Önizlemesi Güncelleme
      document.getElementById('social-card-badge').textContent = baseReport.archetype.shortTag;
      document.getElementById('social-card-bio').textContent = `${baseReport.biyolojikYas}`;
      document.getElementById('social-card-score').textContent = `${baseReport.skor}/100`;
      document.getElementById('social-card-lifespan').textContent = `${baseReport.horizonDate.shortText}`;
      document.getElementById('social-card-headline').textContent =
        `"Kimliğimde ${baseReport.yas} yazıyor ama BİYOYAŞ simülasyonunda yaşam tarzı yaşım ${baseReport.biyolojikYas} çıktı!"`;

      // Bilimsel Sınırlılık Vurgulu Değerlendirme Yorumu
      const commentEl = document.getElementById('res-comment');
      if (baseReport.skor >= 80) {
        commentEl.innerHTML = `<strong>Güçlü Alışkanlık Profili:</strong> Bildirdiğiniz yaşam tarzı alışkanlıkları istatistiksel risk katsayılarını aşağı çekiyor. Kronolojik yaşınız <strong>${baseReport.yas}</strong> iken simüle edilen yaşam tarzı yaşınız <strong>${baseReport.biyolojikYas}</strong> olarak hesaplandı. <em>Not: Bu değer klinik bir DNA/kan testi değil, popülasyon istatistiklerine dayalı bir göstergedir.</em>`;
      } else if (baseReport.skor >= 60) {
        commentEl.innerHTML = `<strong>Dengeli Profil:</strong> Temel yaşam tarzı göstergeleriniz stabil; ancak aşağıdaki canlı simülatörden uyku, beslenme veya egzersiz alışkanlıklarınızı optimize ederek istatistiksel skorunuzu yukarı çekebilirsiniz. <em>Not: Sonuçlar genel popülasyon katsayılarına dayanır, bireysel tıbbi tanı yerine geçmez.</em>`;
      } else {
        commentEl.innerHTML = `<strong>Yüksek İyileştirme Potansiyeli:</strong> Günlük alışkanlıklarınız istatistiksel yaşlanma hızınızı yukarı çekiyor. Aşağıdaki simülatörle küçük değişikliklerin skorunuzu nasıl etkilediğini test edebilirsiniz. <em>Not: Bu analiz kişisel farkındalık amaçlıdır; sağlık kararları için hekime danışın.</em>`;
      }

      // Etki Faktörleri Rozetleri
      const factorsContainer = document.getElementById('res-factors');
      factorsContainer.innerHTML = '';
      baseReport.factors.forEach(f => {
        const span = document.createElement('span');
        span.className = `text-xs font-bold px-3 py-1 rounded-full border ${
          f.positive
            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
            : 'bg-amber-50 text-amber-800 border-amber-200'
        }`;
        span.textContent = f.text;
        factorsContainer.appendChild(span);
      });

      buildSimulator();
      updateSimulatorUI();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function buildSimulator() {
      const container = document.getElementById('simulator-controls');
      container.innerHTML = '';

      SIMULATOR_FIELDS.forEach(field => {
        const wrapper = document.createElement('div');
        wrapper.className = 'p-3.5 rounded-xl bg-slate-50 border border-slate-200/80';
        wrapper.innerHTML = `
          <div class="flex justify-between items-center text-xs font-bold mb-2">
            <span class="text-slate-700">${field.label}</span>
            <span id="sim-val-${field.id}" class="text-brand-emeraldDark">${simValues[field.id]} ${field.unit}</span>
          </div>
          <input
            type="range"
            id="sim-slider-${field.id}"
            min="${field.min}"
            max="${field.max}"
            step="${field.step}"
            value="${simValues[field.id]}"
          />
        `;
        container.appendChild(wrapper);

        const slider = wrapper.querySelector('input');
        const valSpan = wrapper.querySelector(`#sim-val-${field.id}`);
        updateSliderFill(slider);

        slider.addEventListener('input', (e) => {
          const val = parseFloat(e.target.value);
          simValues[field.id] = val;
          valSpan.textContent = `${val} ${field.unit}`;
          updateSliderFill(slider);
          updateSimulatorUI();
        });
      });
    }

    function updateSimulatorUI() {
      const simRep = HealthEngine.calculateFullReport(simValues);
      const diff = Math.round((simRep.tahminiOmur - baseReport.tahminiOmur) * 10) / 10;

      document.getElementById('sim-lifespan').textContent = `${simRep.horizonDate.shortText}`;
      document.getElementById('sim-bio-age').textContent = `${simRep.biyolojikYas}`;

      const simScoreEl = document.getElementById('sim-score');
      simScoreEl.textContent = `${simRep.skor} / 100`;
      simScoreEl.className = 'text-xl sm:text-2xl font-extrabold';
      if (simRep.skor >= 80) simScoreEl.classList.add('text-emerald-400');
      else if (simRep.skor >= 60) simScoreEl.classList.add('text-emerald-200');
      else if (simRep.skor >= 40) simScoreEl.classList.add('text-amber-300');
      else simScoreEl.classList.add('text-rose-300');

      const diffBadge = document.getElementById('sim-diff-badge');
      diffBadge.className = 'self-start sm:self-auto px-3.5 py-1.5 rounded-full text-xs font-extrabold transition';

      if (diff > 0) {
        diffBadge.classList.add('bg-emerald-100', 'text-emerald-800');
        diffBadge.textContent = `+${diff} Yıl İstatistiksel Kazanç`;
      } else if (diff < 0) {
        diffBadge.classList.add('bg-amber-100', 'text-amber-800');
        diffBadge.textContent = `${diff} Yıl İstatistiksel Fark`;
      } else {
        diffBadge.classList.add('bg-slate-100', 'text-slate-600');
        diffBadge.textContent = 'Mevcut Durum: 0.0 Yıl Fark';
      }
    }

    document.getElementById('sim-reset-btn').addEventListener('click', () => {
      QUIZ_QUESTIONS.forEach(q => { simValues[q.id] = q.value; });
      buildSimulator();
      updateSimulatorUI();
    });

    document.getElementById('edit-answers-btn').addEventListener('click', () => {
      resultSection.dataset.editing = 'true';
      resultSection.classList.add('hidden');
      quizSection.classList.remove('hidden');
      renderQuestion();
    });

    document.getElementById('restart-btn').addEventListener('click', () => {
      QUIZ_QUESTIONS.forEach(q => { q.value = q.defaultVal; });
      baseReport = null;
      currentStep = 0;
      resultSection.classList.add('hidden');
      quizSection.classList.remove('hidden');
      renderQuestion();
    });

    // Sosyal Paylaşım & Story Kartı İndirme Butonları (https://biyoyas.com entegreli)
    function getViralShareText() {
      return `Kimliğimde ${baseReport.yas} yazıyor ama BİYOYAŞ istatistiksel simülasyonunda yaşam tarzı yaşım ${baseReport.biyolojikYas} çıktı! (Yaşam Skorum: ${baseReport.skor}/100) Senin skorun kaç? Kendini test et: ${SITE_URL}`;
    }

    document.getElementById('download-card-btn').addEventListener('click', () => {
      if (!baseReport) return;
      downloadStoryCardPNG(baseReport);
      showToast('Analiz kartı PNG olarak indirildi!');
    });

    document.getElementById('whatsapp-share-btn').addEventListener('click', () => {
      if (!baseReport) return;
      const url = `https://wa.me/?text=${encodeURIComponent(getViralShareText())}`;
      window.open(url, '_blank', 'noopener');
    });

    document.getElementById('share-btn').addEventListener('click', () => {
      if (!baseReport) return;
      navigator.clipboard.writeText(getViralShareText()).then(() => {
        showToast('Sonuç ve site bağlantısı panoya kopyalandı!');
      });
    });

    renderQuestion();
  }

  // =========================================================
  // BÖLÜM B: KALORİ & DİNAMİK MAKRO HESAPLAYICI (Bağımsız Sayfa)
  // =========================================================
  const cCalAge = document.getElementById('c-cal-age');
  if (cCalAge) {
    let calGender = urlParams.get('cinsiyet') === 'kadin' ? 'kadin' : 'erkek';
    let calGoal = 'maintain';

    const cCalMale = document.getElementById('c-cal-male');
    const cCalFemale = document.getElementById('c-cal-female');
    const calGoalBtns = document.querySelectorAll('.cal-goal-btn');
    const cCalHeight = document.getElementById('c-cal-height');
    const cCalWeight = document.getElementById('c-cal-weight');
    const cCalSport = document.getElementById('c-cal-sport');

    if (urlParams.get('yas')) cCalAge.value = Math.max(16, Math.min(85, Number(urlParams.get('yas'))));
    if (urlParams.get('boy')) cCalHeight.value = Math.max(140, Math.min(210, Number(urlParams.get('boy'))));
    if (urlParams.get('kilo')) cCalWeight.value = Math.max(40, Math.min(160, Number(urlParams.get('kilo'))));
    if (urlParams.get('spor')) cCalSport.value = Math.max(0, Math.min(7, Number(urlParams.get('spor'))));

    function syncCalGenderButtons() {
      if (calGender === 'kadin') {
        cCalFemale.className = 'py-2.5 rounded-xl text-xs font-bold bg-brand-navy text-white cursor-pointer';
        cCalMale.className = 'py-2.5 rounded-xl text-xs font-bold bg-slate-100 text-slate-700 cursor-pointer';
      } else {
        cCalMale.className = 'py-2.5 rounded-xl text-xs font-bold bg-brand-navy text-white cursor-pointer';
        cCalFemale.className = 'py-2.5 rounded-xl text-xs font-bold bg-slate-100 text-slate-700 cursor-pointer';
      }
    }

    function updateStandaloneCalorie() {
      const age = parseFloat(cCalAge.value);
      const h = parseFloat(cCalHeight.value);
      const w = parseFloat(cCalWeight.value);
      const sport = parseFloat(cCalSport.value);
      [cCalAge, cCalHeight, cCalWeight, cCalSport].forEach(updateSliderFill);

      document.getElementById('c-cal-age-val').textContent = `${age} yıl`;
      document.getElementById('c-cal-height-val').textContent = `${h} cm`;
      document.getElementById('c-cal-weight-val').textContent = `${w} kg`;
      document.getElementById('c-cal-sport-val').textContent = `${sport} gün/hafta`;

      const res = HealthEngine.calculateMetabolic(calGender, w, h, age, sport, calGoal);
      document.getElementById('c-cal-goal-label').textContent = `Hedef Günlük Kalori (${res.goalTitle})`;
      document.getElementById('c-cal-target').textContent = `${res.targetCalories.toLocaleString('tr-TR')} kcal`;
      document.getElementById('c-cal-tdee-sub').textContent =
        `Denge Kalorisi (TDEE): ${res.tdee.toLocaleString('tr-TR')} kcal • BMH: ${res.bmr.toLocaleString('tr-TR')} kcal`;

      const protLabelEl = document.getElementById('c-cal-protein-label');
      if (protLabelEl) {
        protLabelEl.textContent = `PROTEİN (${res.proteinMultiplier}g/kg)`;
      }

      document.getElementById('c-cal-protein').textContent = `${res.macros.protein} g`;
      document.getElementById('c-cal-protein-kcal').textContent = `${res.macros.proteinKcal} kcal`;
      document.getElementById('c-cal-carbs').textContent = `${res.macros.carbs} g`;
      document.getElementById('c-cal-carbs-kcal').textContent = `${res.macros.carbsKcal.toLocaleString('tr-TR')} kcal`;
      document.getElementById('c-cal-fat').textContent = `${res.macros.fat} g`;
      document.getElementById('c-cal-fat-kcal').textContent = `${res.macros.fatKcal} kcal`;

      const adviceEl = document.getElementById('c-cal-advice');
      if (calGoal === 'cut') {
        adviceEl.innerHTML = `<strong>Yağ Yakımı Planı (${res.proteinSourceNote}):</strong> Denge kalorinizden 450 kcal açık oluşturuldu. Kalori açığında yağsız kas dokusunu korumak amacıyla protein katsayınız <strong>${res.proteinMultiplier} g/kg</strong> (${w} kg × ${res.proteinMultiplier} = <strong>${res.macros.protein} g</strong>) olarak belirlendi.`;
      } else if (calGoal === 'bulk') {
        adviceEl.innerHTML = `<strong>Temiz Kas Kazanımı Planı (${res.proteinSourceNote}):</strong> Kas protein sentezini desteklemek için +300 kcal eklendi. Protein ihtiyacınız <strong>${res.proteinMultiplier} g/kg</strong> (${w} kg × ${res.proteinMultiplier} = <strong>${res.macros.protein} g</strong>) olarak hesaplandı.`;
      } else {
        adviceEl.innerHTML = `<strong>Form Koruma Planı (${res.proteinSourceNote}):</strong> Haftalık <strong>${sport} gün</strong> aktivite düzeyinize göre protein çarpanınız <strong>${res.proteinMultiplier} g/kg</strong> (${w} kg × ${res.proteinMultiplier} = <strong>${res.macros.protein} g</strong>) olarak planlandı.`;
      }
    }

    calGoalBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        calGoal = btn.dataset.calGoal;
        calGoalBtns.forEach(b => {
          b.className = 'cal-goal-btn py-2 px-2 rounded-xl text-[11px] font-bold bg-slate-100 text-slate-700 cursor-pointer transition';
        });
        btn.className = 'cal-goal-btn py-2 px-2 rounded-xl text-[11px] font-bold bg-brand-emerald text-slate-950 cursor-pointer transition';
        updateStandaloneCalorie();
      });
    });

    cCalMale.addEventListener('click', () => {
      calGender = 'erkek';
      syncCalGenderButtons();
      updateStandaloneCalorie();
    });
    cCalFemale.addEventListener('click', () => {
      calGender = 'kadin';
      syncCalGenderButtons();
      updateStandaloneCalorie();
    });
    [cCalAge, cCalHeight, cCalWeight, cCalSport].forEach(el => el.addEventListener('input', updateStandaloneCalorie));

    syncCalGenderButtons();
    updateStandaloneCalorie();
  }

  // =========================================================
  // BÖLÜM C: VKİ & İDEAL KİLO HESAPLAYICI (Bağımsız Sayfa)
  // =========================================================
  const cBmiHeight = document.getElementById('c-bmi-height');
  const cBmiWeight = document.getElementById('c-bmi-weight');
  if (cBmiHeight && cBmiWeight) {
    if (urlParams.get('boy')) cBmiHeight.value = Math.max(140, Math.min(210, Number(urlParams.get('boy'))));
    if (urlParams.get('kilo')) cBmiWeight.value = Math.max(40, Math.min(160, Number(urlParams.get('kilo'))));

    function updateStandaloneBMI() {
      const h = parseFloat(cBmiHeight.value);
      const w = parseFloat(cBmiWeight.value);
      updateSliderFill(cBmiHeight);
      updateSliderFill(cBmiWeight);
      document.getElementById('c-bmi-height-val').textContent = `${h} cm`;
      document.getElementById('c-bmi-weight-val').textContent = `${w} kg`;

      const res = HealthEngine.calculateBMI(w, h);
      document.getElementById('c-bmi-result').textContent = res.value;
      const badge = document.getElementById('c-bmi-badge');
      badge.textContent = res.status;
      badge.className = `inline-block px-3 py-1 rounded-full text-xs font-bold ${res.badgeClass}`;
      document.getElementById('c-bmi-ideal-text').innerHTML =
        `WHO Sağlıklı Kilo Aralığınız: <strong>${res.idealMin} kg – ${res.idealMax} kg</strong> (${res.diffText})`;
    }

    cBmiHeight.addEventListener('input', updateStandaloneBMI);
    cBmiWeight.addEventListener('input', updateStandaloneBMI);
    updateStandaloneBMI();
  }

  // =========================================================
  // BÖLÜM D: VÜCUT YAĞ ORANI (US NAVY) HESAPLAYICI (Bağımsız Sayfa)
  // =========================================================
  const cBfHeight = document.getElementById('c-bf-height');
  if (cBfHeight) {
    let bfGender = urlParams.get('cinsiyet') === 'kadin' ? 'kadin' : 'erkek';
    const cBfMale = document.getElementById('c-bf-male');
    const cBfFemale = document.getElementById('c-bf-female');
    const cBfNeck = document.getElementById('c-bf-neck');
    const cBfWaist = document.getElementById('c-bf-waist');
    const cBfHip = document.getElementById('c-bf-hip');
    const cBfHipWrapper = document.getElementById('c-bf-hip-wrapper');

    if (urlParams.get('boy')) cBfHeight.value = Math.max(140, Math.min(210, Number(urlParams.get('boy'))));

    function syncBfGenderButtons() {
      if (bfGender === 'kadin') {
        cBfFemale.className = 'py-2.5 rounded-xl text-xs font-bold bg-brand-navy text-white cursor-pointer';
        cBfMale.className = 'py-2.5 rounded-xl text-xs font-bold bg-slate-100 text-slate-700 cursor-pointer';
        cBfHipWrapper.classList.remove('hidden');
      } else {
        cBfMale.className = 'py-2.5 rounded-xl text-xs font-bold bg-brand-navy text-white cursor-pointer';
        cBfFemale.className = 'py-2.5 rounded-xl text-xs font-bold bg-slate-100 text-slate-700 cursor-pointer';
        cBfHipWrapper.classList.add('hidden');
      }
    }

    function updateStandaloneBodyFat() {
      const h = parseFloat(cBfHeight.value);
      const neck = parseFloat(cBfNeck.value);
      const waist = parseFloat(cBfWaist.value);
      const hip = parseFloat(cBfHip.value);
      [cBfHeight, cBfNeck, cBfWaist, cBfHip].forEach(updateSliderFill);

      document.getElementById('c-bf-height-val').textContent = `${h} cm`;
      document.getElementById('c-bf-neck-val').textContent = `${neck} cm`;
      document.getElementById('c-bf-waist-val').textContent = `${waist} cm`;
      document.getElementById('c-bf-hip-val').textContent = `${hip} cm`;

      const res = HealthEngine.calculateBodyFatNavy(bfGender, h, neck, waist, hip);
      document.getElementById('c-bf-result').textContent = `%${res.percentage}`;
      const badge = document.getElementById('c-bf-badge');
      badge.textContent = res.category;
      badge.className = `inline-block px-3 py-1 rounded-full text-xs font-bold ${res.badgeClass}`;
    }

    cBfMale.addEventListener('click', () => {
      bfGender = 'erkek';
      syncBfGenderButtons();
      updateStandaloneBodyFat();
    });
    cBfFemale.addEventListener('click', () => {
      bfGender = 'kadin';
      syncBfGenderButtons();
      updateStandaloneBodyFat();
    });
    [cBfHeight, cBfNeck, cBfWaist, cBfHip].forEach(el => el.addEventListener('input', updateStandaloneBodyFat));

    syncBfGenderButtons();
    updateStandaloneBodyFat();
  }

  // =========================================================
  // BÖLÜM E: GÜNLÜK SU İHTİYACI HESAPLAYICI (Bağımsız Sayfa)
  // =========================================================
  const cWaterWeight = document.getElementById('c-water-weight');
  const cWaterMins = document.getElementById('c-water-mins');
  if (cWaterWeight && cWaterMins) {
    if (urlParams.get('kilo')) cWaterWeight.value = Math.max(40, Math.min(160, Number(urlParams.get('kilo'))));
    if (urlParams.get('spor')) {
      const sportDays = Number(urlParams.get('spor'));
      cWaterMins.value = Math.min(180, Math.round((sportDays * 45) / 7 / 15) * 15);
    }

    function updateStandaloneWater() {
      const w = parseFloat(cWaterWeight.value);
      const mins = parseFloat(cWaterMins.value);
      updateSliderFill(cWaterWeight);
      updateSliderFill(cWaterMins);
      document.getElementById('c-water-weight-val').textContent = `${w} kg`;
      document.getElementById('c-water-mins-val').textContent = `${mins} dk/gün`;

      const res = HealthEngine.calculateWater(w, mins);
      document.getElementById('c-water-result').textContent = `${res.liters} Litre`;
      document.getElementById('c-water-glasses').textContent = `Yaklaşık ${res.glasses} Standart Su Bardağı (200 ml)`;
    }

    cWaterWeight.addEventListener('input', updateStandaloneWater);
    cWaterMins.addEventListener('input', updateStandaloneWater);
    updateStandaloneWater();
  }
});