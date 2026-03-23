import { GrainIndex, PricePoint, ChartDataPoint, TimeFilter, SupplyDemandData, WeatherRiskEvent, TradeFlow, MarketNewsItem } from '@/types';
import { subDays, subHours, subMonths, format } from 'date-fns';

// ─── GRAIN MASTER DATA ────────────────────────────────────────────────────────
// Prices reflect real CBOT/FAO benchmarks as of early 2025
export const GRAINS: GrainIndex[] = [
  {
    id: 'wheat',
    name: 'Wheat Index',
    symbol: 'WHEAT',
    price: 587.25,
    change24h: 8.40,
    changePercent24h: 1.45,
    volume: 2_840_000,
    marketCap: 48_200_000_000,
    high24h: 592.10,
    low24h: 576.30,
    unit: 'per bushel (PHP)',
    emoji: '🌾',
    description: 'Global benchmark wheat index tracking CBOT SRW futures. Primary input for bread, pasta, and flour — consumed by ~2.5 billion people daily.',
    color: '#d97706',
    globalProductionMT: 787,
    topProducers: ['China', 'India', 'Russia'],
    topConsumers: ['China', 'India', 'EU'],
    calorieDensity: 340,
    peopleReliant: '2.5 billion',
    supplyRiskLevel: 'MEDIUM',
    seasonalPeak: 'Jun–Aug',
    faoFoodSecurityFlag: true,
  },
  {
    id: 'corn',
    name: 'Corn Index',
    symbol: 'CORN',
    price: 448.75,
    change24h: -5.25,
    changePercent24h: -1.16,
    volume: 3_920_000,
    marketCap: 36_500_000_000,
    high24h: 456.00,
    low24h: 445.50,
    unit: 'per bushel (PHP)',
    emoji: '🌽',
    description: 'Composite corn index based on CBOT corn futures. World\'s largest volume grain — critical for food, animal feed, ethanol and starch industries.',
    color: '#16a34a',
    globalProductionMT: 1_162,
    topProducers: ['USA', 'China', 'Brazil'],
    topConsumers: ['USA', 'China', 'EU'],
    calorieDensity: 365,
    peopleReliant: '1.2 billion',
    supplyRiskLevel: 'LOW',
    seasonalPeak: 'Sep–Nov',
    faoFoodSecurityFlag: true,
  },
  {
    id: 'rice',
    name: 'Rice Index',
    symbol: 'RICE',
    price: 16.84,
    change24h: 0.32,
    changePercent24h: 1.94,
    volume: 1_240_000,
    marketCap: 22_100_000_000,
    high24h: 17.05,
    low24h: 16.60,
    unit: 'per cwt (PHP)',
    emoji: '🍚',
    description: 'Global rough rice benchmark tracking CBOT futures and FAO All-Rice price index. Primary calorie source for 3.5 billion people across Asia and Africa.',
    color: '#2563eb',
    globalProductionMT: 520,
    topProducers: ['China', 'India', 'Bangladesh'],
    topConsumers: ['China', 'India', 'Indonesia'],
    calorieDensity: 365,
    peopleReliant: '3.5 billion',
    supplyRiskLevel: 'HIGH',
    seasonalPeak: 'Oct–Dec',
    faoFoodSecurityFlag: true,
  },
  {
    id: 'soybean',
    name: 'Soybean Index',
    symbol: 'SOY',
    price: 1124.50,
    change24h: 14.75,
    changePercent24h: 1.33,
    volume: 2_100_000,
    marketCap: 41_300_000_000,
    high24h: 1132.00,
    low24h: 1108.25,
    unit: 'per bushel (PHP)',
    emoji: '🫘',
    description: 'CBOT soybean futures index. World\'s primary protein crop — essential for animal feed, vegetable oil and food manufacturing globally.',
    color: '#9a9a44',
    globalProductionMT: 369,
    topProducers: ['Brazil', 'USA', 'Argentina'],
    topConsumers: ['China', 'USA', 'EU'],
    calorieDensity: 446,
    peopleReliant: '800 million',
    supplyRiskLevel: 'MEDIUM',
    seasonalPeak: 'Oct–Jan',
    faoFoodSecurityFlag: false,
  },
  {
    id: 'barley',
    name: 'Barley Index',
    symbol: 'BARL',
    price: 198.40,
    change24h: -1.20,
    changePercent24h: -0.60,
    volume: 680_000,
    marketCap: 14_200_000_000,
    high24h: 202.10,
    low24h: 197.50,
    unit: 'per metric ton (PHP)',
    emoji: '🌿',
    description: 'Barley index based on European and Black Sea export prices. Fourth largest cereal — key for malt production, animal feed and food security in arid regions.',
    color: '#92400e',
    globalProductionMT: 154,
    topProducers: ['Russia', 'Australia', 'France'],
    topConsumers: ['EU', 'Russia', 'Saudi Arabia'],
    calorieDensity: 354,
    peopleReliant: '400 million',
    supplyRiskLevel: 'LOW',
    seasonalPeak: 'Jul–Sep',
    faoFoodSecurityFlag: false,
  },
  {
    id: 'oats',
    name: 'Oats Index',
    symbol: 'OATS',
    price: 312.60,
    change24h: 4.10,
    changePercent24h: 1.33,
    volume: 320_000,
    marketCap: 5_800_000_000,
    high24h: 315.40,
    low24h: 308.20,
    unit: 'per bushel (PHP)',
    emoji: '🌱',
    description: 'CBOT oats futures index. Nutritionally dense cereal — critical for human health foods, oat milk industry and horse feed markets worldwide.',
    color: '#059669',
    globalProductionMT: 23,
    topProducers: ['Russia', 'Canada', 'Australia'],
    topConsumers: ['EU', 'Russia', 'USA'],
    calorieDensity: 389,
    peopleReliant: '200 million',
    supplyRiskLevel: 'LOW',
    seasonalPeak: 'Aug–Sep',
    faoFoodSecurityFlag: false,
  },
];

