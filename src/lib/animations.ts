// Motion — restrained, eases *in*. No bounce, no spring.
// Curves & timings from the Lee's Cafe design handoff.

const easeOut = [0.2, 0.7, 0.2, 1] as const;
const easeEmph = [0.16, 1, 0.3, 1] as const;

export const fadeInUp = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: easeOut },
  },
};

export const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1 } },
};

export const fadeIn = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.6, ease: easeOut } },
};

// Hero copy — slower, emphasized entrance.
export const heroReveal = {
  hidden: { opacity: 0, y: 28 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, ease: easeEmph },
  },
};
