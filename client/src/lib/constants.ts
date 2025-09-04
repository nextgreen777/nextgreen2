export const TRADING_TYPES = [
  { value: "swing", label: "Swing Trading" },
  { value: "scalp", label: "Scalp Trading" },
  { value: "day", label: "Day Trading" },
  { value: "position", label: "Position Trading" },
] as const;

export const TRADE_OUTCOMES = [
  { value: "win", label: "Win" },
  { value: "loss", label: "Loss" },
  { value: "breakeven", label: "Break Even" },
] as const;

export const LANGUAGES = [
  { value: "en", label: "English" },
  { value: "pt", label: "Português" },
  { value: "es", label: "Español" },
] as const;

export const TIMEZONES = [
  { value: "UTC-5", label: "UTC-5 (Eastern Time)" },
  { value: "UTC-8", label: "UTC-8 (Pacific Time)" },
  { value: "UTC+0", label: "UTC+0 (Greenwich Mean Time)" },
  { value: "UTC+1", label: "UTC+1 (Central European Time)" },
] as const;

export const CURRENCIES = [
  { value: "USD", label: "USD ($)" },
  { value: "BRL", label: "BRL (R$)" },
  { value: "EUR", label: "EUR (€)" },
] as const;

export const LEARNING_TOPICS = [
  {
    id: "technical-analysis",
    titleKey: "learning.topic.technicalAnalysis",
    descriptionKey: "learning.desc.technicalAnalysis",
    categoryKey: "learning.category.technical",
    difficultyKey: "learning.difficulty.popular",
    color: "bg-primary/20 text-primary"
  },
  {
    id: "candlestick-patterns",
    titleKey: "learning.topic.candlestickPatterns", 
    descriptionKey: "learning.desc.candlestickPatterns",
    categoryKey: "learning.category.technical",
    difficultyKey: "",
    color: "bg-secondary text-gray-300"
  },
  {
    id: "risk-management",
    titleKey: "learning.topic.riskManagement",
    descriptionKey: "learning.desc.riskManagement",
    categoryKey: "learning.category.fundamentals", 
    difficultyKey: "learning.difficulty.popular",
    color: "bg-primary/20 text-primary"
  },
  {
    id: "trading-psychology",
    titleKey: "learning.topic.tradingPsychology",
    descriptionKey: "learning.desc.tradingPsychology",
    categoryKey: "learning.category.psychology",
    difficultyKey: "learning.difficulty.popular", 
    color: "bg-primary/20 text-primary"
  },
  {
    id: "support-resistance",
    titleKey: "learning.topic.supportResistance",
    descriptionKey: "learning.desc.supportResistance",
    categoryKey: "learning.category.technical",
    difficultyKey: "",
    color: "bg-secondary text-gray-300"
  },
  {
    id: "moving-averages",
    titleKey: "learning.topic.movingAverages",
    descriptionKey: "learning.desc.movingAverages",
    categoryKey: "learning.category.technical", 
    difficultyKey: "",
    color: "bg-secondary text-gray-300"
  },
  {
    id: "market-cycles",
    titleKey: "learning.topic.marketCycles",
    descriptionKey: "learning.desc.marketCycles",
    categoryKey: "learning.category.fundamentals",
    difficultyKey: "",
    color: "bg-secondary text-gray-300"
  },
  {
    id: "volume-analysis",
    titleKey: "learning.topic.volumeAnalysis",
    descriptionKey: "learning.desc.volumeAnalysis",
    categoryKey: "learning.category.technical",
    difficultyKey: "",
    color: "bg-secondary text-gray-300"
  },
  {
    id: "trading-plan",
    titleKey: "learning.topic.tradingPlan", 
    descriptionKey: "learning.desc.tradingPlan",
    categoryKey: "learning.category.fundamentals",
    difficultyKey: "",
    color: "bg-secondary text-gray-300"
  },
  {
    id: "price-action",
    titleKey: "learning.topic.priceAction",
    descriptionKey: "learning.desc.priceAction",
    categoryKey: "learning.category.technical",
    difficultyKey: "",
    color: "bg-secondary text-gray-300"
  }
];
