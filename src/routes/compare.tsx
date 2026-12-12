import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, GitCompareArrows, Headphones, ShoppingBag, Trash2 } from "lucide-react";
import { StoreLayout } from "../components/store-layout";
import { useLocale } from "../lib/i18n";
import { money, productsOptions } from "../lib/shopify";
import { useShop } from "../stores/shop";

export const Route = createFileRoute("/compare")({
  loader: ({ context }) => context.queryClient.ensureQueryData(productsOptions()),
  head: () => ({
    meta: [
      { title: "مقایسه محصولات | NOVABEEN" },
      { name: "description", content: "مقایسه مشخصات و قیمت تجهیزات امنیتی" },
      { property: "og:title", content: "NOVABEEN comparison" },
      {
        property: "og:description",
        content: "Compare up to four security products",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  errorComponent: () => (
    <StoreLayout>
      <div className="empty-state">
        {useShop.getState().english ? "Unable to load products." : "بارگذاری محصولات ممکن نشد."}
      </div>
    </StoreLayout>
  ),
  notFoundComponent: () => (
    <StoreLayout>
      <div className="empty-state">صفحه پیدا نشد</div>
    </StoreLayout>
  ),
  component: Compare,
});

function Compare() {
  const { data } = useSuspenseQuery(productsOptions());
  const { compare, toggleCompare, clearCompare, add, busy } = useShop();
  const { english: en, t } = useLocale();
  const products = data.filter((p) => compare.includes(p.id));

  return (
    <StoreLayout>
      <main className="container shop-page">
        <div className="page-banner">
          <div>
            <span className="section-kicker">{t("مقایسه فنی", "TECHNICAL COMPARISON")}</span>
            <h1>{t("مقایسه محصولات", "Compare products")}</h1>
            <p>
              {t(
                "مشخصات، برند، قیمت و وضعیت موجودی حداکثر چهار محصول را همزمان بررسی کنید.",
                "Compare specifications, pricing, availability, and features for up to four products side by side.",
              )}
            </p>
          </div>
          {products.length > 0 ? (
            <button type="button" className="outline-button" onClick={clearCompare}>
              <Trash2 size={15} />
              {t("پاک کردن لیست مقایسه", "Clear comparison")}
            </button>
          ) : (
            <div className="page-banner-badge">
              <GitCompareArrows size={20} />
              <span>{t("حداکثر ۴ محصول", "Up to 4 items")}</span>
            </div>
          )}
        </div>

        {!products.length ? (
          <div className="empty-state">
            <p>{t("هنوز محصولی برای مقایسه انتخاب نشده است.", "No products selected yet.")}</p>
            <Link to="/shop" className="primary-button">
              {t("انتخاب محصولات", "Explore products")}
            </Link>
          </div>
        ) : (
          <div className="compare-table-wrap">
            <table className="compare-table">
              <thead>
                <tr>
                  <th>{t("مشخصات", "Specification")}</th>
                  {products.map((p) => (
                    <th key={p.id}>
                      <Link
                        to="/product/$handle"
                        params={{ handle: p.handle }}
                        className="compare-product-head"
                      >
                        {p.images.nodes[0] && (
                          <img src={p.images.nodes[0].url} alt={p.title} width="140" height="140" />
                        )}
                        <span>{p.title}</span>
                      </Link>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th>{t("برند", "Brand")}</th>
                  {products.map((p) => (
                    <td key={p.id} dir="ltr">
                      {p.vendor}
                    </td>
                  ))}
                </tr>
                <tr>
                  <th>{t("قیمت", "Price")}</th>
                  {products.map((p) => {
                    const variant = p.variants.nodes[0];
                    return (
                      <td key={p.id}>
                        <strong>
                          {variant
                            ? money(variant.price.amount, variant.price.currencyCode, en)
                            : "—"}
                        </strong>
                      </td>
                    );
                  })}
                </tr>
                <tr>
                  <th>{t("وضعیت موجودی", "Availability")}</th>
                  {products.map((p) => {
                    const available = p.variants.nodes[0]?.availableForSale;
                    return (
                      <td key={p.id}>
                        <span className={available ? "stock" : "stock-out"}>
                          {available ? t("قابل سفارش", "Available") : t("ناموجود", "Out of stock")}
                        </span>
                      </td>
                    );
                  })}
                </tr>
                <tr>
                  <th>{t("دسته‌بندی", "Category")}</th>
                  {products.map((p) => (
                    <td key={p.id}>{p.productType || "—"}</td>
                  ))}
                </tr>
                <tr>
                  <th>{t("ویژگی‌ها", "Specifications")}</th>
                  {products.map((p) => (
                    <td key={p.id}>
                      <div className="spec-tags">
                        {p.tags
                          .filter((tag) => tag !== "sample")
                          .map((tag) => (
                            <span key={tag}>{tag}</span>
                          ))}
                      </div>
                    </td>
                  ))}
                </tr>
                <tr>
                  <th>{t("توضیحات", "Description")}</th>
                  {products.map((p) => (
                    <td key={p.id} className="compare-desc">
                      {p.description}
                    </td>
                  ))}
                </tr>
                <tr>
                  <th>{t("عملیات", "Actions")}</th>
                  {products.map((p) => {
                    const variant = p.variants.nodes[0];
                    return (
                      <td key={p.id}>
                        <div className="compare-actions">
                          <button
                            type="button"
                            className="primary-button"
                            disabled={busy || !variant?.availableForSale}
                            onClick={() => variant && void add(variant.id)}
                          >
                            <ShoppingBag size={15} />
                            {t("افزودن به سبد", "Add to cart")}
                          </button>
                          <button
                            type="button"
                            className="compare-remove"
                            onClick={() => toggleCompare(p.id)}
                          >
                            {t("حذف", "Remove")}
                          </button>
                        </div>
                      </td>
                    );
                  })}
                </tr>
              </tbody>
            </table>
          </div>
        )}
        <div className="page-cta-banner">
          <div>
            <span className="section-kicker">
              {t("نیاز به راهنمایی دارید؟", "EXPERT ADVISORY")}
            </span>
            <h2>{t("هنوز بین مدل‌ها مطمئن نیستید؟", "Still deciding between models?")}</h2>
            <p>
              {t(
                "با تیم مهندسی نوابین مشورت کنید تا بهترین گزینه متناسب با بودجه و پروژه شما معرفی شود.",
                "Consult our engineering team to match the right hardware to your budget and deployment.",
              )}
            </p>
          </div>
          <Link to="/contact" className="primary-button">
            <Headphones size={18} />
            {t("گفت‌وگو با کارشناس", "Talk to an engineer")}
            <ArrowLeft size={16} />
          </Link>
        </div>
      </main>
    </StoreLayout>
  );
}
