"use client";
// Shown after an answer about medicines or 近况 changed: which supplements may have other questions to ask now.
import { Notice, TextButton, TextLink, TYPE } from "@/features/secondary/controls";
import { updateProfile, type State } from "@/lib/store";
import { T } from "./content";

const seen = (s: State, id: string) => updateProfile({ needsReview: s.profile.needsReview.filter((x) => x !== id) });

export function ReviewNotice({ s, openItem }: { s: State; openItem?: (id: string) => void }) {
  const ids = s.profile.needsReview.filter((id) => s.items[id]);
  if (ids.length === 0) return null;
  return (
    <Notice className="mt-6">
      <h2 className={TYPE.name}>{T.reviewHead}</h2>
      <p className={`mt-1 ${TYPE.secondary} text-ink!`}>{T.reviewNote}</p>
      <ul className="mt-1">
        {ids.map((id) => (
          <li key={id} className="flex flex-wrap items-center justify-between gap-x-4">
            {openItem ? <TextLink onPress={() => openItem(id)}>{s.items[id].name}</TextLink> : <span className={TYPE.body}>{s.items[id].name}</span>}
            <TextButton onPress={() => seen(s, id)}>{T.reviewDone}<span className="sr-only">：{s.items[id].name}</span></TextButton>
          </li>
        ))}
      </ul>
    </Notice>
  );
}

/** The same on the supplement's own page. */
export function ReviewOne({ s, id }: { s: State; id: string }) {
  if (!s.profile.needsReview.includes(id)) return null;
  return (
    <Notice className="mt-5 pb-1!">
      <p className={`${TYPE.secondary} text-ink!`}>{T.reviewOne}</p>
      <TextButton onPress={() => seen(s, id)}>{T.reviewDone}</TextButton>
    </Notice>
  );
}