// ─── SUPPLY & DEMAND DATA ─────────────────────────────────────────────────────
export const SUPPLY_DEMAND: SupplyDemandData[] = [
  // Wheat
  { grainId: 'wheat', year: 2021, productionMT: 779, consumptionMT: 785, stocksMT: 278, tradeFlowMT: 200, stockToUseRatio: 35.4 },
  { grainId: 'wheat', year: 2022, productionMT: 770, consumptionMT: 789, stocksMT: 259, tradeFlowMT: 193, stockToUseRatio: 32.8 },
  { grainId: 'wheat', year: 2023, productionMT: 783, consumptionMT: 791, stocksMT: 251, tradeFlowMT: 198, stockToUseRatio: 31.7 },
  { grainId: 'wheat', year: 2024, productionMT: 787, consumptionMT: 796, stocksMT: 242, tradeFlowMT: 201, stockToUseRatio: 30.4 },
  // Rice
  { grainId: 'rice', year: 2021, productionMT: 503, consumptionMT: 506, stocksMT: 183, tradeFlowMT: 54, stockToUseRatio: 36.2 },
  { grainId: 'rice', year: 2022, productionMT: 510, consumptionMT: 514, stocksMT: 179, tradeFlowMT: 56, stockToUseRatio: 34.8 },
  { grainId: 'rice', year: 2023, productionMT: 516, consumptionMT: 521, stocksMT: 174, tradeFlowMT: 55, stockToUseRatio: 33.4 },
  { grainId: 'rice', year: 2024, productionMT: 520, consumptionMT: 527, stocksMT: 167, tradeFlowMT: 57, stockToUseRatio: 31.7 },
  // Corn
  { grainId: 'corn', year: 2021, productionMT: 1_209, consumptionMT: 1_198, stocksMT: 301, tradeFlowMT: 191, stockToUseRatio: 25.1 },
  { grainId: 'corn', year: 2022, productionMT: 1_154, consumptionMT: 1_178, stocksMT: 277, tradeFlowMT: 181, stockToUseRatio: 23.5 },
  { grainId: 'corn', year: 2023, productionMT: 1_222, consumptionMT: 1_201, stocksMT: 298, tradeFlowMT: 189, stockToUseRatio: 24.8 },
  { grainId: 'corn', year: 2024, productionMT: 1_162, consumptionMT: 1_210, stocksMT: 250, tradeFlowMT: 176, stockToUseRatio: 20.7 },
];

