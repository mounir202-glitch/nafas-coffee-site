import { useEffect, useMemo, useState } from "react";
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import Logo from "./components/Logo";
import SmartImage from "./components/SmartImage";
import HeroMedia from "./components/HeroMedia";
import SectionVideo from "./components/SectionVideo";
import { CartIcon, CloseIcon, MinusIcon, PlusIcon } from "./components/Icons";
import { content, DELIVERY_LINK, WHATSAPP_TEL } from "./data/content";
import { imageSlots } from "./data/images";
import { menuCategories, menuItems } from "./data/menu";
import { useStoredState } from "./hooks/useStoredState";
import { formatPrice, getPickupSlots, isSlotOpen } from "./utils/format";
import { asset } from "./utils/asset";

const LANG_KEY = "nafas-lang";
const CART_KEY = "nafas-cart";

function uid() {
  return Math.random().toString(36).slice(2, 10);
}

function defaultOptions(item) {
  const opts = {};
  item.options.forEach((o) => {
    if (o.type === "choice") opts[o.id] = o.choices[0]?.id;
    if (o.type === "addon") opts[o.id] = false;
  });
  return opts;
}

function optionPrice(item, selected) {
  let extra = 0;
  item.options.forEach((o) => {
    if (o.type === "choice") {
      const choice = o.choices.find((c) => c.id === selected[o.id]);
      if (choice) extra += choice.price;
    }
    if (o.type === "addon" && selected[o.id]) extra += o.price;
  });
  return extra;
}

function optionSummary(item, selected, lang) {
  const parts = [];
  item.options.forEach((o) => {
    if (o.type === "choice") {
      const c = o.choices.find((x) => x.id === selected[o.id]);
      if (c) parts.push(`${o.label[lang]}: ${c.label[lang]}`);
    }
    if (o.type === "addon" && selected[o.id]) parts.push(o.label[lang]);
  });
  return parts;
}

function lineTotal(item, line) {
  return (item.price + optionPrice(item, line.options)) * line.qty;
}

const reveal = {
  hidden: { opacity: 0, y: 24 },
  show: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] },
  }),
};

