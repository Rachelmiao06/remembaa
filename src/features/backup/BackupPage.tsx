"use client";
// 备份与恢复: one file the person keeps, and the way back from it. A file is explained first; only the button under the
// explanation changes anything, and what was here is kept so that it can be taken back.
import { useId, useRef, useState, type FormEvent } from "react";
import { Button, css, Group, InfoRow, Notice, Page, Segments, SwitchRow, TextButton, TYPE } from "@/features/secondary/controls";
import { longDate } from "@/features/secondary/labels";
import { canLock, changesFrom, contentsOf, fileName, makeBackup, MAX_BYTES, mergeStates, readBackup, type Backup, type ReadError } from "@/lib/backup";
import { keepPictures, picturesOf } from "@/lib/backup-photos";
import { canShareFile, saveFile, shareFile } from "@/lib/hand-out";
import { dateKey } from "@/lib/intake";
import { bringIn, broughtInAt, takeBack, update, type State } from "@/lib/store";
import { BACKUP } from "./content";

const B = BACKUP;
const dayOfIso = (iso: string) => longDate(dateKey(new Date(iso)));

export function BackupPage({ s, back, onBack }: { s: State; back: string; onBack: () => void }) {
  if (s.demo) return <Page title={B.title} back={back} onBack={onBack} lead={B.demo}>{null}</Page>;
  return (
    <Page title={B.title} back={back} onBack={onBack} lead={B.lead}>
      <Make s={s} />
      <Restore s={s} />
    </Page>
  );
}

/** The same way back, for a phone that has nothing yet. */
export function RestorePage({ s, back, onBack }: { s: State; back: string; onBack: () => void }) {
  return <Page title={B.restore} back={back} onBack={onBack} lead={B.leadSetup}><Restore s={s} bare /></Page>;
}

function Password({ value, onChange, label }: { value: string; onChange: (v: string) => void; label: string }) {
  const id = useId();
  return (
    <div className="mt-2 flex flex-col gap-1.5">
      <label htmlFor={id} className={TYPE.secondary}>{label}</label>
      <input id={id} type="password" autoComplete="off" value={value} onChange={(e) => onChange(e.target.value)} className={`${css.field} ${TYPE.body} w-full`} />
    </div>
  );
}

function Make({ s }: { s: State }) {
  const [lock, setLock] = useState(false);
  const [password, setPassword] = useState("");
  const [said, setSaid] = useState("");
  const [busy, setBusy] = useState(false);
  const [lost, setLost] = useState(0);
  /** Made and waiting: a share sheet opens only straight from a tap, and locking takes longer than that allows. */
  const [ready, setReady] = useState<File | null>(null);
  const change = () => { setReady(null); setSaid(""); };
  const keep = (file: File) => { saveFile(file); update({ backedUpOn: dateKey(new Date()) }); setSaid(B.saved); };
  const hand = async (file: File) => {
    const r = canShareFile(file) ? await shareFile(file) : "unavailable";
    if (r === "unavailable") keep(file);
    else if (r === "done") { update({ backedUpOn: dateKey(new Date()) }); setSaid(""); }
  };
  const make = async () => {
    if (ready) return hand(ready);
    setBusy(true); setSaid(B.working);
    try {
      const now = new Date();
      const { photos, missing } = await picturesOf(s);
      const text = await makeBackup(s, now.toISOString(), { photos, ...(lock ? { password } : {}) });
      const file = new File([text], fileName(dateKey(now)), { type: "application/json" });
      setSaid("");
      setLost(missing);
      if (lock && canShareFile(file)) setReady(file);
      else await hand(file);
    } catch { setSaid(B.failed); }
    setBusy(false);
  };
  return (
    <Group title={B.make} note={s.backedUpOn ? B.last(longDate(s.backedUpOn)) : B.never} className="pt-7!">
      <p className={`mt-3 ${TYPE.body}`}>{B.contains}</p>
      {canLock() ? <SwitchRow label={B.lock} note={B.lockNote} on={lock} onChange={(on) => { setLock(on); setPassword(""); change(); }} /> : <p className={`mt-2 ${TYPE.secondary}`}>{B.lockUnavailable}</p>}
      {lock ? <Password label={`${B.password}（${B.passwordHint}）`} value={password} onChange={(v) => { setPassword(v); change(); }} /> : null}
      <Button className="mt-4 w-full" disabled={busy || (lock && password.length < 6)} onPress={make}>{ready ? B.shareFile : B.save}</Button>
      <p role="status" className={`mt-2 min-h-[1.4em] ${TYPE.secondary}`}>{said}</p>
      {lost > 0 ? <p className={`mt-1 ${TYPE.secondary}`}>{B.picturesMissing(lost)}</p> : null}
    </Group>
  );
}

type Opened = { text: string; error: ReadError | "too-large" | null; backup: Backup | null };