// ─── WEATHER RISK EVENTS ──────────────────────────────────────────────────────
export const WEATHER_RISKS: WeatherRiskEvent[] = [
  { id: 'w1', grainId: 'wheat', region: 'Southern Plains', country: 'USA', eventType: 'DROUGHT', severity: 'WARNING', impactPercent: -8, description: 'Persistent drought in Kansas and Oklahoma winter wheat belt. Soil moisture at 30-year lows.', startDate: '2025-01-15', affectedAreaHa: 4_200_000 },
  { id: 'w2', grainId: 'wheat', region: 'Volga Region', country: 'Russia', eventType: 'FROST', severity: 'WATCH', impactPercent: -4, description: 'Late frost events threatening spring wheat emergence across Volga-Ural growing regions.', startDate: '2025-02-28', affectedAreaHa: 6_800_000 },
  { id: 'w3', grainId: 'rice', region: 'Mekong Delta', country: 'Vietnam', eventType: 'FLOOD', severity: 'CRITICAL', impactPercent: -15, description: 'Severe flooding affecting the Mekong Delta rice belt. Three consecutive crop cycles impacted.', startDate: '2025-01-08', affectedAreaHa: 1_900_000 },
  { id: 'w4', grainId: 'rice', region: 'Punjab & Haryana', country: 'India', eventType: 'HEATWAVE', severity: 'WARNING', impactPercent: -6, description: 'Unprecedented March heatwave accelerating crop maturation and reducing grain fill period.', startDate: '2025-03-01', affectedAreaHa: 2_400_000 },
  { id: 'w5', grainId: 'corn', region: 'Corn Belt', country: 'USA', eventType: 'NORMAL', severity: 'NORMAL', impactPercent: 0, description: 'Soil moisture within normal ranges. Planting conditions favorable for 2025 season.', startDate: '2025-03-10', affectedAreaHa: 37_000_000 },
  { id: 'w6', grainId: 'corn', region: 'Mato Grosso', country: 'Brazil', eventType: 'DROUGHT', severity: 'WATCH', impactPercent: -5, description: 'Below-normal rainfall in second-crop corn safrinha season. Irrigation stress developing.', startDate: '2025-02-20', affectedAreaHa: 8_500_000 },
  { id: 'w7', grainId: 'soybean', region: 'Rio Grande do Sul', country: 'Brazil', eventType: 'DROUGHT', severity: 'WARNING', impactPercent: -9, description: 'La Niña-driven drought in southern Brazil soybean regions reducing pod fill yields.', startDate: '2025-01-25', affectedAreaHa: 5_600_000 },
  { id: 'w8', grainId: 'barley', region: 'Western Australia', country: 'Australia', eventType: 'NORMAL', severity: 'NORMAL', impactPercent: 3, description: 'Good winter rains forecast for WA barley belt. Above-average yields expected.', startDate: '2025-03-01', affectedAreaHa: 3_200_000 },
];

