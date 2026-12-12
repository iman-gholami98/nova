import { createFileRoute, Link } from "@tanstack/react-router";
import { CheckCircle2, Headphones, Send, ShieldCheck } from "lucide-react";
import { useState, type FormEvent } from "react";
import { StoreLayout } from "../components/store-layout";
import { useLocale } from "../lib/i18n";
import { consultationSchema, type ConsultationResult } from "../lib/consultation-schema";
import { submitConsultation } from "../functions/consultation";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "مشاوره و تماس | NOVABEEN" },
      {
        name: "description",
        content: "انتخاب تجهیزات مناسب نظارت تصویری و شبکه با نوابین.",
      },
      { property: "og:title", content: "Contact NOVABEEN" },
      {
        property: "og:description",
        content: "Professional security consultation",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Contact,
});

function Contact() {
  const { t } = useLocale();
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [spaceType, setSpaceType] = useState<"home" | "office" | "retail" | "project">("home");
  const [notes, setNotes] = useState("");
  const [website, setWebsite] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<ConsultationResult | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");

    const parsed = consultationSchema.safeParse({
      name,
      contact,
      spaceType,
      notes,
      website,
    });

    if (!parsed.success) {
      setError(
        parsed.error.issues[0]?.message ??
          t("لطفاً اطلاعات فرم را بررسی کنید.", "Please check your form inputs."),
      );
      return;
    }

    setSubmitting(true);
    try {
      const response = await submitConsultation({ data: parsed.data });
      setResult(response);
      setName("");
      setContact("");
      setNotes("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : t(
              "ارسال درخواست ممکن نشد. لطفاً دوباره تلاش کنید.",
              "Unable to submit your request. Please try again.",
            ),
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <StoreLayout>
      <main className="container contact-page">
        <div className="page-banner">
          <div>
            <span className="section-kicker">LET&apos;S BUILD A SAFER WORLD</span>
            <h1>
              {t(
                "راهکار درست، از یک گفت‌وگو شروع می‌شود.",
                "The right solution starts with a conversation.",
              )}
            </h1>
            <p>
              {t(
                "نیازهای پروژه، متراژ فضا یا تجهیزات مدنظر خود را با ما در میان بگذارید تا راهنمایی تخصصی دریافت کنید.",
                "Share your project requirements, space details, or equipment questions to receive tailored guidance.",
              )}
            </p>
          </div>
          <div className="page-banner-badge">
            <Headphones size={20} />
            <span>{t("پاسخگویی سریع مهندسی", "Fast Engineering Response")}</span>
          </div>
        </div>

        {result ? (
          <div className="contact-success" role="status">
            <div className="flex items-center gap-2 font-bold">
              <CheckCircle2 size={20} />
              <span>
                {t(
                  "درخواست مشاوره شما با موفقیت ثبت شد.",
                  "Your consultation request has been received.",
                )}
              </span>
            </div>
            <p>
              {t("کد پیگیری:", "Reference ID:")} <strong dir="ltr">{result.referenceId}</strong>
            </p>
            <button type="button" className="text-link" onClick={() => setResult(null)}>
              {t("ثبت درخواست جدید", "Submit another request")}
            </button>
          </div>
        ) : (
          <form className="contact-form" onSubmit={(e) => void handleSubmit(e)}>
            <label>
              {t("نام و نام خانوادگی", "Full name")}
              <input
                type="text"
                required
                minLength={2}
                maxLength={80}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t("مثلاً علی رضایی", "e.g. Alex Morgan")}
              />
            </label>

            <label>
              {t("شماره تماس یا ایمیل", "Phone number or email")}
              <input
                type="text"
                required
                minLength={5}
                maxLength={120}
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                placeholder={t("0912... یا email@example.com", "+1... or email@example.com")}
              />
            </label>

            <label>
              {t("نوع فضا / پروژه", "Space / project type")}
              <select
                value={spaceType}
                onChange={(e) =>
                  setSpaceType(e.target.value as "home" | "office" | "retail" | "project")
                }
              >
                <option value="home">{t("امنیت خانه", "Home security")}</option>
                <option value="office">{t("دفتر و کسب‌وکار", "Office & business")}</option>
                <option value="retail">{t("فروشگاه و فضای تجاری", "Retail surveillance")}</option>
                <option value="project">
                  {t("پروژه حرفه‌ای / سازمانی", "Professional project")}
                </option>
              </select>
            </label>

            <label>
              {t("توضیحات پروژه و نیازها", "Project details & requirements")}
              <textarea
                required
                minLength={10}
                maxLength={1500}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={t(
                  "تعداد دوربین‌های موردنیاز، فضای داخلی یا بیرونی، نیاز به ضبط و شبکه...",
                  "Number of cameras, indoor/outdoor coverage, recording & networking needs...",
                )}
              />
            </label>

            <div className="sr-only" aria-hidden="true">
              <label>
                Website
                <input
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                />
              </label>
            </div>

            {error && (
              <p className="field-error" role="alert">
                {error}
              </p>
            )}

            <button type="submit" className="primary-button" disabled={submitting}>
              <Send size={17} />
              {submitting
                ? t("در حال ارسال...", "Submitting...")
                : t("ارسال درخواست مشاوره", "Send consultation request")}
            </button>
          </form>
        )}

        <div className="contact-note">
          <ShieldCheck size={25} />
          <p>
            {t(
              "همچنین می‌توانید مجموعه تجهیزات را در فروشگاه بررسی و مقایسه کنید تا با مدل‌های مناسب پروژه خود آشنا شوید.",
              "You can also explore and compare our equipment catalog to discover the right models for your project.",
            )}
          </p>
        </div>

        <Link to="/shop" className="primary-button">
          {t("مشاهده تجهیزات", "Explore equipment")}
        </Link>
      </main>
    </StoreLayout>
  );
}
