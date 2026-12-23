"use client";
// Keeps the iPhone's notifications and the records in step. Draws nothing, and does nothing in a browser.
import { useEffect, useState } from "react";
import { dateKey } from "@/lib/intake";
import { isReady, leaveDemo, update, useStore } from "@/lib/store";
import { onWake } from "@/lib/wake";
import { NEWS, phone, useOnPhone } from "./bridge";
import { withAnswers } from "./merge";
import { phoneRemindersOn, planForPhone } from "./plan";

let sent = "";

async function fetchNews(inDemo: boolean) {
  const news = await phone.pull();
  /* The sample never takes in a real answer: it waits in the app until the sample is left. */
  if (news.open && inDemo) leaveDemo();
  if (news.answers.length > 0 && (!inDemo || news.open)) update((s) => withAnswers(s, news.answers, dateKey(new Date())));
  if (!news.open) return;
  /* A fresh page, so that whatever sheet was open is gone and the group stands on top. */
  const { day, moment } = news.open;
  window.location.assign(moment && day === dateKey(new Date()) ? `/?moment=${encodeURIComponent(moment)}` : "/");
}

export function Phone() {
  const on = useOnPhone();
  const s = useStore();
  const ready = isReady(s);
  const [today, setToday] = useState("");

  useEffect(() => {
    if (!on) return;
    const tick = () => setToday(dateKey(new Date()));
    const first = window.setTimeout(tick, 0);
    const timer = window.setInterval(tick, 30_000);
    const stop = onWake(tick);
    return () => { window.clearTimeout(first); window.clearInterval(timer); stop(); };
  }, [on]);

  useEffect(() => {
    if (!on || !ready) return;
    const go = () => { fetchNews(s.demo).catch(() => {}); };
    go();
    const stop = onWake(go);
    window.addEventListener(NEWS, go);
    return () => { stop(); window.removeEventListener(NEWS, go); };
  }, [on, ready, s.demo]);

  /* The whole plan goes over after every change that matters to it, and replaces the one before. */
  useEffect(() => {
    if (!on || !ready || !today || s.demo) return;
    const plan = planForPhone(s, today);
    const text = JSON.stringify(plan);
    if (text === sent) return;
    sent = text;
    phone.sync(plan).catch(() => { sent = ""; });
  }, [on, ready, today, s]);

  const wanted = on && ready && !s.demo && s.onboarded && phoneRemindersOn(s.profile);
  useEffect(() => { if (wanted) phone.ask().catch(() => {}); }, [wanted]);
  return null;
}
