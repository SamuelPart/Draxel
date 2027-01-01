"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface WheelProduct {
  id: string;
  /** Name of this version, e.g. "Tangerine". Shown in very large letters behind the picture. */
  name: string;
  /** Picture with a transparent background, best square. */
  image: string;
  /** Background while this product is at the front. A light one: it is darkened by itself in dark mode. */
  color: string;
  /** Color of its round button. Defaults to `color`. */
  swatch?: string;
  price: number;
}

export interface ProductWheelHeroProps extends Omit<React.ComponentPropsWithoutRef<"section">, "children"> {
  products: WheelProduct[];
  /** What is sold, e.g. "Studio headphones". */
  title: string;
  description?: string;
  actionLabel?: React.ReactNode;
  onAction?: (product: WheelProduct) => void;
  /** Called when another product arrives at the front. */
  onProductChange?: (product: WheelProduct) => void;
  /** Milliseconds between turns. 0 leaves the wheel still until someone turns it. */
  autoTurn?: number;
  format?: Intl.NumberFormatOptions;
  locale?: string;
}

/* The wheel is one circle far below the frame. Its spokes hold the products, and turning it is a
   single angle that every product reads. Sizes use container units, so the hero also fits a small
   frame. */
const css = `
.pwh{container-type:size;--ease:cubic-bezier(.3,1.25,.4,1);--step:20deg}
.pwh-stage{--p:min(78cqh,60cqw);--r:166cqw;position:absolute;left:50%;top:51%;width:0;height:0}
.pwh-spoke{position:absolute;width:0;height:0;transform-origin:0 var(--r);transform:rotate(calc(var(--at)*var(--step) + var(--drag,0deg)));transition:transform 1s var(--ease)}
.pwh-item{position:absolute;width:var(--p);height:var(--p);left:calc(var(--p)/-2);top:calc(var(--p)/-2);cursor:pointer;scale:.54;transition:scale 1s var(--ease);-webkit-tap-highlight-color:transparent}
.pwh-item[data-front]{scale:1;cursor:grab}
.pwh-item img{width:100%;height:100%;object-fit:contain;filter:drop-shadow(0 5cqh 4cqh rgb(0 0 0/.22));transform:rotate(calc(var(--at)*34deg + var(--drag,0deg)*1.4));transition:transform 1s var(--ease)}
.pwh-item[data-front] .pwh-float{animation:pwh-float 5s ease-in-out infinite}
.pwh-item:not([data-front]):hover{scale:.59}
.pwh-word{top:47%;font-size:min(calc(108cqw/var(--len)),58cqh);line-height:.8}
.pwh-word span{display:inline-block;animation:pwh-letter .75s cubic-bezier(.16,1,.3,1) backwards;animation-delay:calc(var(--i)*28ms)}
.pwh-in{animation:pwh-in .5s cubic-bezier(.16,1,.3,1)}
.pwh[data-dragging]{cursor:grabbing}
.pwh[data-dragging] .pwh-spoke,.pwh[data-dragging] img{transition-duration:0s}
.pwh[data-dragging] .pwh-item{cursor:grabbing}
@container (orientation:portrait){.pwh-stage{--p:min(54cqh,100cqw);--r:190cqw;top:52%}.pwh-word{top:29%}.pwh-buy{width:100%;justify-content:space-between}}
@container (max-height:460px){.pwh-title{font-size:1.625rem}.pwh-text{display:none}}
@keyframes pwh-letter{from{transform:translateY(38%) scaleY(1.3);opacity:0}}
@keyframes pwh-in{from{transform:translateY(8px);opacity:0}}
@keyframes pwh-float{50%{transform:translateY(-1.6cqh) rotate(1.2deg)}}
@media (prefers-reduced-motion:reduce){.pwh,.pwh *{animation:none!important;transition:none!important}}
`;

const STEP = 20;
const mod = (n: number, size: number) => ((n % size) + size) % size;

const subscribeReduced = (update: () => void) => {
  const query = window.matchMedia("(prefers-reduced-motion: reduce)");
  query.addEventListener("change", update);
  return () => query.removeEventListener("change", update);
};

/**
 * A hero that sells one product in several versions. The versions sit on a big wheel: drag it, press
 * a color, or use the arrow keys, and the next one swings to the front while the whole background and
 * the giant name change with it.
 */
