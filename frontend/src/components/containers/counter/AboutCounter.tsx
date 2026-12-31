"use client";
import React, { useEffect, useRef, useState } from "react";

export type AboutStats = Record<string, unknown>;

const PREFIX = "ui_about_stats_";
const DURATION_MS = 3000;

/** The server renders the real number; the count-up starts once the section is visible. */
function useCountUp(end: number, inView: boolean) {
  const [value, setValue] = useState(end);

  useEffect(() => {
    if (!inView) return;
    let raf = 0;
    let startedAt: number | null = null;

    const animate = (now: number) => {
      startedAt ??= now;
      const progress = Math.min((now - startedAt) / DURATION_MS, 1);
      setValue(Math.floor(end * progress));
      if (progress < 1) raf = requestAnimationFrame(animate);
    };

    raf = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(raf);
  }, [end, inView]);

  return value;
}

const Count = ({ end, inView }: { end: number; inView: boolean }) => (
  <span className="counter">{useCountUp(end, inView)}</span>
);

const AboutCounter = ({ stats }: { stats: AboutStats | null }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    if (!ref.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.5 }
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  const read = (key: string) => String(stats?.[PREFIX + key] ?? stats?.[key] ?? "");
  const suffixPlus = read("suffix_plus");
  const suffixLetter = read("suffix_letter");
  const items = ["years", "projects", "refs"]
    .map((key) => ({
      count: parseInt(read(`${key}_value`), 10),
      title: read(`${key}_title`),
      label: read(`${key}_label`),
    }))
    .filter((item) => item.count > 0 && item.title);

  if (!items.length) return null;

  return (
    <section className="fact__area pt-120 pb-90 bg-white">
      <div className="container">
        <div className="row" data-aos="fade-up" data-aos-delay="300" ref={ref}>
          {items.map((item, i) => (
            <div key={i} className="col-xl-4">
              <div className="fact__item mb-30">
                <div className="fact__count">
                  <div className="fact__number">
                    <Count end={item.count} inView={inView} />
                  </div>
                  <div className="fact__letter">
                    {suffixLetter && <span>{suffixLetter}</span>}
                    {suffixPlus && <span className="plus">{suffixPlus}</span>}
                  </div>
                </div>
                <div className="fact__content">
                  <p>{item.title}</p>
                  <p>{item.label}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default AboutCounter;
