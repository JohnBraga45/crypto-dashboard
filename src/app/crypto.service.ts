import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';

export interface CryptoCurrency {
  id: string;
  symbol: string;
  name: string;
  image: string;
  current_price: number;
  market_cap: number;
  market_cap_rank: number;
  fully_diluted_valuation?: number;
  total_volume: number;
  high_24h: number;
  low_24h: number;
  price_change_24h: number;
  price_change_percentage_24h: number;
  market_cap_change_24h: number;
  market_cap_change_percentage_24h: number;
  circulating_supply: number;
  total_supply?: number;
  max_supply?: number;
  ath: number;
  ath_change_percentage: number;
  ath_date: string;
  atl: number;
  atl_change_percentage: number;
  atl_date: string;
  roi?: any;
  last_updated: string;
  sparkline_in_7d?: {
    price: number[];
  };
}

export interface PortfolioItem {
  id: string;
  symbol: string;
  name: string;
  amount: number;
  buyPrice: number;
  currentPrice: number;
  value: number;
  profit: number;
  profitPercentage: number;
}

export interface PriceAlert {
  id: string;
  symbol: string;
  name: string;
  targetPrice: number;
  currentPrice: number;
  type: 'above' | 'below';
  isActive: boolean;
  createdAt: Date;
}

@Injectable({
  providedIn: 'root'
})
export class CryptoService {
  private baseUrl = 'https://api.coingecko.com/api/v3';
  
  // Mock data para desenvolvimento
  private mockCryptos: CryptoCurrency[] = [
    {
      id: 'bitcoin',
      symbol: 'btc',
      name: 'Bitcoin',
      image: 'https://assets.coingecko.com/coins/images/1/large/bitcoin.png',
      current_price: 43250.50,
      market_cap: 847234567890,
      market_cap_rank: 1,
      total_volume: 23456789012,
      high_24h: 44100.25,
      low_24h: 42800.75,
      price_change_24h: 1250.30,
      price_change_percentage_24h: 2.98,
      market_cap_change_24h: 25678901234,
      market_cap_change_percentage_24h: 3.12,
      circulating_supply: 19587234,
      total_supply: 21000000,
      max_supply: 21000000,
      ath: 69045.22,
      ath_change_percentage: -37.38,
      ath_date: '2021-11-10T14:24:11.849Z',
      atl: 67.81,
      atl_change_percentage: 63689.84,
      atl_date: '2013-07-06T00:00:00.000Z',
      last_updated: '2024-01-15T10:30:00.000Z',
      sparkline_in_7d: {
        price: [42000, 42500, 41800, 43000, 42700, 43500, 43250]
      }
    },
    {
      id: 'ethereum',
      symbol: 'eth',
      name: 'Ethereum',
      image: 'https://assets.coingecko.com/coins/images/279/large/ethereum.png',
      current_price: 2650.75,
      market_cap: 318456789012,
      market_cap_rank: 2,
      total_volume: 15678901234,
      high_24h: 2720.50,
      low_24h: 2580.25,
      price_change_24h: 85.30,
      price_change_percentage_24h: 3.32,
      market_cap_change_24h: 10234567890,
      market_cap_change_percentage_24h: 3.32,
      circulating_supply: 120234567,
      total_supply: 120234567,
      ath: 4878.26,
      ath_change_percentage: -45.65,
      ath_date: '2021-11-10T14:24:19.604Z',
      atl: 0.432979,
      atl_change_percentage: 612345.67,
      atl_date: '2015-10-20T00:00:00.000Z',
      last_updated: '2024-01-15T10:30:00.000Z',
      sparkline_in_7d: {
        price: [2580, 2620, 2590, 2680, 2640, 2700, 2650]
      }
    },
    {
      id: 'cardano',
      symbol: 'ada',
      name: 'Cardano',
      image: 'https://assets.coingecko.com/coins/images/975/large/cardano.png',
      current_price: 0.485,
      market_cap: 17234567890,
      market_cap_rank: 8,
      total_volume: 456789012,
      high_24h: 0.495,
      low_24h: 0.470,
      price_change_24h: 0.012,
      price_change_percentage_24h: 2.54,
      market_cap_change_24h: 425678901,
      market_cap_change_percentage_24h: 2.54,
      circulating_supply: 35567890123,
      total_supply: 45000000000,
      max_supply: 45000000000,
      ath: 3.09,
      ath_change_percentage: -84.31,
      ath_date: '2021-09-02T06:00:10.474Z',
      atl: 0.017354,
      atl_change_percentage: 2695.43,
      atl_date: '2020-03-13T02:22:55.391Z',
      last_updated: '2024-01-15T10:30:00.000Z',
      sparkline_in_7d: {
        price: [0.470, 0.475, 0.468, 0.485, 0.480, 0.490, 0.485]
      }
    }
  ];

  constructor(private http: HttpClient) { }

  getCryptocurrencies(limit: number = 10): Observable<CryptoCurrency[]> {
    // Para desenvolvimento, retorna dados mock
    // Em produção, descomente a linha abaixo:
    // return this.http.get<CryptoCurrency[]>(`${this.baseUrl}/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=${limit}&page=1&sparkline=true`);
    
    return of(this.mockCryptos.slice(0, limit));
  }

