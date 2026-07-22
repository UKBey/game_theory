import type { Dictionary } from './en'

/** Almanca sözlük. `Dictionary` tipine uymak zorunda; eksik anahtar derleme hatası verir. */
export const de: Dictionary = {
  app: {
    title: 'Spieltheorie-Labor',
    tagline: 'Strategische Interaktionen erkunden, simulieren und lösen',
  },
  nav: {
    home: 'Start',
    matrix: 'Matrixspiele',
    ipd: 'Turnier',
    evolution: 'Evolution',
    spatial: 'Räumlich',
  },
  modules: {
    matrix: {
      title: 'Matrixspiele',
      summary:
        'Auszahlungsmatrizen, Nash-Gleichgewichte, dominante Strategien und Pareto-Optimalität.',
    },
    ipd: {
      title: 'Wiederholtes Turnier',
      summary: 'Rundenturniere zwischen Strategien, mit Rauschen und eigenen Regeln.',
    },
    evolution: {
      title: 'Evolutionäre Dynamik',
      summary:
        'Replikatordynamik, Populationsanteile im Zeitverlauf und evolutionäre Stabilität.',
    },
    spatial: {
      title: 'Räumliche Spiele',
      summary: 'Nachbarn auf einem Gitter, Imitationsdynamik und die Ausbreitung von Kooperation.',
    },
  },
  home: {
    hero: {
      eyebrow: 'Interaktive Einführung',
      heading: 'Was ist Spieltheorie?',
      lead: 'Die Spieltheorie untersucht Entscheidungen, die von den Entscheidungen anderer abhängen. Sobald sich dein bester Zug ändert, weil jemand anderes etwas tun könnte, befindest du dich in einem Spiel. Es gibt eine Möglichkeit, darüber klar nachzudenken.',
      cta: 'Mit einem Beispiel beginnen',
      skip: 'Direkt zu den Werkzeugen',
    },
    core: {
      heading: 'Die eine Idee dahinter',
      body: 'Die meisten Entscheidungen sind einfach: Optionen abwägen und die beste auswählen. Manche Entscheidungen haben einen Haken. Das Ergebnis hängt auch davon ab, was jemand anderes im selben Moment wählt, und diese Person denkt beim Entscheiden ebenfalls an dich.',
      exampleTitle: 'Ein alltägliches Beispiel',
      exampleBody: 'Du wählst den Weg zur Arbeit. Die Autobahn ist schneller, solange nicht alle anderen sie ebenfalls wählen. In dem Fall wären die Nebenstraßen besser gewesen. Deine beste Wahl hängt von ihren Entscheidungen ab und ihre von deiner. Niemand ist raffiniert oder feindselig; die Situation selbst ist verflochten.',
      ingredientsTitle: 'Jedes Spiel hat drei Teile',
      players: 'Spieler',
      playersBody:
        'Alle, die eine Wahl treffen. Zwei Läden, zwei Fahrer, zwei Länder oder Tausende Menschen gleichzeitig.',
      strategies: 'Strategien',
      strategiesBody:
        'Die Optionen, die jedem Spieler offenstehen. Den Preis hoch halten oder senken. Kooperieren oder verraten. Ausweichen oder geradeaus fahren.',
      payoffs: 'Auszahlungen',
      payoffsBody:
        'Wie gut jede Kombination von Entscheidungen für jeden Spieler ausfällt. Wir schreiben sie als Zahlen, damit sie vergleichbar sind. Höher ist besser.',
    },
    demo: {
      heading: 'Spiel selbst eines',
      intro: 'Zwei Läden in derselben Straße verkaufen dasselbe. Jeder muss entscheiden, ob er die Preise hoch hält oder senkt, ohne mit dem anderen zu sprechen. Keiner weiß, was der andere tun wird.',
      rulesTitle: 'Wie es sich auszahlt',
      ruleBoth:
        'Beide halten die Preise hoch: Die Kundschaft teilt sich gleichmäßig und beide verdienen gut. Je 3 Punkte.',
      ruleOneCuts:
        'Einer senkt, der andere nicht: Der günstigere Laden bekommt fast alle. 5 Punkte für den, der gesenkt hat, 0 für den anderen.',
      ruleBothCut:
        'Beide senken: ein Preiskampf. Die Kundschaft teilt sich weiterhin gleichmäßig, aber alle verdienen weniger. Je 1 Punkt.',
      prompt: 'Dir gehört einer der Läden. Was tust du?',
      keepHigh: 'Preise hoch halten',
      cut: 'Preise senken',
      compareTitle: 'Sieh dir nun an, was deine Wahl wert war',
      theyKeepHigh: 'Wenn der andere die Preise hoch hält',
      theyCut: 'Wenn der andere die Preise senkt',
      yourChoice: 'deine Wahl',
      better: 'besser für dich',
      points: '{value} Punkte',
      insight: 'Achte darauf, was gerade passiert ist: Preise zu senken bringt dir in beiden Fällen mehr. Es spielt keine Rolle, was der andere Laden tut. Senken ist immer dein besserer Zug. In der Spieltheorie heißt das dominante Strategie, und es wirkt wie eine einfache Antwort.',
      revealPrompt: 'Wo liegt also das Problem?',
      twistTitle: 'Hier ist die Falle',
      twistBody: 'Der andere Laden sieht genau dieselben Zahlen und kommt zu genau demselben Schluss. Also senken beide. Ihr landet jeweils bei 1 Punkt, obwohl ihr jeweils 3 hättet haben können, wenn ihr die Preise hoch gehalten hättet.',
      twistClose: 'Niemand hat einen Fehler gemacht. Jeder von euch hat das Klügste getan, was möglich war. Und gemeinsam seid ihr bei einem Ergebnis gelandet, das keiner mag. Diese Lücke zwischen dem individuell Klugen und dem gemeinsam Guten macht die Spieltheorie erst lohnenswert.',
      nameTitle: 'Das hat einen Namen',
      nameBody: 'Genau diese Struktur heißt Gefangenendilemma, nach der Fassung, in der zwei Verhaftete in getrennten Räumen verhört werden. Sie taucht in Preiskämpfen, im Doping, bei Überfischung, im Wettrüsten und in Klimaverhandlungen auf. Die Geschichte ändert sich, die Zahlen nicht.',
      tryAgain: 'Die andere Wahl ausprobieren',
      openInMatrix: 'Dieses Spiel im Matrix-Werkzeug öffnen',
    },
    concepts: {
      heading: 'Fünf Begriffe, die sich lohnen',
      body: 'Diese begegnen dir überall in den Werkzeugen. Keiner davon ist kompliziert, sobald du das Beispiel oben gesehen hast.',
      payoffTitle: 'Auszahlung',
      payoffBody:
        'Was ein Spieler aus einem Ergebnis erhält, als Zahl geschrieben, damit Ergebnisse vergleichbar werden. Im Ladenspiel: 3, 5, 0 oder 1.',
      strategyTitle: 'Strategie',
      strategyBody:
        'Ein Plan für das eigene Handeln. Er kann so einfach sein wie „immer die Preise senken“ oder eine Regel, die auf die Vorgeschichte reagiert: „freundlich beginnen, dann nachahmen, was der andere zuletzt getan hat“.',
      dominantTitle: 'Dominante Strategie',
      dominantBody:
        'Ein Zug, der die Alternativen schlägt, egal was der andere Spieler tut. Preise zu senken war oben dominant. Die meisten Spiele haben keine solche Strategie, und genau das macht sie interessant.',
      nashTitle: 'Nash-Gleichgewicht',
      nashBody:
        'Eine Kombination von Entscheidungen, bei der niemand sein eigenes Ergebnis verbessern kann, indem er nur seinen eigenen Zug ändert. Dass beide Läden senken, ist eine solche Kombination: allein zurückzuwechseln würde dich nur Kundschaft kosten. Es ist ein Ruhepunkt, nicht unbedingt ein guter.',
      paretoTitle: 'Pareto-Optimalität',
      paretoBody:
        'Ein Ergebnis, bei dem niemand bessergestellt werden kann, ohne jemand anderen schlechterzustellen. Dass beide Läden die Preise hoch halten, ist Pareto-optimal, und es ist kein Gleichgewicht. Dieser Widerspruch ist das ganze Drama.',
    },
    kinds: {
      heading: 'Dieselbe Lage, viermal anders gefragt',
      body: 'Ändere eine Sache daran, wie ein Spiel gespielt wird, und die Antwort kann vollständig kippen. Jedes Werkzeug hier untersucht eine dieser Änderungen.',
      onceTitle: 'Einmal gespielt',
      onceBody:
        'Ihr trefft euch, ihr wählt, ihr seht euch nie wieder. Ein guter Ruf hilft dir nicht. Hier sind Gleichgewichte und Dominanz am leichtesten zu erkennen.',
      repeatedTitle: 'Wiederholt gespielt',
      repeatedBody:
        'Dieselben Spieler treffen sich immer wieder. Nun hat Verrat künftige Kosten und Kooperation wird möglich, aber nur für Strategien, die auf die Vorgeschichte reagieren.',
      neighboursTitle: 'Mit Nachbarn gespielt',
      neighboursBody:
        'Spieler sitzen auf einem Gitter und treffen nur, wer in der Nähe ist. Kooperierende überleben, indem sie sich zusammenballen, selbst wenn Verrat in jeder einzelnen Begegnung mehr einbringt.',
      populationTitle: 'Von einer Population gespielt',
      populationBody:
        'Vergiss Einzelne und verfolge, welcher Anteil einer ganzen Population jede Strategie nutzt. Erfolgreiche Strategien breiten sich aus, erfolglose sterben aus, und manchmal beruhigt sich gar nichts.',
    },
    reality: {
      heading: 'Wo dir das längst begegnet ist',
      body: 'Das sind keine Gedankenexperimente. Jedes davon hat die Struktur eines Spiels, das du in den Werkzeugen unten bauen kannst.',
      pricing: 'Zwei Fluggesellschaften entscheiden, ob sie sich auf einer Strecke unterbieten.',
      traffic: 'Alle wählen die schnellste Route, bis alle sie wählen.',
      vaccine: 'Impfung: am sichersten für dich, wenn alle anderen es tun und du es auslässt.',
      climate: 'Länder senken Emissionen: allein teuer, nur gemeinsam wertvoll.',
      queue:
        'Beim Konzert aufstehen, um besser zu sehen, bis alle stehen und niemand besser sieht.',
      trust:
        'Hausarbeit aufteilen, Anerkennung teilen, klären, wer nach einem Streit zuerst anruft.',
    },
    next: {
      heading: 'Probier es selbst',
      body: 'Jedes Werkzeug läuft vollständig in deinem Browser, und jedes Experiment lässt sich als Link teilen.',
    },
  },
  games: {
    prisonersDilemma: 'Gefangenendilemma',
    chicken: 'Feiglingsspiel',
    stagHunt: 'Hirschjagd',
    battleOfTheSexes: 'Kampf der Geschlechter',
    matchingPennies: 'Münzenvergleich',
  },
  gameDescriptions: {
    prisonersDilemma:
      'Zwei Verdächtige werden in getrennten Räumen verhört. Verrat bringt mehr ein, egal was der andere tut, also verraten beide und beide stehen schlechter da, als wenn sie geschwiegen hätten. Die Tragik: Das einzige stabile Ergebnis ist eines, das niemand will.',
    chicken:
      'Zwei Fahrer rasen aufeinander zu. Wer ausweicht, verliert das Gesicht, aber wenn keiner ausweicht, krachen beide zusammen. Es gibt keinen einzig richtigen Zug. Die beste Wahl ist das, was der andere nicht tun wird.',
    stagHunt:
      'Gemeinsam einen Hirsch zu jagen ernährt alle, aber nur wenn beide dabeibleiben. Allein einen Hasen zu jagen ist sicher und klein. Beide wechselseitigen Entscheidungen sind stabil, also entscheidet Vertrauen und nicht der Anreiz.',
    battleOfTheSexes:
      'Ein Paar will den Abend zusammen verbringen, bevorzugt aber verschiedene Veranstaltungen. Sich zu einigen zählt mehr als sich durchzusetzen; trotzdem möchte jeder sich lieber auf den eigenen Favoriten einigen, sodass die Abstimmung selbst zum Wettstreit wird.',
    matchingPennies:
      'Ein Spieler gewinnt, wenn die Münzen übereinstimmen, der andere, wenn sie sich unterscheiden. Jede vorhersehbare Gewohnheit wird sofort bestraft, also überlebt keine reine Strategie. Das einzig stabile Spiel ist zu würfeln.',
  },
  moves: {
    cooperate: 'Kooperieren',
    defect: 'Verraten',
    swerve: 'Ausweichen',
    straight: 'Geradeaus',
    stag: 'Hirsch',
    hare: 'Hase',
    opera: 'Oper',
    football: 'Fußball',
    heads: 'Kopf',
    tails: 'Zahl',
  },
  matrix: {
    presets: 'Vorlagen',
    custom: 'Eigenes Spiel',
    rowPlayer: 'Zeilenspieler',
    colPlayer: 'Spaltenspieler',
    payoffOrder:
      'Jede Zelle zeigt zuerst die Auszahlung des Zeilenspielers, dann die des Spaltenspielers.',
    editHint:
      'Klicke auf eine Zahl oder Beschriftung, um sie zu ändern. Die Analyse aktualisiert sich sofort.',
    addRow: 'Zeile hinzufügen',
    removeRow: 'Zeile entfernen',
    addCol: 'Spalte hinzufügen',
    removeCol: 'Spalte entfernen',
    reset: 'Zurücksetzen',
    legend: {
      title: 'Legende',
      rowBest: 'Beste Antwort des Zeilenspielers',
      colBest: 'Beste Antwort des Spaltenspielers',
      nash: 'Reines Nash-Gleichgewicht (beide sind beste Antworten)',
      pareto: 'Pareto-optimales Ergebnis',
    },
    analysis: {
      title: 'Analyse',
      pureNash: 'Reine Nash-Gleichgewichte',
      noPureNash: 'Kein reines Nash-Gleichgewicht. Sieh dir die gemischte Strategie unten an.',
      mixedNash: 'Gemischtes Gleichgewicht',
      mixedPlays: '{player} spielt {move} mit Wahrscheinlichkeit {probability}',
      expectedPayoff: 'Erwartete Auszahlung',
      mixedNone: {
        notTwoByTwo: 'Gemischte Gleichgewichte werden derzeit nur für 2×2-Spiele berechnet.',
        degenerate: 'Die Indifferenzgleichungen haben für diese Matrix keine eindeutige Lösung.',
        outsideRange:
          'Hier gibt es kein vollständig gemischtes Gleichgewicht. Das Gleichgewicht liegt in reinen Strategien.',
      },
      dominance: 'Dominanz',
      strictlyDominant: '{move} ist strikt dominant',
      weaklyDominant: '{move} ist schwach dominant',
      dominatedMoves: 'Dominiert: {moves}',
      noDominance: 'Keine dominante Strategie',
      pareto: 'Pareto-optimale Ergebnisse',
      nashNotPareto:
        'Beachte: Das Gleichgewicht ist nicht Pareto-optimal. Alle könnten besser dastehen, doch niemand gewinnt, wenn er allein wechselt.',
    },
  },
  strategies: {
    titForTat: {
      name: 'Wie du mir, so ich dir',
      description: 'Kooperiert zuerst, danach ahmt sie den letzten Zug des Gegners nach.',
    },
    alwaysCooperate: {
      name: 'Immer kooperieren',
      description: 'Verrät nie, was auch passiert.',
    },
    alwaysDefect: { name: 'Immer verraten', description: 'Kooperiert nie, was auch passiert.' },
    grudger: {
      name: 'Nachtragend',
      description: 'Kooperiert bis zum ersten Verrat, danach verrät sie für immer.',
    },
    pavlov: {
      name: 'Pawlow',
      description: 'Bleibt bei einem Zug, der sich gelohnt hat, und wechselt sonst.',
    },
    titForTwoTats: {
      name: 'Zweimal verzeihen',
      description: 'Schlägt erst nach zwei Verraten hintereinander zurück.',
    },
    generousTitForTat: {
      name: 'Großzügige Vergeltung',
      description: 'Wie Wie du mir, so ich dir, verzeiht aber jeden zehnten Verrat.',
    },
    suspiciousTitForTat: {
      name: 'Misstrauische Vergeltung',
      description: 'Wie du mir, so ich dir, beginnt jedoch mit einem Verrat.',
    },
    alternator: {
      name: 'Wechsler',
      description: 'Wechselt abwechselnd zwischen Kooperation und Verrat.',
    },
    random: {
      name: 'Zufall',
      description: 'Münzwurf in jeder Runde; ein Vergleichsmaßstab.',
    },
  },
  traits: {
    nice: 'Freundlich',
    retaliatory: 'Vergeltend',
    forgiving: 'Nachsichtig',
    aggressive: 'Aggressiv',
    random: 'Zufällig',
    hint: 'Axelrod stellte fest, dass fast jede siegreiche Strategie freundlich war. Sie verriet nie zuerst.',
  },
  tournament: {
    setup: 'Aufbau',
    strategies: 'Strategien',
    selectAll: 'Alle wählen',
    clearAll: 'Leeren',
    rounds: 'Runden',
    repetitions: 'Wiederholungen',
    noise: 'Rauschen',
    seed: 'Startwert',
    paramsHint:
      'Jedes Paar spielt so viele Runden, wiederholt und gemittelt. Rauschen ist die Wahrscheinlichkeit, dass ein Zug versehentlich umkippt; derselbe Startwert erzeugt dasselbe Turnier.',
    includeSelfPlay: 'Gegen eine Kopie ihrer selbst spielen',
    run: 'Turnier starten',
    running: 'Läuft…',
    cancel: 'Abbrechen',
    cancelled: 'Turnier abgebrochen.',
    needTwo: 'Wähle mindestens zwei Strategien.',
    error: 'Etwas ist schiefgelaufen: {message}',
    results: {
      title: 'Ergebnisse',
      rank: '#',
      strategy: 'Strategie',
      averageScore: 'Ø / Runde',
      totalScore: 'Gesamt',
      cooperation: 'Kooperation',
      record: 'S / U / N',
      empty: 'Starte ein Turnier, um die Rangliste zu sehen.',
      chartTitle: 'Durchschnittliche Punkte pro Runde',
      headToHead: 'Direkter Vergleich',
      headToHeadHint:
        'Durchschnittliche Punkte der Zeilenstrategie pro Runde gegen die Spaltenstrategie.',
      matches: '{count} Partien gespielt',
    },
  },
  evolution: {
    intro:
      'Eine ganze Population statt zweier Spieler. Der Anteil einer Strategie wächst, wenn sie mehr einbringt als der Durchschnitt der Population. Gewinner vermehren sich, Verlierer verschwinden.',
    source: 'Population aus',
    sources: { game: 'Klassisches Spiel', ecology: 'Turnierstrategien' },
    game: 'Spiel',
    ecologyHint:
      'Strategien aus dem Turniermodul spielen gegeneinander, und die Ergebnisse werden zur Auszahlungsmatrix. Das ist Axelrods ökologische Simulation: Wer gewinnt, ändert sich laufend mit der Population.',
    initialShares: 'Startanteile',
    equalise: 'Angleichen',
    duration: 'Zeitspanne',
    rounds: 'Runden pro Partie',
    noise: 'Rauschen',
    chartTitle: 'Populationsanteile im Zeitverlauf',
    finalShares: 'Endanteile',
    extinct: 'Ausgestorben',
    ess: {
      title: 'Evolutionäre Stabilität',
      explanation:
        'Eine Strategie ist evolutionär stabil, wenn sich eine kleine Gruppe von Mutanten mit einer anderen Strategie in einer Population, die sie nutzt, nicht ausbreiten kann.',
      pure: '{strategy} ist evolutionär stabil',
      none: 'Keine Strategie ist für sich allein evolutionär stabil.',
      mixedStable: 'Stabile Mischung: {strategy} pendelt sich bei {share} ein',
      mixedUnstable:
        'Kipppunkt bei {share} {strategy}. Die Population fällt auf die eine oder die andere Seite.',
      onlyPairs: 'Gemischte Gleichgewichte werden für Spiele mit zwei Strategien berechnet.',
    },
    phase: {
      title: 'Phasenporträt',
      lineHint:
        'Die Pfeile zeigen, wohin die Population driftet. Gefüllte Punkte ziehen an, hohle stoßen ab.',
      simplexHint:
        'Jede Ecke ist eine reine Population; der Pfad zeigt, wie die Mischung mit der Zeit wandert.',
      unsupported: 'Das Porträt wird für Spiele mit zwei und drei Strategien gezeichnet.',
    },
    games: {
      hawkDoveName: 'Falke-Taube',
      hawkDove:
        'Falken eskalieren, Tauben weichen zurück. Falken gedeihen, solange sie selten sind, und zerlegen einander, wenn sie häufig werden, sodass kein Typ vollständig gewinnt. Die Population pendelt sich bei einer Mischung ein.',
      prisonersDilemma:
        'Verrat bringt gegen alles mehr ein, also wächst sein Anteil nur. Kooperation überlebt nicht ohne eine Struktur, die sie schützt.',
      stagHunt:
        'Beide reinen Populationen sind stabil. Der innere Punkt ist kein Ruheplatz, sondern eine Schwelle: Beginnst du darüber, gewinnt Vertrauen, darunter die Vorsicht.',
      rockPaperScissorsName: 'Schere-Stein-Papier',
      rockPaperScissors:
        'Jede Strategie schlägt eine und verliert gegen eine andere, also ist nichts stabil. Die Population kommt nie zur Ruhe. Sie kreist für immer.',
    },
    moves: {
      hawk: 'Falke',
      dove: 'Taube',
      rock: 'Stein',
      paper: 'Papier',
      scissors: 'Schere',
    },
  },
  spatial: {
    intro:
      'Jede Zelle spielt das Gefangenendilemma mit ihren Nachbarn und übernimmt dann die Strategie derjenigen, die in der Nähe am besten abgeschnitten hat. Kooperation hat hier keinen globalen Schutz. Sie überlebt nur, indem sie Verbände bildet.',
    controls: 'Steuerung',
    play: 'Abspielen',
    pause: 'Pause',
    step: 'Schritt',
    reset: 'Zurücksetzen',
    randomize: 'Neue Welt',
    generation: 'Generation',
    cooperation: 'Kooperation',
    speed: 'Geschwindigkeit',
    size: 'Gittergröße',
    temptation: 'Versuchung (b)',
    temptationHint:
      'Auszahlung für Verrat gegen eine kooperierende Zelle; wechselseitige Kooperation bringt 1. Oberhalb von etwa 1,8 bricht die Kooperation zusammen.',
    neighborhood: 'Nachbarschaft',
    neighborhoods: { moore: '8 Nachbarn', vonNeumann: '4 Nachbarn' },
    updateRule: 'Aktualisierungsregel',
    updateRules: { imitateBest: 'Beste kopieren', fermi: 'Wahrscheinlichkeitsbasiert' },
    initialPattern: 'Beginnen mit',
    initialPatterns: { random: 'Zufällige Mischung', singleDefector: 'Ein Verräter' },
    cooperatorRatio: 'Kooperierende zu Beginn',
    legend: {
      title: 'Zellfarben',
      stayedCooperate: 'Weiter kooperiert',
      stayedDefect: 'Weiter verraten',
      turnedDefect: 'Zum Verrat gewechselt',
      turnedCooperate: 'Zur Kooperation gewechselt',
    },
    canvasLabel: 'Gitter in Generation {generation}; {cooperation}% kooperieren',
    chartTitle: 'Kooperation im Zeitverlauf',
  },
  rules: {
    title: 'Eigene Strategien',
    intro: 'Baue eine Strategie aus geordneten Regeln. Die erste passende Regel gewinnt.',
    add: 'Neue Strategie',
    addRule: 'Regel hinzufügen',
    removeRule: 'Regel entfernen',
    remove: 'Strategie löschen',
    namePlaceholder: 'Name der Strategie',
    ifLabel: 'Wenn',
    thenLabel: 'dann',
    otherwise: 'Sonst',
    empty: 'Noch keine eigenen Strategien.',
    ruleOrderHint: 'Die Regeln werden von oben nach unten geprüft.',
    moveUp: 'Nach oben',
    moveDown: 'Nach unten',
    conditions: {
      always: 'immer',
      firstRound: 'es die erste Runde ist',
      opponentLastMove: 'der letzte Zug des Gegners {move} war',
      myLastMove: 'mein letzter Zug {move} war',
      opponentDefectedEver: 'der Gegner jemals verraten hat',
      opponentDefectedInLast: 'der Gegner in den letzten {n} Runden verraten hat',
      opponentDefectedAllLast: 'der Gegner in allen letzten {n} Runden verraten hat',
      opponentDefectRateAtLeast: 'die Verratsrate des Gegners mindestens {rate} beträgt',
      roundAtLeast: 'die Rundennummer mindestens {round} ist',
      randomChance: 'mit Wahrscheinlichkeit {probability}',
    },
    actions: {
      cooperate: 'kooperieren',
      defect: 'verraten',
      copyOpponentLast: 'den letzten Zug des Gegners kopieren',
      repeatMyLast: 'meinen letzten Zug wiederholen',
      oppositeOfMyLast: 'das Gegenteil meines letzten Zuges tun',
    },
  },
  concepts: {
    nashEquilibrium: {
      term: 'Nash-Gleichgewicht',
      explanation:
        'Eine Kombination von Strategien, bei der kein Spieler seine eigene Auszahlung verbessern kann, indem er einseitig seinen Zug ändert.',
    },
    bestResponse: {
      term: 'Beste Antwort',
      explanation:
        'Der Zug, der einem Spieler die höchste Auszahlung bringt, gegeben was der Gegner tut.',
    },
    mixedStrategy: {
      term: 'Gemischte Strategie',
      explanation:
        'Statt immer denselben Zug zu spielen, wählt ein Spieler mit festen Wahrscheinlichkeiten zufällig zwischen Zügen.',
    },
    dominantStrategy: {
      term: 'Dominante Strategie',
      explanation:
        'Eine Strategie, die eine bessere Auszahlung bringt als jede Alternative, egal was der Gegner tut.',
    },
    paretoOptimal: {
      term: 'Pareto-Optimalität',
      explanation:
        'Ein Ergebnis, bei dem kein Spieler bessergestellt werden kann, ohne einen anderen schlechterzustellen.',
    },
  },
  share: {
    action: 'Teilen',
    hint: 'Kopiert einen Link, der genau dieses Experiment wiederherstellt.',
    copied: 'Link kopiert',
    failed: 'Kopieren fehlgeschlagen; der Link steht in der Adresszeile',
  },
  common: {
    theme: 'Design',
    language: 'Sprache',
    lightMode: 'Zum hellen Design wechseln',
    darkMode: 'Zum dunklen Design wechseln',
    skipToContent: 'Zum Inhalt springen',
    openMenu: 'Menü öffnen',
    closeMenu: 'Menü schließen',
    notFound: 'Seite nicht gefunden',
    backHome: 'Zurück zur Startseite',
  },
}