function Restore({ s, bare }: { s: State; bare?: boolean }) {
  const input = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<Opened | null>(null);
  const [password, setPassword] = useState("");
  const [said, setSaid] = useState("");
  const [asked, setAsked] = useState(false);
  const [way, setWay] = useState<"merge" | "replace">("merge");
  const undoAt = broughtInAt();

  const read = async (text: string, pass?: string) => {
    const r = await readBackup(text, dateKey(new Date()), pass);
    setFile({ text, error: r.ok ? null : r.error, backup: r.ok ? r.backup : null });
  };
  const pick = async (picked: File | undefined) => {
    setSaid(""); setPassword(""); setWay("merge");
    if (!picked) return;
    if (picked.size > MAX_BYTES) return setFile({ text: "", error: "too-large", backup: null });
    await read(await picked.text());
  };
  const unlock = (e: FormEvent) => { e.preventDefault(); if (file && password) void read(file.text, password); };

  const here = contentsOf(s);
  const empty = !s.onboarded && here.records === 0 && s.extras.length === 0;
  const change = file?.backup ? changesFrom(s, file.backup.state) : null;
  const inside = file?.backup ? contentsOf(file.backup.state) : null;
  const apply = async () => {
    const b = file?.backup;
    if (!b) return;
    /* The pictures first: a record never points at one that is not there yet. */
    const failed = await keepPictures(b.state, b.photos, dateKey(new Date()));
    const ok = bringIn(empty || way === "replace" ? { ...b.state, backedUpOn: s.backedUpOn ?? dateKey(new Date(b.exportedAt)) } : (now) => mergeStates(now, b.state));
    setSaid(!ok ? B.notDone : failed > 0 ? `${B.done}${B.picturesFailed(failed)}` : B.done);
    if (ok) setFile(null);
  };
  const lines = !change ? [] : way === "merge"
    ? [...(change.newNames.length ? [B.change.items(change.newNames.join("、"))] : []), ...(change.newRecords ? [B.change.records(change.newRecords)] : []), ...(change.different ? [B.change.different(change.different)] : [])]
    : [...(change.onlyHere ? [B.change.lose(change.onlyHere)] : []), ...(change.onlyHereNames.length ? [B.change.loseItems(change.onlyHereNames.join("、"))] : [])];

  return (
    <>
      <Group title={bare ? undefined : B.restore} note={bare ? undefined : B.restoreNote} className={bare ? "pt-6!" : ""}>
        <input ref={input} type="file" accept=".json,application/json" aria-hidden="true" className="sr-only" tabIndex={-1} onChange={(e) => { void pick(e.target.files?.[0]); e.target.value = ""; }} />
        <Button quiet={!bare || !!file?.backup} className="mt-3 w-full" onPress={() => input.current?.click()}>{file ? B.pickAgain : B.pick}</Button>
        <p role="status" className={`mt-2 ${TYPE.secondary}`}>{file?.error ? B.errors[file.error] : said}</p>
        {file?.error === "needs-password" || file?.error === "wrong-password" ? (
          <form onSubmit={unlock}>
            <Password label={B.password} value={password} onChange={setPassword} />
            <button type="submit" disabled={!password} className={`${css.button} ${css.buttonQuiet} ${TYPE.body} mt-3 w-full font-medium!`}>{B.open}</button>
          </form>
        ) : null}
      </Group>
      {file?.backup && inside && change ? (
        <Group title={B.inside}>
          <dl className="mt-2">
            <InfoRow label={B.madeOn}>{dayOfIso(file.backup.exportedAt)}</InfoRow>
            <InfoRow label={B.items}>{inside.names.join("、") || B.noItems}</InfoRow>
            <InfoRow label={B.records}>{B.recordsOf(inside.records, inside.days)}</InfoRow>
            {inside.first && inside.last ? <InfoRow label={B.period}>{longDate(inside.first)}{inside.last === inside.first ? "" : ` 至 ${longDate(inside.last)}`}</InfoRow> : null}
            {Object.keys(file.backup.photos).length ? <InfoRow label={B.pictures}>{B.picturesOf(Object.keys(file.backup.photos).length)}</InfoRow> : null}
            <InfoRow label={B.health}>{inside.health ? B.yes : B.no}</InfoRow>
          </dl>
          {empty ? null : (
            <>
              <h3 className={`mt-5 ${TYPE.name}`}>{B.how}</h3>
              <div className="mt-3"><Segments label={B.how} options={[{ id: "merge", label: B.merge }, { id: "replace", label: B.replace }]} value={way} onChange={setWay} /></div>
              <Notice className="mt-3">
                <p>{way === "merge" ? (s.onboarded ? B.mergeWill : B.mergeSetup) : B.replaceWill}</p>
                {lines.map((l) => <p key={l} className="mt-1 lining-nums">{l}</p>)}
                {way === "merge" && !change.newNames.length && !change.newRecords ? <p className="mt-1">{B.change.none}</p> : null}
              </Notice>
            </>
          )}
          <Button className="mt-4 w-full" onPress={() => void apply()}>{empty ? B.confirmFresh : way === "merge" ? B.confirmMerge : B.confirmReplace}</Button>
        </Group>
      ) : null}
      {undoAt && !bare ? (
        <Group title={B.undo} note={B.undoNote(dayOfIso(undoAt))}>
          {asked ? (
            <div className="mt-2 flex gap-6">
              <TextButton onPress={() => { setSaid(takeBack() ? B.undone : B.notDone); setAsked(false); setFile(null); }}>{B.undoYes}</TextButton>
              <TextButton onPress={() => setAsked(false)}>{B.cancel}</TextButton>
            </div>
          ) : <TextButton className="mt-1" onPress={() => setAsked(true)}>{B.undo}</TextButton>}
        </Group>
      ) : null}
    </>
  );
}
