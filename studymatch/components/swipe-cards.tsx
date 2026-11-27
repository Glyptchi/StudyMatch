"use client";

import { useEffect, useImperativeHandle, useLayoutEffect, useRef, useState, type Ref } from "react";
import Link from "next/link";
import Image from "next/image";
import { BookOpen, GraduationCap, MessageCircle, RotateCcw, X } from "lucide-react";
import { animate, motion, useMotionValue, useMotionValueEvent, useReducedMotion, useTransform, type AnimationPlaybackControls, type MotionValue, type PanInfo } from "motion/react";
import { students } from "@/lib/dummy-data";
import { addLikedStudent, removeLikedStudent, useLikedStudentIds } from "@/lib/browser-store";

type Student = (typeof students)[number];
const BUTTON_BACKGROUND = "rgba(0, 0, 0, 0.2)";

function ProfileContent({ student }: { student: Student }) {
  return (
    <>
      <Image src={student.photo} alt={`Foto profil dummy ${student.name}`} fill sizes="(min-width: 480px) 480px, 100vw" loading="eager" draggable={false} className="pointer-events-none object-cover object-[50%_20%]" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ background: "linear-gradient(to top, rgba(18, 49, 45, 0.55), rgba(18, 49, 45, 0.7) 35%, transparent 75%)" }} />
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

function SwipeDeck({ student, nextStudent, onDecision, onBusyChange, progress, ref }: {
  student: Student;
  nextStudent: Student;
  onDecision: (liked: boolean, restoreFocus: boolean) => void;
  onBusyChange: (busy: boolean) => void;
  progress: MotionValue<number>;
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
  const previewScale = useTransform(x, [-150, 0, 150], [1, 0.96, 1]);
  const previewY = useTransform(x, [-150, 0, 150], [0, 8, 0]);

  useMotionValueEvent(x, "change", value => {
    const threshold = Math.min(140, (cardRef.current?.offsetWidth ?? 390) * 0.28);
    progress.set(Math.max(-1, Math.min(1, value / threshold)));
  });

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
      </motion.article>
    </div>
  );
}