  getCryptocurrency(id: string): Observable<CryptoCurrency> {
    // Para desenvolvimento, retorna dados mock
    const crypto = this.mockCryptos.find(c => c.id === id);
    if (crypto) {
      return of(crypto);
    }
    
    // Em produção, descomente a linha abaixo:
    // return this.http.get<CryptoCurrency>(`${this.baseUrl}/coins/${id}`);
    
    return of(this.mockCryptos[0]); // fallback
  }

  searchCryptocurrencies(query: string): Observable<any[]> {
    // Para desenvolvimento, filtra dados mock
    const filtered = this.mockCryptos.filter(crypto => 
      crypto.name.toLowerCase().includes(query.toLowerCase()) ||
      crypto.symbol.toLowerCase().includes(query.toLowerCase())
    );
    
    return of(filtered);
    
    // Em produção, descomente a linha abaixo:
    // return this.http.get<any[]>(`${this.baseUrl}/search?query=${query}`);
  }

  // Helper para verificar se localStorage está disponível
  private isLocalStorageAvailable(): boolean {
    try {
      return typeof localStorage !== 'undefined' && localStorage !== null;
    } catch {
      return false;
    }
  }

  // Métodos para Portfolio (usando localStorage)
  getPortfolio(): PortfolioItem[] {
    if (!this.isLocalStorageAvailable()) {
      return [];
    }
    const portfolio = localStorage.getItem('crypto-portfolio');
    return portfolio ? JSON.parse(portfolio) : [];
  }

  addToPortfolio(item: Omit<PortfolioItem, 'id' | 'value' | 'profit' | 'profitPercentage'>): void {
    const portfolio = this.getPortfolio();
    const newItem: PortfolioItem = {
      ...item,
      id: Date.now().toString(),
      value: item.amount * item.currentPrice,
      profit: (item.currentPrice - item.buyPrice) * item.amount,
      profitPercentage: ((item.currentPrice - item.buyPrice) / item.buyPrice) * 100
    };
    
    portfolio.push(newItem);
    if (this.isLocalStorageAvailable()) {
      if (this.isLocalStorageAvailable()) {
      localStorage.setItem('crypto-portfolio', JSON.stringify(portfolio));
    }
    }
  }

  removeFromPortfolio(id: string): void {
    const portfolio = this.getPortfolio().filter(item => item.id !== id);
    if (this.isLocalStorageAvailable()) {
      localStorage.setItem('crypto-portfolio', JSON.stringify(portfolio));
    }
  }

  updatePortfolioPrices(): void {
    const portfolio = this.getPortfolio();
    
    portfolio.forEach(item => {
      const crypto = this.mockCryptos.find(c => c.symbol === item.symbol);
      if (crypto) {
        item.currentPrice = crypto.current_price;
        item.value = item.amount * item.currentPrice;
        item.profit = (item.currentPrice - item.buyPrice) * item.amount;
        item.profitPercentage = ((item.currentPrice - item.buyPrice) / item.buyPrice) * 100;
      }
    });
    
    localStorage.setItem('crypto-portfolio', JSON.stringify(portfolio));
  }

  // Métodos para Alertas de Preço
  getPriceAlerts(): PriceAlert[] {
    if (!this.isLocalStorageAvailable()) {
      return [];
    }
    const alerts = localStorage.getItem('crypto-alerts');
    return alerts ? JSON.parse(alerts) : [];
  }

  addPriceAlert(alert: Omit<PriceAlert, 'id' | 'createdAt'>): void {
    const alerts = this.getPriceAlerts();
    const newAlert: PriceAlert = {
      ...alert,
      id: Date.now().toString(),
      createdAt: new Date()
    };
    
    alerts.push(newAlert);
    if (this.isLocalStorageAvailable()) {
      localStorage.setItem('crypto-alerts', JSON.stringify(alerts));
    }
  }

  removePriceAlert(id: string): void {
    const alerts = this.getPriceAlerts().filter(alert => alert.id !== id);
    if (this.isLocalStorageAvailable()) {
      localStorage.setItem('crypto-alerts', JSON.stringify(alerts));
    }
  }

  checkPriceAlerts(): PriceAlert[] {
    const alerts = this.getPriceAlerts();
    const triggeredAlerts: PriceAlert[] = [];
    
    alerts.forEach(alert => {
      const crypto = this.mockCryptos.find(c => c.symbol === alert.symbol);
      if (crypto && alert.isActive) {
        alert.currentPrice = crypto.current_price;
        
        const shouldTrigger = 
          (alert.type === 'above' && crypto.current_price >= alert.targetPrice) ||
          (alert.type === 'below' && crypto.current_price <= alert.targetPrice);
        
        if (shouldTrigger) {
          triggeredAlerts.push(alert);
          alert.isActive = false; // Desativa o alerta após ser disparado
        }
      }
    });
    
    if (this.isLocalStorageAvailable()) {
      localStorage.setItem('crypto-alerts', JSON.stringify(alerts));
    }
    return triggeredAlerts;
  }
}