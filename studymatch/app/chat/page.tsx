import { Suspense } from "react";
import { LoadingState } from "@/components/loading-state";
import { ChatDemo } from "@/components/chat-demo";

export default function ChatPage() {
  return <Suspense fallback={<LoadingState label="Memuat obrolan…" />}><ChatDemo /></Suspense>;
}
