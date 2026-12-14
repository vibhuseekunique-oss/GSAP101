import { useRef } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { gsap, useGSAP } from "../gsap/register.js";
import { useIsMobile } from "../hooks/useBreakpoint.js";

gsap.registerPlugin(ScrollTrigger);

const LEAF_SCROLL_DURATION = 0.3;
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

  return cap > 0 ? cap : heroH * 0.12;
}

const PourStage = () => {
  const stageRef = useRef(null);
  const videoRef = useRef(null);
  const videoPrimedRef = useRef(false);
  const isMobile = useIsMobile();

  useGSAP(
    () => {
      const video = videoRef.current;
      if (!video) return;

      let cancelled = false;
      let scrollMm;
      let scrubReady = false;
      let gesturePrimeHandler = null;
      const detachGesturePrime = () => {
        if (!gesturePrimeHandler || !hero) return;
        hero.removeEventListener("pointerdown", gesturePrimeHandler);
        gesturePrimeHandler = null;
      };
      let hero = null;
      let leftLeaf = null;
      let rightLeaf = null;
      let onVideoMeta = null;

      const resolveHeroNodes = () => {
        hero = document.querySelector("#hero");
        leftLeaf = hero?.querySelector(".left-leaf") ?? null;
        rightLeaf = hero?.querySelector(".right-leaf") ?? null;
        return Boolean(hero && leftLeaf && rightLeaf);
      };

      const bootstrap = () => {
        if (cancelled) return;
        if (!resolveHeroNodes()) {
          requestAnimationFrame(bootstrap);
          return;
        }

        startScrub();
      };

      const startScrub = () => {

      gsap.set([leftLeaf, rightLeaf], { y: 0, force3D: true });
      videoPrimedRef.current = false;
      video.pause();
      video.currentTime = 0;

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

      onVideoMeta = () => {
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

            const cocktailsSection = document.querySelector("#cocktails");
            const leftY = () => getLeftLeafTravel(leftLeaf);
            const rightY = () => getRightLeafTravel(rightLeaf, hero, leftLeaf);

            const tl = gsap.timeline({
              scrollTrigger: {
                trigger: hero,
                start: "top top",
                endTrigger: cocktailsSection ?? hero,
                end: cocktailsSection ? "bottom bottom" : "+=250%",
                pin: true,
                scrub: true,
                invalidateOnRefresh: true,
                onUpdate: (self) => {
                  setVideoTimeFromProgress(self.progress);
                },
              },
            });

            tl.to(
              leftLeaf,
              { y: leftY, ease: "none", duration: LEAF_SCROLL_DURATION },
              0,
            );
            tl.to(
              rightLeaf,
              { y: rightY, ease: "none", duration: LEAF_SCROLL_DURATION },
              0,
            );

            scrubReady = true;
            if (videoPrimedRef.current) {
              ScrollTrigger.refresh();
            }

            attachGesturePrime();

            return () => {
              tl.scrollTrigger?.kill();
              tl.kill();
              gsap.set([leftLeaf, rightLeaf], { y: 0 });
              video.pause();
              video.currentTime = 0;
              videoPrimedRef.current = false;
              scrubReady = false;
              detachGesturePrime();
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

      requestAnimationFrame(() => {
        ScrollTrigger.refresh();
      });
      };

      bootstrap();

      return () => {
        cancelled = true;
        if (onVideoMeta) {
          video.removeEventListener("loadedmetadata", onVideoMeta);
        }
        detachGesturePrime();
        scrollMm?.revert();
        if (leftLeaf && rightLeaf) {
          gsap.set([leftLeaf, rightLeaf], { y: 0 });
        }
        video.pause();
        video.currentTime = 0;
        videoPrimedRef.current = false;
      };
    },
    { scope: stageRef, dependencies: [] },
  );

  return (
    <div ref={stageRef} className="pour-stage" aria-hidden="true">
      <div className="pour-grain" />
      <video
        ref={videoRef}
        className="pour-video"
        src="/videos/output.mp4"
        muted
        playsInline
        preload={isMobile ? "metadata" : "auto"}
      />
      <div className="pour-grain-overlay" />
    </div>
  );
};

export default PourStage;