import Image from "next/image";
import Link from "next/link";

export function StudyMatchLogo() {
  return <Image src="/StudyMatchLogo.svg" alt="StudyMatch" width={216} height={40} unoptimized loading="eager" className="mx-auto h-8 w-auto lg:h-9" />;
}

export function AppHeader() {
  return (
    <header data-app-header className="relative z-50 flex h-14 shrink-0 items-center justify-center border-b border-border bg-card px-5 lg:h-16 lg:px-8">
      <Link href="/" aria-label="StudyMatch beranda" className="inline-flex min-h-11 items-center rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"><StudyMatchLogo /></Link>
    </header>
  );
}
