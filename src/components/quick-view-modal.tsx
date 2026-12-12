import { Link } from "@tanstack/react-router";
import { ArrowLeft, Heart, ShoppingBag, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useLocale } from "../lib/i18n";
import { money, type Product } from "../lib/shopify";
import { useShop } from "../stores/shop";

interface QuickViewModalProps {
  product: Product;
  onClose: () => void;
}

export function QuickViewModal({ product, onClose }: QuickViewModalProps) {
  const { add, busy, toggleWish, wishlist } = useShop();
  const { english: en, t } = useLocale();
  const [variantIndex, setVariantIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);

  const variant = product.variants.nodes[variantIndex];
  const image = product.images.nodes[0];
  const isSaved = wishlist.includes(product.id);
  const hasDiscount =
    variant?.compareAtPrice && Number(variant.compareAtPrice.amount) > Number(variant.price.amount);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose]);

  return (
    <div
      className="qv-overlay"
      role="dialog"
      aria-modal="true"
      aria-label={product.title}
      onClick={onClose}
    >
      <div className="qv-modal" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="qv-close"
          aria-label={t("بستن", "Close")}
          onClick={onClose}
        >
          <X size={20} />
        </button>

        <div className="qv-grid">
          <div className="qv-image">
            {image && <img src={image.url} alt={image.altText ?? product.title} />}
          </div>

          <div className="qv-info">
            <span className="product-brand" dir="ltr">
              {product.vendor}
            </span>
            <h2>{product.title}</h2>
            <p className="qv-desc">{product.description}</p>

            <div className="spec-tags">
              {product.tags
                .filter((tag) => tag !== "sample")
                .slice(0, 4)
                .map((tag) => (
                  <span key={tag}>{tag}</span>
                ))}
            </div>

            <div className="qv-price-row">
              <strong>
                {variant ? money(variant.price.amount, variant.price.currencyCode, en) : "—"}
              </strong>
              {hasDiscount && variant?.compareAtPrice && (
                <span className="price-compare">
                  {money(variant.compareAtPrice.amount, variant.price.currencyCode, en)}
                </span>
              )}
              <span className={variant?.availableForSale ? "stock" : "stock-out"}>
                {variant?.availableForSale
                  ? t("موجود در انبار", "Available")
                  : t("ناموجود", "Out of stock")}
              </span>
            </div>

            {product.variants.nodes.length > 1 && (
              <div className="variant-pills">
                {product.variants.nodes.map((v, i) => (
                  <button
                    key={v.id}
                    type="button"
                    className={i === variantIndex ? "variant-pill active" : "variant-pill"}
                    onClick={() => setVariantIndex(i)}
                  >
                    {v.title}
                  </button>
                ))}
              </div>
            )}

            <div className="purchase-row">
              <input
                type="number"
                min="1"
                max="99"
                value={quantity}
                aria-label={t("تعداد", "Quantity")}
                onChange={(e) =>
                  setQuantity(Math.max(1, Math.min(99, Number(e.target.value) || 1)))
                }
              />
              <button
                type="button"
                className="primary-button"
                disabled={busy || !variant?.availableForSale}
                onClick={() => {
                  if (variant) {
                    void add(variant.id, quantity);
                    onClose();
                  }
                }}
              >
                <ShoppingBag size={17} />
                {t("افزودن به سبد", "Add to cart")}
              </button>
              <button
                type="button"
                className="compare-button qv-wish-btn"
                aria-label={t("ذخیره محصول", "Save product")}
                aria-pressed={isSaved}
                onClick={() => toggleWish(product.id)}
              >
                <Heart size={18} fill={isSaved ? "currentColor" : "none"} />
              </button>
            </div>

            <Link
              to="/product/$handle"
              params={{ handle: product.handle }}
              className="text-link"
              onClick={onClose}
            >
              {t("مشاهده صفحه کامل محصول", "View full product details")}
              <ArrowLeft size={15} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
