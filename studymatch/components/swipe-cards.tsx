"use client";

import { useEffect, useImperativeHandle, useLayoutEffect, useRef, useState, type Ref } from "react";
import Link from "next/link";
import Image from "next/image";
import { GraduationCap, Heart, X } from "lucide-react";
import { animate, motion, useMotionValue, useReducedMotion, useTransform, type AnimationPlaybackControls, type PanInfo } from "motion/react";
import { students } from "@/lib/dummy-data";
import { addLikedStudent } from "@/lib/browser-store";

type Student = (typeof students)[number];

function ProfileContent({ student }: { student: Student }) {
  return (
    <>
      <Image src={student.photo} alt={`Foto profil dummy ${student.name}`} fill sizes="(min-width: 480px) 480px, 100vw" loading="eager" draggable={false} className="pointer-events-none object-cover object-[50%_20%]" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-linear-to-t from-[#12312d] via-[#12312d]/80 via-35% to-transparent to-75%" />
      <div className="absolute inset-x-0 bottom-32 px-6 text-white [@media(max-height:650px)]:bottom-28 [@media(max-height:650px)]:px-5">
        <h2 className="text-[2rem] leading-tight font-bold tracking-tight [@media(max-height:650px)]:text-3xl">{student.name}</h2>
        <p className="mt-3 flex items-start gap-2 text-lg leading-snug font-semibold [@media(max-height:650px)]:mt-2"><GraduationCap size={21} aria-hidden="true" className="mt-0.5 shrink-0" />{student.major}</p>
        <p className="mt-1 text-base leading-relaxed font-medium text-white/95">{student.university}</p>
        <div className="mt-4 flex flex-wrap gap-2 [@media(max-height:650px)]:mt-3">
          {student.subjects.map(subject => <span key={subject} className="rounded-full border border-white/25 bg-white/15 px-3 py-1 text-xs font-medium text-white backdrop-blur-sm">{subject}</span>)}
        </div>
      </div>
    </>
  );
}

type SwipeDeckControls = { choose: (liked: boolean) => void; focus: () => void };

function SwipeDeck({ student, nextStudent, onDecision, onBusyChange, ref }: {
  student: Student;
  nextStudent: Student;
  onDecision: (liked: boolean, restoreFocus: boolean) => void;
  onBusyChange: (busy: boolean) => void;
  ref: Ref<SwipeDeckControls>;
}) {
  const [isLeaving, setIsLeaving] = useState(false);
  const cardRef = useRef<HTMLElement>(null);
  const animationRef = useRef<AnimationPlaybackControls | null>(null);
  const busyRef = useRef(false);
  const mountedRef = useRef(true);
  const reduceMotion = useReducedMotion();
  const x = useMotionValue(0);
  const rotate = useTransform(x, value => reduceMotion ? 0 : Math.max(-12, Math.min(12, value / 18)));
  const likeOpacity = useTransform(x, [15, 90], [0, 1]);
  const passOpacity = useTransform(x, [-90, -15], [1, 0]);
  const previewScale = useTransform(x, [-150, 0, 150], [1, 0.96, 1]);
  const previewY = useTransform(x, [-150, 0, 150], [0, 8, 0]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      animationRef.current?.stop();
    };
  }, []);

  useImperativeHandle(ref, () => ({
    choose,
    focus: () => cardRef.current?.focus({ preventScroll: true }),
  }));

  function resetCard() {
    if (busyRef.current) return;
    animationRef.current?.stop();
    if (reduceMotion) {
      x.jump(0);
    } else {
      animationRef.current = animate(x, 0, { type: "spring", stiffness: 480, damping: 34, mass: 0.7 });
    }
  }

  async function choose(liked: boolean) {
    if (busyRef.current) return;
    busyRef.current = true;
    const restoreFocus = document.activeElement === cardRef.current;
    setIsLeaving(true);
    onBusyChange(true);
    animationRef.current?.stop();

    if (!reduceMotion) {
      const distance = (cardRef.current?.offsetWidth ?? 390) + 120;
      const exit = animate(x, liked ? distance : -distance, { duration: 0.24, ease: [0.2, 0.7, 0.2, 1] });
      animationRef.current = exit;
      await exit;
    }

    if (!mountedRef.current) return;
    onDecision(liked, restoreFocus);
  }

  function finishDrag(event: PointerEvent, info: PanInfo) {
    const distance = x.get();
    const width = cardRef.current?.offsetWidth ?? 390;
    const threshold = Math.min(140, width * 0.28);
    const horizontal = Math.abs(info.offset.x) > Math.abs(info.offset.y);
    const quickFlick = Math.abs(distance) > width * 0.12
      && Math.abs(info.velocity.x) > 700
      && Math.sign(info.velocity.x) === Math.sign(distance);

    if (event.type !== "pointercancel" && horizontal && (Math.abs(distance) >= threshold || quickFlick)) {
      void choose(distance > 0);
    } else {
      resetCard();
    }
  }

  return (
    <div className="relative isolate min-h-0 flex-1">
      <motion.div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden bg-[#12312d] lg:rounded-3xl"
        style={{ scale: reduceMotion ? 1 : previewScale, y: reduceMotion ? 0 : previewY }}>
        <ProfileContent student={nextStudent} />
      </motion.div>
      <motion.article ref={cardRef} tabIndex={0}
        aria-label={`Profil ${student.name}`} aria-describedby="swipe-instructions" aria-busy={isLeaving}
        drag={isLeaving ? false : "x"} dragMomentum={false}
        onDragStart={() => animationRef.current?.stop()}
        onDragEnd={finishDrag}
        onKeyDown={event => {
          if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
            event.preventDefault();
            void choose(event.key === "ArrowRight");
          }
        }}
        style={{ x, rotate, touchAction: "pan-y pinch-zoom", transformOrigin: "50% 80%" }}
        className={`absolute inset-0 z-10 overflow-hidden bg-[#12312d] select-none focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-accent lg:rounded-3xl ${isLeaving ? "cursor-default" : "cursor-grab active:cursor-grabbing"}`}>
        <ProfileContent student={student} />
        <motion.div aria-hidden="true" style={{ opacity: likeOpacity }} className="pointer-events-none absolute top-24 left-5 -rotate-12 rounded-xl border-4 border-accent bg-accent/95 px-4 py-2 text-3xl font-extrabold tracking-wider text-accent-foreground">LIKE</motion.div>
        <motion.div aria-hidden="true" style={{ opacity: passOpacity }} className="pointer-events-none absolute top-24 right-5 rotate-12 rounded-xl border-4 border-primary bg-secondary/95 px-4 py-2 text-3xl font-extrabold tracking-wider text-secondary-foreground">NOPE</motion.div>
      </motion.article>
    </div>
  );
}

