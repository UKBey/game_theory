import type { Dictionary } from './en'

/** Türkçe sözlük. `Dictionary` tipine uymak zorunda — eksik anahtar derleme hatası verir. */
export const tr: Dictionary = {
  app: {
    title: 'Oyun Teorisi Laboratuvarı',
    tagline: 'Stratejik etkileşimleri keşfet, simüle et ve çöz',
  },
  nav: {
    home: 'Ana Sayfa',
    matrix: 'Matris Oyunları',
    ipd: 'Turnuva',
    evolution: 'Evrim',
    spatial: 'Uzamsal',
  },
  modules: {
    matrix: {
      title: 'Matris Oyunları',
      summary: 'Ödeme matrisleri, Nash dengeleri, baskın stratejiler ve Pareto optimalliği.',
    },
    ipd: {
      title: 'Yinelenen Turnuva',
      summary: 'Stratejiler arası round-robin turnuvalar; gürültü ve özel kurallarla.',
    },
    evolution: {
      title: 'Evrimsel Dinamik',
      summary: 'Replikatör dinamiği, zamanla popülasyon oranları ve evrimsel kararlılık.',
    },
    spatial: {
      title: 'Uzamsal Oyunlar',
      summary: 'Izgara üzerinde komşular, taklit dinamiği ve işbirliğinin yayılışı.',
    },
  },
  home: {
    heading: 'Oyun teorisi, görünür hâliyle',
    intro:
      'Bir ödeme matrisi kur, stratejileri birbirine karşı yarıştır ya da işbirliğinin ızgarada yayılışını izle. Her şey tarayıcında çalışır.',
    pickModule: 'Başlamak için bir modül seç',
  },
  games: {
    prisonersDilemma: 'Mahkumun İkilemi',
    chicken: 'Tavuk Oyunu',
    stagHunt: 'Geyik Avı',
    battleOfTheSexes: 'Cinsiyet Savaşı',
    matchingPennies: 'Eşleşen Kuruşlar',
  },
  moves: {
    cooperate: 'İşbirliği',
    defect: 'İhanet',
    swerve: 'Kaç',
    straight: 'Devam Et',
    stag: 'Geyik',
    hare: 'Tavşan',
    opera: 'Opera',
    football: 'Futbol',
    heads: 'Yazı',
    tails: 'Tura',
  },
  concepts: {
    nashEquilibrium: {
      term: 'Nash Dengesi',
      explanation:
        'Hiçbir oyuncunun tek başına hamlesini değiştirerek kendi kazancını artıramadığı strateji birleşimi.',
    },
    dominantStrategy: {
      term: 'Baskın Strateji',
      explanation:
        'Rakip ne yaparsa yapsın, diğer tüm seçeneklerden daha iyi kazanç sağlayan strateji.',
    },
    paretoOptimal: {
      term: 'Pareto Optimalliği',
      explanation:
        'Başka bir oyuncuyu kötüleştirmeden hiçbir oyuncunun durumunun iyileştirilemediği sonuç.',
    },
  },
  common: {
    comingSoon: 'Yakında',
    plannedFor: 'Faz {phase} için planlandı',
    theme: 'Tema',
    language: 'Dil',
    lightMode: 'Açık temaya geç',
    darkMode: 'Koyu temaya geç',
    notFound: 'Sayfa bulunamadı',
    backHome: 'Ana sayfaya dön',
  },
}
