import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { GitCompareArrows, Heart, Share2, ShieldCheck, ShoppingBag, Star } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { ProductCard } from "../components/product-card";
import { StoreLayout } from "../components/store-layout";
import { submitProductReview } from "../functions/reviews";
import { useLocale } from "../lib/i18n";
import { reviewSchema, type ProductReview } from "../lib/review-schema";
import { money, productOptions, productsOptions } from "../lib/shopify";
import { useShop } from "../stores/shop";

export const Route = createFileRoute("/product/$handle")({
  loader: async ({ context, params }) => {
    const [product] = await Promise.all([
      context.queryClient.ensureQueryData(productOptions(params.handle)),
      context.queryClient.ensureQueryData(productsOptions()),
    ]);
    if (!product) throw notFound();
  },
  head: () => ({
    meta: [
      { title: "مشخصات محصول | NOVABEEN" },
      {
        name: "description",
        content: "اطلاعات و مشخصات تجهیزات حرفه‌ای نظارتی نوابین.",
      },
      { property: "og:title", content: "NOVABEEN Product" },
      {
        property: "og:description",
        content: "Explore professional security equipment",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  errorComponent: () => (
    <StoreLayout>
      <div className="empty-state">
        {useShop.getState().english ? "Unable to load product." : "بارگذاری محصول ممکن نشد."}
      </div>
    </StoreLayout>
  ),
  notFoundComponent: () => (
    <StoreLayout>
      <div className="empty-state">
        <p>{useShop.getState().english ? "Product not found." : "محصول پیدا نشد."}</p>
        <Link to="/shop" className="primary-button">
          {useShop.getState().english ? "Explore shop" : "مشاهده فروشگاه"}
        </Link>
      </div>
    </StoreLayout>
  ),
  component: ProductDetail,
});

function ProductDetail() {
  const { handle } = Route.useParams();
  const { data: product } = useSuspenseQuery(productOptions(handle));
  const { data: allProducts } = useSuspenseQuery(productsOptions());
  const shop = useShop();
  const { english: en, t } = useLocale();
  const [quantity, setQuantity] = useState(1);
  const [imageIndex, setImageIndex] = useState(0);
  const [variantIndex, setVariantIndex] = useState(0);

  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [revAuthor, setRevAuthor] = useState("");
  const [revTitle, setRevTitle] = useState("");
  const [revComment, setRevComment] = useState("");
  const [revRating, setRevRating] = useState(5);
  const [revWebsite, setRevWebsite] = useState("");
  const [revError, setRevError] = useState("");
  const [revBusy, setRevBusy] = useState(false);

  if (!product) return null;

  const variant = product.variants.nodes[variantIndex];
  const image = product.images.nodes[imageIndex];
  const isCompared = shop.compare.includes(product.id);
  const isSaved = shop.wishlist.includes(product.id);
  const hasDiscount =
    variant?.compareAtPrice && Number(variant.compareAtPrice.amount) > Number(variant.price.amount);

  const related = allProducts
    .filter((p) => p.id !== product.id && p.productType === product.productType)
    .slice(0, 4);

  async function handleShare() {
    if (typeof window === "undefined") return;
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success(t("لینک محصول کپی شد.", "Product link copied."));
    } catch {
      toast.error(t("کپی لینک ممکن نشد.", "Could not copy link."));
    }
  }

  async function handleReviewSubmit(e: FormEvent) {
    e.preventDefault();
    setRevError("");
    const parsed = reviewSchema.safeParse({
      productHandle: handle,
      author: revAuthor,
      rating: revRating,
      title: revTitle,
      comment: revComment,
      website: revWebsite,
    });
    if (!parsed.success) {
      setRevError(
        parsed.error.issues[0]?.message ??
          t("لطفاً فیلدهای دیدگاه را بررسی کنید.", "Please check your review."),
      );
      return;
    }

    setRevBusy(true);
    try {
      const created = await submitProductReview({ data: parsed.data });
      setReviews((prev) => [created, ...prev]);
      setRevAuthor("");
      setRevTitle("");
      setRevComment("");
      setRevRating(5);
      toast.success(t("دیدگاه شما ثبت شد.", "Your review has been submitted."));
    } catch (err) {
      setRevError(
        err instanceof Error ? err.message : t("ثبت دیدگاه ممکن نشد.", "Could not submit review."),
      );
    } finally {
      setRevBusy(false);
    }
  }

  return (
    <StoreLayout>
      <main className="container detail-page">
        <Link to="/shop" className="text-link">
          {t("بازگشت به محصولات ←", "← Back to products")}
        </Link>

        <div className="detail-grid">
          <div>
            <div className="detail-image">
              {image && (
                <img
                  src={image.url}
                  alt={image.altText ?? product.title}
                  width="600"
                  height="600"
                  fetchPriority="high"
                />
              )}
            </div>
            {product.images.nodes.length > 1 && (
              <div className="thumbnails">
                {product.images.nodes.map((im, i) => (
                  <button
                    type="button"
                    key={im.url}
                    className={i === imageIndex ? "thumb-active" : undefined}
                    onClick={() => setImageIndex(i)}
                    aria-label={`${t("تصویر", "Image")} ${i + 1}`}
                    aria-current={i === imageIndex ? "true" : undefined}
                  >
                    <img src={im.url} alt="" width="80" height="80" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="detail-info">
            <span className="product-brand" dir="ltr">
              {product.vendor}
            </span>
            <h1>{product.title}</h1>
            <p>{product.description}</p>

            <div className="spec-tags">
              {product.tags
                .filter((tag) => tag !== "sample")
                .map((tag) => (
                  <span key={tag}>{tag}</span>
                ))}
            </div>

            <div className="detail-price">
              <span>{variant && money(variant.price.amount, variant.price.currencyCode, en)}</span>
              {hasDiscount && variant?.compareAtPrice && (
                <span className="price-compare">
                  {money(variant.compareAtPrice.amount, variant.price.currencyCode, en)}
                </span>
              )}
            </div>

            <p className={variant?.availableForSale ? "stock" : "stock-out"}>
              {variant?.availableForSale
                ? t("قابل سفارش", "Available to order")
                : t("ناموجود", "Out of stock")}
            </p>

            {product.variants.nodes.length > 1 && (
              <div className="variant-pills" role="radiogroup">
                {product.variants.nodes.map((v, i) => (
                  <button
                    key={v.id}
                    type="button"
                    role="radio"
                    aria-checked={i === variantIndex}
                    className={i === variantIndex ? "variant-pill active" : "variant-pill"}
                    onClick={() => setVariantIndex(i)}
                  >
                    {v.title}
                    {!v.availableForSale && ` (${t("ناموجود", "Out")})`}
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
                disabled={shop.busy || !variant?.availableForSale}
                onClick={() => variant && void shop.add(variant.id, quantity)}
              >
                <ShoppingBag size={19} />
                {shop.busy
                  ? t("در حال افزودن...", "Adding...")
                  : t("افزودن به سبد خرید", "Add to cart")}
              </button>
            </div>

            {shop.error && <p role="alert">{shop.error}</p>}

            <div className="detail-actions">
              <button
                type="button"
                className="text-link"
                aria-pressed={isCompared}
                onClick={() => shop.toggleCompare(product.id)}
              >
                <GitCompareArrows size={18} />
                {isCompared
                  ? t("حذف از مقایسه", "Remove from comparison")
                  : t("مقایسه محصول", "Compare product")}
              </button>

              <button
                type="button"
                className="text-link"
                aria-pressed={isSaved}
                onClick={() => shop.toggleWish(product.id)}
              >
                <Heart size={18} fill={isSaved ? "currentColor" : "none"} />
                {isSaved
                  ? t("ذخیره‌شده در علاقه‌مندی‌ها", "Saved in wishlist")
                  : t("افزودن به علاقه‌مندی‌ها", "Save to wishlist")}
              </button>

              <button type="button" className="text-link" onClick={() => void handleShare()}>
                <Share2 size={17} />
                {t("اشتراک‌گذاری", "Share")}
              </button>
            </div>

            <div className="spec-summary">
              <div>
                <span>{t("برند سازنده", "Manufacturer")}</span>
                <strong dir="ltr">{product.vendor}</strong>
              </div>
              <div>
                <span>{t("دسته‌بندی", "Category")}</span>
                <strong>{product.productType || "—"}</strong>
              </div>
              <div>
                <span>{t("مدل انتخابی", "Selected model")}</span>
                <strong>{variant?.title ?? "—"}</strong>
              </div>
            </div>

            <div className="detail-trust">
              <ShieldCheck size={22} />
              <p>
                {t(
                  "تمامی محصولات با ضمانت اصالت کالا، بسته‌بندی استاندارد و پشتیبانی فنی تخصصی نوابین عرضه می‌شوند.",
                  "Backed by NOVABEEN authenticity assurance, original factory packaging, and dedicated technical support.",
                )}
              </p>
            </div>
          </div>
        </div>

        <section className="reviews-section">
          <div className="section-heading">
            <div>
              <span className="section-kicker">
                {t("نظرات و تجربه کاربران", "CUSTOMER FEEDBACK")}
              </span>
              <h2>{t("دیدگاه مشتریان", "Customer reviews")}</h2>
            </div>
          </div>

          <div className="reviews-grid">
            <form className="contact-form" onSubmit={(e) => void handleReviewSubmit(e)}>
              <h3>{t("ثبت دیدگاه جدید", "Write a review")}</h3>
              <div className="rating-picker" role="radiogroup">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    aria-label={`${star} ${t("ستاره", "stars")}`}
                    aria-checked={revRating === star}
                    className={star <= revRating ? "star-btn active" : "star-btn"}
                    onClick={() => setRevRating(star)}
                  >
                    <Star size={18} fill={star <= revRating ? "currentColor" : "none"} />
                  </button>
                ))}
              </div>
              <label>
                {t("نام شما", "Your name")}
                <input
                  type="text"
                  required
                  minLength={2}
                  maxLength={60}
                  value={revAuthor}
                  onChange={(e) => setRevAuthor(e.target.value)}
                />
              </label>
              <label>
                {t("عنوان دیدگاه", "Review title")}
                <input
                  type="text"
                  required
                  minLength={3}
                  maxLength={100}
                  value={revTitle}
                  onChange={(e) => setRevTitle(e.target.value)}
                />
              </label>
              <label>
                {t("متن دیدگاه", "Your review")}
                <textarea
                  required
                  minLength={10}
                  maxLength={1000}
                  value={revComment}
                  onChange={(e) => setRevComment(e.target.value)}
                />
              </label>
              <div className="sr-only" aria-hidden="true">
                <input
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={revWebsite}
                  onChange={(e) => setRevWebsite(e.target.value)}
                />
              </div>
              {revError && (
                <p className="field-error" role="alert">
                  {revError}
                </p>
              )}
              <button type="submit" className="primary-button" disabled={revBusy}>
                {revBusy ? t("در حال ثبت...", "Submitting...") : t("ثبت دیدگاه", "Submit review")}
              </button>
            </form>

            <div className="reviews-list">
              {reviews.length === 0 ? (
                <div className="empty-state">
                  <p>
                    {t(
                      "هنوز دیدگاهی برای این محصول ثبت نشده است. اولین نفر باشید!",
                      "No reviews yet for this product. Be the first to share your thoughts!",
                    )}
                  </p>
                </div>
              ) : (
                reviews.map((r) => (
                  <article key={r.id} className="review-card">
                    <div className="review-card-top">
                      <strong>{r.author}</strong>
                      <span className="review-stars">
                        {Array.from({ length: r.rating }).map((_, idx) => (
                          <Star key={idx} size={14} fill="currentColor" />
                        ))}
                      </span>
                    </div>
                    <h4>{r.title}</h4>
                    <p>{r.comment}</p>
                  </article>
                ))
              )}
            </div>
          </div>
        </section>

        {related.length > 0 && (
          <section className="related-section">
            <div className="section-heading">
              <div>
                <span className="section-kicker">{t("تجهیزات مرتبط", "COMPLETE YOUR SYSTEM")}</span>
                <h2>{t("محصولات مشابه", "Related equipment")}</h2>
              </div>
              <Link to="/shop" search={{ category: product.productType }} className="text-link">
                {t("مشاهده بیشتر", "View more")}
              </Link>
            </div>
            <div className="product-grid">
              {related.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </section>
        )}
      </main>
    </StoreLayout>
  );
}
