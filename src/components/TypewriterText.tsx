import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';

interface TypewriterTextProps {
  phrases: string[];
  typingSpeed?: number;
  deletingSpeed?: number;
  pauseMs?: number;
  startDelayMs?: number;
  loop?: boolean;
  startOnView?: boolean;
  showCursor?: boolean;
  cursorClassName?: string;
  className?: string;
}

export default function TypewriterText({
  phrases,
  typingSpeed = 48,
  deletingSpeed = 26,
  pauseMs = 1700,
  startDelayMs = 0,
  loop = true,
  startOnView = false,
  showCursor = true,
  cursorClassName = 'bg-amber-400',
  className = '',
}: TypewriterTextProps) {
  const prefersReducedMotion = useReducedMotion();
  const containerRef = useRef<HTMLSpanElement | null>(null);
  const [hasEnteredView, setHasEnteredView] = useState(!startOnView);
  const [delayPassed, setDelayPassed] = useState(startDelayMs === 0);
  const [phraseIdx, setPhraseIdx] = useState(0);
  const [charCount, setCharCount] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);

  const activePhrase = phrases[phraseIdx] ?? '';

  useEffect(() => {
    if (!startOnView || hasEnteredView) return;
    const el = containerRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setHasEnteredView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.25 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [startOnView, hasEnteredView]);

  useEffect(() => {
    if (!hasEnteredView || startDelayMs === 0) return;
    const delayTimer = window.setTimeout(() => setDelayPassed(true), startDelayMs);
    return () => window.clearTimeout(delayTimer);
  }, [hasEnteredView, startDelayMs]);

  useEffect(() => {
    if (prefersReducedMotion || !hasEnteredView || !delayPassed || phrases.length === 0) {
      return;
    }

    // One-shot finish when not looping
    if (!loop && phraseIdx === phrases.length - 1 && charCount === activePhrase.length && !isDeleting) {
      return;
    }

    let timeoutMs = isDeleting ? deletingSpeed : typingSpeed;

    if (!isDeleting && charCount === activePhrase.length) {
      timeoutMs = pauseMs;
    } else if (isDeleting && charCount === 0) {
      timeoutMs = 260;
    }

    const timer = window.setTimeout(() => {
      if (!isDeleting) {
        if (charCount < activePhrase.length) {
          setCharCount((prev) => prev + 1);
        } else {
          setIsDeleting(true);
        }
      } else if (charCount > 0) {
        setCharCount((prev) => prev - 1);
      } else {
        setIsDeleting(false);
        setPhraseIdx((prev) => (prev + 1) % phrases.length);
      }
    }, timeoutMs);

    return () => window.clearTimeout(timer);
  }, [
    activePhrase.length,
    charCount,
    delayPassed,
    deletingSpeed,
    hasEnteredView,
    isDeleting,
    loop,
    pauseMs,
    phraseIdx,
    phrases.length,
    prefersReducedMotion,
    typingSpeed,
  ]);

  if (prefersReducedMotion) {
    return <span className={className}>{phrases[0] ?? ''}</span>;
  }

  const displayedText = activePhrase.slice(0, charCount);
  const finishedOneShot =
    !loop && phraseIdx === phrases.length - 1 && charCount === activePhrase.length && !isDeleting;

  return (
    <span ref={containerRef} className={className}>
      <span>{displayedText}</span>
      {showCursor && !finishedOneShot && (
        <motion.span
          animate={{ opacity: [1, 0, 1] }}
          transition={{ duration: 0.85, repeat: Infinity, ease: 'linear' }}
          className={`ml-1 inline-block h-[0.95em] w-[2px] translate-y-[0.1em] align-baseline ${cursorClassName}`}
          aria-hidden="true"
        />
      )}
    </span>
  );
}
