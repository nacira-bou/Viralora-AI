import { Container } from "@/components/ui/Container";
import { config } from "@/lib/config";

export function Footer() {
  return (
    <footer className="border-t border-white/10 py-6 text-sm text-white/50">
      <Container>
        &copy; {new Date().getFullYear()} {config.appName}
      </Container>
    </footer>
  );
}