export function SwipeCards() {
  const [index, setIndex] = useState(0);
  const [feedback, setFeedback] = useState("");
  const [isLeaving, setIsLeaving] = useState(false);
  const deckRef = useRef<SwipeDeckControls>(null);
  const restoreFocusRef = useRef(false);
  const student = students[index];

  useLayoutEffect(() => {
    if (restoreFocusRef.current) {
      deckRef.current?.focus();
      restoreFocusRef.current = false;
    }
  }, [index]);

  function handleDecision(liked: boolean, restoreFocus: boolean) {
    restoreFocusRef.current = restoreFocus;
    const saved = !liked || addLikedStudent(student.id);
    setFeedback(!saved ? "Suka belum tersimpan. Coba lagi." : liked ? `Kamu menyukai ${student.name}.` : `${student.name} dilewati.`);
    setIndex(current => (current + 1) % students.length);
    setIsLeaving(false);
  }

  return (
    <div className="relative isolate mx-auto flex min-h-0 w-full max-w-[480px] flex-1 flex-col overflow-hidden bg-[#12312d] lg:rounded-3xl">
      <SwipeDeck key={student.id} ref={deckRef} student={student} nextStudent={students[(index + 1) % students.length]} onDecision={handleDecision} onBusyChange={setIsLeaving} />
      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 h-28 bg-linear-to-b from-[#12312d]/60 to-transparent" aria-hidden="true" />
      <div className="absolute inset-x-0 top-0 z-20 flex items-center justify-between px-6 py-5 text-white">
        <Link href="/" className="text-xl font-bold tracking-tight lg:hidden">StudyMatch<span className="text-accent">.</span></Link>
        <span className="ml-auto rounded-full border border-white/20 bg-[#12312d]/30 px-3 py-1 text-xs font-medium backdrop-blur-sm">Profil demo</span>
      </div>
      <div className="absolute inset-x-0 bottom-0 z-20 flex flex-col items-center gap-3 px-5 pb-5 [@media(max-height:650px)]:gap-2 [@media(max-height:650px)]:pb-4">
        <div className="flex items-center justify-center gap-6">
          <button onClick={() => deckRef.current?.choose(false)} disabled={isLeaving} aria-label={`Lewati ${student.name}`} className="flex size-14 items-center justify-center rounded-full bg-secondary text-secondary-foreground shadow-lg transition-colors hover:bg-secondary/85 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white disabled:cursor-wait disabled:opacity-60"><X size={27} aria-hidden="true" /><span className="sr-only">Lewati</span></button>
          <button onClick={() => deckRef.current?.choose(true)} disabled={isLeaving} aria-label={`Suka ${student.name}`} className="flex size-16 items-center justify-center rounded-full bg-accent text-accent-foreground shadow-lg transition-colors hover:bg-accent/85 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white disabled:cursor-wait disabled:opacity-60"><Heart size={29} aria-hidden="true" /><span className="sr-only">Suka</span></button>
        </div>
        <p id="swipe-instructions" className="sr-only">Geser kanan untuk Suka, kiri untuk Lewati. Kamu juga bisa memakai tombol atau tombol panah keyboard.</p>
        <p role="status" className="min-h-4 text-center text-xs leading-4 text-white/90">{feedback || "Geser kanan untuk Suka, kiri untuk Lewati."}</p>
      </div>
    </div>
  );
}
