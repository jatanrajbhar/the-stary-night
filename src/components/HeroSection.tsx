import { motion } from 'framer-motion';
import MumbaiSkyline from './MumbaiSkyline';

const rise = (delay: number) => ({
  initial: { opacity: 0, y: 28 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.8, delay, ease: [0.2, 0.7, 0.2, 1] as [number, number, number, number] },
});

/**
 * Name, intro, buttons and the whole skyline always share the first screen: type
 * and gaps scale with the window's height as well as its width, and the skyline
 * sits in the layout instead of floating behind the text. Phones held sideways
 * (the orientation:landscape rules) get the name on one line.
 */
export default function HeroSection() {
  return (
    <section className="relative flex min-h-[100svh] flex-col overflow-hidden">
      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col items-center justify-center px-5 pb-6 pt-16 text-center sm:px-8 lg:items-start lg:justify-center lg:pb-0 lg:text-left [@media(max-height:500px)_and_(orientation:landscape)]:pb-0 [@media(max-height:500px)_and_(orientation:landscape)]:pt-14">
        <motion.h1
          {...rise(0.1)}
          className="paint-text text-[min(22vw,14svh,9rem)] leading-[0.92] tracking-[-0.025em] lg:text-[min(10.5vw,16.5svh,9rem)] [@media(max-height:500px)_and_(orientation:landscape)]:text-[min(9vw,16svh)]"
        >
          Jatan <br className="[@media(max-height:500px)_and_(orientation:landscape)]:hidden" />
          Rajbhar
        </motion.h1>
        <motion.p
          {...rise(0.3)}
          className="paint-text mt-[min(1.75rem,3svh)] max-w-[24rem] text-[1.0625rem] font-medium leading-relaxed sm:max-w-[36rem] sm:text-lg lg:max-w-[44rem] lg:text-xl lg:leading-relaxed [@media(max-height:500px)_and_(orientation:landscape)]:max-w-[42rem] [@media(max-height:560px)]:text-[0.9375rem] [@media(max-height:560px)]:leading-snug"
        >
          Software developer in Mumbai. I build <span className="whitespace-nowrap">full-stack</span> systems in TypeScript, Python and Node.js, from the PostgreSQL schema to the React interface.
        </motion.p>
        <motion.div {...rise(0.45)} className="mt-[min(2rem,3svh)] flex justify-center gap-3 max-[359px]:gap-2 max-[359px]:[&>a]:px-4">
          <a href="#projects" className="btn-primary">See my work</a>
          <a href="#contact" className="btn-quiet !bg-background/85">Get in touch</a>
        </motion.div>
      </div>
      <MumbaiSkyline />
    </section>
  );
}
