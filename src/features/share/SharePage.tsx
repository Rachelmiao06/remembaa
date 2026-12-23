"use client";
// 分享给家人: a picture of how the days went, made here and handed over by the person. Numbers only, unless a name is
// picked for this one picture. Nothing chosen on this page is saved, so no choice carries over to the next picture.
import { useEffect, useMemo, useRef, useState } from "react";
import { Sheep } from "@/components/ui";
import { Button, css, FieldRow, Fold, Group, Page, Picks, Segments, TextButton, TYPE } from "@/features/secondary/controls";
import { isSample } from "@/lib/day";
import { canShareFile, copyText, saveFile, shareFile } from "@/lib/hand-out";
import { cleanRange, lastWeek, nameable, pictureName, shareSummary, textOf, wordsOf } from "@/lib/share-summary";
import { updateProfile, type State } from "@/lib/store";
import { SHARE } from "./content";
import { drawPicture } from "./picture";

type Kind = (typeof SHARE.ranges)[number]["id"];
type Picture = { file: File; url: string };

export function SharePage({ s, today, back, onBack }: { s: State; today: string | null; back: string; onBack: () => void }) {
  return (
    <Page title={SHARE.title} back={back} onBack={onBack} lead={SHARE.lead}>
      {today ? <Maker s={s} today={today} /> : null}
      <Group title={SHARE.note} note={SHARE.noteHint}>
        <div className="mt-2"><FieldRow wide rows={3} max={80} label={SHARE.noteLabel} value={s.profile.familyNote} onChange={(familyNote) => updateProfile({ familyNote })} /></div>
      </Group>
    </Page>
  );
}

function Maker({ s, today }: { s: State; today: string }) {
  const [kind, setKind] = useState<Kind>("today");
  const [own, setOwn] = useState(() => lastWeek(today));
  const [message, setMessage] = useState("");
  const [picked, setPicked] = useState<string[]>([]);
  const [picture, setPicture] = useState<Picture | null>(null);
  const [failed, setFailed] = useState(false);
  const [said, setSaid] = useState("");
  const sheep = useRef<HTMLSpanElement>(null);

  const range = useMemo(() => (kind === "today" ? { from: today, to: today } : kind === "week" ? lastWeek(today) : cleanRange(own.from, own.to, today)), [kind, own, today]);
  const choices = useMemo(() => nameable(s, range), [s, range]);
  const summary = useMemo(() => shareSummary(s, range, today, picked), [s, range, today, picked]);
  const words = useMemo(() => wordsOf(summary, message), [summary, message]);
  const sample = isSample(s) ? SHARE.sample : null;
  const text = textOf(words);

  useEffect(() => {
    let current = true;
    const t = window.setTimeout(async () => {
      const drawing = sheep.current?.querySelector("svg");
      if (!drawing) return;
      try {
        const blob = await drawPicture({ summary, words, sheep: drawing, ownWords: !message.trim(), sample });
        if (!current) return;
        const url = URL.createObjectURL(blob);
        setFailed(false);
        setPicture((old) => { if (old) URL.revokeObjectURL(old.url); return { url, file: new File([blob], pictureName(summary), { type: "image/png" }) }; });
      } catch { if (current) { setFailed(true); setPicture(null); } }
    }, 200);
    return () => { current = false; window.clearTimeout(t); };
  }, [summary, words, message, sample]);

  const canShare = !!picture && canShareFile(picture.file);
  const save = () => { if (!picture) return; saveFile(picture.file); setSaid(SHARE.saved); };
  const share = async () => {
    if (!picture) return;
    setSaid("");
    if ((await shareFile(picture.file)) === "unavailable") save();
  };
  const copy = async () => setSaid((await copyText(text)) ? SHARE.copied : SHARE.copyFailed);

  return (
    <>
      <Group title={SHARE.range} className="pt-7!">
        <div className="mt-3"><Segments label={SHARE.range} options={SHARE.ranges} value={kind} onChange={(k) => { setKind(k); setSaid(""); }} /></div>
        {kind === "own" ? (
          <div className="mt-2">
            <FieldRow type="date" label={SHARE.from} latest={today} value={own.from} onChange={(from) => setOwn((o) => ({ ...o, from }))} />
            <FieldRow type="date" label={SHARE.to} latest={today} value={own.to} note={SHARE.rangeNote} onChange={(to) => setOwn((o) => ({ ...o, to }))} />
          </div>
        ) : null}
      </Group>

      <Group title={SHARE.preview}>
        <span ref={sheep} hidden><Sheep pose={summary.recorded > 0 ? "note" : "read"} /></span>
        <div className={`mt-3 p-3 ${css.panel}`}>
          {/* eslint-disable-next-line @next/next/no-img-element -- drawn on this device a moment ago */}
          {picture ? <img src={picture.url} alt={text} className="block w-full" /> : <p className={`py-16 text-center ${TYPE.secondary}`}>{failed ? SHARE.failed : SHARE.drawing}</p>}
        </div>
      </Group>

      <div className="mt-4 flex flex-col gap-2.5">
        {canShare ? <Button onPress={share}>{SHARE.share}</Button> : null}
        <Button quiet={canShare} disabled={!picture} onPress={save}>{SHARE.save}</Button>
        <Button quiet onPress={copy}>{SHARE.copy}</Button>
        <p role="status" className={`min-h-[1.4em] ${TYPE.secondary}`}>{said || (picture && !canShare ? SHARE.noShare : SHARE.hold)}</p>
      </div>

      <Group>
        <FieldRow wide label={SHARE.message} max={40} placeholder={SHARE.messageHint} value={message} onChange={setMessage} />
        {choices.length ? (
          <Fold title={SHARE.names} summary={picked.length ? SHARE.namesOn(picked.length) : SHARE.namesOff} className="mt-3">
            <p className={TYPE.secondary}>{SHARE.namesNote}</p>
            <Picks label={SHARE.names} options={choices.map((c) => ({ id: c.id, label: c.name }))} value={picked} onToggle={(id) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]))} />
            {picked.length ? <TextButton onPress={() => setPicked([])} className="mt-2">{SHARE.namesClear}</TextButton> : null}
          </Fold>
        ) : null}
      </Group>
    </>
  );
}
