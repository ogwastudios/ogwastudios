import { useEffect, useState } from 'react';
import { SALE_ENDS, isSaleOn } from '../../server/book/order';

// Re-renders when the sale closes, so an open page drops the sale prices on time.
export function useChristmasSale(): boolean {
  const [isSale, setIsSale] = useState(isSaleOn);

  useEffect(() => {
    if (!isSale) return;
    const timer = setTimeout(() => setIsSale(false), SALE_ENDS - Date.now());
    return () => clearTimeout(timer);
  }, [isSale]);

  return isSale;
}