export function SwipeCards() {
  const [index, setIndex] = useState(0);
  const [history, setHistory] = useState<{ index: number; addedLike: boolean }[]>([]);
  const { likedIds } = useLikedStudentIds();
  const [feedback, setFeedback] = useState("");
  const [isLeaving, setIsLeaving] = useState(false);
  const deckRef = useRef<SwipeDeckControls>(null);
  const restoreFocusRef = useRef(false);
  const reduceMotion = useReducedMotion();
  const progress = useMotionValue(0);
  const bookScale = useTransform(progress, [0, 1], [1, 1.25]);
  const passScale = useTransform(progress, [-1, 0], [1.25, 1]);
  const bookOpacity = useTransform(progress, [-1, 0, 1], [0, 1, 1]);
  const passOpacity = useTransform(progress, [-1, 0, 1], [1, 1, 0]);
  const chatOpacity = useTransform(progress, [-1, 0, 1], [0, 1, 0]);
  const passBackground = useTransform(progress, [-1, 0], ["#000000", BUTTON_BACKGROUND]);
  const bookBackground = useTransform(progress, [0, 1], [BUTTON_BACKGROUND, "#f4a340"]);
  const bookColor = useTransform(progress, [0, 1], ["#ffffff", "#12312d"]);
  const student = students[index];

  useLayoutEffect(() => {
    progress.jump(0);
    if (restoreFocusRef.current) {
      deckRef.current?.focus();
      restoreFocusRef.current = false;
    }
  }, [index, progress]);

  function handleDecision(liked: boolean, restoreFocus: boolean) {
    restoreFocusRef.current = restoreFocus;
    const saved = !liked || addLikedStudent(student.id);
    setHistory(current => [...current, { index, addedLike: liked && saved && !likedIds.includes(student.id) }]);
    setFeedback(!saved ? "Suka belum tersimpan. Coba lagi." : liked ? `Kamu menyukai ${student.name}.` : `${student.name} dilewati.`);
    setIndex(current => (current + 1) % students.length);
    setIsLeaving(false);
  }

  function undoSwipe() {
    const previous = history.at(-1);
    if (!previous || isLeaving) return;
    const previousStudent = students[previous.index];
    if (previous.addedLike && !removeLikedStudent(previousStudent.id)) {
      setFeedback("Swipe belum bisa dibatalkan. Coba lagi.");
      return;
    }
    restoreFocusRef.current = false;
    setHistory(current => current.slice(0, -1));
    setIndex(previous.index);
    setFeedback(`Swipe ${previousStudent.name} dibatalkan.`);
  }

  return (
    <div className="relative isolate mx-auto flex min-h-0 w-full max-w-[480px] flex-1 flex-col overflow-hidden bg-[#12312d] lg:rounded-3xl">
      <SwipeDeck key={student.id} ref={deckRef} student={student} nextStudent={students[(index + 1) % students.length]} onDecision={handleDecision} onBusyChange={setIsLeaving} progress={progress} />
      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 h-28 bg-linear-to-b from-[#12312d]/60 to-transparent" aria-hidden="true" />
      <div className="absolute inset-x-0 top-0 z-20 flex items-center justify-between px-6 py-5 text-white">
        <Link href="/" className="text-xl font-bold tracking-tight lg:hidden">StudyMatch<span className="text-accent">.</span></Link>
        <span className="ml-auto rounded-full border border-white/20 bg-[#12312d]/30 px-3 py-1 text-xs font-medium backdrop-blur-sm">Profil demo</span>
      </div>
      <div className="absolute inset-x-0 bottom-0 z-20 flex flex-col items-center gap-3 px-5 pb-5 [@media(max-height:650px)]:gap-2 [@media(max-height:650px)]:pb-4">
        <div className="flex w-full max-w-[320px] items-center justify-between gap-4">
          <button type="button" onClick={undoSwipe} disabled={isLeaving || history.length === 0} aria-label="Batalkan swipe terakhir" style={{ backgroundColor: BUTTON_BACKGROUND }} className="flex size-11 items-center justify-center rounded-full text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white disabled:cursor-not-allowed"><RotateCcw size={22} aria-hidden="true" /></button>
          <motion.button onClick={() => deckRef.current?.choose(false)} disabled={isLeaving} aria-label={`Lewati ${student.name}`} style={{ scale: reduceMotion ? 1 : passScale, opacity: passOpacity, backgroundColor: passBackground }} className="flex size-14 items-center justify-center rounded-full text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white disabled:cursor-wait"><X size={27} aria-hidden="true" /><span className="sr-only">Lewati</span></motion.button>
          <motion.button onClick={() => deckRef.current?.choose(true)} disabled={isLeaving} aria-label={`Suka ${student.name}`} style={{ scale: reduceMotion ? 1 : bookScale, opacity: bookOpacity, backgroundColor: bookBackground, color: bookColor }} className="flex size-14 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white disabled:cursor-wait"><BookOpen size={29} aria-hidden="true" /><span className="sr-only">Suka</span></motion.button>
          <motion.div style={{ opacity: chatOpacity }}>
            <Link href="/chat" aria-label="Buka chat" style={{ backgroundColor: BUTTON_BACKGROUND }} className="flex size-11 items-center justify-center rounded-full text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"><MessageCircle size={22} aria-hidden="true" /></Link>
          </motion.div>
        </div>
        <p id="swipe-instructions" className="sr-only">Geser kanan untuk Suka, kiri untuk Lewati. Kamu juga bisa memakai tombol atau tombol panah keyboard.</p>
        <p role="status" className="min-h-4 text-center text-xs leading-4 text-white/90">{feedback || "Geser kanan untuk Suka, kiri untuk Lewati."}</p>
      </div>
    </div>
  );
}
