import { Link } from "@tanstack/react-router";
import { Eye, GitCompareArrows, Heart, Plus } from "lucide-react";
import { useState, type MouseEvent } from "react";
import { money, type Product } from "../lib/shopify";
import { useShop } from "../stores/shop";
import { QuickViewModal } from "./quick-view-modal";

export function ProductCard({ product }: { product: Product }) {
  const { english, add, busy, toggleCompare, compare, toggleWish, wishlist } = useShop();
  const [quickView, setQuickView] = useState(false);

  const variant = product.variants.nodes[0];
  const image = product.images.nodes[0];
  const isSaved = wishlist.includes(product.id);
  const isCompared = compare.includes(product.id);
  const hasDiscount =
    variant?.compareAtPrice && Number(variant.compareAtPrice.amount) > Number(variant.price.amount);

  function handleMouseMove(e: MouseEvent<HTMLElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - rect.top}px`);
  }

  return (
    <>
      <article className="product-card" onMouseMove={handleMouseMove}>
        <div className="product-image">
          <Link to="/product/$handle" params={{ handle: product.handle }}>
            {image && (
              <img
                src={image.url}
                alt={image.altText ?? product.title}
                width="300"
                height="260"
                loading="lazy"
              />
            )}
          </Link>

          <button
            type="button"
            className="wish"
            aria-label={english ? "Save product" : "ذخیره محصول"}
            aria-pressed={isSaved}
            onClick={() => toggleWish(product.id)}
          >
            <Heart size={18} fill={isSaved ? "currentColor" : "none"} />
          </button>

          <button
            type="button"
            className="quick-view-trigger"
            aria-label={english ? "Quick view" : "مشاهده سریع"}
            onClick={() => setQuickView(true)}
          >
            <Eye size={14} />
            <span>{english ? "Quick view" : "مشاهده سریع"}</span>
          </button>

          {hasDiscount ? (
            <span className="sale-badge">{english ? "Special Offer" : "پیشنهاد ویژه"}</span>
          ) : (
            <span className="series-badge">{english ? "Pro Series" : "سری حرفه‌ای"}</span>
          )}
        </div>

        <div className="product-body">
          <span className="product-brand" dir="ltr">
            {product.vendor}
          </span>
          <Link className="product-title" to="/product/$handle" params={{ handle: product.handle }}>
            {product.title}
          </Link>
          <p className="product-description">{product.description}</p>
          <span className={variant?.availableForSale ? "stock" : "text-muted-foreground stock-out"}>
            {variant?.availableForSale
              ? english
                ? "Available"
                : "موجود در انبار"
              : english
                ? "Out of stock"
                : "ناموجود"}
          </span>

          <div className="product-bottom">
            <div className="price-stack">
              <strong>
                {variant ? money(variant.price.amount, variant.price.currencyCode, english) : "—"}
              </strong>
              {hasDiscount && variant?.compareAtPrice && (
                <span className="price-compare">
                  {money(variant.compareAtPrice.amount, variant.price.currencyCode, english)}
                </span>
              )}
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                aria-label={english ? "Compare product" : "مقایسه محصول"}
                aria-pressed={isCompared}
                onClick={() => toggleCompare(product.id)}
                className="compare-button"
              >
                <GitCompareArrows size={16} />
              </button>
              <button
                type="button"
                className="add-button"
                aria-label={english ? "Add to cart" : "افزودن به سبد خرید"}
                disabled={busy || !variant?.availableForSale}
                onClick={() => variant && void add(variant.id)}
              >
                <Plus size={19} />
              </button>
            </div>
          </div>
        </div>
      </article>

      {quickView && <QuickViewModal product={product} onClose={() => setQuickView(false)} />}
    </>
  );
}
