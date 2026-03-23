import { useEffect, useRef } from 'react';
import { useMarketStore, usePortfolioStore } from '@/store';

export function useLivePrices(intervalMs = 4000) {
  const updatePrices   = useMarketStore((s) => s.updatePrices);
  const refreshPortfolio = usePortfolioStore((s) => s.refreshPortfolio);
  const checkAlerts    = usePortfolioStore((s) => s.checkAlerts);
  const grainsRef      = useRef(useMarketStore.getState().grains);

  useEffect(() => {
    const unsub = useMarketStore.subscribe((s) => { grainsRef.current = s.grains; });
    return unsub;
  }, []);

  // Run immediately on mount so portfolio values are correct right away
  useEffect(() => {
    updatePrices();
    refreshPortfolio(grainsRef.current);
    checkAlerts(grainsRef.current);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const id = setInterval(() => {
      updatePrices();
      refreshPortfolio(grainsRef.current);
      checkAlerts(grainsRef.current);
    }, intervalMs);
    return () => clearInterval(id);
  }, [intervalMs, updatePrices, refreshPortfolio, checkAlerts]);
}

export function usePriceDirection(price: number): 'up' | 'down' | 'neutral' {
  const prevRef = useRef(price);
  const direction = price > prevRef.current ? 'up' : price < prevRef.current ? 'down' : 'neutral';
  useEffect(() => { prevRef.current = price; }, [price]);
  return direction;
}
