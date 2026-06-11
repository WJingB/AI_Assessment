import { type RefObject } from 'react';

import gsap from 'gsap';

import { useGSAP } from '@gsap/react';



gsap.registerPlugin(useGSAP);



export type CuteHoverTarget = {

  ref: RefObject<HTMLElement | null>;

  hoverBg: string;

  baseBg?: string;

};



type Options = {

  hoverTargets?: CuteHoverTarget[];

  enterSelector?: string;

};



const MOTION_DONE = 'data-motion-done';



function animateEnterTargets(

  targets: Element[],

  reduced: boolean

) {

  if (!targets.length) return;



  if (reduced) {

    gsap.set(targets, { opacity: 1, y: 0, clearProps: 'opacity,transform' });

    targets.forEach((el) => el.setAttribute(MOTION_DONE, '1'));

    return;

  }



  targets.forEach((el) => el.setAttribute(MOTION_DONE, '1'));

  gsap.fromTo(

    targets,

    { y: 28, opacity: 0 },

    {

      y: 0,

      opacity: 1,

      duration: 0.75,

      stagger: 0.14,

      ease: 'back.out(1.4)',

      clearProps: 'opacity,transform',

    }

  );

}



export function useCutePageMotion(scopeRef: RefObject<HTMLElement | null>, options?: Options) {

  useGSAP(

    () => {

      const scope = scopeRef.current;

      if (!scope) return;



      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      const enterSelector = options?.enterSelector ?? '.app-enter';

      const cleanups: (() => void)[] = [];



      const runEnter = () => {

        const pending = scope.querySelectorAll(`${enterSelector}:not([${MOTION_DONE}])`);

        animateEnterTargets(Array.from(pending), reduced);

      };



      runEnter();



      const observer = new MutationObserver(() => {

        runEnter();

      });

      observer.observe(scope, { childList: true, subtree: true });

      cleanups.push(() => observer.disconnect());



      const bindHover = (el: HTMLElement, hoverBg: string, baseBg: string) => {

        const onEnter = () => {

          gsap.to(el, { scale: 1.04, duration: 0.28, ease: 'back.out(2)' });

          gsap.to(el, { backgroundColor: hoverBg, duration: 0.25, ease: 'power2.out' });

        };

        const onLeave = () => {

          gsap.to(el, { scale: 1, duration: 0.28, ease: 'power2.out' });

          gsap.to(el, { backgroundColor: baseBg, duration: 0.25, ease: 'power2.out' });

        };

        el.addEventListener('mouseenter', onEnter);

        el.addEventListener('mouseleave', onLeave);

        cleanups.push(() => {

          el.removeEventListener('mouseenter', onEnter);

          el.removeEventListener('mouseleave', onLeave);

        });

      };



      const bindInteractive = () => {

        const interactiveEls = gsap.utils.toArray<HTMLElement>('.cute-interactive', scope);

        interactiveEls.forEach((el) => {

          if (el.dataset.hoverBound === '1') return;

          const hoverBg = el.dataset.hoverBg;

          if (!hoverBg) return;

          el.dataset.hoverBound = '1';

          bindHover(el, hoverBg, el.dataset.baseBg ?? '#FFFFFF');

        });

      };



      bindInteractive();



      const interactiveObserver = new MutationObserver(() => {

        bindInteractive();

      });

      interactiveObserver.observe(scope, { childList: true, subtree: true });

      cleanups.push(() => interactiveObserver.disconnect());



      options?.hoverTargets?.forEach(({ ref, hoverBg, baseBg }) => {

        const el = ref.current;

        if (!el) return;

        bindHover(el, hoverBg, baseBg ?? el.dataset.baseBg ?? '#FFFFFF');

      });



      return () => {

        cleanups.forEach((fn) => fn());

      };

    },

    { scope: scopeRef, dependencies: [options?.hoverTargets?.length ?? 0], revertOnUpdate: false }

  );

}

