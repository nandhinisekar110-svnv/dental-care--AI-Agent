import { motion } from 'motion/react';
import { Phone, MapPin, Clock, Calendar } from 'lucide-react';

interface ContactSectionProps {
  onOpenBooking: () => void;
}

export function ContactSection({ onOpenBooking }: ContactSectionProps) {
  return (
    <section
      id="contact"
      className="py-24 px-4 sm:px-6 lg:px-8 border-t border-[#D6A66A]/25 dark:border-[#D6A66A]/18"
    >
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="rounded-2xl border border-[#D6A66A]/30 dark:border-[#D6A66A]/20 bg-white dark:bg-[#21140d] p-8 sm:p-12"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <div className="lg:col-span-5">
              <p className="text-sm font-semibold tracking-wide text-[#A96F36] dark:text-[#D6A66A] mb-3">
                Visit &amp; Contact
              </p>
              <h2
                className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#382114] dark:text-[#FFF8EF] mb-4"
                style={{ textWrap: 'balance' }}
              >
                Ready when you are
              </h2>
              <p className="text-base leading-relaxed text-[#5e3d28] dark:text-[#d5bda6] mb-8">
                Call our reception desk directly for same-day toothache help or reserve your preferred visit window online in under a minute.
              </p>

              <div className="flex flex-wrap items-center gap-3">
                <a
                  href="tel:+15552348910"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-semibold text-sm bg-[#A96F36] text-[#FFF8EF] hover:bg-[#8f5b28] dark:bg-[#D6A66A] dark:text-[#382114] dark:hover:bg-[#e2b882] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D6A66A] focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-[#21140d]"
                >
                  <Phone className="w-4 h-4" />
                  <span>Call Now</span>
                </a>

                <button
                  type="button"
                  onClick={onOpenBooking}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-semibold text-sm border border-[#D6A66A]/45 dark:border-[#D6A66A]/30 text-[#382114] dark:text-[#FFF8EF] hover:border-[#A96F36] hover:text-[#A96F36] dark:hover:border-[#D6A66A] dark:hover:text-[#D6A66A] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D6A66A]"
                >
                  <Calendar className="w-4 h-4" />
                  <span>Book Appointment</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-8 pt-2 lg:pt-0">
              <div>
                <div className="flex items-center gap-2 text-sm font-semibold text-[#382114] dark:text-[#FFF8EF] mb-2.5">
                  <Phone className="w-4 h-4 text-[#A96F36] dark:text-[#D6A66A]" />
                  <span>Phone</span>
                </div>
                <a
                  href="tel:+15552348910"
                  className="text-[15px] font-medium tabular-nums text-[#5e3d28] dark:text-[#d5bda6] hover:text-[#A96F36] dark:hover:text-[#D6A66A] transition-colors block mb-1"
                >
                  (555) 234-8910
                </a>
                <p className="text-xs text-[#7a543a] dark:text-[#a88a70]">
                  Direct reception line
                </p>
              </div>

              <div>
                <div className="flex items-center gap-2 text-sm font-semibold text-[#382114] dark:text-[#FFF8EF] mb-2.5">
                  <MapPin className="w-4 h-4 text-[#A96F36] dark:text-[#D6A66A]" />
                  <span>Address</span>
                </div>
                <address className="not-italic text-[15px] leading-relaxed text-[#5e3d28] dark:text-[#d5bda6]">
                  420 Harborview Avenue
                  <br />
                  Suite 210
                  <br />
                  Seattle, WA 98101
                </address>
              </div>

              <div>
                <div className="flex items-center gap-2 text-sm font-semibold text-[#382114] dark:text-[#FFF8EF] mb-2.5">
                  <Clock className="w-4 h-4 text-[#A96F36] dark:text-[#D6A66A]" />
                  <span>Working Hours</span>
                </div>
                <dl className="space-y-1.5 text-[14px] tabular-nums text-[#5e3d28] dark:text-[#d5bda6]">
                  <div className="flex justify-between gap-3">
                    <dt>Mon – Fri</dt>
                    <dd className="font-medium text-[#382114] dark:text-[#FFF8EF]">8:00 – 18:00</dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt>Saturday</dt>
                    <dd className="font-medium text-[#382114] dark:text-[#FFF8EF]">9:00 – 15:00</dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt>Sunday</dt>
                    <dd>Closed</dd>
                  </div>
                </dl>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
