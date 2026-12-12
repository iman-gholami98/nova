import { Link } from "@tanstack/react-router";
import { ArrowLeft, Box, Camera, Network, ShieldCheck, Zap } from "lucide-react";
import { useState, type MouseEvent } from "react";
import bulletImg from "../assets/bullet.png";
import domeImg from "../assets/dome.png";
import ptzImg from "../assets/ptz.png";
import switchImg from "../assets/switch.png";
import { useLocale } from "../lib/i18n";

interface StageModel {
  id: string;
  category: string;
  image: string;
  titleFa: string;
  titleEn: string;
  tag: string;
  specTop: { label: string; value: string };
  specBottom: { label: string; value: string };
  specSide: { label: string; value: string };
  descFa: string;
  descEn: string;
}

const MODELS: StageModel[] = [
  {
    id: "bullet",
    category: "cameras",
    image: bulletImg,
    titleFa: "دوربین بالت تحت شبکه",
    titleEn: "IP Bullet Series",
    tag: "4K · H.265+",
    specTop: { label: "OPTICS", value: "8MP 4K UHD" },
    specBottom: { label: "PROTECTION", value: "IP67 Armor" },
    specSide: { label: "NIGHT VISION", value: "Smart IR 60m" },
    descFa: "طراحی آلومینیومی مقاوم برای فضای بیرونی با دید در شب هوشمند و ثبت پلاک.",
    descEn:
      "Rugged aluminum outdoor housing engineered with long-range Smart IR and crisp low-light detail.",
  },
  {
    id: "dome",
    category: "cameras",
    image: domeImg,
    titleFa: "دوربین دام ضدضربه",
    titleEn: "AI Dome Series",
    tag: "IK10 · WDR",
    specTop: { label: "PROTECTION", value: "IK10 Vandal-Proof" },
    specBottom: { label: "DETECTION", value: "AI Motion" },
    specSide: { label: "DYNAMIC RANGE", value: "120dB WDR" },
    descFa: "بدنه کم‌حجم و ضدضربه مناسب دفاتر کار، لابی‌ها و فضاهای تجاری پرتردد.",
    descEn:
      "Low-profile vandal-resistant ceiling dome ideal for offices, retail floors, and lobbies.",
  },
  {
    id: "ptz",
    category: "cameras",
    image: ptzImg,
    titleFa: "دوربین گردان PTZ",
    titleEn: "Optical PTZ Series",
    tag: "360° · ZOOM",
    specTop: { label: "COVERAGE", value: "360° Endless Pan" },
    specBottom: { label: "TRACKING", value: "Auto-Follow" },
    specSide: { label: "OPTICAL ZOOM", value: "25× / 32×" },
    descFa: "پوشش کامل محوطه‌های وسیع با چرخش ۳۶۰ درجه و زوم اپتیکال پرقدرت.",
    descEn:
      "Expansive perimeter command with continuous 360° pan, high-power optical zoom, and tracking.",
  },
  {
    id: "switch",
    category: "networking",
    image: switchImg,
    titleFa: "سوئیچ شبکه PoE+",
    titleEn: "PoE+ Core Switch",
    tag: "GIGABIT · 24/7",
    specTop: { label: "THROUGHPUT", value: "Full Gigabit" },
    specBottom: { label: "POWER", value: "Smart PoE+" },
    specSide: { label: "RELIABILITY", value: "99.9% Uptime" },
    descFa: "انتقال همزمان برق و داده پایدار برای آرایه‌های متراکم دوربین‌های نظارتی.",
    descEn:
      "Unified gigabit data and PoE+ power delivery engineered for uninterrupted multi-camera arrays.",
  },
];

export function Hardware3DStage() {
  const { english: en, t } = useLocale();
  const [activeIndex, setActiveIndex] = useState(0);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });

  const model = MODELS[activeIndex] ?? MODELS[0]!;

  function handleMove(e: MouseEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 18,
      ry: (px - 0.5) * 22,
      gx: px * 100,
      gy: py * 100,
      active: true,
    });
  }

  function handleLeave() {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });
  }

  return (
    <section className="container stage3d-section">
      <div className="stage3d-shell">
        <div className="stage3d-copy">
          <span className="hud-pill">
            <Box size={13} />
            {t("نمایش سه‌بعدی سخت‌افزار", "INTERACTIVE 3D SHOWCASE")}
          </span>
          <h2>
            {t(
              "ساختار و جزئیات تجهیزات را در فضای سه‌بعدی بررسی کنید",
              "Inspect flagship hardware in interactive 3D depth",
            )}
          </h2>
          <p>{en ? model.descEn : model.descFa}</p>

          <div className="stage3d-selector" role="tablist">
            {MODELS.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={idx === activeIndex}
                className={idx === activeIndex ? "stage3d-tab active" : "stage3d-tab"}
                onClick={() => setActiveIndex(idx)}
              >
                <span className="stage3d-tab-num" dir="ltr">
                  0{idx + 1}
                </span>
                <span>
                  <strong>{en ? item.titleEn : item.titleFa}</strong>
                  <small dir="ltr">{item.tag}</small>
                </span>
              </button>
            ))}
          </div>

          <div className="stage3d-actions">
            <Link to="/shop" search={{ category: model.category }} className="primary-button">
              {t("مشاهده مدل‌های این سری", "Explore this series")}
              <ArrowLeft size={16} />
            </Link>
            <Link to="/solutions" className="outline-button">
              {t("معماری استقرار", "Deployment blueprints")}
            </Link>
          </div>
        </div>

        <div className="stage3d-viewport" onMouseMove={handleMove} onMouseLeave={handleLeave}>
          <div
            className={`stage3d-card ${tilt.active ? "tilting" : ""}`}
            style={{
              transform: `perspective(1200px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
            }}
          >
            <div
              className="stage3d-glare"
              style={{
                background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(255,255,255,0.22), transparent 55%)`,
              }}
            />
            <div className="stage3d-rings" aria-hidden="true" />
            <img
              key={model.id}
              src={model.image}
              alt={en ? model.titleEn : model.titleFa}
              className="stage3d-model-img"
            />

            <div className="stage3d-chip chip-top" dir="ltr">
              <Camera size={14} />
              <div>
                <small>{model.specTop.label}</small>
                <strong>{model.specTop.value}</strong>
              </div>
            </div>

            <div className="stage3d-chip chip-side" dir="ltr">
              <Zap size={14} />
              <div>
                <small>{model.specSide.label}</small>
                <strong>{model.specSide.value}</strong>
              </div>
            </div>

            <div className="stage3d-chip chip-bottom" dir="ltr">
              {model.id === "switch" ? <Network size={14} /> : <ShieldCheck size={14} />}
              <div>
                <small>{model.specBottom.label}</small>
                <strong>{model.specBottom.value}</strong>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
