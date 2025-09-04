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
    title: "Introduction to Technical Analysis",
    description: "Learn the fundamentals of chart patterns, indicators, and technical analysis principles for trading.",
    category: "Technical",
    difficulty: "Popular",
    color: "bg-primary/20 text-primary"
  },
  {
    id: "candlestick-patterns",
    title: "Candlestick Patterns Mastery", 
    description: "Comprehensive guide to identifying and trading based on candlestick patterns.",
    category: "Technical",
    difficulty: "",
    color: "bg-secondary text-gray-300"
  },
  {
    id: "risk-management",
    title: "Risk Management Strategies",
    description: "Essential risk management principles to protect your capital and maximize returns.",
    category: "Fundamentals", 
    difficulty: "Popular",
    color: "bg-primary/20 text-primary"
  },
  {
    id: "trading-psychology",
    title: "Trading Psychology: Mastering Your Mind",
    description: "Overcome emotional trading and develop a disciplined trading mindset.",
    category: "Psychology",
    difficulty: "Popular", 
    color: "bg-primary/20 text-primary"
  },
  {
    id: "support-resistance",
    title: "Support and Resistance Trading Strategies",
    description: "Learn to identify and trade using support and resistance levels effectively.",
    category: "Technical",
    difficulty: "",
    color: "bg-secondary text-gray-300"
  },
  {
    id: "moving-averages",
    title: "Moving Averages: Complete Trading Guide",
    description: "Master moving averages and learn powerful trading strategies using these indicators.",
    category: "Technical", 
    difficulty: "",
    color: "bg-secondary text-gray-300"
  },
  {
    id: "market-cycles",
    title: "Understanding Market Cycles",
    description: "Learn to identify and profit from market cycles in any financial market.",
    category: "Fundamentals",
    difficulty: "",
    color: "bg-secondary text-gray-300"
  },
  {
    id: "volume-analysis",
    title: "Volume Analysis for Traders",
    description: "How to use volume to confirm trends, reversals, and potential market moves.",
    category: "Technical",
    difficulty: "",
    color: "bg-secondary text-gray-300"
  },
  {
    id: "trading-plan",
    title: "Developing a Profitable Trading Plan", 
    description: "Step-by-step guide to creating and following a successful trading plan.",
    category: "Fundamentals",
    difficulty: "",
    color: "bg-secondary text-gray-300"
  },
  {
    id: "price-action",
    title: "Advanced Price Action Patterns",
    description: "Master high-probability patterns that signal high-probability trades.",
    category: "Technical",
    difficulty: "",
    color: "bg-secondary text-gray-300"
  }
];
