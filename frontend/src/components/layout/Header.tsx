import { Container } from "@/components/ui/Container";
import { config } from "@/lib/config";

export function Header() {
  return (
    <header className="border-b border-white/10">
      <Container className="flex h-16 items-center justify-between">
        <span className="text-lg font-bold tracking-tight">
          {config.appName}
        </span>
        <span className="rounded-full border border-white/20 px-3 py-1 text-xs text-white/70">
          Foundation build
        </span>
      </Container>
    </header>
  );
}
