"use client";
// The page of a supplement the person typed in. Same places as a sample's page, and in every place
// where the app would explain something it says that nothing was looked up. Tracking is never held back.
import { StatusMark, TextAction } from "@/components/ui";
import { answers, momentMeta, routineItem, routineItems, UNKNOWN } from "@/lib/day";
import { addCustom, type State } from "@/lib/store";
import { T, zhNum } from "./content";
import { Block, NoPicture, SubView, ViewTitle } from "./parts";
import { Continue } from "./ArticleExtras";
import { Manage, Moment } from "./Manage";
import { SupplementHistory } from "./History";

export function CustomArticle({ s, id, today, onBack, openCalendar }: { s: State; id: string; today: string | null; onBack: () => void; openCalendar: () => void }) {
  const item = routineItem(s, id);
  if (!item) {
    return (
      <SubView onBack={onBack}>
        <ViewTitle kicker={T.list}>找不到这一样</ViewTitle>
        <p className="px-5 pt-[22px] text-center text-ink-soft">它不在单子里了。回手记看看别的。</p>
      </SubView>
    );
  }
  const list = routineItems(s);
  const pos = list.findIndex((x) => x.id === id);
  /* Deleted from the list: its page stays for the records, with nothing left to arrange. */
  const gone = pos < 0;
  const at = item.moment ? momentMeta(answers(s), item.moment) : null;
  return (
    <SubView onBack={onBack} meta={pos >= 0 ? `${String(pos + 1).padStart(2, "0")} / ${String(list.length).padStart(2, "0")}` : undefined}>
      <article>
        <header className="px-5 pt-[22px] text-center">
          <p className="type-kicker">{T.list}{pos >= 0 ? ` · 第${zhNum(pos + 1)}篇` : ""}</p>
          <h1 tabIndex={-1} className="mt-4 font-display text-amount-now leading-[1.1] font-black tracking-[.01em] break-words outline-none!">{item.name}</h1>
          <p className="mt-[18px] text-ink-soft">{UNKNOWN.purpose} · 你自己加的</p>
        </header>
        <p className="px-[26px] pt-[22px] text-center font-display text-tab leading-[1.6]">{UNKNOWN.article}</p>

        <div className="mt-[30px] grid grid-cols-[88px_1fr] items-center gap-x-5 border-y-(length:--hairline) border-ink px-5 py-5">
          <NoPicture size="feature" />
          <p>
            <span className="type-kicker block text-ink-soft">吃多少</span>
            <span className="mt-1 block font-display text-head font-normal break-words text-ink-soft">{item.amountText || UNKNOWN.amount}</span>
            <StatusMark status="unverified" />
            <span className="mt-2 block text-ink-soft">{item.amountText ? "这是你照瓶身抄的，没有人核对过。" : "这里没有数字。吃多少、怎么吃，看瓶身。"}</span>
          </p>
        </div>

        {gone ? (
          <div className="mt-[30px] border-t-(length:--hairline) border-ink px-5 pt-3">
            <p>{T.removed}</p>
            <TextAction onPress={() => { addCustom(item.name); }}>{T.putBack}</TextAction>
          </div>
        ) : null}

        {gone ? null : <Block title="排在什么时间">
          {at ? (
            <div className="mt-[18px]">
              <p className="type-kicker text-ink-soft">你自己选的</p>
              <p className="mt-1 flex items-baseline gap-3">
                <time className="font-numeral text-amount font-[weight:var(--numeral-strong)] lining-nums">{at.time}</time>
                <span>{at.label}</span>
              </p>
              <p className="mt-1 leading-[1.75]">{UNKNOWN.reason}这一样该什么时候吃，我们还没查过；按瓶身写的来。</p>
            </div>
          ) : <p className="mt-[14px] font-display text-lede font-black">{UNKNOWN.unplaced}</p>}
          {item.lifecycle === "active" ? <Moment s={s} id={id} today={today} bare /> : <p className="mt-3 text-ink-soft">提醒现在停着，所以“今天”里看不到它。</p>}
        </Block>}

        <Block title="成分对照">
          <p className="mt-[14px] leading-[1.75]">{UNKNOWN.overlap}。它里面有什么，我们还没查过，所以没法和别的几样对照。</p>
        </Block>

        <Block title="带去问药师">
          <p className="mt-[14px] leading-[1.75]">{UNKNOWN.questions}。</p>
          <p className="mt-1 text-ink-soft">这里没列出问题，只是因为没查过，不代表没有要注意的。</p>
        </Block>

        <Continue name={item.name} />
        <SupplementHistory s={s} id={id} openCalendar={openCalendar} />
        {gone ? null : <Manage s={s} id={id} today={today} onRemoved={onBack} />}
        <div className="mt-[30px] border-t-(length:--rule) border-ink px-5 pt-2">
          <TextAction onPress={onBack} underline={false}>{T.back}</TextAction>
        </div>
      </article>
    </SubView>
  );
}
