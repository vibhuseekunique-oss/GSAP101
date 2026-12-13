import { useRef } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { gsap, useGSAP } from "../gsap/register.js";
import { navLinks } from "../constants/index.js";

gsap.registerPlugin(ScrollTrigger);

const SCROLL_DISTANCE = 100;
const FROST = {
  backgroundColor: "rgba(255, 255, 255, 0.11)",
  backdropFilter: "blur(16px)",
  WebkitBackdropFilter: "blur(16px)",
  borderColor: "rgba(255, 255, 255, 0.12)",
  boxShadow: "0 8px 32px rgba(0, 0, 0, 0.35)",
};

const CLEAR = {
  backgroundColor: "rgba(255, 255, 255, 0)",
  backdropFilter: "blur(0px)",
  WebkitBackdropFilter: "blur(0px)",
  borderColor: "rgba(255, 255, 255, 0)",
  boxShadow: "0 0 0 rgba(0, 0, 0, 0)",
};

const Navbar = () => {
  const navRef = useRef(null);
  const glassRef = useRef(null);

  useGSAP(
    () => {
      const glass = glassRef.current;
      if (!glass) return;

      gsap.set(glass, CLEAR);

      const mm = gsap.matchMedia();

      mm.add(
        {
          isReduced: "(prefers-reduced-motion: reduce)",
          isDefault: "(prefers-reduced-motion: no-preference)",
        },
        (context) => {
          const { isReduced } = context.conditions;

          if (isReduced) {
            const applyState = (frosted) => {
              navRef.current?.classList.toggle("nav--frosted", frosted);
              gsap.set(glass, frosted ? FROST : CLEAR);
            };

            const st = ScrollTrigger.create({
              trigger: document.body,
              start: `${SCROLL_DISTANCE}px top`,
              end: "max",
              onEnter: () => applyState(true),
              onLeaveBack: () => applyState(false),
            });

            return () => {
              st.kill();
              applyState(false);
            };
          }

          const tween = gsap.to(glass, {
            ...FROST,
            ease: "none",
            scrollTrigger: {
              trigger: document.body,
              start: "top top",
              end: `+=${SCROLL_DISTANCE}`,
              scrub: 0.8,
              invalidateOnRefresh: true,
              onUpdate: (self) => {
                navRef.current?.classList.toggle(
                  "nav--frosted",
                  self.progress > 0.85,
                );
              },
            },
          });

          return () => {
            navRef.current?.classList.remove("nav--frosted");
            tween.scrollTrigger?.kill();
            tween.kill();
          };
        },
      );

      return () => mm.revert();
    },
    { scope: navRef },
  );

  return (
    <nav ref={navRef} aria-label="Main">
      <div ref={glassRef} className="nav-glass" aria-hidden="true" />
      <div className="nav-inner">
        <a href="#home" className="flex items-center gap-2">
          <img
            src="/images/logo.png"
            alt="Velvet pour"
            width={40}
            height={40}
            className="size-10 shrink-0 rounded-full object-cover"
          />
          <p>Velvet pour</p>
        </a>

        <ul>
          {navLinks.map((link) => (
            <li key={link.id}>
              <a href={`#${link.id}`}>{link.title}</a>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
};

export default Navbar;