// ─── GLOBAL TRADE FLOWS ───────────────────────────────────────────────────────
export const TRADE_FLOWS: Record<string, TradeFlow[]> = {
  wheat: [
    { country: 'Russia', role: 'EXPORTER', volumeMT: 49, sharePercent: 24.4, flag: '🇷🇺' },
    { country: 'EU', role: 'EXPORTER', volumeMT: 32, sharePercent: 15.9, flag: '🇪🇺' },
    { country: 'Australia', role: 'EXPORTER', volumeMT: 26, sharePercent: 12.9, flag: '🇦🇺' },
    { country: 'Canada', role: 'EXPORTER', volumeMT: 23, sharePercent: 11.4, flag: '🇨🇦' },
    { country: 'Egypt', role: 'IMPORTER', volumeMT: 13, sharePercent: 6.5, flag: '🇪🇬' },
    { country: 'Indonesia', role: 'IMPORTER', volumeMT: 11, sharePercent: 5.5, flag: '🇮🇩' },
    { country: 'Turkey', role: 'IMPORTER', volumeMT: 9, sharePercent: 4.5, flag: '🇹🇷' },
  ],
  rice: [
    { country: 'India', role: 'EXPORTER', volumeMT: 22, sharePercent: 38.6, flag: '🇮🇳' },
    { country: 'Thailand', role: 'EXPORTER', volumeMT: 9, sharePercent: 15.8, flag: '🇹🇭' },
    { country: 'Vietnam', role: 'EXPORTER', volumeMT: 8, sharePercent: 14.0, flag: '🇻🇳' },
    { country: 'China', role: 'IMPORTER', volumeMT: 6, sharePercent: 10.5, flag: '🇨🇳' },
    { country: 'Philippines', role: 'IMPORTER', volumeMT: 4, sharePercent: 7.0, flag: '🇵🇭' },
    { country: 'Nigeria', role: 'IMPORTER', volumeMT: 3, sharePercent: 5.3, flag: '🇳🇬' },
  ],
  corn: [
    { country: 'USA', role: 'EXPORTER', volumeMT: 62, sharePercent: 35.2, flag: '🇺🇸' },
    { country: 'Brazil', role: 'EXPORTER', volumeMT: 55, sharePercent: 31.3, flag: '🇧🇷' },
    { country: 'Argentina', role: 'EXPORTER', volumeMT: 38, sharePercent: 21.6, flag: '🇦🇷' },
    { country: 'China', role: 'IMPORTER', volumeMT: 28, sharePercent: 15.9, flag: '🇨🇳' },
    { country: 'Mexico', role: 'IMPORTER', volumeMT: 17, sharePercent: 9.7, flag: '🇲🇽' },
    { country: 'Japan', role: 'IMPORTER', volumeMT: 15, sharePercent: 8.5, flag: '🇯🇵' },
  ],
};

// ─── MARKET NEWS ──────────────────────────────────────────────────────────────
export const MARKET_NEWS: MarketNewsItem[] = [
  { id: 'n1', headline: 'India extends rice export restrictions through Q2 2025', summary: 'The Indian government has prolonged non-basmati white rice export bans to safeguard domestic food security, tightening global supply by an estimated 8M MT.', source: 'FAO Food Price Monitor', grainIds: ['rice'], sentiment: 'BEARISH', timestamp: Date.now() - 2 * 3600_000, region: 'Asia' },
  { id: 'n2', headline: 'Black Sea Grain Initiative uncertainty weighs on wheat', summary: 'Renewed geopolitical tensions in the Black Sea shipping corridor are raising insurance premiums and disrupting Ukrainian and Russian wheat export flows.', source: 'USDA WASDE', grainIds: ['wheat'], sentiment: 'BEARISH', timestamp: Date.now() - 5 * 3600_000, region: 'Europe' },
  { id: 'n3', headline: 'Brazil soybean harvest ahead of schedule despite south drought', summary: 'Record Mato Grosso yields offsetting drought losses in Rio Grande do Sul. Brazil on track for 162MT soybean harvest, second-largest ever.', source: 'CONAB Brazil', grainIds: ['soybean'], sentiment: 'BULLISH', timestamp: Date.now() - 8 * 3600_000, region: 'South America' },
  { id: 'n4', headline: 'WFP warns of food security crisis in 18 African nations', summary: 'World Food Programme identifies critical grain shortfall across Sub-Saharan Africa. Wheat and rice import demand projected +12% as domestic production fails.', source: 'WFP Food Security', grainIds: ['wheat', 'rice', 'corn'], sentiment: 'BULLISH', timestamp: Date.now() - 12 * 3600_000, region: 'Africa' },
  { id: 'n5', headline: 'US corn planting intentions at 5-year high for 2025', summary: 'USDA Prospective Plantings report shows farmers intend to plant 91.9 million corn acres — 2.4% above last year driven by favorable input cost ratios.', source: 'USDA NASS', grainIds: ['corn'], sentiment: 'BEARISH', timestamp: Date.now() - 18 * 3600_000, region: 'North America' },
  { id: 'n6', headline: 'FAO Food Price Index rises for third consecutive month', summary: 'FAO\'s all-commodity food price index advanced 2.1% in February, led by cereals and vegetable oils, signalling renewed inflationary pressure on global food systems.', source: 'FAO FFPI', grainIds: ['wheat', 'rice', 'corn', 'soybean', 'barley', 'oats'], sentiment: 'BULLISH', timestamp: Date.now() - 24 * 3600_000, region: 'Global' },
];

