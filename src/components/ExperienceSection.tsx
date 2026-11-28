"use client";

import { motion } from "framer-motion";
import { EDUCATION, EXPERIENCES, UI_COPY, type Lang } from "@/data/portfolio";

interface ExperienceSectionProps {
  lang: Lang;
}

export function ExperienceSection({ lang }: ExperienceSectionProps) {
  return (
    <>
      {/* Career Timeline */}
      <section
        id="trajetoria"
        className="relative border-t border-white/10 bg-carbon/35 py-24 md:py-32"
      >
        <div className="mx-auto max-w-7xl px-5 md:px-10">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <div className="lg:sticky lg:top-28">
                <h2 className="section-heading">
                  {UI_COPY.experience.heading[lang]}
                </h2>
                <p className="type-body mt-4 text-ash">
                  {UI_COPY.experience.sub[lang]}
                </p>
              </div>
            </div>

            <div className="divide-y divide-white/10 border-t border-white/10 lg:col-span-8">
              {EXPERIENCES.map((item, idx) => (
                <motion.article
                  key={item.company}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-60px" }}
                  transition={{
                    duration: 0.45,
                    delay: idx * 0.05,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="grid grid-cols-1 gap-4 py-8 sm:grid-cols-12"
                >
                  <div className="sm:col-span-4">
                    <div className="type-sm font-semibold text-copper tabular-nums">
                      {item.period[lang]}
                    </div>
                    <h3 className="type-body mt-1 font-display font-bold text-aluminum">
                      {item.company}
                    </h3>
                    <div className="type-sm text-ash">{item.role[lang]}</div>
                  </div>

                  <div className="sm:col-span-8">
                    <p className="type-body text-aluminum/90">
                      {item.description[lang]}
                    </p>
                    <p className="type-sm mt-3 text-ash">
                      {item.stack.join(" · ")}
                    </p>
                  </div>
                </motion.article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Education & AI Specialization */}
      <section
        id="formacao"
        className="relative border-t border-white/10 bg-obsidian/45 py-24 md:py-28"
      >
        <div className="mx-auto max-w-7xl px-5 md:px-10">
          <div className="max-w-2xl">
            <h2 className="section-heading">
              {UI_COPY.education.heading[lang]}
            </h2>
            <p className="type-body mt-3 text-ash">
              {UI_COPY.education.sub[lang]}
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-10 border-t border-white/10 pt-10 md:grid-cols-3">
            {EDUCATION.map((item, idx) => (
              <motion.article
                key={item.title.pt}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{
                  duration: 0.45,
                  delay: idx * 0.07,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="flex flex-col justify-between"
              >
                <div>
                  <div className="type-sm font-semibold text-copper">
                    {item.provider}
                    {item.status ? ` · ${item.status[lang]}` : ""}
                  </div>
                  <h3 className="type-body mt-2 font-display font-bold text-aluminum">
                    {item.title[lang]}
                  </h3>
                  <p className="type-body mt-3 text-ash">
                    {item.description[lang]}
                  </p>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
