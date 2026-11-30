"use client";

import { useEffect, useImperativeHandle, useLayoutEffect, useRef, useState, type Ref } from "react";
import Link from "next/link";
import { BookOpen, ChevronUp, MessageCircle, RotateCcw, X } from "lucide-react";
import { animate, motion, useMotionValue, useMotionValueEvent, useReducedMotion, useTransform, type AnimationPlaybackControls, type MotionValue, type PanInfo } from "motion/react";
import { students } from "@/lib/dummy-data";
import { connectionCopy } from "@/lib/connection-copy";
import type { ExploreCategory } from "@/lib/explore-categories";
import { addLikedStudent, blockStudent, getLikedStudentIds, removeLikedStudent, useBlockedStudentIds } from "@/lib/browser-store";
import { SwipeProfileContent as ProfileContent } from "@/components/swipe-profile-content";
import { ProfileDetails } from "@/components/profile-details";
import { SwipeChatRequest } from "@/components/swipe-chat-request";

type Student = (typeof students)[number];
const BUTTON_BACKGROUND = "rgba(0, 0, 0, 0.2)";

type SwipeDeckControls = { choose: (liked: boolean) => void; focus: () => void; openDetails: () => void };

function SwipeDeck({ student, nextStudent, isLeaving, onDecision, onBusyChange, onOpenDetails, progress, ref }: {
  student: Student;
  nextStudent: Student;
  isLeaving: boolean;
  onDecision: (liked: boolean, restoreFocus: boolean) => void;
  onBusyChange: (busy: boolean) => void;
  onOpenDetails: () => void;
  progress: MotionValue<number>;
  ref: Ref<SwipeDeckControls>;
}) {
  const cardRef = useRef<HTMLElement>(null);
  const animationRef = useRef<AnimationPlaybackControls | null>(null);
  const busyRef = useRef(false);
  const mountedRef = useRef(true);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const pointerStartRef = useRef<{ x: number; y: number } | null>(null);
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
    openDetails,
  }));

  function openDetails() {
    if (busyRef.current) return;
    animationRef.current?.stop();
    x.jump(0);
    onOpenDetails();
  }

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
      <motion.div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden bg-[#12312d] motion-reduce:transform-none! lg:rounded-3xl"
        style={{ scale: previewScale, y: previewY }}>
        <ProfileContent student={nextStudent} />
      </motion.div>
      <motion.article ref={cardRef} tabIndex={0}
        aria-label={`Profile of ${student.name}`} aria-describedby="swipe-instructions" aria-busy={isLeaving}
        drag={isLeaving ? false : "x"} dragMomentum={false}
        onDragStart={() => animationRef.current?.stop()}
        onDragEnd={finishDrag}
        onPointerDown={event => { pointerStartRef.current = event.pointerType === "touch" ? null : { x: event.clientX, y: event.clientY }; }}
        onPointerUp={event => {
          const start = pointerStartRef.current;
          if (start && event.clientY - start.y < -70 && Math.abs(event.clientY - start.y) > Math.abs(event.clientX - start.x) * 1.3) openDetails();
          pointerStartRef.current = null;
        }}
        onPointerCancel={() => { pointerStartRef.current = null; }}
        onTouchStart={event => { touchStartRef.current = event.touches.length === 1 ? { x: event.touches[0].clientX, y: event.touches[0].clientY } : null; }}
        onTouchEnd={event => {
          const start = touchStartRef.current, end = event.changedTouches[0];
          if (start && end && end.clientY - start.y < -70 && Math.abs(end.clientY - start.y) > Math.abs(end.clientX - start.x) * 1.3) openDetails();
          touchStartRef.current = null;
        }}
        onTouchCancel={() => { touchStartRef.current = null; }}
        onKeyDown={event => {
          if (event.key === "ArrowUp") { event.preventDefault(); openDetails(); }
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

export function SwipeCards({ profiles = students, category }: { profiles?: Student[]; category?: ExploreCategory }) {
  const { blockedIds, isReady: blockedListReady } = useBlockedStudentIds();
  const availableProfiles = profiles.filter(profile => !blockedIds.includes(profile.id));
  const [index, setIndex] = useState(0);
  const [history, setHistory] = useState<{ index: number; addedLike: boolean }[]>([]);
  const [isLeaving, setIsLeaving] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const chatButtonRef = useRef<HTMLButtonElement>(null);
  const detailsButtonRef = useRef<HTMLButtonElement>(null);
  const deckRef = useRef<SwipeDeckControls>(null);
  const pendingBlockIdRef = useRef<string | null>(null);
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
  const activeIndex = availableProfiles.length ? index % availableProfiles.length : 0;
  const student = availableProfiles[activeIndex];

  useLayoutEffect(() => {
    progress.jump(0);
    if (restoreFocusRef.current) {
      deckRef.current?.focus();
      restoreFocusRef.current = false;
    }
  }, [index, progress]);

  if (!blockedListReady) return <div role="status" className="mx-auto flex min-h-64 w-full max-w-[480px] flex-1 items-center justify-center rounded-3xl bg-[#12312d] text-sm text-white">Loading profiles…</div>;
  if (!student) return <div className="mx-auto flex min-h-64 w-full max-w-[480px] flex-1 flex-col items-center justify-center rounded-3xl bg-[#12312d] px-6 text-center text-white"><h2 className="text-xl font-bold">No profiles to show</h2><p className="mt-2 text-sm text-white/75">There are no available profiles in this feed right now.</p></div>;

  function handleDecision(liked: boolean, restoreFocus: boolean) {
    restoreFocusRef.current = restoreFocus;
    const blockingThisStudent = pendingBlockIdRef.current === student.id;
    pendingBlockIdRef.current = null;
    if (blockingThisStudent && blockStudent(student.id)) {
      removeLikedStudent(student.id);
      setHistory([]);
      setIndex((activeIndex + 1) % availableProfiles.length);
      setIsLeaving(false);
      return;
    }
    const wasLiked = getLikedStudentIds().includes(student.id);
    const saved = !liked || addLikedStudent(student.id);
    setHistory(current => [...current, { index: activeIndex, addedLike: liked && saved && !wasLiked }]);
    setIndex((activeIndex + 1) % availableProfiles.length);
    setIsLeaving(false);
  }

  function handleBlockCurrentStudent() {
    pendingBlockIdRef.current = student.id;
    setDetailsOpen(false);
    void deckRef.current?.choose(false);
  }

  function handleReportCurrentStudent() {
    setDetailsOpen(false);
    void deckRef.current?.choose(false);
  }

  function handleMessageSent() {
    setChatOpen(false);
    void deckRef.current?.choose(true);
  }

  function undoSwipe() {
    const previous = history.at(-1);
    if (!previous || isLeaving) return;
    const previousStudent = availableProfiles[previous.index];
    if (!previousStudent) return;
    if (previous.addedLike && !removeLikedStudent(previousStudent.id)) {
      return;
    }
    restoreFocusRef.current = false;
    setHistory(current => current.slice(0, -1));
    setIndex(previous.index);
  }

  return (
    <div className="relative isolate mx-auto flex min-h-0 w-full max-w-[480px] flex-1 flex-col overflow-hidden bg-[#12312d] lg:rounded-3xl">
      <SwipeDeck key={student.id} ref={deckRef} student={student} nextStudent={availableProfiles[(activeIndex + 1) % availableProfiles.length]} isLeaving={isLeaving} onDecision={handleDecision} onBusyChange={setIsLeaving} onOpenDetails={() => setDetailsOpen(true)} progress={progress} />
      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 h-28 bg-linear-to-b from-[#12312d]/60 to-transparent" aria-hidden="true" />
      {category && <div className="absolute inset-x-0 top-0 z-20 flex items-center justify-between gap-3 px-5 py-4 text-white">
        <Link href="/explore" className="min-w-0 rounded-full border border-white/20 bg-[#12312d]/50 px-3 py-2 text-sm font-semibold backdrop-blur-sm focus-visible:outline-2 focus-visible:outline-white"><span className="sr-only">Explore: </span>{category.title}</Link><Link href="/swipe" className="flex min-h-11 shrink-0 items-center gap-1.5 rounded-full bg-[#12312d]/50 px-3 text-sm font-medium backdrop-blur-sm focus-visible:outline-2 focus-visible:outline-white" aria-label="Show all profiles">All<X size={16} aria-hidden="true" /></Link>
      </div>}
      <div className="absolute inset-x-0 bottom-0 z-20 flex flex-col items-center gap-1 px-5 pb-2">
        <div className="flex w-full max-w-[320px] items-center justify-between gap-4">
          <button type="button" onClick={undoSwipe} disabled={isLeaving || history.length === 0} aria-label="Undo last swipe" style={{ backgroundColor: BUTTON_BACKGROUND }} className="flex size-11 items-center justify-center rounded-full text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white disabled:cursor-not-allowed"><RotateCcw size={22} aria-hidden="true" /></button>
          <motion.button onClick={() => deckRef.current?.choose(false)} disabled={isLeaving} aria-label={`${connectionCopy.pass} ${student.name}`} style={{ scale: reduceMotion ? 1 : passScale, opacity: passOpacity, backgroundColor: passBackground }} className="flex size-14 items-center justify-center rounded-full text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white disabled:cursor-wait"><X size={27} aria-hidden="true" /><span className="sr-only">{connectionCopy.pass}</span></motion.button>
          <motion.button onClick={() => deckRef.current?.choose(true)} disabled={isLeaving} aria-label={`${connectionCopy.interested} in ${student.name}`} style={{ scale: reduceMotion ? 1 : bookScale, opacity: bookOpacity, backgroundColor: bookBackground, color: bookColor }} className="flex size-14 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white disabled:cursor-wait"><BookOpen size={29} aria-hidden="true" /><span className="sr-only">{connectionCopy.interested}</span></motion.button>
          <motion.button ref={chatButtonRef} type="button" onClick={() => setChatOpen(true)} disabled={isLeaving} aria-label={`${connectionCopy.sendOpening} to ${student.name}`} aria-haspopup="dialog" aria-expanded={chatOpen} style={{ opacity: chatOpacity, backgroundColor: BUTTON_BACKGROUND }} className="flex size-11 items-center justify-center rounded-full text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white disabled:cursor-wait"><MessageCircle size={22} aria-hidden="true" /></motion.button>
        </div>
        <button ref={detailsButtonRef} type="button" onClick={() => deckRef.current?.openDetails()} disabled={isLeaving} aria-haspopup="dialog" aria-expanded={detailsOpen} className="flex min-h-11 items-center gap-1.5 rounded-full px-5 text-sm font-semibold text-white/90 focus-visible:outline-2 focus-visible:outline-white disabled:opacity-50"><ChevronUp size={17} aria-hidden="true" />View profile</button>
        <p id="swipe-instructions" className="sr-only">Swipe right to show interest, left to pass, or up to view the full profile. You can also use the buttons or arrow keys.</p>
      </div>
      <ProfileDetails profile={{ ...student, school: student.university }} open={detailsOpen} onOpenChange={setDetailsOpen} returnFocusRef={detailsButtonRef} onBlock={handleBlockCurrentStudent} onReport={handleReportCurrentStudent} actions={<div className="flex gap-3"><button type="button" onClick={() => { setDetailsOpen(false); void deckRef.current?.choose(false); }} className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full border border-border text-sm font-semibold"><X size={19} aria-hidden="true" />{connectionCopy.pass}</button><button type="button" onClick={() => { setDetailsOpen(false); void deckRef.current?.choose(true); }} className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full bg-accent px-4 text-sm font-semibold text-accent-foreground"><BookOpen size={20} aria-hidden="true" />{connectionCopy.interested}</button></div>} />
      <SwipeChatRequest key={`chat-${student.id}`} student={student} open={chatOpen} onOpenChange={setChatOpen} onSent={handleMessageSent} returnFocusRef={chatButtonRef} />
    </div>
  );
}
