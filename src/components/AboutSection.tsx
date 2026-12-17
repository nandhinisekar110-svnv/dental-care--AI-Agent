import { motion } from 'motion/react';

export function AboutSection() {
  const highlights = [
    {
      label: 'Patient-first pacing',
      detail: 'Unhurried appointments with clear, plain-language explanations before any treatment begins.',
    },
    {
      label: 'Low-dose digital imaging',
      detail: 'High-resolution 3D intraoral scanners and digital X-rays for accurate, comfortable diagnostics.',
    },
    {
      label: 'Same-week availability',
      detail: 'Reserved daily openings for routine checkups, sudden toothaches, and family visits.',
    },
  ];

  return (
    <section
      id="about"
      className="py-24 px-4 sm:px-6 lg:px-8 border-t border-[#D6A66A]/25 dark:border-[#D6A66A]/18"
    >
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start"
        >
          <div className="lg:col-span-6">
            <p className="text-sm font-semibold tracking-wide text-[#A96F36] dark:text-[#D6A66A] mb-3">
              About Us
            </p>
            <h2
              className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#382114] dark:text-[#FFF8EF] mb-6"
              style={{ textWrap: 'balance' }}
            >
              Thoughtful dentistry built around your comfort
            </h2>
            <p className="text-base sm:text-[17px] leading-relaxed text-[#5e3d28] dark:text-[#d5bda6]">
              At Dental Clinic, we believe visiting the dentist should feel calm, predictable, and genuinely supportive. Our team pairs modern diagnostic technology with a gentle touch—listening to your goals first, explaining every option clearly, and caring for patients of every age with patience and respect.
            </p>
          </div>

          <div className="lg:col-span-6 divide-y divide-[#D6A66A]/25 dark:divide-[#D6A66A]/18 border-t border-b border-[#D6A66A]/25 dark:border-[#D6A66A]/18">
            {highlights.map((item) => (
              <div key={item.label} className="py-6">
                <h3 className="font-display text-lg font-semibold text-[#382114] dark:text-[#FFF8EF] mb-1.5">
                  {item.label}
                </h3>
                <p className="text-[15px] leading-relaxed text-[#5e3d28] dark:text-[#d5bda6]">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
