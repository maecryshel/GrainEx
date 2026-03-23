// Interface for data providers (Dependency Inversion - can swap for live API)
export interface IMarketDataProvider {
  getAll(): GrainData[];
  getById(id: string): GrainData | undefined;
  getPriceHistory(id: string, points: number): PricePoint[];
}

export interface GrainData {
  id: string;
  name: string;
  symbol: string;
  price: number;
  change24h: number;
  changePercent24h: number;
  volume: number;
  marketCap: number;
  high24h: number;
  low24h: number;
  unit: string;
  description: string;
}

export interface PricePoint {
  timestamp: number;
  price: number;
  volume: number;
}

// Mock implementation - swap with real API provider without changing controllers
export class MockMarketDataProvider implements IMarketDataProvider {
  private grains: GrainData[];
  private prices: Map<string, number>;
  private lastUpdate: number = 0;

  constructor() {
    this.grains = this.initialGrains();
    this.prices = new Map(this.grains.map((g) => [g.id, g.price]));
  }

  private initialGrains(): GrainData[] {
    return [
      {
        id: 'wheat', name: 'Wheat Index', symbol: 'WHEAT',
        price: 587.25, change24h: 8.40, changePercent24h: 1.45,
        volume: 2840000, marketCap: 48200000000,
        high24h: 592.10, low24h: 576.30,
        unit: 'per bushel',
        description: 'Global benchmark wheat index tracking CBOT futures.',
      },
      {
        id: 'corn', name: 'Corn Index', symbol: 'CORN',
        price: 448.75, change24h: -5.25, changePercent24h: -1.16,
        volume: 3920000, marketCap: 36500000000,
        high24h: 456.00, low24h: 445.50,
        unit: 'per bushel',
        description: 'Composite corn index based on CBOT corn futures.',
      },
      {
        id: 'rice', name: 'Rice Index', symbol: 'RICE',
        price: 16.84, change24h: 0.32, changePercent24h: 1.94,
        volume: 1240000, marketCap: 22100000000,
        high24h: 17.05, low24h: 16.60,
        unit: 'per cwt',
        description: 'Global rice benchmark tracking CBOT rough rice futures.',
      },
      {
        id: 'soybean', name: 'Soybean Index', symbol: 'SOY',
        price: 1124.50, change24h: 14.75, changePercent24h: 1.33,
        volume: 2100000, marketCap: 41300000000,
        high24h: 1132.00, low24h: 1108.25,
        unit: 'per bushel',
        description: 'Global soybean index tracking CBOT soybean futures.',
      },
    ];
  }

  getAll(): GrainData[] {
    this.simulatePriceUpdate();
    return this.grains;
  }

  getById(id: string): GrainData | undefined {
    this.simulatePriceUpdate();
    return this.grains.find((g) => g.id === id);
  }

  getPriceHistory(id: string, points = 48): PricePoint[] {
    const grain = this.grains.find((g) => g.id === id);
    if (!grain) return [];

    const history: PricePoint[] = [];
    let price = grain.price * 0.93;
    const now = Date.now();
    const interval = (24 * 60 * 60 * 1000) / points;

    for (let i = 0; i < points; i++) {
      price += (Math.random() - 0.48) * 0.005 * price;
      history.push({
        timestamp: now - (points - i) * interval,
        price: parseFloat(price.toFixed(4)),
        volume: Math.floor(Math.random() * 200000 + 50000),
      });
    }
    history[history.length - 1].price = grain.price;
    return history;
  }

  private simulatePriceUpdate(): void {
    const now = Date.now();
    if (now - this.lastUpdate < 3000) return;
    this.lastUpdate = now;

    this.grains = this.grains.map((g) => {
      const delta = (Math.random() - 0.5) * 0.002 * g.price;
      const newPrice = parseFloat((g.price + delta).toFixed(4));
      return {
        ...g,
        price: newPrice,
        change24h: parseFloat((g.change24h + delta * 0.05).toFixed(4)),
        changePercent24h: parseFloat(((g.change24h / (newPrice - g.change24h)) * 100).toFixed(2)),
      };
    });
  }
}

// Singleton instance
let _provider: IMarketDataProvider | null = null;
export function getMarketProvider(): IMarketDataProvider {
  if (!_provider) _provider = new MockMarketDataProvider();
  return _provider;
}
