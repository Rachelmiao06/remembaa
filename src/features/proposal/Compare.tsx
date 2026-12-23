"use client";
// Current app and proposal side by side. The current app runs unchanged in its own frame, on this port's own storage.
import { useEffect, useState } from "react";
import { css, Segments, TYPE } from "./kit";
import { PERSONAS, personaState, type PersonaId } from "./fixtures";

const KEY = "pill-reminder-prototype-v1";
const MARK = "ux-proposal-sample";
/** The preview port of this worktree. On any other port the current app's records are never touched. */
const PORT = "3230";

const SCREENS = [
  { id: "journal", label: "我的手记", now: "/journal", next: "", points: ["按“记录、补剂、个人信息、偏好”分组，每行直接显示当前值", "评估状态在首页可见，不必进入后才知道", "涉及隐私的内容只显示是否填写，不显示具体内容"] },
  { id: "profile", label: "个人资料与作息", now: "/journal?v=about", next: "p=profile", points: ["由 40 个按钮的长页，减少为 3 组设置", "昵称仅在为家人管理时出现", "修改用餐时间后，下方安排立即更新"] },
  { id: "goals", label: "健康目标", now: "/journal?v=about", next: "", points: ["在右侧点击“健康目标”打开", "一个问题用弹层，不单独成页", "如实说明：仅作记录，不影响安排和评估"] },
  { id: "reminders", label: "服用提醒", now: "/journal?v=about", next: "p=reminders", points: ["开关代替两个并列按钮", "提醒预览直接显示，随设置变化", "不支持系统通知只说明一次"] },
  { id: "health", label: "用药与健康状况", now: "/journal?v=about", next: "p=health", points: ["原先分散且折叠的两部分合并为一页", "未填写的问题不预设答案", "页尾说明填写后产生的结果"] },
  { id: "assess", label: "补剂组合评估", now: "/journal?v=review", next: "p=assess", points: ["先给结论与完整度，再列出事项", "41 条缺失信息归并为少数可执行的操作", "依据、参考数值和原始记录保留在最后"] },
  { id: "learn", label: "补剂说明", now: "/journal?s=omega", next: "s=omega&tab=learn", points: ["服用管理与补剂说明分开", "先列作用与依据强度，再展开研究详情", "安全提示始终展开"] },
  { id: "today", label: "三层说明", now: "/", next: "p=today", points: ["今天：一句话；点击后：30 秒概览；手记：完整说明", "此处仅演示说明的入口，“今天”的版式不在本次提案内"] },
] as const;
type ScreenId = (typeof SCREENS)[number]["id"];

function Phone({ label, src, round }: { label: string; src: string; round: string }) {
  return (
    <figure className="w-full max-w-[390px] shrink-0">
      <figcaption className="flex min-h-(--tap) items-baseline justify-between gap-3">
        <span className="text-[1.0625rem] font-medium">{label}</span>
        <a href={src} target="_blank" rel="noreferrer" className={`${TYPE.meta} underline underline-offset-4`}>单独打开</a>
      </figcaption>
      <iframe key={`${src}${round}`} src={src} title={label} className="block h-[780px] w-full border-0 bg-surface" style={{ borderRadius: 24 }} />
    </figure>
  );
}

export function Compare() {
  const [screen, setScreen] = useState<ScreenId>("journal");
  const [who, setWho] = useState<PersonaId>("self");
  const [font, setFont] = useState<"round" | "song">("round");
  const [side, setSide] = useState<"now" | "next">("next");
  const [seeded, setSeeded] = useState<"wait" | PersonaId | "own" | "off">("wait");

  /* The same synthetic person for the current app, only where nothing else is stored. */
  useEffect(() => {
    const seed = () => {
      if (window.location.port !== PORT) return setSeeded("off");
      if (window.localStorage.getItem(KEY) && !window.localStorage.getItem(MARK)) return setSeeded("own");
      window.localStorage.setItem(MARK, who);
      window.localStorage.setItem(KEY, JSON.stringify(personaState(who)));
      setSeeded(who);
    };
    seed();
  }, [who]);

  const pick = SCREENS.find((x) => x.id === screen) ?? SCREENS[0];
  const query = [pick.next, who === "self" ? "" : `u=${who}`, font === "song" ? "font=song" : ""].filter(Boolean).join("&");
  return (
    <main className={`${css.root} min-h-dvh px-5 py-7 font-body text-ink`} data-title={font === "song" ? "song" : undefined}>
      <div className="mx-auto max-w-[1180px]">
        <h1 className={`${css.title} text-[1.75rem]`}>体验改版提案</h1>
        <p className={`mt-1 ${TYPE.secondary}`}>对照现有应用与提案。均使用虚构数据，操作不会影响正式记录。</p>
        <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="页面">
          {SCREENS.map((x) => <button key={x.id} type="button" aria-pressed={x.id === screen} onClick={() => setScreen(x.id)} className={`min-h-(--tap) border-0 px-4 ${css.pill} ${TYPE.secondary} text-ink! ${x.id === screen ? "bg-blue font-medium!" : "bg-surface"}`}>{x.label}</button>)}
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-2">
          <label className={`flex items-center gap-2 ${TYPE.secondary}`}>示例用户<select value={who} onChange={(e) => setWho(e.target.value as PersonaId)} className={`${css.field} bg-surface!`}>{Object.entries(PERSONAS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
          <label className={`flex items-center gap-2 ${TYPE.secondary}`}>提案标题字体<select value={font} onChange={(e) => setFont(e.target.value as "round" | "song")} className={`${css.field} bg-surface!`}><option value="round">圆体（现行）</option><option value="song">宋体（另一方案）</option></select></label>
        </div>
        <div className="mt-4 min-[860px]:hidden"><Segments label="显示" options={[{ id: "now", label: "现有应用" }, { id: "next", label: "提案" }]} value={side} onChange={setSide} /></div>
        {seeded === "own" || seeded === "off" ? <p className={`mt-3 ${TYPE.secondary}`}>现有应用显示此浏览器中已有的记录，未载入示例数据。</p> : null}
        <div className="mt-4 flex flex-wrap items-start gap-8">
          {seeded === "wait" ? null : (
            <>
              <div className={`w-full max-w-[390px] ${side === "now" ? "" : "max-[859px]:hidden"}`}><Phone label="现有应用" src={pick.now} round={seeded} /></div>
              <div className={`w-full max-w-[390px] ${side === "next" ? "" : "max-[859px]:hidden"}`}><Phone label="提案" src={`/proposal${query ? `?${query}` : ""}`} round={screen} /></div>
            </>
          )}
          <aside className="min-w-[15rem] flex-1 pt-11"><h2 className={`${css.title} text-[1.125rem]`}>主要变化</h2><ul className="mt-2 flex flex-col gap-3">{pick.points.map((t) => <li key={t} className={TYPE.secondary}>{t}</li>)}</ul></aside>
        </div>
      </div>
    </main>
  );
}
