"use client";
// How to put the app on the home screen, in the words of the iPhone's own buttons.
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button, Group, Page, TextButton, TYPE } from "@/features/secondary/controls";
import { BACK } from "@/features/secondary/labels";
import { HOME } from "./content";
import type { Place } from "./place";

export function HomeGuide({ place, hasRecords, onBack, onDemo, onStay }: { place: Place; hasRecords: boolean; onBack?: () => void; onDemo?: () => void; onStay?: () => void }) {
  const router = useRouter();
  const [copied, setCopied] = useState<"" | "yes" | "no">("");
  const [title, lead, steps] = place === "wechat" ? [HOME.wechatTitle, HOME.wechatLead, HOME.wechat] : place === "other-ios" ? [HOME.wechatTitle, HOME.otherLead, HOME.other] : [HOME.title, HOME.lead, HOME.safari];
  const copy = () => { navigator.clipboard.writeText(window.location.origin).then(() => setCopied("yes")).catch(() => setCopied("no")); };
  const body = (
    <>
      {hasRecords ? (
        <Group title={HOME.haveTitle} note={HOME.have}>
          <Button quiet className="mt-3 w-full" onPress={() => router.push("/journal?v=backup")}>{HOME.backup}</Button>
        </Group>
      ) : null}
      <ol className="mt-7 flex list-none flex-col gap-5 p-0">
        {steps.map((x, i) => (
          <li key={x} className="flex gap-4">
            <span aria-hidden="true" className={`flex size-8 shrink-0 items-center justify-center rounded-dot bg-butter lining-nums ${TYPE.body} font-medium!`}>{i + 1}</span>
            <span className={`min-w-0 pt-0.5 ${TYPE.body}`}>{x}</span>
          </li>
        ))}
      </ol>
      {place === "other-ios" ? <Button className="mt-7 w-full" onPress={copy}>{copied === "yes" ? HOME.copied : HOME.copy}</Button> : null}
      {copied === "no" ? <p role="status" className={`mt-2 ${TYPE.secondary}`}>{HOME.copyFailed}</p> : null}
      <div className="mt-7 flex flex-col items-start">
        {onDemo ? <TextButton onPress={onDemo}>{HOME.demo}</TextButton> : null}
        {onStay ? <TextButton onPress={onStay}>{HOME.stay}</TextButton> : null}
      </div>
      <p className={`mt-6 ${TYPE.secondary}`}>{HOME.trial}</p>
    </>
  );
  if (onBack) return <Page title={title} lead={lead} back={BACK} onBack={onBack}>{body}</Page>;
  return (
    <div className={`px-5 pt-[max(env(safe-area-inset-top),2.5rem)] pb-14 ${TYPE.body}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/assets/icons/icon-180.png" alt="" width={72} height={72} className="size-[4.5rem] rounded-[1rem]" />
      <h1 className={`mt-5 ${TYPE.title}`}>{title}</h1>
      <p className={`mt-2 ${TYPE.secondary}`}>{lead}</p>
      {body}
    </div>
  );
}
