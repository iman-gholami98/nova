import { Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  Building2,
  Camera,
  Cpu,
  HardDrive,
  Headphones,
  Home,
  Network,
  Server,
  Store,
  Warehouse,
} from "lucide-react";
import { useState } from "react";
import { useLocale } from "../lib/i18n";

type SpaceKey = "home" | "office" | "retail" | "warehouse";
type ResolutionKey = "2mp" | "4mp" | "8mp";

const BITRATE_GB_PER_DAY: Record<ResolutionKey, number> = {
  "2mp": 21.6,
  "4mp": 43.2,
  "8mp": 86.4,
};

function recommendNvrChannels(cameras: number): number {
  if (cameras <= 4) return 4;
  if (cameras <= 8) return 8;
  if (cameras <= 16) return 16;
  return 32;
}

export function SystemConfigurator() {
  const { english: en, t } = useLocale();
  const [space, setSpace] = useState<SpaceKey>("office");
  const [cameras, setCameras] = useState(8);
  const [resolution, setResolution] = useState<ResolutionKey>("4mp");
  const [days, setDays] = useState(30);

  const rawStorageTb = (cameras * BITRATE_GB_PER_DAY[resolution] * days) / 1000;
  const recommendedTb = Math.max(1, Math.ceil(rawStorageTb * 1.15));
  const nvrChannels = recommendNvrChannels(cameras);
  const poeWatts = Math.ceil(cameras * 12 * 1.25);

  const spaces: {
    id: SpaceKey;
    icon: typeof Home;
    fa: string;
    en: string;
  }[] = [
    { id: "home", icon: Home, fa: "خانه / ویلا", en: "Home / Villa" },
    { id: "office", icon: Building2, fa: "دفتر کار", en: "Office" },
    { id: "retail", icon: Store, fa: "فروشگاه", en: "Retail" },
    { id: "warehouse", icon: Warehouse, fa: "انبار / صنعتی", en: "Industrial" },
  ];

  const cameraCounts = [2, 4, 8, 16, 32];
  const retentionDays = [7, 14, 30, 60];
  const resolutions: {
    id: ResolutionKey;
    label: string;
    subFa: string;
    subEn: string;
  }[] = [
    { id: "2mp", label: "2MP", subFa: "Full HD", subEn: "Full HD" },
    { id: "4mp", label: "4MP", subFa: "2K QHD", subEn: "2K QHD" },
    { id: "8mp", label: "8MP", subFa: "4K Ultra", subEn: "4K Ultra" },
  ];

  return (
    <div className="configurator-shell">
      <div className="configurator-panel">
        <div className="configurator-header">
          <span className="hud-pill">
            <Cpu size={14} />
            {t("محاسبه‌گر هوشمند سیستم", "SMART SYSTEM ARCHITECT")}
          </span>
          <h2>
            {t(
              "پیکربندی دقیق سیستم نظارت تصویری پروژه شما",
              "Size your surveillance architecture in real time",
            )}
          </h2>
          <p>
            {t(
              "بر اساس نوع فضا، تعداد دوربین‌ها، وضوح تصویر و مدت نگهداری آرشیو، ظرفیت دقیق هارد، دستگاه ضبط و توان PoE را محاسبه کنید.",
              "Estimate required storage (H.265+), NVR channel count, and PoE switch budget instantly from your site specifications.",
            )}
          </p>
        </div>

        <div className="configurator-grid">
          <div className="configurator-controls">
            <div className="cfg-group">
              <span className="cfg-label">{t("۱. نوع فضا", "1. Space Type")}</span>
              <div className="cfg-options four">
                {spaces.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className={space === item.id ? "cfg-btn active" : "cfg-btn"}
                    onClick={() => setSpace(item.id)}
                  >
                    <item.icon size={17} />
                    <span>{en ? item.en : item.fa}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="cfg-group">
              <span className="cfg-label">{t("۲. تعداد دوربین‌ها", "2. Camera Count")}</span>
              <div className="cfg-options five">
                {cameraCounts.map((count) => (
                  <button
                    key={count}
                    type="button"
                    className={cameras === count ? "cfg-btn active" : "cfg-btn"}
                    onClick={() => setCameras(count)}
                  >
                    <strong>{count.toLocaleString(en ? "en-US" : "fa-IR")}</strong>
                  </button>
                ))}
              </div>
            </div>

            <div className="cfg-group">
              <span className="cfg-label">
                {t("۳. وضوح تصویر (H.265+)", "3. Resolution (H.265+)")}
              </span>
              <div className="cfg-options three">
                {resolutions.map((res) => (
                  <button
                    key={res.id}
                    type="button"
                    className={resolution === res.id ? "cfg-btn active" : "cfg-btn"}
                    onClick={() => setResolution(res.id)}
                  >
                    <strong dir="ltr">{res.label}</strong>
                    <small dir="ltr">{en ? res.subEn : res.subFa}</small>
                  </button>
                ))}
              </div>
            </div>

            <div className="cfg-group">
              <span className="cfg-label">
                {t("۴. مدت نگهداری آرشیو (روز)", "4. Archive Retention (Days)")}
              </span>
              <div className="cfg-options four">
                {retentionDays.map((d) => (
                  <button
                    key={d}
                    type="button"
                    className={days === d ? "cfg-btn active" : "cfg-btn"}
                    onClick={() => setDays(d)}
                  >
                    <strong>{d.toLocaleString(en ? "en-US" : "fa-IR")}</strong>
                    <small>{t("روز", "days")}</small>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="configurator-output">
            <span className="cfg-output-kicker">{t("پیشنهاد فنی سیستم", "RECOMMENDED SPEC")}</span>

            <div className="cfg-metrics">
              <Link to="/shop" search={{ category: "storage" }} className="cfg-metric">
                <HardDrive size={20} />
                <div>
                  <strong>{recommendedTb.toLocaleString(en ? "en-US" : "fa-IR")} TB</strong>
                  <span>{t("حداقل ظرفیت هارد نظارتی", "Surveillance storage")}</span>
                </div>
              </Link>

              <Link to="/shop" search={{ category: "recorders" }} className="cfg-metric">
                <Server size={20} />
                <div>
                  <strong dir="ltr">{nvrChannels} CH NVR</strong>
                  <span>{t("ظرفیت دستگاه ضبط", "Recorder channels")}</span>
                </div>
              </Link>

              <Link to="/shop" search={{ category: "networking" }} className="cfg-metric">
                <Network size={20} />
                <div>
                  <strong dir="ltr">{poeWatts}W PoE+</strong>
                  <span>{t("بودجه توان سوئیچ شبکه", "Switch power budget")}</span>
                </div>
              </Link>

              <Link to="/shop" search={{ category: "cameras" }} className="cfg-metric">
                <Camera size={20} />
                <div>
                  <strong>
                    {cameras.toLocaleString(en ? "en-US" : "fa-IR")}×{" "}
                    <span dir="ltr">{resolution.toUpperCase()}</span>
                  </strong>
                  <span>{t("دوربین تحت شبکه پیشنهادی", "Recommended IP cameras")}</span>
                </div>
              </Link>
            </div>

            <div className="cfg-actions">
              <Link to="/shop" search={{ category: "cameras" }} className="primary-button">
                {t("مشاهده تجهیزات سازگار", "Browse compatible hardware")}
                <ArrowLeft size={16} />
              </Link>
              <Link to="/contact" className="outline-button">
                <Headphones size={16} />
                {t("دریافت پیش‌فاکتور دقیق", "Get exact project quote")}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
