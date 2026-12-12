import bulletImg from "../assets/bullet.png";
import domeImg from "../assets/dome.png";
import ptzImg from "../assets/ptz.png";
import recorderImg from "../assets/recorder.png";
import storageImg from "../assets/storage.png";
import switchImg from "../assets/switch.png";

export interface CategoryItem {
  slug: string;
  id: string;
  fa: string;
  en: string;
  sub: string;
  subEn: string;
  image: string;
}

export const categories: CategoryItem[] = [
  {
    slug: "ip-cameras",
    id: "cameras",
    fa: "دوربین‌های تحت شبکه",
    en: "IP cameras",
    sub: "وضوح بالا، امنیت بیشتر",
    subEn: "High resolution, sharper security",
    image: bulletImg,
  },
  {
    slug: "dome-cameras",
    id: "cameras",
    fa: "دوربین‌های دام",
    en: "Dome cameras",
    sub: "طراحی ظریف، نظارت دقیق",
    subEn: "Compact design, precise coverage",
    image: domeImg,
  },
  {
    slug: "recorders",
    id: "recorders",
    fa: "دستگاه‌های ضبط",
    en: "NVR & DVR systems",
    sub: "ثبت هر لحظه، با اطمینان",
    subEn: "Reliable continuous recording",
    image: recorderImg,
  },
  {
    slug: "storage",
    id: "storage",
    fa: "هارد نظارتی",
    en: "Surveillance storage",
    sub: "ذخیره‌سازی بدون وقفه",
    subEn: "24/7 uninterrupted storage",
    image: storageImg,
  },
  {
    slug: "networking",
    id: "networking",
    fa: "سوئیچ و تجهیزات شبکه",
    en: "Switches & networking",
    sub: "اتصال پایدار و هوشمند",
    subEn: "Stable PoE & smart connectivity",
    image: switchImg,
  },
  {
    slug: "ptz-cameras",
    id: "cameras",
    fa: "دوربین‌های گردان",
    en: "PTZ cameras",
    sub: "پوشش وسیع، کنترل کامل",
    subEn: "Wide coverage, full control",
    image: ptzImg,
  },
];
