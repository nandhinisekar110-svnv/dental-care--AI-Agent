import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Sun, Moon, Calendar, ArrowDown, Menu, X } from 'lucide-react';
import { ToothHeroCanvas } from './components/ToothHeroCanvas';
import { ServicesSection, DENTAL_SERVICES } from './components/ServicesSection';
import { AboutSection } from './components/AboutSection';
import { ContactSection } from './components/ContactSection';
import { BookingModal } from './components/BookingModal';
import { VoiceAssistantChat } from './components/VoiceAssistantChat';

type ThemeMode = 'dark' | 'light';

const THEME_STORAGE_KEY = 'dental-clinic-theme-v2';

function getInitialTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // Ignore storage access errors
  }
  return 'light';
}

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [voiceOpen, setVoiceOpen] = useState(false);
  const [bookingState, setBookingState] = useState<{
    open: boolean;
    mode: 'standard' | 'ai-voice';
    service: string;
  }>({
    open: false,
    mode: 'standard',
    service: DENTAL_SERVICES[0].title,
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage access errors
    }
  }, [theme]);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const openBooking = (
    mode: 'standard' | 'ai-voice' = 'standard',
    service: string = DENTAL_SERVICES[0].title,
  ) => {
    setMobileMenuOpen(false);
    setBookingState({ open: true, mode, service });
  };

  return (
    <div className="min-h-screen bg-[#FFF8EF] text-[#382114] dark:bg-[#160d08] dark:text-[#FFF8EF] transition-colors duration-300">
      {/* Glassmorphism Top Navigation Bar */}
      <header
        className={`fixed top-0 left-0 right-0 z-40 transition-colors duration-200 border-b ${
          scrolled
            ? 'bg-[#FFF8EF]/88 dark:bg-[#160d08]/85 backdrop-blur-md border-[#D6A66A]/25 dark:border-[#D6A66A]/20'
            : 'bg-[#FFF8EF]/78 dark:bg-[#160d08]/72 border-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto h-16 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Wordmark */}
          <a
            href="#hero"
            className="font-display text-lg sm:text-xl font-bold tracking-tight text-[#382114] dark:text-[#FFF8EF] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D6A66A] rounded-md"
          >
            Dental Clinic
          </a>

          {/* Zone 2: Clean Text Nav Links */}
          <nav
            aria-label="Primary"
            className="hidden md:flex items-center gap-8 text-sm font-medium text-[#6c4730] dark:text-[#d8c0aa]"
          >
            <a
              href="#services"
              className="hover:text-[#382114] dark:hover:text-[#FFF8EF] hover:underline underline-offset-4 decoration-[#A96F36] dark:decoration-[#D6A66A] transition-colors whitespace-nowrap shrink-0"
            >
              Services
            </a>
            <a
              href="#about"
              className="hover:text-[#382114] dark:hover:text-[#FFF8EF] hover:underline underline-offset-4 decoration-[#A96F36] dark:decoration-[#D6A66A] transition-colors whitespace-nowrap shrink-0"
            >
              About
            </a>
            <a
              href="#contact"
              className="hover:text-[#382114] dark:hover:text-[#FFF8EF] hover:underline underline-offset-4 decoration-[#A96F36] dark:decoration-[#D6A66A] transition-colors whitespace-nowrap shrink-0"
            >
              Contact
            </a>
          </nav>

          {/* Zone 3: Theme Toggle + Primary Action */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="w-10 h-10 inline-flex items-center justify-center rounded-xl border border-[#D6A66A]/45 dark:border-[#D6A66A]/30 bg-white/60 dark:bg-[#23150d]/80 text-[#382114] dark:text-[#FFF8EF] hover:border-[#A96F36] dark:hover:border-[#D6A66A] transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D6A66A]"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => openBooking('standard')}
              className="hidden sm:inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold bg-[#A96F36] text-[#FFF8EF] hover:bg-[#8f5b28] dark:bg-[#D6A66A] dark:text-[#382114] dark:hover:bg-[#e2b882] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D6A66A]"
            >
              <Calendar className="w-4 h-4" />
              <span>Book Appointment</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
              className="md:hidden w-10 h-10 inline-flex items-center justify-center rounded-xl border border-[#D6A66A]/45 dark:border-[#D6A66A]/30 bg-white/60 dark:bg-[#23150d]/80 text-[#382114] dark:text-[#FFF8EF] shrink-0"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-[#D6A66A]/25 dark:border-[#D6A66A]/20 bg-[#FFF8EF]/95 dark:bg-[#160d08]/95 px-4 py-4 space-y-2">
            <a
              href="#services"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 text-sm font-medium text-[#382114] dark:text-[#FFF8EF]"
            >
              Services
            </a>
            <a
              href="#about"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 text-sm font-medium text-[#382114] dark:text-[#FFF8EF]"
            >
              About
            </a>
            <a
              href="#contact"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 text-sm font-medium text-[#382114] dark:text-[#FFF8EF]"
            >
              Contact
            </a>
            <button
              type="button"
              onClick={() => openBooking('standard')}
              className="w-full mt-2 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-[#A96F36] text-[#FFF8EF] dark:bg-[#D6A66A] dark:text-[#382114]"
            >
              <Calendar className="w-4 h-4" />
              <span>Book Appointment</span>
            </button>
          </div>
        )}
      </header>

      <main>
        {/* Full-Screen 3D Hero */}
        <section
          id="hero"
          className="relative min-h-screen w-full overflow-hidden flex items-end sm:items-center pt-20 pb-16 sm:py-24 bg-[#FFF8EF] text-[#382114] dark:bg-[#160d08] dark:text-[#FFF8EF] border-b border-[#D6A66A]/25 dark:border-[#D6A66A]/18 transition-colors duration-300"
        >
          {/* Subtle Warm Cream-to-Gold Glow Behind 3D Tooth */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-85 dark:opacity-35"
            style={{
              background:
                'radial-gradient(circle at 72% 48%, rgba(214, 166, 106, 0.24) 0%, rgba(255, 248, 239, 0.35) 36%, rgba(255, 248, 239, 0) 68%)',
            }}
          />

          <ToothHeroCanvas theme={theme} />

          {/* Soft Read-Scrim on Left / Bottom so text remains crisp over the 3D canvas */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#FFF8EF]/92 via-[#FFF8EF]/45 to-transparent sm:bg-gradient-to-r sm:from-[#FFF8EF]/90 sm:via-[#FFF8EF]/40 sm:to-transparent dark:from-[#160d08]/92 dark:via-[#160d08]/45 dark:to-transparent dark:sm:from-[#160d08]/88 dark:sm:via-[#160d08]/40 dark:sm:to-transparent"
          />

          <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
              className="max-w-xl"
            >
              <p className="text-sm font-semibold tracking-wide text-[#A96F36] dark:text-[#D6A66A] mb-4">
                Modern Family &amp; Cosmetic Dentistry
              </p>
              <h1
                className="font-display font-bold tracking-tight text-[#382114] dark:text-[#FFF8EF] leading-[1.06] mb-6"
                style={{
                  fontSize: 'clamp(2.5rem, 5vw, 4.25rem)',
                  textWrap: 'balance',
                }}
              >
                Healthy smiles, gentle care
              </h1>
              <p className="text-base sm:text-lg leading-relaxed text-[#5e3d28] dark:text-[#d5bda6] mb-9 max-w-md">
                Calm, unhurried appointments with precision digital care—from routine cleanings and kids checkups to painless root canals and implants.
              </p>

              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => openBooking('standard')}
                  className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl font-semibold text-sm sm:text-base bg-[#A96F36] text-[#FFF8EF] hover:bg-[#8f5b28] dark:bg-[#D6A66A] dark:text-[#382114] dark:hover:bg-[#e2b882] border border-[#D6A66A]/45 transition-colors shadow-[0_14px_34px_-10px_rgba(169,111,54,0.45)] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D6A66A] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FFF8EF] dark:focus-visible:ring-offset-[#160d08]"
                >
                  <Calendar className="w-4 h-4" />
                  <span>Book Appointment</span>
                </button>

                <a
                  href="#services"
                  className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl text-sm sm:text-base font-medium text-[#382114] dark:text-[#FFF8EF] hover:text-[#A96F36] dark:hover:text-[#D6A66A] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D6A66A]"
                >
                  <span>Explore Services</span>
                  <ArrowDown className="w-4 h-4 text-[#A96F36] dark:text-[#D6A66A]" />
                </a>
              </div>
            </motion.div>
          </div>
        </section>

        {/* 6 Animated Dental Services */}
        <ServicesSection
          onSelectService={(serviceTitle) => openBooking('standard', serviceTitle)}
        />

        {/* About Us */}
        <AboutSection />

        {/* Contact */}
        <ContactSection onOpenBooking={() => openBooking('standard')} />
      </main>

      {/* Simple Footer */}
      <footer className="border-t border-[#D6A66A]/25 dark:border-[#D6A66A]/18 py-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-sm text-[#6c4730] dark:text-[#c7ab92]">
          <div className="flex items-center gap-3">
            <span className="font-display font-semibold text-[#382114] dark:text-[#FFF8EF]">
              Dental Clinic
            </span>
            <span aria-hidden="true">·</span>
            <span>Healthy smiles, gentle care</span>
          </div>

          <div className="flex items-center gap-6">
            <a
              href="#services"
              className="hover:text-[#A96F36] dark:hover:text-[#D6A66A] transition-colors"
            >
              Services
            </a>
            <a
              href="#about"
              className="hover:text-[#A96F36] dark:hover:text-[#D6A66A] transition-colors"
            >
              About
            </a>
            <a
              href="#contact"
              className="hover:text-[#A96F36] dark:hover:text-[#D6A66A] transition-colors"
            >
              Contact
            </a>
            <span className="tabular-nums">&copy; {new Date().getFullYear()} Dental Clinic</span>
          </div>
        </div>
      </footer>

      {/* Floating AI Voice Assistant Trigger (Bottom Right) */}
      {!voiceOpen && (
        <button
          type="button"
          onClick={() => setVoiceOpen(true)}
          aria-label="Book with AI voice assistant"
          className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 px-5 py-3 rounded-full font-semibold text-sm bg-[#382114] text-[#FFF8EF] dark:bg-[#D6A66A] dark:text-[#382114] border border-[#D6A66A]/45 dark:border-[#FFF8EF]/30 shadow-[0_14px_34px_-8px_rgba(56,33,20,0.4)] dark:shadow-[0_14px_34px_-8px_rgba(214,166,106,0.4)] hover:scale-[1.03] active:scale-[0.98] transition-transform duration-150 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D6A66A]"
        >
          <span>🎙️ Book with AI</span>
        </button>
      )}

      {/* Voice Assistant Chat Panel */}
      <VoiceAssistantChat
        open={voiceOpen}
        onClose={() => setVoiceOpen(false)}
      />

      {/* Appointment Booking Modal */}
      <BookingModal
        open={bookingState.open}
        mode={bookingState.mode}
        initialService={bookingState.service}
        onClose={() => setBookingState((prev) => ({ ...prev, open: false }))}
      />
    </div>
  );
}
