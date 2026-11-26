import { PageHeading } from "@/components/page-heading";
import { ChatDemo } from "@/components/chat-demo";

export default function ChatPage() {
  return (
    <>
      <PageHeading title="Obrolan belajarmu" description="Sapa temanmu, mulai belajar bareng." />
      <ChatDemo />
    </>
  );
}
