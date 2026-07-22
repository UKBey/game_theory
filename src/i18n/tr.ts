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
  gameDescriptions: {
    prisonersDilemma:
      'İki şüpheli ayrı odalarda sorgulanır. Karşı taraf ne yaparsa yapsın ihanet daha çok kazandırır, bu yüzden ikisi de ihanet eder — ve ikisi de sussalardı olacağından kötü duruma düşer. Trajedi şu: tek kararlı sonuç, kimsenin istemediği sonuçtur.',
    chicken:
      'İki sürücü birbirine doğru hızlanır. Direksiyonu kıran itibar kaybeder, ama kimse kırmazsa ikisi de çarpışır. Tek bir doğru hamle yoktur — en iyi seçim, rakibin yapmayacağı hamledir.',
    stagHunt:
      'Geyiği birlikte avlamak herkesi doyurur, ama ancak iki taraf da sözünde durursa. Tek başına tavşan kovalamak güvenli ve küçük bir kazançtır. İki karşılıklı seçim de kararlıdır; sonucu belirleyen teşvikler değil, güvendir.',
    battleOfTheSexes:
      'Bir çift akşamı birlikte geçirmek ister ama farklı etkinlikleri tercih eder. Anlaşmak, dediğini yaptırmaktan önemlidir — yine de herkes kendi tercihinde anlaşmayı yeğler, böylece asıl mücadele uyuşmanın kendisi olur.',
    matchingPennies:
      'Bir oyuncu kuruşlar eşleşince, diğeri farklı olunca kazanır. Öngörülebilir her alışkanlık anında cezalandırılır, bu yüzden hiçbir saf strateji tutunamaz — tek kararlı oyun rastgele oynamaktır.',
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
  strategies: {
    titForTat: { name: 'Kısasa Kısas', description: 'Önce işbirliği yapar, sonra rakibin son hamlesini taklit eder.' },
    alwaysCooperate: { name: 'Hep İşbirliği', description: 'Ne olursa olsun asla ihanet etmez.' },
    alwaysDefect: { name: 'Hep İhanet', description: 'Ne olursa olsun asla işbirliği yapmaz.' },
    grudger: { name: 'Kindar', description: 'Bir kez ihanete uğrayana kadar işbirliği yapar — sonra sonsuza dek ihanet eder.' },
    pavlov: { name: 'Pavlov', description: 'Kazandıran hamlede kalır, kaybettirende değiştirir.' },
    titForTwoTats: { name: 'İki Kısasa Kısas', description: 'Yalnızca üst üste iki ihanetten sonra karşılık verir.' },
    generousTitForTat: { name: 'Cömert Kısasa Kısas', description: 'Kısasa Kısas gibi, ama on ihanetten birini affeder.' },
    suspiciousTitForTat: { name: 'Kuşkucu Kısasa Kısas', description: 'İhanetle başlayan Kısasa Kısas.' },
    alternator: { name: 'Dönüşümlü', description: 'Sırayla işbirliği ve ihanet oynar.' },
    random: { name: 'Rastgele', description: 'Her tur yazı-tura — karşılaştırma için taban çizgisi.' },
  },
  traits: {
    nice: 'Kibar',
    retaliatory: 'Misilleme',
    forgiving: 'Affedici',
    aggressive: 'Saldırgan',
    random: 'Rastgele',
    hint: 'Axelrod, kazanan stratejilerin neredeyse hepsinin kibar olduğunu buldu — ilk ihaneti asla yapmıyorlardı.',
  },
  tournament: {
    setup: 'Kurulum',
    strategies: 'Stratejiler',
    selectAll: 'Tümünü seç',
    clearAll: 'Temizle',
    rounds: 'Tur',
    repetitions: 'Tekrar',
    noise: 'Gürültü',
    seed: 'Tohum',
    paramsHint:
      'Her eşleşme bu kadar tur oynar, tekrarlanır ve ortalaması alınır. Gürültü, bir hamlenin yanlışlıkla tersine dönme olasılığıdır; aynı tohum aynı turnuvayı yeniden üretir.',
    includeSelfPlay: 'Kendi kopyasıyla da oynasın',
    run: 'Turnuvayı çalıştır',
    running: 'Çalışıyor…',
    cancel: 'İptal',
    cancelled: 'Turnuva iptal edildi.',
    needTwo: 'En az iki strateji seç.',
    error: 'Bir şeyler ters gitti: {message}',
    results: {
      title: 'Sonuçlar',
      rank: '#',
      strategy: 'Strateji',
      averageScore: 'Tur başına ort.',
      totalScore: 'Toplam',
      cooperation: 'İşbirliği',
      record: 'G / B / M',
      empty: 'Sıralamayı görmek için bir turnuva çalıştır.',
      chartTitle: 'Tur başına ortalama puan',
      headToHead: 'Karşılaşma matrisi',
      headToHeadHint: 'Satırdaki stratejinin sütundakine karşı tur başına ortalama puanı.',
      matches: '{count} maç oynandı',
    },
  },
  rules: {
    title: 'Özel stratejiler',
    intro: 'Sıralı kurallardan bir strateji kur — ilk eşleşen kural kazanır.',
    add: 'Yeni strateji',
    addRule: 'Kural ekle',
    removeRule: 'Kuralı sil',
    remove: 'Stratejiyi sil',
    namePlaceholder: 'Strateji adı',
    ifLabel: 'Eğer',
    thenLabel: 'ise',
    otherwise: 'Aksi hâlde',
    empty: 'Henüz özel strateji yok.',
    ruleOrderHint: 'Kurallar yukarıdan aşağıya kontrol edilir.',
    moveUp: 'Yukarı taşı',
    moveDown: 'Aşağı taşı',
    conditions: {
      always: 'her zaman',
      firstRound: 'ilk turdaysa',
      opponentLastMove: 'rakibin son hamlesi {move} ise',
      myLastMove: 'benim son hamlem {move} ise',
      opponentDefectedEver: 'rakip daha önce ihanet ettiyse',
      opponentDefectedInLast: 'rakip son {n} turda ihanet ettiyse',
      opponentDefectedAllLast: 'rakip son {n} turun hepsinde ihanet ettiyse',
      opponentDefectRateAtLeast: 'rakibin ihanet oranı en az {rate} ise',
      roundAtLeast: 'tur numarası en az {round} ise',
      randomChance: '{probability} olasılıkla',
    },
    actions: {
      cooperate: 'işbirliği yap',
      defect: 'ihanet et',
      copyOpponentLast: 'rakibin son hamlesini kopyala',
      repeatMyLast: 'son hamlemi tekrarla',
      oppositeOfMyLast: 'son hamlemin tersini yap',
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
    openMenu: 'Menüyü aç',
    closeMenu: 'Menüyü kapat',
    notFound: 'Sayfa bulunamadı',
    backHome: 'Ana sayfaya dön',
  },
}
