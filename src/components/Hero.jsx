import { useRef } from "react";
import { gsap, SplitText, useGSAP } from "../gsap/register.js";

const MENU_LINE_STAGGER_CAP = 2;
const STAGGER_STEP = 0.05;
const LEAD_DURATION = 0.62;
const SUPPORT_DURATION = 0.5;
/** Strong ease-out — fast start, long soft settle (STANDARDS --ease-out) */
const INTRO_EASE = "cubic-bezier(0.23, 1, 0.32, 1)";
const BLOCK_OVERLAP = 0.1;
const LINK_OVERLAP = 0.25;

const revealFrom = {
  opacity: 0,
  yPercent: 100,
};

const supportReveal = {
  ...revealFrom,
  duration: SUPPORT_DURATION,
};

const Hero = () => {
  const heroRef = useRef(null);
  const titleRef = useRef(null);
  const taglineRef = useRef(null);
  const subtitleRef = useRef(null);
  const menuCopyRef = useRef(null);
  const menuLinkRef = useRef(null);
  const leftLeafRef = useRef(null);
  const rightLeafRef = useRef(null);

  useGSAP(
    () => {
      const titleEl = titleRef.current;
      const taglineEl = taglineRef.current;
      const subtitleEl = subtitleRef.current;
      const menuCopyEl = menuCopyRef.current;
      const menuLinkEl = menuLinkRef.current;

      if (!titleEl || !taglineEl || !subtitleEl) return;

      const copyEls = [taglineEl, subtitleEl, menuCopyEl, menuLinkEl].filter(
        Boolean,
      );

      gsap.set(titleEl, { opacity: 0 });
      gsap.set(copyEls, { opacity: 0 });

      let cancelled = false;
      const splits = [];
      let mm;

      const blockOverlap = `>-=${BLOCK_OVERLAP}`;

      const setup = () => {
        if (cancelled) return;

        mm = gsap.matchMedia();

        mm.add(
          {
            isReduced: "(prefers-reduced-motion: reduce)",
            isFullMd:
              "(min-width: 768px) and (prefers-reduced-motion: no-preference)",
            isFullMobile:
              "(max-width: 767px) and (prefers-reduced-motion: no-preference)",
          },
          (context) => {
            const { isReduced, isFullMd } = context.conditions;

            if (isReduced) {
              const visibleCopy = [taglineEl, subtitleEl];
              const showMenu =
                window.matchMedia("(min-width: 768px)").matches &&
                menuCopyEl &&
                menuLinkEl;
              if (showMenu) {
                visibleCopy.push(menuCopyEl, menuLinkEl);
              }

              const reducedTl = gsap.timeline();
              reducedTl.from(titleEl, {
                opacity: 0,
                duration: 0.2,
                ease: "power1.out",
              });
              reducedTl.to(
                visibleCopy,
                { opacity: 1, duration: 0.2, ease: "power1.out" },
                ">",
              );
              return;
            }

            const includeRight = Boolean(isFullMd);

            const intro = gsap.timeline({ defaults: { ease: INTRO_EASE } });

            const titleSplit = SplitText.create(titleEl, {
              type: "chars",
              mask: "chars",
              aria: "auto",
            });
            splits.push(titleSplit);
            gsap.set(titleEl, { opacity: 1 });

            intro.from(titleSplit.chars, {
              ...revealFrom,
              duration: LEAD_DURATION,
              stagger: STAGGER_STEP,
            });

            gsap.set(taglineEl, { opacity: 1 });
            const taglineSplit = SplitText.create(taglineEl, {
              type: "lines",
              mask: "lines",
              aria: "auto",
            });
            splits.push(taglineSplit);
            intro.from(taglineSplit.lines, { ...supportReveal }, blockOverlap);

            gsap.set(subtitleEl, { opacity: 1 });
            const subtitleSplit = SplitText.create(subtitleEl, {
              type: "lines",
              mask: "lines",
              aria: "auto",
            });
            splits.push(subtitleSplit);
            intro.from(
              subtitleSplit.lines,
              {
                ...supportReveal,
                stagger: { each: STAGGER_STEP, ease: "power2.out" },
              },
              blockOverlap,
            );

            if (includeRight && menuCopyEl && menuLinkEl) {
              gsap.set([menuCopyEl, menuLinkEl], { opacity: 1 });

              const menuSplit = SplitText.create(menuCopyEl, {
                type: "lines",
                mask: "lines",
                aria: "auto",
              });
              splits.push(menuSplit);

              intro.from(
                menuSplit.lines,
                {
                  ...supportReveal,
                  stagger: (index) =>
                    Math.min(index, MENU_LINE_STAGGER_CAP) * STAGGER_STEP,
                },
                blockOverlap,
              );

              const linkSplit = SplitText.create(menuLinkEl, {
                type: "lines",
                mask: "lines",
                aria: "auto",
              });
              splits.push(linkSplit);
              intro.from(
                linkSplit.lines,
                { ...supportReveal },
                `-=${LINK_OVERLAP}`,
              );
            }
          },
        );
      };

      document.fonts.ready.then(setup);

      return () => {
        cancelled = true;
        mm?.revert();
        splits.forEach((instance) => instance.revert());
      };
    },
    { scope: heroRef },
  );

  return (
    <section id="hero" ref={heroRef}>
      <h1 ref={titleRef} className="title">
        MOJITO
      </h1>

      <img
        ref={leftLeafRef}
        src="/images/hero-left-leaf.png"
        alt="left-leaf"
        className="left-leaf"
      />

      <img
        ref={rightLeafRef}
        src="/images/hero-right-leaf.png"
        alt="right-leaf"
        className="right-leaf"
      />

      <div className="body">
        <div className="content">
          <div className="hero-copy">
            <p ref={taglineRef} className="tagline">
              Cool. Crisp. Classic.
            </p>
            <p ref={subtitleRef} className="subtitle">
              Sip the Spirit <br /> of Summer
            </p>
          </div>
          <div className="view-cocktails hidden md:block">
            <p ref={menuCopyRef}>
              Every cocktail on our menu is a blend of premium ingredients,
              creative flair, and timeless recipes, designed to delight your
              senses.
            </p>
            <a ref={menuLinkRef} href="#cocktails">
              View cocktails
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;