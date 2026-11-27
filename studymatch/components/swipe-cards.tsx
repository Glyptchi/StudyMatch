"use client";

import { useEffect, useImperativeHandle, useLayoutEffect, useRef, useState, type Ref } from "react";
import Link from "next/link";
import { Heart, X } from "lucide-react";
import { animate, motion, useMotionValue, useReducedMotion, useTransform, type AnimationPlaybackControls, type PanInfo } from "motion/react";
import { students } from "@/lib/dummy-data";
import { addLikedStudent } from "@/lib/browser-store";

type Student = (typeof students)[number];

function ProfileContent({ student }: { student: Student }) {
  return (
    <>
      <div className={`flex min-h-0 flex-1 items-center justify-center overflow-hidden ${student.color}`}>
        <span className="text-6xl font-bold lg:text-9xl [@media(max-height:700px)]:text-4xl">{student.initials}</span>
      </div>
      <div className="shrink-0 p-5 lg:flex lg:w-1/2 lg:shrink lg:flex-col lg:justify-center lg:overflow-y-auto lg:p-8 [@media(max-height:700px)]:p-4">
        <p className="mb-2 text-xs font-medium text-primary [@media(max-height:650px)]:hidden">Rekomendasi untukmu · Demo</p>
        <h2 className="text-2xl font-bold lg:text-4xl [@media(max-height:650px)]:text-xl">{student.name}</h2>
        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{student.major} · {student.university}</p>
        <p className="mt-3 line-clamp-3 text-base leading-relaxed text-foreground/80 lg:line-clamp-none [@media(max-height:700px)]:hidden">{student.bio}</p>
        <div className="mt-4 flex flex-wrap gap-2">{student.subjects.map(subject => <span key={subject} className="rounded-full bg-muted px-3 py-1 text-sm text-foreground/80">{subject}</span>)}</div>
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
    <div className="relative isolate mb-2 min-h-0 flex-1">
      <motion.div aria-hidden="true" className="pointer-events-none absolute inset-0 flex flex-col overflow-hidden rounded-3xl border border-border bg-card lg:flex-row"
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
        className={`absolute inset-0 z-10 flex flex-col overflow-hidden rounded-3xl border border-border bg-card select-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary lg:flex-row ${isLeaving ? "cursor-default" : "cursor-grab active:cursor-grabbing"}`}>
        <ProfileContent student={student} />
        <motion.div aria-hidden="true" style={{ opacity: likeOpacity }} className="pointer-events-none absolute top-6 left-5 -rotate-12 rounded-xl border-4 border-accent bg-accent/95 px-4 py-2 text-3xl font-extrabold tracking-wider text-accent-foreground">LIKE</motion.div>
        <motion.div aria-hidden="true" style={{ opacity: passOpacity }} className="pointer-events-none absolute top-6 right-5 rotate-12 rounded-xl border-4 border-primary bg-secondary/95 px-4 py-2 text-3xl font-extrabold tracking-wider text-secondary-foreground">NOPE</motion.div>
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
    <div className="mx-auto flex min-h-0 w-full max-w-[430px] flex-1 flex-col gap-3 overflow-hidden lg:max-w-5xl">
      <SwipeDeck key={student.id} ref={deckRef} student={student} nextStudent={students[(index + 1) % students.length]} onDecision={handleDecision} onBusyChange={setIsLeaving} />
      <div className="relative z-20 mx-auto flex w-full shrink-0 gap-3 lg:max-w-sm">
        <button onClick={() => deckRef.current?.choose(false)} disabled={isLeaving} aria-label={`Lewati ${student.name}`} className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-2xl bg-secondary px-4 py-3 font-medium text-secondary-foreground hover:bg-secondary/75 disabled:cursor-wait disabled:opacity-60"><X size={20} aria-hidden="true" />Lewati</button>
        <button onClick={() => deckRef.current?.choose(true)} disabled={isLeaving} aria-label={`Suka ${student.name}`} className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-2xl bg-accent px-4 py-3 font-semibold text-accent-foreground hover:bg-accent/85 disabled:cursor-wait disabled:opacity-60"><Heart size={20} aria-hidden="true" />Suka</button>
      </div>
      <div className="shrink-0 text-center text-xs leading-4 text-muted-foreground">
        <p id="swipe-instructions">Geser kanan untuk Suka, kiri untuk Lewati.</p>
        <p role="status" className="min-h-4">{feedback || "Bisa pakai jari, mouse, atau tombol di bawah kartu."}</p>
      </div>
      <p className="shrink-0 text-center text-xs text-muted-foreground [@media(max-height:700px)]:hidden">Cari kelompok belajar? <Link href="/explore" className="font-medium text-primary underline">Buka Explore</Link></p>
    </div>
  );
}
