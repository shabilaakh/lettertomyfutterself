"use client";

import { useState } from "react";
import { Button } from "@/components/ui";
import { categoryById } from "@/lib/journey/content";
import type { Entry } from "@/lib/journey/storage";
import { Bar, formatDate, Heading, StorageNote } from "./parts";

export default function History({
  entries,
  error,
  onEdit,
  onStory,
  onDelete,
  onNew,
  onBack,
}: {
  entries: Entry[];
  error: string;
  onEdit: (e: Entry) => void;
  onStory: (e: Entry) => void;
  onDelete: (e: Entry) => void;
  onNew: () => void;
  onBack: () => void;
}) {
  const [open, setOpen] = useState<string | null>(null);
  const [confirming, setConfirming] = useState<string | null>(null);
  const action = "min-h-11 min-w-11 px-1 text-[14px] font-semibold text-deep-purple underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-deep-purple";

  return (
    <section className="screen-enter mx-auto flex w-full max-w-[640px] flex-1 flex-col px-6 pb-10">
      <Bar onBack={onBack} />
      <Heading className="mt-3 text-[38px] text-deep-purple">
        <span className="jr-ink inline-block">Jurnalku</span>
      </Heading>
      <StorageNote className="mt-2" />
      {error && (
        <p role="alert" className="mt-4 text-[14px] font-semibold text-deep-purple">
          {error}
        </p>
      )}

      {entries.length === 0 ? (
        <div className="my-auto py-16">
          <p className="font-serif text-[24px] leading-snug italic text-deep-purple">Belum ada tulisan di browser ini.</p>
          <p className="mt-2 mb-6 text-[15px] text-tinta/85">Tulisan yang kamu simpan akan muncul di sini.</p>
          <Button onClick={onNew}>Mulai menulis</Button>
        </div>
      ) : (
        <>
          <ul className="mt-8 space-y-5">
            {entries.map((e) => {
              const expanded = open === e.id;
              return (
                <li key={e.id} className="jr-paper jr-page px-5 pt-5 pb-3">
                  <button type="button" aria-expanded={expanded} onClick={() => setOpen(expanded ? null : e.id)} className="block w-full text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-deep-purple">
                    <span className="flex flex-wrap justify-between gap-x-4 text-[13px] text-tinta/80">
                      <span className="font-semibold text-deep-purple">{categoryById(e.category).name}</span>
                      <span>{formatDate(e.updatedAt)}</span>
                    </span>
                    {expanded && <span className="mt-3 block font-serif text-[16px] italic text-royal-purple">{e.prompt}</span>}
                    <span className={`mt-2 block font-serif text-[18px] leading-relaxed break-words text-tinta ${expanded ? "whitespace-pre-wrap" : "line-clamp-3"}`}>{e.text}</span>
                  </button>
                  {confirming === e.id ? (
                    <div className="mt-2 flex flex-wrap items-center gap-x-4 border-t border-deep-purple/15 pt-1">
                      <span className="text-[14px] text-tinta">Hapus tulisan ini? Tidak bisa dikembalikan.</span>
                      <button type="button" className={action} onClick={() => onDelete(e)}>
                        Ya, hapus
                      </button>
                      <button type="button" className={action} onClick={() => setConfirming(null)}>
                        Batal
                      </button>
                    </div>
                  ) : (
                    <div className="mt-2 flex flex-wrap gap-x-5 border-t border-deep-purple/15 pt-1">
                      <button type="button" className={action} onClick={() => onStory(e)}>
                        Buat Story
                      </button>
                      <button type="button" className={action} onClick={() => onEdit(e)}>
                        Edit
                      </button>
                      <button type="button" className={action} onClick={() => setConfirming(e.id)}>
                        Hapus
                      </button>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
          <div className="mt-8">
            <Button onClick={onNew}>Tulis lagi</Button>
          </div>
        </>
      )}
    </section>
  );
}
