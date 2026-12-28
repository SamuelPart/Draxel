import type { FC } from 'react'

export const ProductGridSkeleton: FC<{ count?: number }> = ({ count = 4 }) => (
  <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
    {Array.from({ length: count }).map((_, i) => (
      <div key={i} className="animate-pulse flex flex-col gap-2.5 rounded-2xl bg-card p-2.5 sm:p-3.5">
        <div className="aspect-square w-full rounded-xl bg-line" />
        <div className="h-4 w-1/2 rounded bg-line" />
        <div className="h-5 w-full rounded bg-line" />
        <div className="h-6 w-1/3 rounded bg-line" />
      </div>
    ))}
  </div>
)

export const ProductsError: FC<{ message: string; onRetry: () => void }> = ({ message, onRetry }) => (
  <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-line p-12 text-center">
    <p className="text-sm text-stone-600">{message}</p>
    <button
      onClick={onRetry}
      className="mt-4 rounded-full bg-accent px-5 py-2 text-xs font-bold text-white transition hover:scale-105"
    >
      Reintentar
    </button>
  </div>
)
