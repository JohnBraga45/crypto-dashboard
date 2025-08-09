import { Component, OnInit, OnDestroy, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Chart, ChartConfiguration, ChartType, registerables } from 'chart.js';
import { CryptoService, CryptoCurrency, PortfolioItem, PriceAlert } from './crypto.service';
import { Subscription, interval } from 'rxjs';

Chart.register(...registerables);

@Component({
  selector: 'app-crypto-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 py-8">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <!-- Header -->
        <div class="mb-8 text-center">
          <div class="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full mb-4 animate-pulse">
            <svg class="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1"></path>
            </svg>
          </div>
          <h1 class="text-5xl font-bold bg-gradient-to-r from-blue-400 via-purple-500 to-pink-500 bg-clip-text text-transparent mb-4 animate-fade-in">Dashboard de Criptomoedas</h1>
          <p class="text-gray-300 text-lg">Monitore preços, gerencie seu portfólio e configure alertas em tempo real</p>
        </div>

        <!-- Stats Cards -->
        <div class="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div class="bg-gradient-to-br from-blue-500 to-cyan-600 rounded-xl p-6 text-white shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-105">
            <div class="flex items-center">
              <div class="p-3 rounded-full bg-white/20 backdrop-blur-sm mr-4">
                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1"></path>
                </svg>
              </div>
              <div>
                <p class="text-sm font-medium text-blue-100">Valor Total</p>
                <p class="text-2xl font-bold">{{ getTotalPortfolioValue() | currency:'USD':'symbol':'1.2-2' }}</p>
              </div>
            </div>
          </div>

          <div class="bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl p-6 text-white shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-105">
            <div class="flex items-center">
              <div class="p-3 rounded-full bg-white/20 backdrop-blur-sm mr-4">
                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"></path>
                </svg>
              </div>
              <div>
                <p class="text-sm font-medium text-green-100">Lucro/Prejuízo</p>
                <p class="text-2xl font-bold" [class]="getTotalProfit() >= 0 ? 'text-white' : 'text-red-200'">
                  {{ getTotalProfit() | currency:'USD':'symbol':'1.2-2' }}
                </p>
              </div>
            </div>
          </div>

          <div class="bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl p-6 text-white shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-105">
            <div class="flex items-center">
              <div class="p-3 rounded-full bg-white/20 backdrop-blur-sm mr-4">
                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"></path>
                </svg>
              </div>
              <div>
                <p class="text-sm font-medium text-purple-100">Ativos</p>
                <p class="text-2xl font-bold">{{ portfolio.length }}</p>
              </div>
            </div>
          </div>

          <div class="bg-gradient-to-br from-yellow-500 to-orange-600 rounded-xl p-6 text-white shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-105">
            <div class="flex items-center">
              <div class="p-3 rounded-full bg-white/20 backdrop-blur-sm mr-4">
                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-5 5v-5zM4 19h6v-2H4v2zM16 3H4v2h12V3zM4 7h12v2H4V7zM4 11h12v2H4v-2z"></path>
                </svg>
              </div>
              <div>
                <p class="text-sm font-medium text-yellow-100">Alertas Ativos</p>
                <p class="text-2xl font-bold">{{ getActiveAlertsCount() }}</p>
              </div>
            </div>
          </div>
        </div>

        <!-- Main Content -->
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <!-- Market Overview -->
          <div class="lg:col-span-2">
            <div class="bg-white/10 backdrop-blur-md rounded-2xl border border-white/20 shadow-2xl mb-8">
              <div class="p-6 border-b border-white/20">
                <div class="flex justify-between items-center">
                  <h2 class="text-2xl font-bold text-white flex items-center">
                    <svg class="w-6 h-6 mr-3 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path>
                    </svg>
                    Visão Geral do Mercado
                  </h2>
                  <button 
                    (click)="refreshData()" 
                    class="bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-lg font-medium transition-all duration-300 border border-white/20 hover:border-white/30"
                    [disabled]="isLoading">
                    <svg class="w-4 h-4 mr-2 inline" [class.animate-spin]="isLoading" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path>
                    </svg>
                    {{ isLoading ? 'Atualizando...' : 'Atualizar' }}
                  </button>
                </div>
              </div>
              
              <div class="p-6">
                <div class="overflow-x-auto">
                  <table class="min-w-full">
                    <thead>
                      <tr class="border-b border-white/20">
                        <th class="text-left py-3 px-4 font-medium text-gray-300">#</th>
                        <th class="text-left py-3 px-4 font-medium text-gray-300">Moeda</th>
                        <th class="text-right py-3 px-4 font-medium text-gray-300">Preço</th>
                        <th class="text-right py-3 px-4 font-medium text-gray-300">24h</th>
                        <th class="text-right py-3 px-4 font-medium text-gray-300">Market Cap</th>
                        <th class="text-center py-3 px-4 font-medium text-gray-300">Ações</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr *ngFor="let crypto of cryptocurrencies; let i = index" class="border-b border-white/10 hover:bg-white/5 transition-colors">
                        <td class="py-4 px-4 text-gray-300">{{ crypto.market_cap_rank }}</td>
                        <td class="py-4 px-4">
                          <div class="flex items-center">
                            <img [src]="crypto.image" [alt]="crypto.name" class="w-8 h-8 rounded-full mr-3">
                            <div>
                              <div class="font-medium text-white">{{ crypto.name }}</div>
                              <div class="text-sm text-gray-400 uppercase">{{ crypto.symbol }}</div>
                            </div>
                          </div>
                        </td>
                        <td class="py-4 px-4 text-right font-medium text-white">
                          {{ crypto.current_price | currency:'USD':'symbol':'1.2-2' }}
                        </td>
                        <td class="py-4 px-4 text-right">
                          <span [class]="crypto.price_change_percentage_24h >= 0 ? 'text-green-400' : 'text-red-400'" class="font-medium">
                            {{ crypto.price_change_percentage_24h | number:'1.2-2' }}%
                          </span>
                        </td>
                        <td class="py-4 px-4 text-right text-gray-300">
                          {{ crypto.market_cap | currency:'USD':'symbol':'1.0-0' }}
                        </td>
                        <td class="py-4 px-4 text-center">
                          <button 
                            (click)="openAddToPortfolioModal(crypto)"
                            class="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white px-3 py-1 rounded-lg font-medium text-sm transition-all duration-300 hover:scale-105">
                            Adicionar
                          </button>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            <!-- Price Chart -->
            <div class="bg-white/10 backdrop-blur-md rounded-2xl border border-white/20 shadow-2xl">
              <div class="p-6 border-b border-white/20">
                <h3 class="text-xl font-bold text-white flex items-center">
                  <svg class="w-5 h-5 mr-3 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path>
                  </svg>
                  Gráfico de Preços - {{ selectedCrypto?.name || 'Bitcoin' }}
                </h3>
              </div>
              <div class="p-6">
                <div class="mb-6">
                  <select 
                    [(ngModel)]="selectedCryptoId" 
                    (ngModelChange)="onCryptoSelectionChange()"
                    class="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent backdrop-blur-sm">
                    <option *ngFor="let crypto of cryptocurrencies" [value]="crypto.id">
                      {{ crypto.name }} ({{ crypto.symbol.toUpperCase() }})
                    </option>
                  </select>
                </div>
                <div class="h-64 bg-white/5 rounded-xl p-4">
                  <canvas #priceChart></canvas>
                </div>
              </div>
            </div>
          </div>

          <!-- Sidebar -->
          <div class="space-y-8">
            <!-- Portfolio -->
            <div class="bg-white/10 backdrop-blur-md rounded-2xl border border-white/20 shadow-2xl">
              <div class="p-6 border-b border-white/20">
                <h3 class="text-xl font-bold text-white flex items-center">
                  <svg class="w-5 h-5 mr-3 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"></path>
                  </svg>
                  Meu Portfólio
                </h3>
              </div>
              
              <div class="p-6">
                <div *ngIf="portfolio.length === 0" class="text-center py-8 text-gray-400">
                  <svg class="w-12 h-12 mx-auto mb-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"></path>
                  </svg>
                  <p class="text-white">Seu portfólio está vazio</p>
                  <p class="text-sm text-gray-400">Adicione algumas criptomoedas para começar</p>
                </div>

                <div *ngFor="let item of portfolio" class="border-b border-white/10 last:border-b-0 py-4 last:pb-0">
                  <div class="flex justify-between items-start mb-2">
                    <div>
                      <h4 class="font-medium text-white">{{ item.name }}</h4>
                      <p class="text-sm text-gray-300">{{ item.amount }} {{ item.symbol.toUpperCase() }}</p>
                    </div>
                    <button 
                      (click)="removeFromPortfolio(item.id)"
                      class="text-red-400 hover:text-red-300 transition-colors">
                      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                      </svg>
                    </button>
                  </div>
                  <div class="flex justify-between items-center text-sm">
                    <span class="text-gray-300">{{ item.value | currency:'USD':'symbol':'1.2-2' }}</span>
                    <span [class]="item.profit >= 0 ? 'text-green-400' : 'text-red-400'" class="font-medium">
                      {{ item.profit | currency:'USD':'symbol':'1.2-2' }} ({{ item.profitPercentage | number:'1.2-2' }}%)
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <!-- Price Alerts -->
            <div class="bg-white/10 backdrop-blur-md rounded-2xl border border-white/20 shadow-2xl">
              <div class="p-6 border-b border-white/20">
                <div class="flex justify-between items-center">
                  <h3 class="text-xl font-bold text-white flex items-center">
                    <svg class="w-5 h-5 mr-3 text-yellow-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-5 5v-5zM4 19h6v-2H4v2zM16 3H4v2h12V3zM4 7h12v2H4V7zM4 11h12v2H4v-2z"></path>
                    </svg>
                    Alertas de Preço
                  </h3>
                  <button 
                    (click)="showAddAlertModal = true"
                    class="bg-gradient-to-r from-yellow-500 to-orange-600 hover:from-yellow-600 hover:to-orange-700 text-white px-3 py-1 rounded-lg font-medium text-sm transition-all duration-300 hover:scale-105">
                    + Adicionar
                  </button>
                </div>
              </div>
              
              <div class="p-6">
                <div *ngIf="priceAlerts.length === 0" class="text-center py-4 text-gray-400">
                  <p class="text-sm">Nenhum alerta configurado</p>
                </div>

                <div *ngFor="let alert of priceAlerts" class="border-b border-white/10 last:border-b-0 py-3 last:pb-0">
                  <div class="flex justify-between items-start">
                    <div class="flex-1">
                      <h4 class="font-medium text-white">{{ alert.name }}</h4>
                      <p class="text-sm text-gray-300">
                        {{ alert.type === 'above' ? 'Acima de' : 'Abaixo de' }} 
                        {{ alert.targetPrice | currency:'USD':'symbol':'1.2-2' }}
                      </p>
                      <p class="text-xs text-gray-400">
                        Atual: {{ alert.currentPrice | currency:'USD':'symbol':'1.2-2' }}
                      </p>
                    </div>
                    <div class="flex items-center space-x-2">
                      <span [class]="alert.isActive ? 'bg-green-500/20 text-green-400 border-green-500/30' : 'bg-gray-500/20 text-gray-400 border-gray-500/30'" 
                            class="px-2 py-1 rounded-full text-xs font-medium border backdrop-blur-sm">
                        {{ alert.isActive ? 'Ativo' : 'Inativo' }}
                      </span>
                      <button 
                        (click)="removePriceAlert(alert.id)"
                        class="text-red-400 hover:text-red-300 transition-colors">
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Add to Portfolio Modal -->
    <div *ngIf="showAddToPortfolioModal" class="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50">
      <div class="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-6 w-full max-w-md mx-4 shadow-2xl">
        <div class="flex justify-between items-center mb-6">
          <h3 class="text-xl font-bold text-white">Adicionar ao Portfólio</h3>
          <button (click)="closeAddToPortfolioModal()" class="text-gray-400 hover:text-white transition-colors">
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
            </svg>
          </button>
        </div>
        
        <div *ngIf="selectedCryptoForPortfolio" class="mb-4">
          <div class="flex items-center mb-6 p-4 bg-white/5 border border-white/20 rounded-xl">
            <img [src]="selectedCryptoForPortfolio.image" [alt]="selectedCryptoForPortfolio.name" class="w-10 h-10 rounded-full mr-3">
            <div>
              <h4 class="font-medium text-white">{{ selectedCryptoForPortfolio.name }}</h4>
              <p class="text-sm text-gray-300">{{ selectedCryptoForPortfolio.current_price | currency:'USD':'symbol':'1.2-2' }}</p>
            </div>
          </div>
          
          <div class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-gray-300 mb-2">Quantidade</label>
              <input 
                type="number" 
                [(ngModel)]="portfolioForm.amount" 
                step="0.00000001"
                min="0"
                class="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent backdrop-blur-sm"
                placeholder="0.00">
            </div>
            
            <div>
              <label class="block text-sm font-medium text-gray-300 mb-2">Preço de Compra (USD)</label>
              <input 
                type="number" 
                [(ngModel)]="portfolioForm.buyPrice" 
                step="0.01"
                min="0"
                class="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent backdrop-blur-sm"
                placeholder="0.00">
            </div>
          </div>
          
          <div class="flex space-x-3 mt-6">
            <button (click)="closeAddToPortfolioModal()" class="flex-1 px-4 py-3 bg-white/10 border border-white/20 text-white rounded-xl hover:bg-white/20 transition-all duration-300">
              Cancelar
            </button>
            <button (click)="addToPortfolio()" class="flex-1 px-4 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl hover:from-blue-600 hover:to-purple-700 transition-all duration-300 hover:scale-105 shadow-lg">
              Adicionar
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Add Alert Modal -->
    <div *ngIf="showAddAlertModal" class="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50">
      <div class="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-6 w-full max-w-md mx-4 shadow-2xl">
        <div class="flex justify-between items-center mb-6">
          <h3 class="text-xl font-bold text-white">Adicionar Alerta de Preço</h3>
          <button (click)="showAddAlertModal = false" class="text-gray-400 hover:text-white transition-colors">
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
            </svg>
          </button>
        </div>
        
        <div class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-300 mb-2">Criptomoeda</label>
            <select 
              [(ngModel)]="alertForm.cryptoId" 
              class="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent backdrop-blur-sm">
              <option value="" class="bg-gray-800 text-white">Selecione uma criptomoeda</option>
              <option *ngFor="let crypto of cryptocurrencies" [value]="crypto.id" class="bg-gray-800 text-white">
                {{ crypto.name }} ({{ crypto.symbol.toUpperCase() }})
              </option>
            </select>
          </div>
          
          <div>
            <label class="block text-sm font-medium text-gray-300 mb-2">Tipo de Alerta</label>
            <select 
              [(ngModel)]="alertForm.type" 
              class="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent backdrop-blur-sm">
              <option value="above" class="bg-gray-800 text-white">Preço acima de</option>
              <option value="below" class="bg-gray-800 text-white">Preço abaixo de</option>
            </select>
          </div>
          
          <div>
            <label class="block text-sm font-medium text-gray-300 mb-2">Preço Alvo (USD)</label>
            <input 
              type="number" 
              [(ngModel)]="alertForm.targetPrice" 
              step="0.01"
              min="0"
              class="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent backdrop-blur-sm"
              placeholder="0.00">
          </div>
        </div>
        
        <div class="flex space-x-3 mt-6">
          <button (click)="showAddAlertModal = false" class="flex-1 px-4 py-3 bg-white/10 border border-white/20 text-white rounded-xl hover:bg-white/20 transition-all duration-300">
            Cancelar
          </button>
          <button (click)="addPriceAlert()" class="flex-1 px-4 py-3 bg-gradient-to-r from-yellow-500 to-orange-600 text-white rounded-xl hover:from-yellow-600 hover:to-orange-700 transition-all duration-300 hover:scale-105 shadow-lg">
            Adicionar Alerta
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .animate-spin {
      animation: spin 1s linear infinite;
    }
    
    @keyframes spin {
      from {
        transform: rotate(0deg);
      }
      to {
        transform: rotate(360deg);
      }
    }
  `]
})
export class CryptoDashboardComponent implements OnInit, OnDestroy {
  @ViewChild('priceChart', { static: false }) priceChartRef!: ElementRef<HTMLCanvasElement>;
  
  cryptocurrencies: CryptoCurrency[] = [];
  portfolio: PortfolioItem[] = [];
  priceAlerts: PriceAlert[] = [];
  
  selectedCryptoId: string = 'bitcoin';
  selectedCrypto: CryptoCurrency | null = null;
  
  isLoading = false;
  
  // Modals
  showAddToPortfolioModal = false;
  showAddAlertModal = false;
  selectedCryptoForPortfolio: CryptoCurrency | null = null;
  
  // Forms
  portfolioForm = {
    amount: 0,
    buyPrice: 0
  };
  
  alertForm = {
    cryptoId: '',
    type: 'above' as 'above' | 'below',
    targetPrice: 0
  };
  
  // Chart
  priceChart: Chart | null = null;
  
  // Subscriptions
  private refreshSubscription?: Subscription;
  
  constructor(private cryptoService: CryptoService) {}
  
  ngOnInit(): void {
    this.loadData();
    this.setupAutoRefresh();
  }
  
  ngOnDestroy(): void {
    if (this.refreshSubscription) {
      this.refreshSubscription.unsubscribe();
    }
    if (this.priceChart) {
      this.priceChart.destroy();
    }
  }
  
  loadData(): void {
    this.isLoading = true;
    
    this.cryptoService.getCryptocurrencies(10).subscribe({
      next: (data) => {
        this.cryptocurrencies = data;
        this.selectedCrypto = data.find(c => c.id === this.selectedCryptoId) || data[0];
        this.updatePriceChart();
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Erro ao carregar criptomoedas:', error);
        this.isLoading = false;
      }
    });
    
    this.loadPortfolio();
    this.loadPriceAlerts();
  }
  
  loadPortfolio(): void {
    this.portfolio = this.cryptoService.getPortfolio();
    this.cryptoService.updatePortfolioPrices();
    this.portfolio = this.cryptoService.getPortfolio(); // Reload after price update
  }
  
  loadPriceAlerts(): void {
    this.priceAlerts = this.cryptoService.getPriceAlerts();
    
    // Check for triggered alerts
    const triggeredAlerts = this.cryptoService.checkPriceAlerts();
    if (triggeredAlerts.length > 0) {
      triggeredAlerts.forEach(alert => {
        this.showNotification(`Alerta disparado: ${alert.name} ${alert.type === 'above' ? 'subiu acima de' : 'desceu abaixo de'} ${alert.targetPrice}`);
      });
      this.priceAlerts = this.cryptoService.getPriceAlerts(); // Reload after checking
    }
  }
  
  setupAutoRefresh(): void {
    // Refresh data every 30 seconds
    this.refreshSubscription = interval(30000).subscribe(() => {
      this.loadData();
    });
  }
  
  refreshData(): void {
    this.loadData();
  }
  
  onCryptoSelectionChange(): void {
    this.selectedCrypto = this.cryptocurrencies.find(c => c.id === this.selectedCryptoId) || null;
    this.updatePriceChart();
  }
  
  updatePriceChart(): void {
    if (!this.selectedCrypto || !this.priceChartRef) return;
    
    const ctx = this.priceChartRef.nativeElement.getContext('2d');
    if (!ctx) return;
    
    if (this.priceChart) {
      this.priceChart.destroy();
    }
    
    const sparklineData = this.selectedCrypto.sparkline_in_7d?.price || [];
    const labels = sparklineData.map((_, index) => `${index + 1}d`);
    
    const config: ChartConfiguration = {
      type: 'line' as ChartType,
      data: {
        labels: labels,
        datasets: [{
          label: `${this.selectedCrypto.name} Price (USD)`,
          data: sparklineData,
          borderColor: this.selectedCrypto.price_change_percentage_24h >= 0 ? '#10b981' : '#ef4444',
          backgroundColor: this.selectedCrypto.price_change_percentage_24h >= 0 ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
          borderWidth: 2,
          fill: true,
          tension: 0.4,
          pointRadius: 0,
          pointHoverRadius: 4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: false
          }
        },
        scales: {
          x: {
            display: false
          },
          y: {
            display: true,
            grid: {
              color: 'rgba(255, 255, 255, 0.1)'
            },
            ticks: {
              color: 'rgb(255, 255, 255)',
              callback: function(value) {
                return '$' + Number(value).toLocaleString();
              }
            }
          }
        },
        interaction: {
          intersect: false,
          mode: 'index'
        }
      }
    };
    
    this.priceChart = new Chart(ctx, config);
  }
  
  // Portfolio Methods
  openAddToPortfolioModal(crypto: CryptoCurrency): void {
    this.selectedCryptoForPortfolio = crypto;
    this.portfolioForm = {
      amount: 0,
      buyPrice: crypto.current_price
    };
    this.showAddToPortfolioModal = true;
  }
  
  closeAddToPortfolioModal(): void {
    this.showAddToPortfolioModal = false;
    this.selectedCryptoForPortfolio = null;
    this.portfolioForm = { amount: 0, buyPrice: 0 };
  }
  
  addToPortfolio(): void {
    if (!this.selectedCryptoForPortfolio || this.portfolioForm.amount <= 0 || this.portfolioForm.buyPrice <= 0) {
      return;
    }
    
    this.cryptoService.addToPortfolio({
      symbol: this.selectedCryptoForPortfolio.symbol,
      name: this.selectedCryptoForPortfolio.name,
      amount: this.portfolioForm.amount,
      buyPrice: this.portfolioForm.buyPrice,
      currentPrice: this.selectedCryptoForPortfolio.current_price
    });
    
    this.loadPortfolio();
    this.closeAddToPortfolioModal();
    this.showNotification(`${this.selectedCryptoForPortfolio.name} adicionado ao portfólio!`);
  }
  
  removeFromPortfolio(id: string): void {
    this.cryptoService.removeFromPortfolio(id);
    this.loadPortfolio();
    this.showNotification('Item removido do portfólio!');
  }
  
  // Alert Methods
  addPriceAlert(): void {
    if (!this.alertForm.cryptoId || this.alertForm.targetPrice <= 0) {
      return;
    }
    
    const crypto = this.cryptocurrencies.find(c => c.id === this.alertForm.cryptoId);
    if (!crypto) return;
    
    this.cryptoService.addPriceAlert({
      symbol: crypto.symbol,
      name: crypto.name,
      targetPrice: this.alertForm.targetPrice,
      currentPrice: crypto.current_price,
      type: this.alertForm.type,
      isActive: true
    });
    
    this.loadPriceAlerts();
    this.showAddAlertModal = false;
    this.alertForm = { cryptoId: '', type: 'above', targetPrice: 0 };
    this.showNotification('Alerta de preço adicionado!');
  }
  
  removePriceAlert(id: string): void {
    this.cryptoService.removePriceAlert(id);
    this.loadPriceAlerts();
    this.showNotification('Alerta removido!');
  }
  
  // Utility Methods
  getTotalPortfolioValue(): number {
    return this.portfolio.reduce((total, item) => total + item.value, 0);
  }
  
  getTotalProfit(): number {
    return this.portfolio.reduce((total, item) => total + item.profit, 0);
  }
  
  getActiveAlertsCount(): number {
    return this.priceAlerts.filter(alert => alert.isActive).length;
  }
  
  private showNotification(message: string): void {
    // Simple notification - in a real app, you might use a toast library
    alert(message);
  }
}