import { Button, Footer, Header, ThemeButton, Wordmark } from "@/components/ui";
import { openAndClose, uploadPageUrl } from "@/lib/open";

export default function Start() {
  return (
    <>
      <Header left={<Wordmark />} right={<ThemeButton />} />
      <section className="px-4 pt-7 pb-8">
        <span className="inline-grid place-items-center rounded-sm border-[1.5px] border-stamp px-1.5 py-1 text-[13px] font-medium leading-none text-stamp">
          v1
        </span>
        <h1 className="mt-4 text-[22px] leading-tight font-bold tracking-[-0.03em]">Start with your CV</h1>
        <p className="mt-2 leading-relaxed text-muted">
          Kept gives each CV you save a version number, then shows which job sites still have an old one.
        </p>
        <Button variant="stamp" className="mt-5 px-3.5 py-2 text-sm" onClick={() => openAndClose(uploadPageUrl())}>
          Add your CV
        </Button>
      </section>
      <Footer />
    </>
  );
}
