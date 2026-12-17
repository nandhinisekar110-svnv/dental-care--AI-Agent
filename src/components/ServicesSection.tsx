import { useState, type MouseEvent } from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import { ServiceIllustration, type ServiceKey } from './ServiceIllustrations';

export interface DentalServiceItem {
  id: ServiceKey;
  number: string;
  title: string;
  duration: string;
  description: string;
}

export const DENTAL_SERVICES: DentalServiceItem[] = [
  {
    id: 'cleaning',
    number: '01',
    title: 'Teeth Cleaning',
    duration: '45 min',
    description:
      'Ultrasonic plaque removal, gentle stain polishing, and a preventive gum health check that leaves every tooth smooth and fresh.',
  },
  {
    id: 'root-canal',
    number: '02',
    title: 'Root Canal',
    duration: '60 min',
    description:
      'Targeted local anesthesia and rotary endodontic care to relieve toothache, clear infection, and preserve your natural tooth comfortably.',
  },
  {
    id: 'braces',
    number: '03',
    title: 'Braces & Aligners',
    duration: 'Custom plan',
    description:
      'Low-profile ceramic braces and clear removable aligners designed with digital 3D scans for predictable, balanced bite alignment.',
  },
  {
    id: 'whitening',
    number: '04',
    title: 'Teeth Whitening',
    duration: '50 min',
    description:
      'Enamel-safe in-clinic brightening gel activated by cool LED light, lifting years of coffee and tea stains without sensitivity.',
  },
  {
    id: 'implants',
    number: '05',
    title: 'Dental Implants',
    duration: 'Guided care',
    description:
      'Biocompatible titanium posts paired with custom-shaded porcelain crowns that look, feel, and chew just like natural teeth.',
  },
  {
    id: 'kids',
    number: '06',
    title: 'Kids Dentistry',
    duration: '30 min',
    description:
      'Calm, unhurried checkups, gentle fluoride protection, and playful brushing guidance tailored to build lifelong confidence in young patients.',
  },
];

interface ServicesSectionProps {
  onSelectService: (serviceTitle: string) => void;
}

function ServiceCard({
  service,
  index,
  onSelect,
}: {
  service: DentalServiceItem;
  index: number;
  onSelect: (title: string) => void;
}) {
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0, glowX: 50, glowY: 50, hovered: false });

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    const rotateY = (x - 0.5) * 11;
    const rotateX = (0.5 - y) * 11;
    setTilt({
      rotateX,
      rotateY,
      glowX: x * 100,
      glowY: y * 100,
      hovered: true,
    });
  };

  const handleMouseLeave = () => {
    setTilt({ rotateX: 0, rotateY: 0, glowX: 50, glowY: 50, hovered: false });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{
        duration: 0.5,
        delay: index * 0.08,
        ease: [0.16, 1, 0.3, 1],
      }}
      style={{ perspective: 1000 }}
      className="h-full"
    >
      <div
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{
          transform: `rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg) translateZ(0)`,
          transition: tilt.hovered
            ? 'transform 120ms cubic-bezier(0.16, 1, 0.3, 1), box-shadow 200ms ease, border-color 200ms ease'
            : 'transform 380ms cubic-bezier(0.16, 1, 0.3, 1), box-shadow 300ms ease, border-color 300ms ease',
        }}
        className={`group relative flex flex-col justify-between h-full rounded-2xl border p-6 transition-colors duration-200 will-change-transform bg-white border-[#D6A66A]/30 dark:bg-[#21140d] dark:border-[#D6A66A]/20 ${
          tilt.hovered
            ? 'border-[#A96F36]/75 dark:border-[#D6A66A]/70 shadow-[0_18px_48px_-14px_rgba(169,111,54,0.28)]'
            : 'shadow-sm dark:shadow-none'
        }`}
      >
        {/* Cursor-following warm gold glow on hover */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-2xl transition-opacity duration-200"
          style={{
            opacity: tilt.hovered ? 1 : 0,
            background: `radial-gradient(360px circle at ${tilt.glowX}% ${tilt.glowY}%, rgba(214, 166, 106, 0.16), transparent 65%)`,
          }}
        />

        <div className="relative z-10">
          {/* ~200px Illustration Panel */}
          <div className="relative h-[200px] w-full rounded-xl overflow-hidden mb-5 border border-[#D6A66A]/25 bg-[#FFF8EF] dark:border-[#D6A66A]/15 dark:bg-[#180e09] flex items-center justify-center">
            <ServiceIllustration type={service.id} />
          </div>

          {/* Unboxed Metadata Row */}
          <div className="flex items-center gap-2 text-xs font-medium text-[#7a543a] dark:text-[#c7ab92] mb-2 tabular-nums">
            <span>{service.number}</span>
            <span aria-hidden="true">·</span>
            <span>{service.duration}</span>
          </div>

          <h3 className="font-display text-xl font-semibold tracking-tight text-[#382114] dark:text-[#FFF8EF] mb-2.5">
            {service.title}
          </h3>

          <p className="text-[15px] leading-relaxed text-[#5e3d28] dark:text-[#d5bda6]">
            {service.description}
          </p>
        </div>

        <div className="relative z-10 pt-5 mt-5 border-t border-[#D6A66A]/20 dark:border-[#D6A66A]/15">
          <button
            type="button"
            onClick={() => onSelect(service.title)}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#A96F36] dark:text-[#D6A66A] hover:text-[#382114] dark:hover:text-[#FFF8EF] transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D6A66A] rounded-md py-1"
          >
            <span>Book {service.title}</span>
            <ArrowUpRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </button>
        </div>
      </div>
    </motion.div>
  );
}

export function ServicesSection({ onSelectService }: ServicesSectionProps) {
  return (
    <section
      id="services"
      className="relative py-24 sm:py-28 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto"
    >
      <div className="max-w-2xl mb-14">
        <p className="text-sm font-semibold tracking-wide text-[#A96F36] dark:text-[#D6A66A] mb-3">
          Our Treatments
        </p>
        <h2
          className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#382114] dark:text-[#FFF8EF] mb-4"
          style={{ textWrap: 'balance' }}
        >
          Comprehensive dental care under one roof
        </h2>
        <p className="text-base leading-relaxed text-[#5e3d28] dark:text-[#d5bda6]">
          From routine cleanings to restorative implants, every visit is unhurried, transparent, and tailored to your comfort.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7">
        {DENTAL_SERVICES.map((service, idx) => (
          <ServiceCard
            key={service.id}
            service={service}
            index={idx}
            onSelect={onSelectService}
          />
        ))}
      </div>
    </section>
  );
}
