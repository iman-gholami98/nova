import { createFileRoute, Link } from "@tanstack/react-router";
import {
  CheckCircle2,
  GitCompareArrows,
  Heart,
  Search,
  ShieldCheck,
  ShoppingBag,
  UserCheck,
} from "lucide-react";
import { useState, type FormEvent } from "react";
import { StoreLayout } from "../components/store-layout";
import { lookupConsultationReference } from "../functions/account";
import { referenceLookupSchema, type ReferenceLookupResult } from "../lib/account-schema";
import { useLocale } from "../lib/i18n";
import { useShop } from "../stores/shop";

export const Route = createFileRoute("/account")({
  head: () => ({
    meta: [
      { title: "حساب کاربری و پیگیری | NOVABEEN" },
      {
        name: "description",
        content: "پیگیری درخواست‌های مشاوره، علاقه‌مندی‌ها و سبد خرید نوابین.",
      },
      { property: "og:title", content: "NOVABEEN Account" },
      {
        property: "og:description",
        content: "Track consultation requests and saved items",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Account,
});

function Account() {
  const shop = useShop();
  const { english: en, t } = useLocale();
  const [referenceId, setReferenceId] = useState("");
  const [contact, setContact] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<ReferenceLookupResult | null>(null);

  async function handleLookup(e: FormEvent) {
    e.preventDefault();
    setError("");
    setResult(null);

    const parsed = referenceLookupSchema.safeParse({
      referenceId,
      contact,
    });

    if (!parsed.success) {
      setError(
        parsed.error.issues[0]?.message ??
          t(
            "لطفاً کد پیگیری (NB-XXXXXXXX) و اطلاعات تماس را بررسی کنید.",
            "Please check the reference ID (NB-XXXXXXXX) and contact info.",
          ),
      );
      return;
    }

    setBusy(true);
    try {
      const res = await lookupConsultationReference({ data: parsed.data });
      setResult(res);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : t("بررسی درخواست ممکن نشد.", "Unable to check request."),
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <StoreLayout>
      <main className="container shop-page">
        <div className="page-banner">
          <div>
            <span className="section-kicker">CUSTOMER PORTAL</span>
            <h1>{t("حساب کاربری و پیگیری", "Customer portal & tracking")}</h1>
            <p>
              {t(
                "خلاصه وضعیت سبد خرید، لیست‌های ذخیره‌شده و پیگیری درخواست‌های مشاوره.",
                "Manage your active cart, saved lists, and consultation reference tracking.",
              )}
            </p>
          </div>
          <div className="page-banner-badge">
            <ShieldCheck size={20} />
            <span>{t("درگاه امن مشتریان", "Secure Customer Portal")}</span>
          </div>
        </div>

        <div className="account-summary-grid">
          <button type="button" className="account-stat-card" onClick={() => shop.setOpen(true)}>
            <ShoppingBag size={24} />
            <strong>
              {(shop.cart?.totalQuantity ?? 0).toLocaleString(en ? "en-US" : "fa-IR")}
            </strong>
            <span>{t("کالا در سبد خرید", "Items in cart")}</span>
          </button>

          <Link to="/shop" search={{ saved: true }} className="account-stat-card">
            <Heart size={24} />
            <strong>{shop.wishlist.length.toLocaleString(en ? "en-US" : "fa-IR")}</strong>
            <span>{t("علاقه‌مندی‌های این نشست", "Session wishlist")}</span>
          </Link>

          <Link to="/compare" className="account-stat-card">
            <GitCompareArrows size={24} />
            <strong>{shop.compare.length.toLocaleString(en ? "en-US" : "fa-IR")}</strong>
            <span>{t("محصول در مقایسه", "Products to compare")}</span>
          </Link>
        </div>

        <div className="account-panels">
          <section className="contact-form">
            <div className="flex items-center gap-2">
              <Search size={20} className="text-primary" />
              <h2>{t("پیگیری درخواست مشاوره", "Track consultation request")}</h2>
            </div>
            <p className="text-sm text-muted-foreground">
              {t(
                "کد پیگیری دریافتی پس از ثبت فرم مشاوره (مانند NB-1234ABCD) را وارد کنید.",
                "Enter the reference ID from your consultation submission (e.g. NB-1234ABCD).",
              )}
            </p>
            <form className="flex flex-col gap-4" onSubmit={(e) => void handleLookup(e)}>
              <label>
                {t("کد پیگیری", "Reference ID")}
                <input
                  type="text"
                  dir="ltr"
                  required
                  value={referenceId}
                  onChange={(e) => setReferenceId(e.target.value)}
                  placeholder="NB-XXXXXXXX"
                />
              </label>
              <label>
                {t("شماره تماس یا ایمیل ثبت‌شده", "Registered phone or email")}
                <input
                  type="text"
                  required
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  placeholder={t("0912... یا email@example.com", "+1... or email@example.com")}
                />
              </label>

              {error && (
                <p className="field-error" role="alert">
                  {error}
                </p>
              )}

              {result && (
                <div className="contact-success" role="status">
                  <div className="flex items-center gap-2 font-bold">
                    <CheckCircle2 size={18} />
                    <span dir="ltr">{result.referenceId}</span>
                  </div>
                  <p>{en ? result.messageEn : result.messageFa}</p>
                </div>
              )}

              <button type="submit" className="primary-button" disabled={busy}>
                {busy ? t("در حال بررسی...", "Checking...") : t("بررسی وضعیت", "Check status")}
              </button>
            </form>
          </section>

          <section className="account-info-card">
            <UserCheck size={28} className="text-primary" />
            <h2>{t("ورود و سوابق سفارش", "Sign-in & order history")}</h2>
            <p>
              {t(
                "احراز هویت مشتریان و همگام‌سازی دائمی علاقه‌مندی‌ها و سوابق سفارش پس از فعال‌سازی حساب‌های کاربری Shopify در دسترس قرار می‌گیرد.",
                "Customer authentication, persistent saved lists, and full order history will activate once Shopify Customer Accounts are enabled for the store.",
              )}
            </p>
            <div className="detail-trust">
              <ShieldCheck size={22} />
              <p>
                {t(
                  "سبد خرید شما به صورت امن با Shopify همگام‌سازی می‌شود و پرداخت در درگاه رسمی انجام می‌گیرد.",
                  "Your shopping cart syncs securely with Shopify and checkout runs through Shopify's official online store channel.",
                )}
              </p>
            </div>
            <Link to="/contact" className="text-link">
              {t("ثبت درخواست مشاوره جدید", "Submit a new consultation request")}
            </Link>
          </section>
        </div>
      </main>
    </StoreLayout>
  );
}