export function ProductWheelHero({
  products,
  title,
  description,
  actionLabel = "Add to cart",
  onAction,
  onProductChange,
  autoTurn = 0,
  format = { style: "currency", currency: "USD", maximumFractionDigits: 0 },
  locale = "en-US",
  className,
  style,
  ...rest
}: ProductWheelHeroProps) {
  const root = React.useRef<HTMLElement>(null);
  const press = React.useRef<{ x: number; id: number; time: number; moved: boolean } | null>(null);
  const skipClick = React.useRef(false);
  // Counts on past the last product, so the wheel never spins back to the start.
  const [turn, setTurn] = React.useState(0);
  const [touched, setTouched] = React.useState(false);
  const [resting, setResting] = React.useState(false);
  const reduced = React.useSyncExternalStore(
    subscribeReduced,
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => true,
  );

  const count = products.length;
  const at = count ? mod(turn, count) : 0;
  const product = products[at] as WheelProduct | undefined;
  const auto = autoTurn > 0 && count > 1 && !touched && !resting && !reduced;

  React.useEffect(() => {
    if (!auto) return;
    const timer = setInterval(() => !document.hidden && setTurn((t) => t + 1), autoTurn);
    return () => clearInterval(timer);
  }, [auto, autoTurn]);

  const notify = React.useRef(onProductChange);
  const shown = React.useRef(product?.id);
  React.useEffect(() => {
    notify.current = onProductChange;
  });
  React.useEffect(() => {
    if (!product || shown.current === product.id) return;
    shown.current = product.id;
    notify.current?.(product);
  }, [product]);

  if (!product) return null;

  const show = (next: number) => {
    setTouched(true);
    setTurn(next);
  };
  /** Takes the shorter way round. */
  const showIndex = (index: number) => {
    let steps = mod(index - at, count);
    if (steps > count / 2) steps -= count;
    show(turn + steps);
  };

  const width = () => (root.current?.offsetWidth ?? 800) * 0.42;

  const onPointerDown = (event: React.PointerEvent) => {
    if (event.button !== 0 || count < 2 || (event.target as HTMLElement).closest("[data-control]")) return;
    press.current = { x: event.clientX, id: event.pointerId, time: event.timeStamp, moved: false };
  };
  const onPointerMove = (event: React.PointerEvent) => {
    const start = press.current;
    if (!start || start.id !== event.pointerId) return;
    const dx = event.clientX - start.x;
    if (!start.moved && Math.abs(dx) > 6) {
      start.moved = true;
      root.current?.setAttribute("data-dragging", "");
      root.current?.setPointerCapture(event.pointerId);
    }
    if (start.moved) root.current?.style.setProperty("--drag", `${(dx / width()) * STEP}deg`);
  };
  const onPointerEnd = (event: React.PointerEvent) => {
    const start = press.current;
    press.current = null;
    if (!start?.moved) return;
    root.current?.removeAttribute("data-dragging");
    root.current?.style.setProperty("--drag", "0deg");
    // The click that ends a drag must not choose a product.
    skipClick.current = true;
    setTimeout(() => (skipClick.current = false), 0);
    if (event.type === "pointercancel") return;
    const dx = event.clientX - start.x;
    const speed = dx / Math.max(1, event.timeStamp - start.time);
    const steps = Math.round(-dx / width()) || (Math.abs(dx) > 40 && Math.abs(speed) > 0.35 ? -Math.sign(dx) : 0);
    show(turn + steps);
  };

  const price = new Intl.NumberFormat(locale, format).format(product.price);
  const spokes = count > 1 ? [-2, -1, 0, 1, 2] : [0];

  return (
    <section
      {...rest}
      ref={root}
      aria-roledescription="carousel"
      aria-label={title}
      className={cn(
        "pwh relative isolate h-svh max-h-[900px] min-h-[380px] w-full touch-pan-y overflow-hidden bg-[var(--pwh-color)] text-foreground dark:bg-[color-mix(in_oklab,var(--pwh-color)_26%,#09090b)] transition-[background-color] duration-500 select-none motion-reduce:transition-none",
        className,
      )}
      style={{ ["--pwh-color" as string]: product.color, ...style }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerEnd}
      onPointerCancel={onPointerEnd}
      onPointerEnter={(event) => event.pointerType === "mouse" && setResting(true)}
      onPointerLeave={(event) => event.pointerType === "mouse" && setResting(false)}
      onFocus={() => setResting(true)}
      onBlur={() => setResting(false)}
      onKeyDown={(event) => {
        if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
        event.preventDefault();
        show(turn + (event.key === "ArrowRight" ? 1 : -1));
      }}
      onClickCapture={(event) => {
        if (!skipClick.current) return;
        skipClick.current = false;
        event.preventDefault();
        event.stopPropagation();
      }}
    >
      <style href="product-wheel-hero" precedence="default">
        {css}
      </style>

      <p
        key={product.id}
        aria-hidden="true"
        className="pwh-word absolute inset-x-0 -translate-y-1/2 text-center font-black tracking-[-.06em] whitespace-nowrap text-white mix-blend-soft-light dark:text-[color-mix(in_oklab,var(--pwh-color)_34%,transparent)] dark:mix-blend-normal"
        style={{ ["--len" as string]: Math.max(5, product.name.length * 0.62) }}
      >
        {[...product.name].map((letter, i) => (
          <span key={i} style={{ ["--i" as string]: i }}>
            {letter}
          </span>
        ))}
      </p>

      <div className="pwh-stage">
        {spokes.map((offset) => {
          const slot = turn + offset;
          const item = products[mod(slot, count)];
          return (
            <div
              key={slot}
              className="pwh-spoke"
              style={{ ["--at" as string]: offset, zIndex: offset === 0 ? 1 : 0 }}
            >
              <button
                type="button"
                tabIndex={-1}
                aria-hidden="true"
                style={{ ["--at" as string]: offset }}
                data-front={offset === 0 ? "" : undefined}
                onClick={() => offset && show(slot)}
                className="pwh-item"
              >
                <span className="pwh-float block size-full">
                  <img src={item.image} alt="" draggable={false} className="pointer-events-none" />
                </span>
              </button>
            </div>
          );
        })}
      </div>

      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 p-5 @3xl:p-9">
        <h1 className="pwh-title max-w-[14ch] text-3xl leading-[1.02] font-semibold tracking-tight text-balance @3xl:text-5xl">
          {title}
        </h1>
        {description && <p className="pwh-text mt-3 max-w-[30ch] text-sm leading-snug @3xl:text-base">{description}</p>}
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex flex-wrap items-end justify-between gap-4 p-5 @3xl:p-9">
        <div
          data-control=""
          role="radiogroup"
          aria-label="Color"
          className="pointer-events-auto -m-1 flex rounded-full p-1"
        >
          {products.map((item, i) => (
            <button
              key={item.id}
              type="button"
              role="radio"
              aria-checked={i === at}
              aria-label={item.name}
              tabIndex={i === at ? 0 : -1}
              ref={(el) => {
                // Arrow keys move the choice, so the focus follows it inside the group.
                if (i === at && el && el.parentElement?.contains(document.activeElement)) el.focus();
              }}
              onClick={() => showIndex(i)}
              className="group grid size-9 place-items-center rounded-full focus-visible:outline-2 focus-visible:outline-foreground"
            >
              <span
                className={cn(
                  "size-5 rounded-full transition-shadow duration-200 group-hover:ring-4 group-hover:ring-foreground/15 motion-reduce:transition-none",
                  i === at && "outline-2 outline-offset-3 outline-foreground",
                )}
                style={{ backgroundColor: item.swatch ?? item.color }}
              />
            </button>
          ))}
        </div>

        <div className="pwh-buy pointer-events-auto flex items-center gap-4" data-control="">
          <p key={product.id} aria-live={auto ? "off" : "polite"} className="pwh-in text-right leading-tight">
            <span className="sr-only">{product.name}, </span>
            <span className="text-xl font-semibold tabular-nums">{price}</span>
          </p>
          <button
            type="button"
            onClick={() => onAction?.(product)}
            className="min-h-11 rounded-full bg-foreground px-6 text-sm font-semibold text-background transition-opacity duration-200 hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
          >
            {actionLabel}
          </button>
        </div>
      </div>
    </section>
  );
}

export default ProductWheelHero;
