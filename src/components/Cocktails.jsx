import { useRef } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { gsap, useGSAP } from "../gsap/register.js";
import { cocktailLists, mockTailLists } from "../constants/index.js";

gsap.registerPlugin(ScrollTrigger);

const INTRO_EASE = "cubic-bezier(0.23, 1, 0.32, 1)";
const ROW_DURATION = 0.35;
const STAGGER = 0.07;

const revealFrom = {
  opacity: 0,
  y: 24,
};

const Cocktails = () => {
  const sectionRef = useRef(null);
  const headingRef = useRef(null);
  const listRef = useRef(null);
  const mockHeadingRef = useRef(null);
  const mockListRef = useRef(null);

  useGSAP(
    () => {
      const section = sectionRef.current;
      const heading = headingRef.current;
      const list = listRef.current;
      const mockHeading = mockHeadingRef.current;
      const mockList = mockListRef.current;
      if (!section || !heading || !list || !mockHeading || !mockList) return;

      const leftRows = gsap.utils.toArray("li", list);
      const rightRows = gsap.utils.toArray("li", mockList);
      const leftTargets = [heading, ...leftRows];
      const rightTargets = [mockHeading, ...rightRows];
      const allTargets = [...leftTargets, ...rightTargets];

      gsap.set(allTargets, revealFrom);

      const fadeEaseProps = {
        opacity: 1,
        duration: 0.35,
        ease: INTRO_EASE,
        stagger: STAGGER,
      };

      const mm = gsap.matchMedia();

      mm.add(
        {
          isReduced: "(prefers-reduced-motion: reduce)",
          isDefault: "(prefers-reduced-motion: no-preference)",
        },
        (context) => {
          const { isReduced } = context.conditions;

          if (isReduced) {
            const st = ScrollTrigger.create({
              trigger: section,
              start: "top 90%",
              once: true,
              onEnter: () => {
                gsap.set(allTargets, { y: 0 });
                const tl = gsap.timeline();
                tl.to(leftTargets, { ...fadeEaseProps, y: 0 }, 0);
                tl.to(rightTargets, { ...fadeEaseProps, y: 0 }, 0);
              },
            });

            return () => {
              st.kill();
              gsap.set(allTargets, { clearProps: "opacity,transform" });
            };
          }

          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: section,
              start: "top 85%",
              end: "+=45%",
              scrub: 0.6,
              invalidateOnRefresh: true,
            },
          });

          const scrubReveal = {
            opacity: 1,
            y: 0,
            duration: ROW_DURATION,
            ease: "none",
            stagger: STAGGER,
          };

          tl.to(leftTargets, scrubReveal, 0);
          tl.to(rightTargets, scrubReveal, 0);

          return () => {
            tl.scrollTrigger?.kill();
            tl.kill();
            gsap.set(allTargets, { clearProps: "opacity,transform" });
          };
        },
      );

      return () => mm.revert();
    },
    { scope: sectionRef, dependencies: [] },
  );

  return (
    <section ref={sectionRef} id="cocktails" className="noisy">
      <img src="/images/cocktails-left.png" alt="" id="c-left-leaf" />
      <img src="/images/cocktails-right.png" alt="" id="c-right-leaf" />

      <div className="list">
        <div className="popular">
          <h2 ref={headingRef}>Most popular cocktails:</h2>
          <ul ref={listRef}>
            {cocktailLists.map((item) => (
              <li key={item.name}>
                <div>
                  <h3>{item.name}</h3>
                  <p>
                    {item.country} | {item.detail}
                  </p>
                </div>
                <span>- {item.price}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="loved">
          <h2 ref={mockHeadingRef}>Most loved mocktails:</h2>
          <ul ref={mockListRef}>
            {mockTailLists.map((item) => (
              <li key={item.name}>
                <div>
                  <h3>{item.name}</h3>
                  <p>
                    {item.country} | {item.detail}
                  </p>
                </div>
                <span>- {item.price}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
};

export default Cocktails;