// ─── PRICE HISTORY GENERATOR ──────────────────────────────────────────────────
function generatePriceHistory(basePrice: number, points: number, volatility: number, startDate: Date): PricePoint[] {
  const history: PricePoint[] = [];
  let price = basePrice * 0.92;
  const intervalMs = (Date.now() - startDate.getTime()) / points;

  for (let i = 0; i < points; i++) {
    const change = (Math.random() - 0.48) * volatility * price;
    price = Math.max(price + change, basePrice * 0.5);
    const open = price;
    const high = price * (1 + Math.random() * 0.008);
    const low = price * (1 - Math.random() * 0.008);
    const close = low + Math.random() * (high - low);
    history.push({
      timestamp: startDate.getTime() + i * intervalMs,
      open: parseFloat(open.toFixed(2)),
      high: parseFloat(high.toFixed(2)),
      low: parseFloat(low.toFixed(2)),
      close: parseFloat(close.toFixed(2)),
      volume: Math.floor(Math.random() * 500000 + 100000),
    });
  }
  if (history.length > 0) history[history.length - 1].close = basePrice;
  return history;
}

export function getChartData(grainId: string, filter: TimeFilter): ChartDataPoint[] {
  const grain = GRAINS.find((g) => g.id === grainId);
  if (!grain) return [];

  let points: number;
  let startDate: Date;

  switch (filter) {
    case '1D': points = 48; startDate = subHours(new Date(), 24); break;
    case '7D': points = 84; startDate = subDays(new Date(), 7); break;
    case '1M': points = 90; startDate = subDays(new Date(), 30); break;
    case '3M': points = 90; startDate = subMonths(new Date(), 3); break;
    case '1Y': points = 120; startDate = subMonths(new Date(), 12); break;
    default: points = 48; startDate = subHours(new Date(), 24);
  }

  const history = generatePriceHistory(grain.price, points, 0.005, startDate);
  return history.map((p) => ({
    time: filter === '1D' ? format(new Date(p.timestamp), 'HH:mm')
      : filter === '7D' ? format(new Date(p.timestamp), 'EEE HH:mm')
      : format(new Date(p.timestamp), 'MMM dd'),
    price: p.close,
    volume: p.volume,
  }));
}

export function getSupplyDemand(grainId: string): SupplyDemandData[] {
  return SUPPLY_DEMAND.filter((d) => d.grainId === grainId);
}

export function getWeatherRisks(grainId?: string): WeatherRiskEvent[] {
  return grainId ? WEATHER_RISKS.filter((w) => w.grainId === grainId) : WEATHER_RISKS;
}

export function getTradeFlows(grainId: string): TradeFlow[] {
  return TRADE_FLOWS[grainId] ?? [];
}

export function getMarketNews(grainId?: string): MarketNewsItem[] {
  return grainId ? MARKET_NEWS.filter((n) => n.grainIds.includes(grainId)) : MARKET_NEWS;
}

export function getGrainById(id: string): GrainIndex | undefined {
  return GRAINS.find((g) => g.id === id);
}

export function getLivePrice(grain: GrainIndex): GrainIndex {
  const delta = (Math.random() - 0.5) * 0.002 * grain.price;
  const newPrice = parseFloat((grain.price + delta).toFixed(2));
  const change24h = parseFloat((grain.change24h + delta * 0.1).toFixed(2));
  const changePercent24h = parseFloat(((change24h / (newPrice - change24h)) * 100).toFixed(2));
  return { ...grain, price: newPrice, change24h, changePercent24h };
}