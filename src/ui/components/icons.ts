/**
 * Uygulamanın ikon sözlüğü.
 *
 * Bileşenler lucide'dan doğrudan import etmek yerine buradan alır. Böylece bir
 * ikonun anlamı ("modülü sıfırla") tek yerde tanımlı olur; ikon değişirse tüm
 * uygulamada tutarlı değişir ve hangi ikonların kullanıldığı tek bakışta görülür.
 */
export {
  // Gezinme ve kabuk
  Target as BrandIcon,
  Menu as MenuIcon,
  X as CloseIcon,
  Sun as LightModeIcon,
  Moon as DarkModeIcon,
  Languages as LanguageIcon,
  ArrowRight as ArrowRightIcon,
  ArrowLeft as BackIcon,
  Compass as NotFoundIcon,

  // Modüller
  Grid3x3 as MatrixIcon,
  Trophy as TournamentIcon,
  Network as SpatialIcon,
  Dna as EvolutionIcon,

  // Matris modülü
  Anchor as EquilibriumIcon,
  Dices as MixedIcon,
  TrendingUp as DominanceIcon,
  Star as ParetoIcon,
  Plus as AddIcon,
  Minus as RemoveIcon,
  RotateCcw as ResetIcon,
  TriangleAlert as WarningIcon,

  // Turnuva modülü
  Play as RunIcon,
  Square as StopIcon,
  Settings2 as SetupIcon,
  Users as StrategiesIcon,
  Check as CheckIcon,
  Trash2 as DeleteIcon,
  ChevronUp as MoveUpIcon,
  ChevronDown as MoveDownIcon,
  ListOrdered as RulesIcon,
  Sparkles as NewIcon,
  Info as InfoIcon,
  Link2 as ShareIcon,
  ChevronDown as ExpandIcon,
} from 'lucide-react'
