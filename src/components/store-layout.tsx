import { useQuery } from "@tanstack/react-query";
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowUp,
  ChevronDown,
  GitCompareArrows,
  Globe2,
  Headphones,
  Heart,
  Menu,
  Minus,
  Plus,
  Search,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  User,
  X,
} from "lucide-react";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { categories } from "../lib/categories";
import { useLocale } from "../lib/i18n";
import { checkoutUrl, money, productsOptions } from "../lib/shopify";
import { useShop } from "../stores/shop";

export function StoreLayout({ children }: { children: ReactNode }) {
  const shop = useShop();
  const { open: cartOpen, setOpen: setCartOpen, syncCart } = shop;
  const navigate = useNavigate();
  const location = useRouterState({ select: (s) => s.location });
  const { english: en, setEnglish, dir, lang, t } = useLocale();
  const { data: navProducts } = useQuery(productsOptions());

  const [query, setQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const [hoveredCat, setHoveredCat] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [checkoutError, setCheckoutError] = useState("");
  const [scrollProgress, setScrollProgress] = useState(0);
  const [showTop, setShowTop] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(docHeight > 0 ? Math.min(1, y / docHeight) : 0);
      setShowTop(y > 380);
      setIsScrolled(y > 24);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setReady(true);
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
  }, [lang, dir]);

  useEffect(() => {
    setMenu(false);
    setSearchOpen(false);
  }, [location.pathname, location.searchStr]);

  useEffect(() => {
    if (cartOpen) {
      void syncCart();
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [cartOpen, syncCart]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (cartOpen) setCartOpen(false);
        if (menu) setMenu(false);
        if (searchOpen) setSearchOpen(false);
      }
    };
    const onPointerDown = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        if (menu) setMenu(false);
        if (searchOpen) setSearchOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("mousedown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("mousedown", onPointerDown);
    };
  }, [cartOpen, setCartOpen, menu, searchOpen]);

  function handleSearchSubmit(e: FormEvent) {
    e.preventDefault();
    setMenu(false);
    void navigate({
      to: "/shop",
      search: query.trim() ? { q: query.trim() } : {},
    });
  }

  function handleCheckout() {
    if (!shop.cart) return;
    setCheckoutError("");
    try {
      const target = checkoutUrl(shop.cart.checkoutUrl);
      window.open(target, "_blank", "noopener,noreferrer");
    } catch {
      setCheckoutError(
        t(
          "لینک پرداخت معتبر نیست. لطفاً سبد خرید را به‌روزرسانی کنید.",
          "Invalid checkout link. Please refresh your cart.",
        ),
      );
    }
  }

  const featuredNavProducts = (
    hoveredCat
      ? (navProducts ?? []).filter((p) => p.productType === hoveredCat)
      : (navProducts ?? [])
  ).slice(0, 4);
  const megaBrands = ["HIKVISION", "dahua", "UNIVIEW", "TP-Link", "Seagate", "Western Digital"];
  const trimmedQuery = query.trim().toLowerCase();
  const searchResults = trimmedQuery
    ? (navProducts ?? [])
        .filter((p) =>
          `${p.title} ${p.vendor} ${p.productType} ${p.tags.join(" ")}`
            .toLowerCase()
            .includes(trimmedQuery),
        )
        .slice(0, 5)
    : [];

  return (
    <div dir={dir} className="store-shell">
      <div className="announcement">
        <div className="container announcement-inner">
          <span>
            <ShieldCheck size={14} />
            {t(
              "امنیت هوشمند، از انتخاب درست شروع می‌شود · ضمانت اصالت و پشتیبانی تخصصی",
              "Smarter security starts with the right choice · Guaranteed authenticity & expert support",
            )}
          </span>
          <span className="announcement-side">
            {t(
              "تجهیزات حرفه‌ای · ارسال سریع سراسری",
              "Professional equipment · Fast nationwide dispatch",
            )}
            <button type="button" onClick={() => setEnglish(!en)}>
              <Globe2 size={13} />
              {en ? "فارسی" : "English"}
            </button>
          </span>
        </div>
      </div>

      <header className={isScrolled ? "header header-scrolled" : "header"} ref={headerRef}>
        <div className="container header-main">
          <Link to="/" className="wordmark" dir="ltr">
            <span className="brand-mark">N</span>
            <span>
              NOVA<span className="text-primary">BEEN</span>
              <small>SMART SECURITY. CONNECTED.</small>
            </span>
          </Link>

          <div className="header-search-wrap">
            <form className="header-search" role="search" onSubmit={handleSearchSubmit}>
              <Search size={20} />
              <input
                aria-label={t("جستجوی محصولات", "Search products")}
                name="q"
                autoComplete="off"
                value={query}
                onFocus={() => setSearchOpen(true)}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setSearchOpen(true);
                }}
                placeholder={t(
                  "جستجوی محصول، برند یا مدل...",
                  "Search products, brands or models...",
                )}
              />
              <button type="submit">{t("جستجو", "Search")}</button>
            </form>

            {searchOpen && trimmedQuery.length > 0 && (
              <div className="search-dropdown" role="listbox">
                {searchResults.length > 0 ? (
                  <>
                    {searchResults.map((p) => {
                      const variant = p.variants.nodes[0];
                      const img = p.images.nodes[0];
                      return (
                        <Link
                          key={p.id}
                          to="/product/$handle"
                          params={{ handle: p.handle }}
                          className="search-hit"
                          onClick={() => setSearchOpen(false)}
                        >
                          {img && <img src={img.url} alt="" width="40" height="40" />}
                          <div className="search-hit-info">
                            <strong>{p.title}</strong>
                            <small>{p.vendor}</small>
                          </div>
                          <span className="search-hit-price">
                            {variant
                              ? money(variant.price.amount, variant.price.currencyCode, en)
                              : ""}
                          </span>
                        </Link>
                      );
                    })}
                    <Link
                      to="/shop"
                      search={{ q: query.trim() }}
                      className="search-view-all"
                      onClick={() => setSearchOpen(false)}
                    >
                      {t("مشاهده همه نتایج برای", "View all results for")} «{query.trim()}»
                    </Link>
                  </>
                ) : (
                  <p className="search-empty">
                    {t("محصولی با این عبارت پیدا نشد.", "No matching products.")}
                  </p>
                )}
              </div>
            )}
          </div>

          <div className="header-actions">
            <Link to="/contact" className="support-action">
              <Headphones size={23} />
              <span>
                {t("مشاوره تخصصی", "Expert guidance")}
                <small>{t("کنار شما هستیم", "Here to help you")}</small>
              </span>
            </Link>

            <button
              type="button"
              className="mobile-lang"
              aria-label={t("تغییر زبان به انگلیسی", "Switch to Persian")}
              onClick={() => setEnglish(!en)}
            >
              <Globe2 size={16} />
              <span>{en ? "فا" : "EN"}</span>
            </button>

            <Link
              to="/account"
              aria-label={t("حساب کاربری و پیگیری", "Account & tracking")}
              className="icon-action"
            >
              <User size={22} />
            </Link>

            <Link
              to="/shop"
              search={{ saved: true }}
              aria-label={t("علاقه‌مندی‌ها", "Wishlist")}
              className="icon-action"
            >
              <Heart size={22} />
              <span>{shop.wishlist.length}</span>
            </Link>

            <button
              type="button"
              className="icon-action cart-trigger"
              aria-label={t("سبد خرید", "Shopping cart")}
              onClick={() => shop.setOpen(true)}
            >
              <ShoppingBag size={23} />
              <span>{shop.cart?.totalQuantity ?? 0}</span>
            </button>

            <button
              type="button"
              className="mobile-menu"
              aria-label={t("فهرست", "Menu")}
              aria-expanded={menu}
              onClick={() => setMenu(!menu)}
            >
              {menu ? <X /> : <Menu />}
            </button>
          </div>
        </div>

        <nav className="container navigation" aria-label="Main navigation">
          <button
            type="button"
            className="category-trigger"
            aria-expanded={menu}
            onClick={() => setMenu(!menu)}
          >
            <Menu size={18} />
            {t("محصولات و دسته‌بندی‌ها", "Products & categories")}
            <ChevronDown
              size={15}
              className={menu ? "rotate-180 transition-transform" : "transition-transform"}
            />
          </button>

          <Link to="/" activeProps={{ className: "nav-active" }} activeOptions={{ exact: true }}>
            {t("خانه", "Home")}
          </Link>
          <Link
            to="/shop"
            activeProps={{ className: "nav-active" }}
            activeOptions={{ exact: true, includeSearch: false }}
          >
            {t("فروشگاه", "Shop")}
          </Link>
          <Link to="/shop" search={{ category: "cameras" }}>
            {t("دوربین مداربسته", "Cameras")}
          </Link>
          <Link to="/shop" search={{ category: "recorders" }}>
            {t("دستگاه ضبط", "Recorders")}
          </Link>
          <Link to="/shop" search={{ category: "networking" }}>
            {t("تجهیزات شبکه", "Networking")}
          </Link>
          <Link to="/shop" search={{ category: "storage" }}>
            {t("هارد نظارتی", "Storage")}
          </Link>
          <Link to="/solutions" activeProps={{ className: "nav-active" }}>
            {t("راهکارها", "Solutions")}
          </Link>
          <Link to="/shop" search={{ sale: true }} className="offer-link">
            {t("پیشنهادهای ویژه", "Special offers")}
            <span />
          </Link>
          <Link to="/contact" activeProps={{ className: "nav-active" }}>
            {t("تماس با ما", "Contact")}
          </Link>
          <Link to="/compare" className="nav-compare" activeProps={{ className: "nav-active" }}>
            <GitCompareArrows size={16} />
            {t("مقایسه", "Compare")}
            {shop.compare.length > 0 && ` (${shop.compare.length})`}
          </Link>
        </nav>

        {menu && (
          <div className="mega-menu container" onMouseLeave={() => setHoveredCat(null)}>
            <div className="mega-menu-col">
              <span className="mega-menu-heading">
                {t("دسته‌بندی تجهیزات", "Equipment Categories")}
              </span>
              <div className="mega-menu-cats">
                {categories.map((c) => (
                  <Link
                    key={c.slug}
                    to="/shop"
                    search={{ category: c.id }}
                    className={hoveredCat === c.id ? "mega-cat-active" : undefined}
                    onMouseEnter={() => setHoveredCat(c.id)}
                    onFocus={() => setHoveredCat(c.id)}
                    onClick={() => setMenu(false)}
                  >
                    <img src={c.image} width="56" height="56" alt="" loading="lazy" />
                    <span>
                      <strong>{en ? c.en : c.fa}</strong>
                      <small>{en ? c.subEn : c.sub}</small>
                    </span>
                  </Link>
                ))}
              </div>
            </div>

            <div className="mega-menu-col">
              <div className="flex items-center justify-between border-b border-border pb-2">
                <span className="mega-menu-heading border-0 pb-0">
                  {hoveredCat
                    ? t("محصولات این دسته‌بندی", "Matching Category Products")
                    : t("محصولات منتخب فروشگاه", "Featured Store Products")}
                </span>
                <Link
                  to="/shop"
                  search={hoveredCat ? { category: hoveredCat } : {}}
                  className="text-link"
                  onClick={() => setMenu(false)}
                >
                  {t("مشاهده همه", "View all")}
                </Link>
              </div>
              {featuredNavProducts.length > 0 ? (
                <div className="mega-menu-products" key={hoveredCat ?? "all"}>
                  {featuredNavProducts.map((p) => {
                    const variant = p.variants.nodes[0];
                    const img = p.images.nodes[0];
                    return (
                      <Link
                        key={p.id}
                        to="/product/$handle"
                        params={{ handle: p.handle }}
                        className="mega-product-item animate-fade-up"
                        onClick={() => setMenu(false)}
                      >
                        {img && <img src={img.url} width="52" height="52" alt={p.title} />}
                        <div>
                          <strong>{p.title}</strong>
                          <span>
                            {variant
                              ? money(variant.price.amount, variant.price.currencyCode, en)
                              : ""}
                          </span>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              ) : (
                <p className="text-xs text-muted-foreground">
                  {t("در حال بارگذاری محصولات...", "Loading products...")}
                </p>
              )}

              <div className="mega-menu-footer-links">
                <Link to="/compare" onClick={() => setMenu(false)}>
                  <GitCompareArrows size={16} />
                  <span>
                    {t("مقایسه محصولات", "Compare products")}
                    {shop.compare.length > 0 && ` (${shop.compare.length})`}
                  </span>
                </Link>
                <Link to="/account" onClick={() => setMenu(false)}>
                  <User size={16} />
                  <span>{t("حساب کاربری و پیگیری", "Account & tracking")}</span>
                </Link>
              </div>
            </div>

            <div className="mega-menu-brands">
              <span className="mega-brands-label">{t("برندهای برتر:", "Top brands:")}</span>
              {megaBrands.map((b) => (
                <Link
                  key={b}
                  to="/shop"
                  search={{ brand: b }}
                  dir="ltr"
                  className="mega-brand-pill"
                  onClick={() => setMenu(false)}
                >
                  {b}
                </Link>
              ))}
            </div>
          </div>
        )}
      </header>

      <div className="scroll-progress-track" aria-hidden="true">
        <div className="scroll-progress-bar" style={{ transform: `scaleX(${scrollProgress})` }} />
      </div>

      <button
        type="button"
        className={`back-to-top ${showTop ? "visible" : ""}`}
        aria-label={t("بازگشت به بالا", "Back to top")}
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      >
        <ArrowUp size={18} />
      </button>

      {ready && (
        <span data-testid="store-ready" className="sr-only">
          Ready
        </span>
      )}

      {children}

      <footer>
        <div className="container footer-grid">
          <div>
            <Link to="/" className="wordmark footer-wordmark" dir="ltr">
              <span className="brand-mark">N</span>NOVABEEN
            </Link>
            <p>
              {t(
                "دنیایی امن‌تر، با تکنولوژی هوشمندتر. مرجع تخصصی انتخاب و خرید تجهیزات نظارت تصویری و زیرساخت شبکه.",
                "A safer world with smarter technology. Your trusted destination for professional surveillance and networking infrastructure.",
              )}
            </p>
            <span className="footer-tag">SMART SECURITY. CONNECTED.</span>
          </div>

          <div>
            <h3>{t("دسترسی سریع", "Explore")}</h3>
            <Link to="/shop">{t("همه محصولات", "All products")}</Link>
            <Link to="/shop" search={{ category: "cameras" }}>
              {t("دوربین مداربسته", "Security cameras")}
            </Link>
            <Link to="/shop" search={{ category: "recorders" }}>
              {t("دستگاه ضبط", "Recorders")}
            </Link>
            <Link to="/shop" search={{ category: "networking" }}>
              {t("تجهیزات شبکه", "Networking")}
            </Link>
          </div>

          <div>
            <h3>{t("خدمات مشتریان", "Customer care")}</h3>
            <Link to="/contact">{t("مشاوره و تماس", "Guidance & contact")}</Link>
            <Link to="/compare">{t("مقایسه محصولات", "Compare products")}</Link>
            <Link to="/account">{t("حساب کاربری و پیگیری", "Account & tracking")}</Link>
            <button type="button" onClick={() => shop.setOpen(true)}>
              {t("سبد خرید من", "My shopping cart")}
            </button>
          </div>

          <div>
            <h3>{t("ضمانت و اصالت کالا", "Warranty & Authenticity")}</h3>
            <p>
              {t(
                "تمامی تجهیزات با ضمانت اصالت، مشاوره فنی پیش از خرید و پرداخت امن آنلاین ارائه می‌شوند.",
                "Every system is backed by authenticity assurance, pre-sales engineering consultation, and secure online checkout.",
              )}
            </p>
          </div>
        </div>

        <div className="container footer-bottom">
          <span>
            © {new Date().getFullYear()} NOVABEEN.{" "}
            {t("تمامی حقوق محفوظ است.", "All rights reserved.")}
          </span>
          <span>
            {t(
              "طراحی برای امنیت، ساخته‌شده برای اطمینان",
              "Designed for security. Built for confidence.",
            )}
          </span>
        </div>
      </footer>

      {shop.open && (
        <div className="drawer-overlay" onClick={() => shop.setOpen(false)}>
          <section
            className="cart-drawer"
            role="dialog"
            aria-modal="true"
            aria-label={t("سبد خرید", "Shopping cart")}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="drawer-heading">
              <h2>{t("سبد خرید شما", "Your shopping cart")}</h2>
              <button
                type="button"
                aria-label={t("بستن سبد خرید", "Close cart")}
                onClick={() => shop.setOpen(false)}
              >
                <X />
              </button>
            </div>

            {(shop.error || checkoutError) && (
              <p role="alert" className="error-message">
                {shop.error || checkoutError}
              </p>
            )}

            {!shop.cart?.lines.nodes.length ? (
              <div className="empty-cart">
                <ShoppingBag size={50} />
                <h3>{t("سبد خرید شما خالی است", "Your cart is empty")}</h3>
                <p>
                  {t(
                    "تجهیزات امنیتی مناسب خود را پیدا کنید.",
                    "Find the right security equipment for you.",
                  )}
                </p>
                <Link to="/shop" className="primary-button" onClick={() => shop.setOpen(false)}>
                  {t("مشاهده محصولات", "Explore products")}
                </Link>
              </div>
            ) : (
              <>
                <div className="cart-lines">
                  {shop.cart.lines.nodes.map((line) => (
                    <div className="cart-line" key={line.id}>
                      {line.merchandise.product.featuredImage && (
                        <Link
                          to="/product/$handle"
                          params={{ handle: line.merchandise.product.handle }}
                          onClick={() => shop.setOpen(false)}
                        >
                          <img
                            src={line.merchandise.product.featuredImage.url}
                            alt={line.merchandise.product.title}
                            width="80"
                            height="80"
                          />
                        </Link>
                      )}
                      <div className="cart-line-info">
                        <Link
                          to="/product/$handle"
                          params={{ handle: line.merchandise.product.handle }}
                          onClick={() => shop.setOpen(false)}
                        >
                          <h3>{line.merchandise.product.title}</h3>
                        </Link>
                        {line.merchandise.title !== "Default Title" && (
                          <span className="cart-line-variant">{line.merchandise.title}</span>
                        )}
                        <strong>
                          {money(
                            line.merchandise.price.amount,
                            line.merchandise.price.currencyCode,
                            en,
                          )}
                        </strong>
                        <div className="cart-line-controls">
                          <div className="quantity">
                            <button
                              type="button"
                              disabled={shop.busy}
                              aria-label={t("کاهش تعداد", "Decrease quantity")}
                              onClick={() => void shop.change(line.id, line.quantity - 1)}
                            >
                              <Minus size={15} />
                            </button>
                            <span>{line.quantity}</span>
                            <button
                              type="button"
                              disabled={shop.busy}
                              aria-label={t("افزایش تعداد", "Increase quantity")}
                              onClick={() => void shop.change(line.id, line.quantity + 1)}
                            >
                              <Plus size={15} />
                            </button>
                          </div>
                          <button
                            type="button"
                            className="cart-line-remove"
                            disabled={shop.busy}
                            aria-label={t("حذف محصول", "Remove item")}
                            onClick={() => void shop.change(line.id, 0)}
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="cart-total">
                  <div>
                    <span>{t("جمع محصولات", "Subtotal")}</span>
                    <strong>
                      {money(
                        shop.cart.cost.subtotalAmount.amount,
                        shop.cart.cost.subtotalAmount.currencyCode,
                        en,
                      )}
                    </strong>
                  </div>
                  <p>
                    {t(
                      "هزینه ارسال و مالیات در مرحله پرداخت مشخص می‌شود.",
                      "Shipping and taxes calculated at checkout.",
                    )}
                  </p>
                  <button
                    type="button"
                    disabled={shop.busy}
                    className="primary-button"
                    onClick={handleCheckout}
                  >
                    {t("ادامه به پرداخت امن", "Continue to secure checkout")}
                    <ArrowLeft size={18} />
                  </button>
                </div>
              </>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
