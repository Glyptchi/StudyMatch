"use client";

import { useSearchParams } from "next/navigation";
import { students } from "@/lib/dummy-data";
import { ChatWorkspace } from "@/components/chat-workspace";

export function ChatDemo() {
  const params = useSearchParams();
  const requested = params.get("with");
  const initialId = students.some(student => student.id === requested) ? requested : null;
  return <ChatWorkspace key={initialId ?? "list"} initialId={initialId} />;
}
