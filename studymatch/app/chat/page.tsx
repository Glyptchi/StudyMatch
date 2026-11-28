import { Suspense } from "react";
import { ChatDemo } from "@/components/chat-demo";

export default function ChatPage() {
  return <Suspense fallback={<p role="status" className="py-12 text-center text-muted-foreground">Memuat obrolan…</p>}><ChatDemo /></Suspense>;
}
