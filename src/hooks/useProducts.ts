import { useState, useEffect, useCallback } from 'react';
import type { Product } from '../types';

// Shared state for all instances of useProducts
let cache: Product[] = [];
let loading = false;
let error: string | null = null;
const subscribers = new Set<(p: Product[], l: boolean, e: string | null) => void>();
let pendingPromise: Promise<void> | null = null;

export const useProducts = () => {
  const [products, setProducts] = useState(cache);
  const [isLoading, setIsLoading] = useState(loading);
  const [isError, setIsError] = useState(error);

  const notify = () => {
    subscribers.forEach(cb => cb(cache, loading, error));
  };

  const fetchData = useCallback(async (force = false): Promise<void> => {
    if (loading && !force) return;
    if (pendingPromise && !force) return pendingPromise;

    loading = true;
    error = null;
    notify();

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 20000);

    pendingPromise = (async () => {
      try {
        const response = await fetch(`${import.meta.env.VITE_ADMIN_API_BASE ?? 'https://draxel-admin-api.onrender.com'}/api/products`, {
          signal: controller.signal
        });

        if (!response.ok) throw new Error(`Error ${response.status}`);

        const data = await response.json();
        if (!data.success) throw new Error('Error al cargar productos');

        // Normalize
        cache = (data.products as any[]).map((p: any): Product => ({
          ...p,
          stock: p.stock === -1 ? undefined : Number(p.stock),
          tallas: Array.isArray(p.tallas) && p.tallas.length > 0 ? p.tallas : null,
          variantes: Array.isArray(p.variantes) && p.variantes.length > 0 ? p.variantes : null,
          imagenes: (Array.isArray(p.imagenes) && p.imagenes.length > 0)
            ? ['/media/product-video.mp4', ...p.imagenes]
            : ['/media/product-video.mp4', '/media/oneplus-buds.png'], // fallback
          rating: Number(p.rating || 0),
          reviews: Number(p.reviews || 0),
          descripcion: p.descripcion || '',
          precio: Number(p.precio)
        }));

        loading = false;
        error = null;
      } catch (e: any) {
        error = e.name === 'AbortError' ? 'La conexión tardó demasiado' : e.message;
        loading = false;
      } finally {
        clearTimeout(timeout);
        pendingPromise = null;
        notify();
      }
    })();

    await pendingPromise;
  }, []);

  useEffect(() => {
    const cb = (p: Product[], l: boolean, e: string | null) => {
      setProducts(p);
      setIsLoading(l);
      setIsError(e);
    };
    subscribers.add(cb);
    void fetchData();
    return () => { subscribers.delete(cb); };
  }, [fetchData]);

  return { products, loading: isLoading, error: isError, refetch: () => void fetchData(true) };
};

export const getProductFromCache = (id: string): Product | undefined =>
  cache.find((p) => p.id === id);

export { ProductGridSkeleton, ProductsError } from '../components/ProductsState';
