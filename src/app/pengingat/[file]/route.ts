import { buildIcs } from "@/lib/ics";

/** The calendar file, the same for every visitor. Shown inline so phones open it in the calendar app. */
export const dynamic = "force-static";
export const dynamicParams = false;
export const generateStaticParams = () => [{ file: "id.ics" }, { file: "en.ics" }];

export async function GET(_: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  return new Response(buildIcs(file === "en.ics" ? "en" : "id"), {
    headers: { "Content-Type": "text/calendar; charset=utf-8", "Content-Disposition": `inline; filename="a-letter-to-my-future-self-2028.ics"` },
  });
}
