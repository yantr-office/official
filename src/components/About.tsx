"use client";

import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";
import { useLocale } from "@/components/LocaleProvider";
import { WireShape } from "./Decorative";

export default function About() {
  const { t } = useLocale();

  return (
    <section id="about" className="relative scroll-mt-24 overflow-hidden py-16 sm:py-32">
      <div className="mx-auto grid max-w-6xl items-center gap-8 px-6 lg:grid-cols-[0.9fr_1.1fr] lg:gap-12">
        <Reveal className="relative order-last flex justify-center lg:order-first">
          <div className="relative h-72 w-72 sm:h-80 sm:w-80">
            <WireShape variant="orb" color="electric" className="h-full w-full animate-float-slow" />
            <WireShape
              variant="diamond"
              color="tech"
              className="absolute -right-6 -top-6 h-28 w-28 animate-float-med opacity-70"
            />
            <WireShape
              variant="cube"
              color="ember"
              className="absolute -bottom-4 -left-6 h-20 w-20 animate-float-med opacity-80"
            />
          </div>
        </Reveal>

        <div className="flex flex-col gap-6">
          <SectionHeading
            align="left"
            eyebrow={t("about_eyebrow")}
            title={
              <>
                {t("about_title")}
              </>
            }
          />
          <Reveal delay={0.1}>
            <p className="text-base leading-relaxed text-mist/70 sm:text-lg">
              {t("about_p1")}
            </p>
          </Reveal>
          <Reveal delay={0.18}>
            <p className="text-base leading-relaxed text-mist/70 sm:text-lg">
              {t("about_p2")}
            </p>
          </Reveal>
          <Reveal delay={0.26}>
            <p className="border-l-2 border-ember pl-4 text-base font-medium text-mist/85 sm:text-lg">
              &ldquo;{t("about_quote")}&rdquo;
            </p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
