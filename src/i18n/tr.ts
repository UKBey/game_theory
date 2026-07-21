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
  matrix: {
    presets: 'Hazır oyunlar',
    custom: 'Özel oyun',
    rowPlayer: 'Satır oyuncusu',
    colPlayer: 'Sütun oyuncusu',
    payoffOrder: 'Her hücrede önce satır oyuncusunun, sonra sütun oyuncusunun kazancı yazar.',
    editHint: 'Herhangi bir sayıya ya da etikete tıklayıp değiştir — analiz anında güncellenir.',
    addRow: 'Satır ekle',
    removeRow: 'Satır sil',
    addCol: 'Sütun ekle',
    removeCol: 'Sütun sil',
    reset: 'Sıfırla',
    legend: {
      title: 'Gösterim',
      rowBest: 'Satır oyuncusunun en iyi tepkisi',
      colBest: 'Sütun oyuncusunun en iyi tepkisi',
      nash: 'Saf Nash dengesi (ikisi de en iyi tepki)',
      pareto: 'Pareto optimal sonuç',
    },
    analysis: {
      title: 'Analiz',
      pureNash: 'Saf Nash dengeleri',
      noPureNash: 'Saf Nash dengesi yok — aşağıdaki karma stratejiye bak.',
      mixedNash: 'Karma strateji dengesi',
      mixedPlays: '{player}, {move} hamlesini {probability} olasılıkla oynar',
      expectedPayoff: 'Beklenen kazanç',
      mixedNone: {
        notTwoByTwo: 'Karma denge şimdilik yalnızca 2×2 oyunlar için hesaplanıyor.',
        degenerate: 'Bu matriste kayıtsızlık denklemlerinin tek bir çözümü yok.',
        outsideRange: 'Tam karma denge yok — bu oyunun dengesi saf stratejilerde.',
      },
      dominance: 'Baskınlık',
      strictlyDominant: '{move} kesin baskın',
      weaklyDominant: '{move} zayıf baskın',
      dominatedMoves: 'Alt edilen: {moves}',
      noDominance: 'Baskın strateji yok',
      pareto: 'Pareto optimal sonuçlar',
      nashNotPareto:
        'Dikkat: denge Pareto optimal değil — herkes daha iyi durumda olabilirdi, ama kimse tek başına geçerek kazanamaz.',
    },
  },
  concepts: {
    nashEquilibrium: {
      term: 'Nash Dengesi',
      explanation:
        'Hiçbir oyuncunun tek başına hamlesini değiştirerek kendi kazancını artıramadığı strateji birleşimi.',
    },
    bestResponse: {
      term: 'En İyi Tepki',
      explanation:
        'Rakibin yaptığı hamle verildiğinde, oyuncuya en yüksek kazancı sağlayan hamle.',
    },
    mixedStrategy: {
      term: 'Karma Strateji',
      explanation:
        'Oyuncunun hep aynı hamleyi oynamak yerine, hamleler arasında sabit olasılıklarla rastgele seçim yapması.',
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
