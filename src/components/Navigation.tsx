import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { Menu, X, Home, User, Code, FolderKanban, Mail } from "lucide-react";
import { useTranslation } from "react-i18next";
import ThemeToggle from "./ThemeToggle";
import LanguageToggle from "./LanguageToggle";
import { useModal } from "../contexts/ModalContext";

// 🔥 Cache para elementos das seções
const sectionElements = new Map();

const Navigation = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("#inicio");
  const [scrollProgress, setScrollProgress] = useState(0);
  const { t } = useTranslation();
  const { isCoursesModalOpen } = useModal();

  // 🔥 Refs para evitar rerenders desnecessários
  const scrollProgressRef = useRef(0);
  const activeSectionRef = useRef("#inicio");
  const rafIdRef = useRef<number>();

  // 🔥 Pré-cache das seções uma vez
  useEffect(() => {
    const sections = ["#inicio", "#sobre", "#habilidades", "#projects", "#contato"];
    sections.forEach(section => {
      const element = document.querySelector(section);
      if (element) {
        sectionElements.set(section, element);
      }
    });
  }, []);

  // 🔥 Scroll handler SUPER otimizado
  const handleScroll = useCallback(() => {
    if (rafIdRef.current) {
      return;
    }

    rafIdRef.current = requestAnimationFrame(() => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      
      // 🔥 Progresso - cálculo ultra leve
      const newProgress = Math.min(100, (scrollTop / docHeight) * 100);
      
      // 🔥 Só atualiza estado se mudou significativamente
      if (Math.abs(newProgress - scrollProgressRef.current) > 0.5) {
        scrollProgressRef.current = newProgress;
        setScrollProgress(newProgress);
      }

      // 🔥 Scroll detection mais simples
      const scrolled = scrollTop > 20;
      setIsScrolled(scrolled);

      // 🔥 Detecção de seção ativa MUITO mais eficiente
      const scrollPosition = scrollTop + 100;
      let newActiveSection = activeSectionRef.current;

      // Ordem das seções na página
      const sections = ["#inicio", "#sobre", "#habilidades", "#projects", "#contato"];
      
      for (let i = sections.length - 1; i >= 0; i--) {
        const section = sections[i];
        const element = sectionElements.get(section);
        
        if (element) {
          const rect = element.getBoundingClientRect();
          const offsetTop = rect.top + window.scrollY;
          
          if (scrollPosition >= offsetTop) {
            newActiveSection = section;
            break;
          }
        }
      }

      // 🔥 Só atualiza se mudou de seção
      if (newActiveSection !== activeSectionRef.current) {
        activeSectionRef.current = newActiveSection;
        setActiveSection(newActiveSection);
      }

      rafIdRef.current = undefined;
    });
  }, []);

  useEffect(() => {
    const scrollHandler = () => handleScroll();
    
    window.addEventListener("scroll", scrollHandler, { passive: true });
    
    return () => {
      window.removeEventListener("scroll", scrollHandler);
      if (rafIdRef.current) {
        cancelAnimationFrame(rafIdRef.current);
      }
    };
  }, [handleScroll]);

  const navItems = useMemo(
    () => [
      { name: t("nav.home"), href: "#inicio", icon: Home },
      { name: t("nav.about"), href: "#sobre", icon: User },
      { name: t("nav.projects"), href: "#projects", icon: FolderKanban },
      { name: t("nav.skills"), href: "#habilidades", icon: Code },
      { name: t("nav.contact"), href: "#contato", icon: Mail },
    ],
    [t]
  );

  const scrollToSection = useCallback((href: string) => {
    const element = sectionElements.get(href);
    if (element) {
      element.scrollIntoView({ 
        behavior: "smooth", 
        block: "start" 
      });
    }
    setIsMobileMenuOpen(false);
    activeSectionRef.current = href;
    setActiveSection(href);
  }, []);

  if (isCoursesModalOpen) return null;

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-[9999] transition-all duration-300 ${
        isScrolled
          ? "backdrop-blur-lg bg-white/70 dark:bg-slate-900/70 shadow-md"
          : "bg-transparent"
      }`}
    >
      {/* 🔥 BARRA DE PROGRESSO MEGA OTIMIZADA */}
      <div className="absolute bottom-0 left-0 w-full h-[2px] bg-transparent overflow-hidden">
        <div
          className="h-[2px] bg-gradient-to-r from-amber-500 to-orange-500 rounded-full transition-all duration-100 ease-linear will-change-transform"
          style={{ 
            width: `${scrollProgress}%`,
            transform: 'translateZ(0)' // 🔥 Força aceleração GPU
          }}
        />
      </div>

      <div className="container-custom relative">
        <div className="flex items-center justify-between h-14 lg:h-16">
          {/* Logo */}
          <button
            onClick={() => scrollToSection("#inicio")}
            className="flex items-center gap-2 group"
          >
            <div className="w-2 h-2 bg-gradient-to-r from-amber-500 to-orange-500 rounded-full animate-pulse" />
            <span className="text-gray-900 dark:text-white font-semibold text-base lg:text-lg tracking-tight">
              Pablo<span className="text-amber-600">G.dev</span>
            </span>
          </button>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center gap-6">
            <div className="flex items-center gap-1 rounded-2xl px-2 py-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeSection === item.href;

                return (
                  <button
                    key={item.name}
                    onClick={() => scrollToSection(item.href)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-colors duration-200 relative
                      ${
                        isActive
                          ? "text-amber-700 dark:text-amber-300"
                          : "text-gray-600 dark:text-gray-300 hover:text-amber-600 dark:hover:text-amber-400"
                      }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.name}</span>
                    {isActive && (
                      <span className="absolute bottom-0 left-4 right-4 h-[2px] bg-amber-500 rounded-full" />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              <ThemeToggle />
              <LanguageToggle />
            </div>
          </div>

          {/* Mobile Controls */}
          <div className="lg:hidden flex items-center gap-2">
            <ThemeToggle />
            <LanguageToggle />
            <button
              className="p-2 rounded-xl bg-white/60 dark:bg-white/10 backdrop-blur-md hover:bg-white/80 dark:hover:bg-white/20 transition-colors duration-200"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? (
                <X className="w-5 h-5 text-gray-800 dark:text-gray-200" />
              ) : (
                <Menu className="w-5 h-5 text-gray-800 dark:text-gray-200" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="lg:hidden bg-white/95 dark:bg-slate-900/95 backdrop-blur-md shadow-lg">
          <div className="container-custom py-4 space-y-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.href;

              return (
                <button
                  key={item.name}
                  onClick={() => scrollToSection(item.href)}
                  className={`flex items-center gap-3 w-full text-left px-4 py-3 rounded-xl text-base font-medium transition-colors duration-200 ${
                    isActive
                      ? "bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-300"
                      : "text-gray-700 dark:text-gray-300 hover:bg-amber-50 dark:hover:bg-amber-500/5"
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span>{item.name}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navigation;