import { useRef } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { gsap, SplitText, useGSAP } from "../gsap/register.js";
import { useIsMobile } from "../hooks/useBreakpoint.js";

gsap.registerPlugin(ScrollTrigger);

const MENU_LINE_STAGGER_CAP = 2;
const STAGGER_STEP = 0.05;
const LEAD_DURATION = 0.62;
const SUPPORT_DURATION = 0.5;
/** Strong ease-out — fast start, long soft settle (STANDARDS --ease-out) */
const INTRO_EASE = "cubic-bezier(0.23, 1, 0.32, 1)";
const BLOCK_OVERLAP = 0.1;
const LINK_OVERLAP = 0.25;
/** Pinned hero scroll distance while scrubbing pour video */
const PIN_SCROLL_END = "+=250%";
/** Right leaf travels a smaller share of hero height than the left exit distance */
const RIGHT_LEAF_TRAVEL_RATIO = 0.42;

function getLeftLeafTravel(leftLeaf) {
  return -(leftLeaf.offsetTop + leftLeaf.offsetHeight);
}

function getRightLeafTravel(rightLeaf, hero, leftLeaf) {
  const heroH = hero.offsetHeight;
  const leafBottom = rightLeaf.offsetTop + rightLeaf.offsetHeight;
  const spaceBelow = heroH - leafBottom;
  const cap = Math.abs(getLeftLeafTravel(leftLeaf)) * RIGHT_LEAF_TRAVEL_RATIO;

  if (spaceBelow > 8) {
    return Math.min(spaceBelow, cap);
  }

  /** md:bottom-0 — already flush; sink further with positive y (smaller than left exit) */
  return cap > 0 ? cap : heroH * 0.12;
}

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
  const videoRef = useRef(null);
  const videoPrimedRef = useRef(false);
  const isMobile = useIsMobile();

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

  useGSAP(
    () => {
      const hero = heroRef.current;
      const leftLeaf = leftLeafRef.current;
      const rightLeaf = rightLeafRef.current;
      const video = videoRef.current;
      if (!hero || !leftLeaf || !rightLeaf || !video) return;

      gsap.set([leftLeaf, rightLeaf], { y: 0, force3D: true });
      videoPrimedRef.current = false;
      video.pause();
      video.currentTime = 0;

      let scrollMm;
      let scrubReady = false;
      let gesturePrimeHandler = null;

      const isMobileViewport = () =>
        window.matchMedia("(max-width: 767px)").matches;

      const setVideoTimeFromProgress = (progress) => {
        if (!videoPrimedRef.current || !Number.isFinite(video.duration)) return;
        const duration = video.duration;
        const t = Math.min(Math.max(progress * duration, 0), duration - 0.04);
        if (Math.abs(video.currentTime - t) > 0.01) {
          video.currentTime = t;
        }
      };

      const detachGesturePrime = () => {
        if (!gesturePrimeHandler) return;
        hero.removeEventListener("pointerdown", gesturePrimeHandler);
        gesturePrimeHandler = null;
      };

      const attachGesturePrime = () => {
        if (gesturePrimeHandler || videoPrimedRef.current || !isMobileViewport()) {
          return;
        }

        gesturePrimeHandler = () => {
          detachGesturePrime();
          void primeVideoForScrub();
        };

        hero.addEventListener("pointerdown", gesturePrimeHandler, {
          passive: true,
        });
      };

      const primeVideoForScrub = async () => {
        if (!Number.isFinite(video.duration)) return;

        if (isMobileViewport()) {
          try {
            await video.play();
            if (!video.paused) {
              video.pause();
            }
            video.currentTime = 0;
            videoPrimedRef.current = true;
            detachGesturePrime();
          } catch {
            videoPrimedRef.current = false;
            attachGesturePrime();
            return;
          }
        } else {
          videoPrimedRef.current = true;
        }

        if (scrubReady) {
          ScrollTrigger.refresh();
        }
      };

      const onVideoMeta = () => {
        void primeVideoForScrub();
      };

      if (video.readyState >= 1) {
        void primeVideoForScrub();
      } else {
        video.addEventListener("loadedmetadata", onVideoMeta, { once: true });
      }

      const buildPinnedScrub = () => {
        scrollMm?.revert();
        scrollMm = gsap.matchMedia();

        scrollMm.add(
          {
            isReduced: "(prefers-reduced-motion: reduce)",
            isDefault: "(prefers-reduced-motion: no-preference)",
          },
          (context) => {
            const { isReduced } = context.conditions;

            if (isReduced) {
              gsap.set([leftLeaf, rightLeaf], { y: 0 });
              video.pause();
              video.currentTime = 0;
              return;
            }

            const leftY = () => getLeftLeafTravel(leftLeaf);
            const rightY = () => getRightLeafTravel(rightLeaf, hero, leftLeaf);

            const tl = gsap.timeline({
              scrollTrigger: {
                trigger: hero,
                start: "top top",
                end: PIN_SCROLL_END,
                pin: true,
                scrub: true,
                invalidateOnRefresh: true,
                onUpdate: (self) => {
                  setVideoTimeFromProgress(self.progress);
                },
              },
            });

            tl.to(leftLeaf, { y: leftY, ease: "none", duration: 1 }, 0);
            tl.to(rightLeaf, { y: rightY, ease: "none", duration: 1 }, 0);

            scrubReady = true;
            if (videoPrimedRef.current) {
              ScrollTrigger.refresh();
            }

            return () => {
              tl.scrollTrigger?.kill();
              tl.kill();
              gsap.set([leftLeaf, rightLeaf], { y: 0 });
              video.pause();
              video.currentTime = 0;
              videoPrimedRef.current = false;
              scrubReady = false;
            };
          },
        );
      };

      buildPinnedScrub();

      const refreshAfterLayout = () => {
        ScrollTrigger.refresh();
      };

      const images = [leftLeaf, rightLeaf];
      let imagesPending = images.length;

      const onImageReady = () => {
        imagesPending -= 1;
        if (imagesPending <= 0) refreshAfterLayout();
      };

      images.forEach((img) => {
        if (img.complete) onImageReady();
        else {
          img.addEventListener("load", onImageReady, { once: true });
          img.addEventListener("error", onImageReady, { once: true });
        }
      });

      return () => {
        video.removeEventListener("loadedmetadata", onVideoMeta);
        detachGesturePrime();
        scrollMm?.revert();
        gsap.set([leftLeaf, rightLeaf], { y: 0 });
        video.pause();
        video.currentTime = 0;
        videoPrimedRef.current = false;
      };
    },
    { scope: heroRef },
  );

  return (
    <section id="hero" ref={heroRef}>
      <div className="video-stage" aria-hidden="true">
        <div className="hero-grain" />
        <video
          ref={videoRef}
          className="video"
          src="/videos/output.mp4"
          muted
          playsInline
          preload={isMobile ? "metadata" : "auto"}
        />
        <div className="hero-grain-overlay" />
      </div>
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