export default function App() {
  const reduced = useReducedMotion();
  const [lang, setLang] = useStoredState(LANG_KEY, "en");
  const [cart, setCart] = useStoredState(CART_KEY, []);
  const [cartOpen, setCartOpen] = useState(false);
  const [mobileNav, setMobileNav] = useState(false);
  const [activeCategory, setActiveCategory] = useState("coffee");
  const [selectedOptions, setSelectedOptions] = useState(() =>
    Object.fromEntries(menuItems.map((i) => [i.id, defaultOptions(i)])),
  );
  const [addedId, setAddedId] = useState(null);
  const [lightbox, setLightbox] = useState(null);
  const [form, setForm] = useState({ name: "", phone: "", pickup: "", note: "" });
  const [formError, setFormError] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const [route, setRoute] = useState(window.location.hash);

  const t = content[lang];
  const dir = t.dir;
  const isPhotos = route === "#photos" && import.meta.env.DEV;

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
    document.title =
      lang === "ar"
        ? "نفس | قهوة مختصة في الدوحة"
        : "Nafas | Specialty Coffee in Doha";
  }, [lang, dir]);

  useEffect(() => {
    const onHash = () => setRoute(window.location.hash);
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("hashchange", onHash);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("hashchange", onHash);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  useEffect(() => {
    if (!cartOpen) return;
    const onKey = (e) => e.key === "Escape" && setCartOpen(false);
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [cartOpen]);

  const cartCount = cart.reduce((s, l) => s + l.qty, 0);
  const cartDetailed = useMemo(
    () =>
      cart
        .map((line) => {
          const item = menuItems.find((i) => i.id === line.itemId);
          if (!item) return null;
          const extra = optionPrice(item, line.options);
          return { ...line, item, unit: item.price + extra, total: lineTotal(item, line) };
        })
        .filter(Boolean),
    [cart],
  );
  const subtotal = cartDetailed.reduce((s, l) => s + l.total, 0);

  const [pickupSlots, setPickupSlots] = useState([]);
  const effectivePickup = form.pickup || pickupSlots[0]?.value || "";

  function openCart() {
    setPickupSlots(getPickupSlots(new Date(), lang));
    setCartOpen(true);
  }

  function addToCart(item) {
    const options = selectedOptions[item.id] || defaultOptions(item);
    const key = JSON.stringify({ itemId: item.id, options });
    setCart((prev) => {
      const found = prev.find((l) => JSON.stringify({ itemId: l.itemId, options: l.options }) === key);
      if (found) return prev.map((l) => (l.id === found.id ? { ...l, qty: l.qty + 1 } : l));
      return [...prev, { id: uid(), itemId: item.id, options, qty: 1 }];
    });
    setAddedId(item.id);
    window.setTimeout(() => setAddedId(null), 900);
  }

  function updateQty(id, delta) {
    setCart((prev) =>
      prev.flatMap((l) => {
        if (l.id !== id) return [l];
        const qty = l.qty + delta;
        return qty > 0 ? [{ ...l, qty }] : [];
      }),
    );
  }

  function sendWhatsApp(e) {
    e.preventDefault();
    setFormError("");
    if (!form.name.trim() || !form.phone.trim() || !effectivePickup) {
      setFormError(t.cart.missing);
      return;
    }
    if (!isSlotOpen(effectivePickup)) {
      setFormError(t.cart.closed);
      return;
    }
    if (!cartDetailed.length) return;
    const lines = cartDetailed.map((l) => {
      const opts = optionSummary(l.item, l.options, lang);
      const optText = opts.length ? ` (${opts.join(", ")})` : "";
      return `- ${l.qty} x ${l.item.name[lang]}${optText} — ${formatPrice(l.total, lang)}`;
    });
    const msg = [
      lang === "ar" ? "طلب جديد - نفس" : "New order - Nafas",
      "",
      ...lines,
      "",
      `${t.cart.subtotal}: ${formatPrice(subtotal, lang)}`,
      `${t.cart.name}: ${form.name.trim()}`,
      `${t.cart.phone}: ${form.phone.trim()}`,
      `${t.cart.pickup}: ${effectivePickup}`,
      form.note.trim() ? `${t.cart.noteLabel}: ${form.note.trim()}` : null,
      "",
      lang === "ar" ? "يرجى تأكيد الطلب." : "Please confirm the order.",
    ]
      .filter(Boolean)
      .join("\n");
    const url = `https://wa.me/${WHATSAPP_TEL.replace(/[^\d]/g, "")}?text=${encodeURIComponent(msg)}`;
    window.open(url, "_blank", "noopener,noreferrer");
  }

  const navLinks = [
    { href: "#about", label: t.nav.about },
    { href: "#menu", label: t.nav.menu },
    { href: "#space", label: t.nav.space },
    { href: "#visit", label: t.nav.visit },
  ];

  return (
    <MotionConfig reducedMotion="user">
      <div dir={dir} lang={lang} className="bg-cream text-espresso">
        <a href="#main" className="skip-link">
          {t.skip}
        </a>
        <Nav
          t={t}
          lang={lang}
          setLang={setLang}
          scrolled={scrolled}
          navLinks={navLinks}
          cartCount={cartCount}
          onCart={openCart}
          mobileNav={mobileNav}
          setMobileNav={setMobileNav}
        />
        <main id="main">
          {isPhotos ? (
            <PhotoCheck lang={lang} t={t} />
          ) : (
            <>
              <Hero t={t} reduced={reduced} />
              <About t={t} />
              <VideoBreak />
              <MenuSection
                t={t}
                lang={lang}
                activeCategory={activeCategory}
                setActiveCategory={setActiveCategory}
                selectedOptions={selectedOptions}
                setSelectedOptions={setSelectedOptions}
                addToCart={addToCart}
                addedId={addedId}
              />
              <Gallery t={t} lang={lang} setLightbox={setLightbox} />
              <Visit t={t} />
            </>
          )}
        </main>
        <Footer t={t} />
        <CartDrawer
          t={t}
          lang={lang}
          open={cartOpen}
          onClose={() => setCartOpen(false)}
          cartDetailed={cartDetailed}
          subtotal={subtotal}
          updateQty={updateQty}
          clear={() => setCart([])}
          form={{ ...form, pickup: effectivePickup }}
          setForm={setForm}
          pickupSlots={pickupSlots}
          sendWhatsApp={sendWhatsApp}
          formError={formError}
          deliveryLink={DELIVERY_LINK}
        />
        <AnimatePresence>
          {lightbox && <Lightbox item={lightbox} onClose={() => setLightbox(null)} t={t} lang={lang} />}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}

function Nav({ t, lang, setLang, scrolled, navLinks, cartCount, onCart, mobileNav, setMobileNav }) {
  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,backdrop-filter] duration-300 ${
        scrolled || mobileNav ? "border-b border-latte/50 bg-cream/92 backdrop-blur-md" : "bg-transparent"
      }`}
    >
      <nav className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 sm:px-8" aria-label="Main">
        <a href="#hero" className="shrink-0" aria-label="Nafas home">
          <Logo />
        </a>
        <div className="hidden items-center gap-7 md:flex">
          {navLinks.map((l) => (
            <a key={l.href} href={l.href} className="text-sm tracking-wide text-espresso/80 transition hover:text-espresso">
              {l.label}
            </a>
          ))}
        </div>
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={() => setLang(lang === "en" ? "ar" : "en")}
            className="inline-flex min-h-11 items-center rounded-full border border-latte/70 px-4 text-sm text-espresso transition hover:bg-oat"
          >
            {t.nav.language}
          </button>
          <button
            type="button"
            onClick={onCart}
            className="relative inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-latte/70 text-espresso transition hover:bg-oat"
            aria-label={t.nav.cart}
          >
            <CartIcon className="h-5 w-5" />
            <AnimatePresence>
              {cartCount > 0 && (
                <motion.span
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.5, opacity: 0 }}
                  className="absolute -end-1 -top-1 inline-flex min-w-5 items-center justify-center rounded-full bg-coffee px-1.5 py-0.5 text-[11px] leading-none text-cream"
                >
                  {cartCount}
                </motion.span>
              )}
            </AnimatePresence>
          </button>
          <button
            type="button"
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-latte/70 md:hidden"
            onClick={() => setMobileNav((v) => !v)}
            aria-expanded={mobileNav}
            aria-label="Menu"
          >
            <span className="flex flex-col gap-1.5">
              <span className={`h-px w-5 bg-espresso transition ${mobileNav ? "translate-y-[3.5px] rotate-45" : ""}`} />
              <span className={`h-px w-5 bg-espresso transition ${mobileNav ? "-translate-y-[3.5px] -rotate-45" : ""}`} />
            </span>
          </button>
        </div>
      </nav>
      <AnimatePresence>
        {mobileNav && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-t border-latte/40 bg-cream md:hidden"
          >
            <div className="flex flex-col px-5 py-4">
              {navLinks.map((l) => (
                <a
                  key={l.href}
                  href={l.href}
                  onClick={() => setMobileNav(false)}
                  className="py-3 text-base text-espresso/85"
                >
                  {l.label}
                </a>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

function Hero({ t, reduced }) {
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 500], [0, reduced ? 0 : 70]);
  return (
    <section id="hero" className="relative isolate min-h-[100svh] overflow-hidden pt-20 text-cream">
      <motion.div style={{ y }} className="absolute inset-0 -z-20">
        <HeroMedia reducedMotion={reduced} />
      </motion.div>
      <div className="mx-auto grid min-h-[calc(100svh-5rem)] max-w-7xl items-center px-5 py-16 sm:px-8 lg:grid-cols-[1fr_auto]">
        <div className="max-w-3xl">
          <motion.p variants={reveal} initial="hidden" animate="show" custom={0} className="mb-5 text-sm tracking-[0.22em] text-cream/75 uppercase">
            {t.hero.eyebrow}
          </motion.p>
          <motion.h1 variants={reveal} initial="hidden" animate="show" custom={1} className="font-display text-[clamp(3.4rem,9vw,7.5rem)] leading-[0.92] text-cream">
            {t.hero.title}
          </motion.h1>
          <motion.p variants={reveal} initial="hidden" animate="show" custom={2} className="mt-6 max-w-xl text-lg leading-relaxed text-cream/85 sm:text-xl">
            {t.hero.slogan}
          </motion.p>
          <motion.div variants={reveal} initial="hidden" animate="show" custom={3} className="mt-10 flex flex-wrap gap-3">
            <a href="#menu" className="inline-flex min-h-12 items-center justify-center rounded-full bg-cream px-7 text-sm font-medium text-espresso transition hover:bg-oat">
              {t.hero.order}
            </a>
            <a href="#menu" className="inline-flex min-h-12 items-center justify-center rounded-full border border-cream/45 px-7 text-sm font-medium text-cream transition hover:bg-cream/10">
              {t.hero.menu}
            </a>
          </motion.div>
          <motion.p variants={reveal} initial="hidden" animate="show" custom={4} className="mt-6 text-sm text-cream/70">
            {t.hero.note}
          </motion.p>
        </div>
        <div className="relative mt-12 hidden justify-center lg:mt-0 lg:flex">
          <motion.div
            aria-hidden="true"
            className="relative h-64 w-64 rounded-full border border-cream/35"
            animate={reduced ? {} : { scale: [1, 1.035, 1], opacity: [0.55, 0.85, 0.55] }}
            transition={reduced ? {} : { duration: 8, repeat: Infinity, ease: "easeInOut" }}
          >
            <div className="absolute inset-8 rounded-full border border-cream/20" />
            <div className="absolute inset-[4.5rem] rounded-full border border-cream/30" />
          </motion.div>
        </div>
      </div>
    </section>
  );
}

function VideoBreak() {
  return (
    <section className="px-5 py-16 sm:px-8 sm:py-20">
      <div className="mx-auto max-w-7xl">
        <SectionVideo
          src={asset("/images/video-menu.mp4")}
          poster={asset("/images/video-menu-poster.webp")}
          aspect="16 / 9"
          className="shadow-[0_30px_80px_-40px_rgba(43,31,24,0.45)]"
        />
      </div>
    </section>
  );
}

function About({ t }) {
  return (
    <section id="about" className="scroll-mt-24 px-5 py-20 sm:px-8 sm:py-28">
      <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
        <motion.div initial="hidden" whileInView="show" viewport={{ once: true, margin: "-80px" }} variants={reveal}>
          <p className="text-sm tracking-[0.2em] text-coffee uppercase">{t.about.label}</p>
          <h2 className="mt-4 font-display text-4xl leading-tight sm:text-5xl">{t.about.title}</h2>
          <p className="mt-8 max-w-xl text-base leading-8 text-espresso/78">{t.about.body}</p>
          <p className="mt-5 max-w-xl text-base leading-8 text-espresso/78">{t.about.detail}</p>
          <div className="mt-10 flex items-center gap-4 text-coffee/60" aria-hidden="true">
            <span className="h-px w-12 bg-latte" />
            <span className="h-2 w-2 rounded-full border border-latte" />
            <span className="h-px w-12 bg-latte" />
          </div>
        </motion.div>
        <div className="grid gap-4 sm:grid-cols-2">
          <motion.figure initial="hidden" whileInView="show" viewport={{ once: true }} variants={reveal} custom={0} className="space-y-3">
            <SmartImage slot="about-1" alt={t.about.caption1} className="rounded-[1.25rem]" />
            <figcaption className="text-sm text-espresso/60">{t.about.caption1}</figcaption>
          </motion.figure>
          <motion.figure initial="hidden" whileInView="show" viewport={{ once: true }} variants={reveal} custom={1} className="space-y-3 sm:mt-12">
            <SmartImage slot="about-2" alt={t.about.caption2} className="rounded-[1.25rem]" />
            <figcaption className="text-sm text-espresso/60">{t.about.caption2}</figcaption>
          </motion.figure>
        </div>
      </div>
    </section>
  );
}

function MenuSection({ t, lang, activeCategory, setActiveCategory, selectedOptions, setSelectedOptions, addToCart, addedId }) {
  const items = menuItems.filter((i) => i.category === activeCategory);
  return (
    <section id="menu" className="scroll-mt-24 bg-oat/35 px-5 py-20 sm:px-8 sm:py-28">
      <div className="mx-auto max-w-7xl">
        <motion.div initial="hidden" whileInView="show" viewport={{ once: true }} variants={reveal} className="max-w-2xl">
          <p className="text-sm tracking-[0.2em] text-coffee uppercase">{t.menu.label}</p>
          <h2 className="mt-4 font-display text-4xl leading-tight sm:text-5xl">{t.menu.title}</h2>
          <p className="mt-5 text-sm leading-7 text-espresso/65">{t.menu.note}</p>
        </motion.div>

        <div className="mt-10 flex flex-wrap gap-2" role="tablist" aria-label={t.menu.label}>
          {menuCategories.map((cat) => {
            const active = cat === activeCategory;
            return (
              <button
                key={cat}
                role="tab"
                aria-selected={active}
                onClick={() => setActiveCategory(cat)}
                className={`relative min-h-11 rounded-full px-5 text-sm transition ${
                  active ? "text-cream" : "border border-latte/70 text-espresso/80 hover:bg-cream"
                }`}
              >
                {active && <motion.span layoutId="tab-pill" className="absolute inset-0 rounded-full bg-coffee" />}
                <span className="relative z-10">{t.menu.categories[cat]}</span>
              </button>
            );
          })}
        </div>

        <motion.div layout className="mt-10 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          <AnimatePresence mode="popLayout">
            {items.map((item) => (
              <motion.article
                layout
                key={item.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                className="flex flex-col rounded-[1.25rem] border border-latte/45 bg-cream/80 p-4"
              >
                <SmartImage slot={item.image} alt={item.name[lang]} className="rounded-[1rem]" sizes="(min-width:1280px) 25vw, (min-width:640px) 50vw, 100vw" />
                <div className="mt-4 flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-base font-medium text-espresso">{item.name[lang]}</h3>
                    <p className="mt-1 text-sm leading-6 text-espresso/65">{item.description[lang]}</p>
                  </div>
                  <div className="shrink-0 text-end">
                    <div className="text-sm font-medium text-coffee">{formatPrice(item.price, lang)}</div>
                    <div className="text-[11px] text-espresso/45">{item.priceLabel}</div>
                  </div>
                </div>
                {item.options.length > 0 && (
                  <div className="mt-4 space-y-3 border-t border-latte/35 pt-4">
                    {item.options.map((opt) => (
                      <div key={opt.id}>
                        <div className="mb-1.5 text-xs tracking-wide text-espresso/55 uppercase">{opt.label[lang]}</div>
                        {opt.type === "choice" ? (
                          <div className="flex flex-wrap gap-2">
                            {opt.choices.map((c) => {
                              const active = selectedOptions[item.id]?.[opt.id] === c.id;
                              return (
                                <button
                                  key={c.id}
                                  type="button"
                                  onClick={() =>
                                    setSelectedOptions((s) => ({ ...s, [item.id]: { ...s[item.id], [opt.id]: c.id } }))
                                  }
                                  className={`min-h-10 rounded-full px-3 text-xs transition ${
                                    active ? "bg-espresso text-cream" : "border border-latte/60 text-espresso/75 hover:bg-oat"
                                  }`}
                                >
                                  {c.label[lang]}{c.price ? ` +${formatPrice(c.price, lang)}` : ""}
                                </button>
                              );
                            })}
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() =>
                              setSelectedOptions((s) => ({ ...s, [item.id]: { ...s[item.id], [opt.id]: !s[item.id]?.[opt.id] } }))
                            }
                            className={`min-h-10 rounded-full px-3 text-xs transition ${
                              selectedOptions[item.id]?.[opt.id] ? "bg-espresso text-cream" : "border border-latte/60 text-espresso/75 hover:bg-oat"
                            }`}
                          >
                            {opt.label[lang]} +{formatPrice(opt.price, lang)}
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
                <div className="mt-5 flex items-center justify-between gap-3 pt-2">
                  <p className="text-[11px] leading-5 text-espresso/45">{t.menu.allergen}</p>
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.97 }}
                    onClick={() => addToCart(item)}
                    className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-full bg-coffee px-5 text-sm text-cream transition hover:bg-espresso"
                  >
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.span
                        key={addedId === item.id ? "added" : "add"}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.18 }}
                      >
                        {addedId === item.id ? t.menu.added : t.menu.add}
                      </motion.span>
                    </AnimatePresence>
                  </motion.button>
                </div>
              </motion.article>
            ))}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}

function Gallery({ t, lang, setLightbox }) {
  const gallery = imageSlots.filter((s) => s.key.startsWith("galerie-"));
  return (
    <section id="space" className="scroll-mt-24 px-5 py-20 sm:px-8 sm:py-28">
      <div className="mx-auto max-w-7xl">
        <motion.div initial="hidden" whileInView="show" viewport={{ once: true }} variants={reveal}>
          <p className="text-sm tracking-[0.2em] text-coffee uppercase">{t.gallery.label}</p>
          <h2 className="mt-4 font-display text-4xl leading-tight sm:text-5xl">{t.gallery.title}</h2>
        </motion.div>
        <div className="mt-10 columns-1 gap-4 sm:columns-2 lg:columns-3">
          {gallery.map((img, i) => (
            <motion.button
              key={img.key}
              type="button"
              initial="hidden"
              whileInView="show"
              viewport={{ once: true }}
              variants={reveal}
              custom={i * 0.3}
              onClick={() => setLightbox(img)}
              className="group mb-4 block w-full overflow-hidden rounded-[1.25rem] text-start"
              aria-label={img.label[lang]}
            >
              <motion.div layoutId={img.key} whileHover={{ scale: 1.015 }} transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}>
                <SmartImage slot={img.key} alt={img.label[lang]} className="rounded-[1.25rem]" />
              </motion.div>
            </motion.button>
          ))}
        </div>
      </div>
    </section>
  );
}

function Lightbox({ item, onClose, t, lang }) {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[70] flex items-center justify-center bg-ink/75 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.96 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="relative w-full max-w-5xl overflow-hidden rounded-[1.25rem] bg-cream"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute end-3 top-3 z-10 inline-flex min-h-11 min-w-11 items-center justify-center rounded-full bg-cream/90 text-espresso"
          aria-label={t.gallery.close}
        >
          <CloseIcon className="h-5 w-5" />
        </button>
        <motion.div layoutId={item.key}>
          <SmartImage slot={item.key} alt={item.label[lang]} eager className="max-h-[80svh] w-full" fit="contain" />
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

function Visit({ t }) {
  return (
    <section id="visit" className="scroll-mt-24 bg-oat/30 px-5 py-20 sm:px-8 sm:py-28">
      <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[0.95fr_1.05fr]">
        <motion.div initial="hidden" whileInView="show" viewport={{ once: true }} variants={reveal}>
          <p className="text-sm tracking-[0.2em] text-coffee uppercase">{t.visit.label}</p>
          <h2 className="mt-4 font-display text-4xl leading-tight sm:text-5xl">{t.visit.title}</h2>

          <div className="mt-10 space-y-8">
            <div>
              <h3 className="text-sm tracking-wide text-espresso/55 uppercase">{t.visit.addressLabel}</h3>
              <p className="mt-2 text-base leading-7">{t.visit.address}</p>
            </div>
            <div>
              <h3 className="text-sm tracking-wide text-espresso/55 uppercase">{t.visit.hoursLabel}</h3>
              <div className="mt-3 space-y-2">
                {t.visit.hours.map((h) => (
                  <div key={h.day} className="flex items-baseline justify-between gap-4 border-b border-latte/35 py-2 text-sm">
                    <span className="text-espresso/80">{h.day}</span>
                    <span className="text-end text-espresso/65">{h.time}</span>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <h3 className="text-sm tracking-wide text-espresso/55 uppercase">{t.visit.contactLabel}</h3>
              <div className="mt-3 flex flex-col gap-2 text-sm">
                <a href={`tel:${WHATSAPP_TEL.replace(/[^\d+]/g, "")}`} className="hover:text-coffee">{t.visit.phone}</a>
                <a href={`https://wa.me/${WHATSAPP_TEL.replace(/[^\d]/g, "")}`} target="_blank" rel="noreferrer" className="hover:text-coffee">{t.visit.whatsapp}</a>
                <a href="https://instagram.com/[A_REMPLACER]" target="_blank" rel="noreferrer" className="hover:text-coffee">{t.visit.instagram} · [À REMPLACER]</a>
                <a href="https://tiktok.com/@[A_REMPLACER]" target="_blank" rel="noreferrer" className="hover:text-coffee">{t.visit.tiktok} · [À REMPLACER]</a>
              </div>
            </div>
          </div>
        </motion.div>
        <motion.div initial="hidden" whileInView="show" viewport={{ once: true }} variants={reveal} custom={1} className="overflow-hidden rounded-[1.25rem] border border-latte/45 bg-cream">
          <iframe
            title={t.visit.mapTitle}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            src="https://www.openstreetmap.org/export/embed.html?bbox=51.50%2C25.26%2C51.56%2C25.32&layer=mapnik&marker=25.2854%2C51.5310"
            className="h-[420px] w-full grayscale-[0.2]"
          />
          <div className="border-t border-latte/40 px-4 py-3 text-xs text-espresso/55">
            {t.visit.address}
          </div>
        </motion.div>
      </div>
    </section>
  );
}

function CartDrawer({ t, lang, open, onClose, cartDetailed, subtotal, updateQty, clear, form, setForm, pickupSlots, sendWhatsApp, formError, deliveryLink }) {
  const side = lang === "ar" ? "left" : "right";
  const from = side === "right" ? "100%" : "-100%";
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.button
            type="button"
            aria-label={t.cart.close}
            className="fixed inset-0 z-[60] bg-ink/35"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label={t.cart.title}
            initial={{ x: from }}
            animate={{ x: 0 }}
            exit={{ x: from }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className={`fixed top-0 ${side === "right" ? "right-0" : "left-0"} z-[61] flex h-full w-full max-w-[28rem] flex-col border-latte/40 bg-cream shadow-2xl ${side === "right" ? "border-s" : "border-e"}`}
          >
            <div className="flex items-center justify-between border-b border-latte/40 px-5 py-5">
              <h2 className="font-display text-3xl">{t.cart.title}</h2>
              <button type="button" onClick={onClose} className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-latte/60" aria-label={t.cart.close}>
                <CloseIcon className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-5">
              {cartDetailed.length === 0 ? (
                <div className="flex flex-col items-start gap-4 py-10 text-espresso/70">
                  <p>{t.cart.empty}</p>
                  <a href="#menu" onClick={onClose} className="inline-flex min-h-11 items-center rounded-full bg-coffee px-5 text-sm text-cream">
                    {t.cart.emptyCta}
                  </a>
                </div>
              ) : (
                <div className="space-y-4">
                  <AnimatePresence initial={false}>
                    {cartDetailed.map((line) => (
                      <motion.div
                        key={line.id}
                        layout
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="border-b border-latte/35 pb-4"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <div className="text-sm font-medium">{line.item.name[lang]}</div>
                            <div className="mt-1 text-xs leading-5 text-espresso/60">
                              {optionSummary(line.item, line.options, lang).join(" · ")}
                            </div>
                          </div>
                          <div className="text-sm text-coffee">{formatPrice(line.total, lang)}</div>
                        </div>
                        <div className="mt-3 flex items-center gap-2">
                          <button type="button" onClick={() => updateQty(line.id, -1)} className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-full border border-latte/60" aria-label={t.cart.remove}>
                            <MinusIcon className="h-4 w-4" />
                          </button>
                          <span className="min-w-6 text-center text-sm" aria-label={t.cart.qty}>{line.qty}</span>
                          <button type="button" onClick={() => updateQty(line.id, 1)} className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-full border border-latte/60" aria-label="Add">
                            <PlusIcon className="h-4 w-4" />
                          </button>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                  <button type="button" onClick={clear} className="text-sm text-espresso/55 underline decoration-latte underline-offset-4 hover:text-espresso">
                    {t.cart.clear}
                  </button>
                </div>
              )}

              <form id="cart-form" onSubmit={sendWhatsApp} className="mt-8 space-y-4">
                <Field label={t.cart.name}>
                  <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full rounded-xl border border-latte/60 bg-cream px-4 py-3 text-sm outline-none focus:border-coffee" autoComplete="name" />
                </Field>
                <Field label={t.cart.phone}>
                  <input required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full rounded-xl border border-latte/60 bg-cream px-4 py-3 text-sm outline-none focus:border-coffee" autoComplete="tel" inputMode="tel" />
                </Field>
                <Field label={t.cart.pickup} hint={t.cart.pickupHint}>
                  <select required value={form.pickup} onChange={(e) => setForm({ ...form, pickup: e.target.value })} className="w-full rounded-xl border border-latte/60 bg-cream px-4 py-3 text-sm outline-none focus:border-coffee">
                    {pickupSlots.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                  </select>
                </Field>
                <Field label={t.cart.noteLabel}>
                  <textarea value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} rows={2} className="w-full rounded-xl border border-latte/60 bg-cream px-4 py-3 text-sm outline-none focus:border-coffee" />
                </Field>
                {formError && <p role="alert" className="text-sm text-danger">{formError}</p>}
              </form>
            </div>

            <div className="border-t border-latte/40 px-5 py-5">
              <div className="flex items-center justify-between text-sm">
                <span className="text-espresso/70">{t.cart.subtotal}</span>
                <span className="font-medium text-coffee">{formatPrice(subtotal, lang)}</span>
              </div>
              <p className="mt-2 text-xs leading-5 text-espresso/55">{t.cart.note}</p>
              <button type="submit" form="cart-form" disabled={!cartDetailed.length} className="mt-4 inline-flex min-h-12 w-full items-center justify-center rounded-full bg-coffee px-6 text-sm font-medium text-cream transition hover:bg-espresso disabled:cursor-not-allowed disabled:opacity-40">
                {t.cart.send}
              </button>
              {deliveryLink ? (
                <a href={deliveryLink} target="_blank" rel="noreferrer" className="mt-3 inline-flex min-h-11 w-full items-center justify-center rounded-full border border-latte/70 px-6 text-sm text-espresso hover:bg-oat">
                  {t.cart.delivery}
                </a>
              ) : null}
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

function Field({ label, hint, children }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm text-espresso/75">{label}</span>
      {children}
      {hint && <span className="mt-1.5 block text-xs leading-5 text-espresso/50">{hint}</span>}
    </label>
  );
}

function Footer({ t }) {
  return (
    <footer className="bg-ink px-5 py-14 text-cream sm:px-8">
      <div className="mx-auto flex max-w-7xl flex-col gap-10 border-b border-cream/15 pb-10 md:flex-row md:items-end md:justify-between">
        <div>
          <Logo dark />
          <p className="mt-5 max-w-sm text-sm leading-7 text-cream/65">{t.footer.note}</p>
        </div>
        <div className="grid gap-8 text-sm text-cream/70 sm:grid-cols-2">
          <div className="space-y-2">
            <a href="#about" className="block hover:text-cream">{t.nav.about}</a>
            <a href="#menu" className="block hover:text-cream">{t.nav.menu}</a>
            <a href="#visit" className="block hover:text-cream">{t.nav.visit}</a>
          </div>
          <div className="space-y-2">
            {t.visit.hours.slice(0, 2).map((h) => (
              <div key={h.day}><span className="text-cream/45">{h.day}: </span>{h.time}</div>
            ))}
          </div>
        </div>
      </div>
      <div className="mx-auto flex max-w-7xl flex-col gap-2 pt-6 text-xs text-cream/45 sm:flex-row sm:justify-between">
        <span>{t.footer.rights}</span>
        <span lang="en">Nafas · Doha, Qatar</span>
      </div>
    </footer>
  );
}

function PhotoCheck({ lang, t }) {
  const [present, setPresent] = useState({});
  useEffect(() => {
    let alive = true;
    const check = async (s) => {
      const candidates = s.type === "video"
        ? [asset(`/images/${s.file.replace(/\.(mp4|webm)$/i, "")}.mp4`), asset(`/images/${s.file.replace(/\.(mp4|webm)$/i, "")}.webm`)]
        : [asset(`/images/${s.file.replace(/\.(webp|jpg|png)$/i, "")}.webp`), asset(`/images/${s.file.replace(/\.(jpg|png)$/i, "")}.jpg`), asset(`/images/${s.file.replace(/\.(jpg|png)$/i, "")}.png`)];
      for (const src of candidates) {
        try {
          const res = await fetch(src, { method: "HEAD" });
          if (res.ok) { if (alive) setPresent((p) => ({ ...p, [s.key]: src })); return; }
        } catch {}
      }
      if (alive) setPresent((p) => ({ ...p, [s.key]: false }));
    };
    imageSlots.forEach(check);
    return () => { alive = false; };
  }, []);
  const count = Object.values(present).filter(Boolean).length;
  return (
    <section className="px-5 pt-32 pb-20 sm:px-8">
      <div className="mx-auto max-w-7xl">
        <p className="text-sm tracking-[0.2em] text-coffee uppercase">{t.photos.devOnly}</p>
        <h1 className="mt-4 font-display text-5xl">{t.photos.title}</h1>
        <p className="mt-4 text-sm text-espresso/65">{count} / {imageSlots.length}</p>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {imageSlots.map((s) => (
            <div key={s.key} className="rounded-[1.25rem] border border-latte/45 bg-cream p-4">
              {s.type === "video" ? (
                <div className="overflow-hidden rounded-[1rem] bg-oat" style={{ aspectRatio: s.ratio.replace("/", " / ") }}>
                  {present[s.key] ? (
                    <video src={present[s.key]} controls muted playsInline preload="metadata" className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full items-center justify-center text-sm text-espresso/55">Missing video</div>
                  )}
                </div>
              ) : (
                <SmartImage slot={s.key} alt={s.label[lang]} />
              )}
              <div className="mt-3 flex items-center justify-between gap-3 text-sm">
                <span>{s.label[lang]}</span>
                <span className={present[s.key] ? "text-coffee" : "text-danger"}>{present[s.key] ? "OK" : "Missing"}</span>
              </div>
              <div dir="ltr" className="mt-1 font-mono text-[11px] text-espresso/55">{s.file}{s.note ? ` · ${s.note}` : ` · ${s.ratio} · ${s.width}px`}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}