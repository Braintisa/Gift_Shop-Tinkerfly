import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { Menu, X, ChevronDown, MessageCircle, ArrowUpRight } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useSiteSettings } from "@/hooks/useSiteSettings";
import { WHATSAPP_NUMBER, type Category } from "@/lib/constants";
import { CollectionPhoto, CollectionsPanel } from "./CollectionsPanel";
import collectionStyles from "./CollectionsPanel.module.css";

const staticLinks = [
  { label: "Home", href: "#hero" },
  { label: "How to Order", href: "#how-to-order" },
  { label: "About Us", href: "#about-us" },
  { label: "Contact", href: "#contact" },
];

const sectionSelector = ["#collections", ...staticLinks.map((link) => link.href)].join(", ");

const Header = ({ catalog: isCatalogPage = false, showCollectionIndex = false }: {
  catalog?: boolean;
  showCollectionIndex?: boolean;
} = {}) => {
  const [scrolled, setScrolled] = useState(false);
  const defaultSection = isCatalogPage ? "#collections" : "#hero";
  const [activeSection, setActiveSection] = useState(defaultSection);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [desktopCollectionsOpen, setDesktopCollectionsOpen] = useState(false);
  const [mobileCollectionsOpen, setMobileCollectionsOpen] = useState(false);
  const desktopNavRef = useRef<HTMLElement>(null);
  const collectionsTrigger = useRef<HTMLButtonElement>(null);
  const reduceMotion = useReducedMotion() ?? false;
  const { data: settings } = useSiteSettings();

  // Same source as the landing page (`/api/catalog`) so the Collections menu matches each section.
  const { data: catalog = [], isPending: isCatalogLoading, isError: catalogFailed } = useQuery({
    queryKey: ["public-categories"],
    staleTime: 30_000,
    enabled: !isCatalogPage || desktopCollectionsOpen || mobileCollectionsOpen,
    queryFn: async (): Promise<Category[]> => {
      const res = await fetch("/api/catalog");
      if (!res.ok) throw new Error("Couldn’t load collections");
      return res.json();
    },
  });
  const categories = catalog.map(({ id, name, products, href }) => ({
    id,
    name,
    href,
    image: products.find((product) => typeof product.image === "string" && product.image)?.image ?? "",
  }));

  const whatsappDirect = `https://wa.me/${settings?.whatsapp_number?.replace(/\D/g, "") || WHATSAPP_NUMBER}`;
  const homeHref = isCatalogPage ? "/" : "#hero";
  const sectionHref = (href: string) => isCatalogPage && href !== "#contact" ? `/${href}` : href;

  useEffect(() => {
    const sections = Array.from(document.querySelectorAll<HTMLElement>(isCatalogPage ? "#contact" : sectionSelector));
    let frame: number | undefined;

    const update = () => {
      frame = undefined;
      setScrolled(window.scrollY > 20);

      const readingLine = Math.min(144, window.innerHeight * 0.28);
      let current = defaultSection;
      for (const section of sections) {
        const bounds = section.getBoundingClientRect();
        if (bounds.top > readingLine) break;
        if (bounds.height > 0) current = `#${section.id}`;
      }
      setActiveSection(current);
    };

    const scheduleUpdate = () => {
      if (frame === undefined) frame = window.requestAnimationFrame(update);
    };

    const observer = new ResizeObserver(scheduleUpdate);
    sections.forEach((section) => observer.observe(section));
    observer.observe(document.body);
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);
    scheduleUpdate();

    return () => {
      if (frame !== undefined) window.cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
    };
  }, [defaultSection, isCatalogPage]);

  useEffect(() => {
    if (!desktopCollectionsOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      if (event.target instanceof Node && !desktopNavRef.current?.contains(event.target)) {
        setDesktopCollectionsOpen(false);
      }
    };
    const onEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setDesktopCollectionsOpen(false);
      collectionsTrigger.current?.focus();
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onEscape);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onEscape);
    };
  }, [desktopCollectionsOpen]);

  const scrollToCategory = (name: string) => {
    setDesktopCollectionsOpen(false);
    setMobileCollectionsOpen(false);
    setMobileOpen(false);
    const el = document.getElementById(`category-${name.replace(/\s+/g, "-").toLowerCase()}`);
    if (el) {
      el.focus({ preventScroll: true });
      el.scrollIntoView({ behavior: reduceMotion ? "instant" : "smooth", block: "start" });
    }
  };

  const currentLocation = (href: string): "location" | undefined => (activeSection === href ? "location" : undefined);

  const renderIndicator = (href: string) => {
    if (activeSection !== href) return null;
    return (
      <motion.span
        aria-hidden="true"
        className="storefront-menu-indicator"
        layoutId={reduceMotion ? undefined : "storefront-active-section"}
        transition={reduceMotion ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 36 }}
      />
    );
  };

  return (
    <motion.header
      layoutRoot
      className={`storefront-header fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled ? "glass-header py-3" : "bg-transparent py-5"
      }`}
    >
      <div className="container mx-auto flex items-center justify-between gap-4 px-4">
        <a href={homeHref} className="flex shrink-0 items-center">
          <img src="/logo.png" alt="Tinkerfly" className="h-12 w-auto rounded-lg" />
        </a>

        <nav
          ref={desktopNavRef}
          aria-label="Main navigation"
          className="storefront-menu relative hidden items-center gap-0.5 rounded-full p-1 font-display md:flex"
          onBlur={(event) => {
            if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setDesktopCollectionsOpen(false);
          }}
        >
          <a href={homeHref} onClick={() => setDesktopCollectionsOpen(false)} aria-current={currentLocation("#hero")} className="storefront-menu-item">
            {renderIndicator("#hero")}
            Home
          </a>

          {/* Collections Dropdown */}
          <div>
            <button
              ref={collectionsTrigger}
              type="button"
              aria-current={currentLocation("#collections")}
              aria-expanded={desktopCollectionsOpen}
              aria-controls={desktopCollectionsOpen ? "desktop-collections" : undefined}
              onClick={() => setDesktopCollectionsOpen((open) => !open)}
              className="storefront-menu-item"
            >
              {renderIndicator("#collections")}
              Collections <ChevronDown size={14} className={`transition-transform duration-200 ${desktopCollectionsOpen ? "rotate-180" : ""}`} />
            </button>
            <AnimatePresence>
              {desktopCollectionsOpen && (
                <CollectionsPanel categories={categories} loading={isCatalogLoading} failed={catalogFailed} reduceMotion={reduceMotion} showCollectionIndex={showCollectionIndex} onSelect={scrollToCategory} onNavigate={() => setDesktopCollectionsOpen(false)} />
              )}
            </AnimatePresence>
          </div>

          {staticLinks.slice(1).map((link) => (
            <a key={link.href} href={sectionHref(link.href)} onClick={() => setDesktopCollectionsOpen(false)} aria-current={currentLocation(link.href)} className="storefront-menu-item">
              {renderIndicator(link.href)}
              {link.label}
            </a>
          ))}
        </nav>

        <a href={whatsappDirect} target="_blank" rel="noopener noreferrer" className="btn-whatsapp hidden shrink-0 whitespace-nowrap px-4 py-2.5 font-body text-sm md:inline-flex lg:px-6">
          <MessageCircle size={16} aria-hidden="true" /> Order on WhatsApp
        </a>

        <button 
          type="button"
          aria-label={mobileOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={mobileOpen}
          onClick={() => {
            setMobileOpen(!mobileOpen);
            setMobileCollectionsOpen(false); // Reset mobile collections when closing menu
          }} 
          className="md:hidden p-2 text-foreground"
        >
          {mobileOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.2 }}
            className="md:hidden bg-background/95 backdrop-blur-xl border-b border-border"
          >
            <nav aria-label="Main navigation" className="storefront-menu storefront-menu-mobile mx-4 mt-4 flex flex-col gap-1 rounded-2xl p-2 font-display font-medium">
              <a href={homeHref} aria-current={currentLocation("#hero")} onClick={() => setMobileOpen(false)} className="py-3 px-4 text-foreground/80 hover:text-primary hover:bg-secondary rounded-btn transition-colors">
                Home
              </a>
              <div>
                <button
                  type="button"
                  aria-current={currentLocation("#collections")}
                  aria-expanded={mobileCollectionsOpen}
                  onClick={() => setMobileCollectionsOpen(!mobileCollectionsOpen)}
                  className="w-full py-3 px-4 text-foreground/80 hover:text-primary hover:bg-secondary rounded-btn transition-colors flex items-center justify-between"
                >
                  Collections <ChevronDown size={14} className={`transition-transform ${mobileCollectionsOpen ? "rotate-180" : ""}`} />
                </button>
                <AnimatePresence>
                  {mobileCollectionsOpen && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: reduceMotion ? 0 : 0.2 }}
                      className={collectionStyles.mobileList}
                    >
                      {showCollectionIndex && (
                        <a href="/collections" onClick={() => setMobileOpen(false)} className={collectionStyles.indexLink}>
                          View all collections <ArrowUpRight size={15} aria-hidden="true" />
                        </a>
                      )}
                      {categories.map((cat) => {
                        const Option = cat.href ? "a" : "button";
                        return (
                          <Option
                            href={cat.href}
                            type={cat.href ? undefined : "button"}
                            key={cat.id}
                            onClick={() => cat.href ? setMobileOpen(false) : scrollToCategory(cat.name)}
                            className={collectionStyles.mobileOption}
                          >
                            <CollectionPhoto image={cat.image} className={collectionStyles.thumb} />
                            {cat.name}
                            <ArrowUpRight size={14} aria-hidden="true" />
                          </Option>
                        );
                      })}
                      {categories.length === 0 && (
                        <p className={collectionStyles.empty} role="status">
                          {isCatalogLoading ? "Loading collections…" : catalogFailed ? "Couldn’t load collections." : "No collections available."}
                        </p>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
              {staticLinks.slice(1).map((link) => (
                <a key={link.href} href={sectionHref(link.href)} aria-current={currentLocation(link.href)} onClick={() => setMobileOpen(false)} className="py-3 px-4 text-foreground/80 hover:text-primary hover:bg-secondary rounded-btn transition-colors">
                  {link.label}
                </a>
              ))}
            </nav>
            <div className="mt-4 px-4 pb-4">
              <a href={whatsappDirect} target="_blank" rel="noopener noreferrer" className="btn-whatsapp w-full py-3 font-body text-sm">
                <MessageCircle size={16} aria-hidden="true" /> Order on WhatsApp
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
};

export default Header;
