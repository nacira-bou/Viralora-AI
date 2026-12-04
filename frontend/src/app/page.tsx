import { Container } from "@/components/ui/Container";
import { ApiStatus } from "@/features/ApiStatus";

export default function Home() {
  return (
    <section className="flex-1 py-16 sm:py-24">
      <Container className="flex flex-col items-center gap-10 text-center">
        <div className="max-w-2xl space-y-5">
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
            Short-form videos, from brief to export.
          </h1>
          <p className="text-base text-white/70 sm:text-lg">
            Viralora AI will turn a creative brief into scripts, storyboards,
            voiceovers and 9:16 videos. The platform foundation is being built.
          </p>
        </div>
        <ApiStatus />
      </Container>
    </section>
  );
}
