import { useMemo, useState, type FormEvent, type ReactNode } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { SafeAreaTopScrim } from "@hatch/space-sdk/client";
import { actionFields } from "@hatch/space-sdk/fields" with { type: "macro" };
import {
BookOpenCheck, Coins, Dices, Gift, GraduationCap, Heart, Martini, Minus, PackageCheck,
Plus, RotateCcw, Search, Shirt, ShoppingBag, ShoppingCart, Sparkles, Ticket, Trash2,
Truck, UserRound, X,
} from "lucide-react";
import type { Actions } from "../../server/src/actions";
import { api, type ApiResponse } from "./api";

const FIELDS = actionFields<typeof Actions>();
type State = ApiResponse<typeof api, "getState">;
type WardrobeItem = State["wardrobe"][number];
type DrawResult = ApiResponse<typeof api, "drawGacha">["results"][number];
type Tab = "gacha" | "study" | "mall" | "bar" | "mine";

function todayKey(offset = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}
const RARITY_COLOR: Record<string, string> = { N: "#a99bc2", R: "#4a9eff", SR: "#c084fc", SSR: "#ffb340" };

export function App() {
  const queryClient = useQueryClient();
  const state = useQuery({ queryKey: ["state"], queryFn: () => api.getState({}) });
  const [tab, setTab] = useState<Tab>("gacha");
  const [toast, setToast] = useState("");
  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["state"] });
  const show = (msg: string) => { setToast(msg); window.setTimeout(() => setToast(""), 3200); };
  const onErr = (e: unknown) => show(e instanceof Error ? e.message : "操作失败，请重试");

  if (state.isPending) return <Shell><p className="py-20 text-center text-[var(--dim)]">正在开店…</p></Shell>;
  if (state.error || !state.data) return (
    <Shell><div className="py-20 text-center">
      <p className="text-[var(--dim)]">加载失败</p>
      <button type="button" className="mt-4 rounded-full bg-[var(--accent)] px-5 py-2 font-bold text-white" onClick={() => state.refetch()}>重试</button>
    </div></Shell>
  );
  const data = state.data;
  if (!data.profile) return (
    <Shell>
      <Onboarding onDone={(m) => { show(m); invalidate(); }} onErr={onErr} />
      {toast && <Toast text={toast} />}
    </Shell>
  );
  const p = data.profile;
  const bonusClaimed = p.lastBonusDate === todayKey();

  return (
    <Shell>
      <header className="sticky top-0 z-20 -mx-4 bg-[var(--bg)]/92 px-4 pb-2 pt-safe backdrop-blur">
        <div className="flex items-center gap-2 py-2">
          <div className="min-w-0 flex-1">
            <p className="truncate font-display text-lg font-bold leading-tight">{p.nickname} 的小店</p>
            <p className="truncate text-xs text-[var(--dim)]">{p.goal ? `目标：${p.goal}` : "学习攒券 · 扭蛋换装 · 逛逛酒吧"}</p>
          </div>
          <span className="flex items-center gap-1 rounded-full bg-[var(--surface)] px-3 py-1.5 text-sm font-bold shadow-sm" aria-label={`扭蛋券 ${p.tickets} 张`}>
            <Ticket size={16} className="text-[var(--accent)]" />{p.tickets}
          </span>
          <span className="flex items-center gap-1 rounded-full bg-[var(--surface)] px-3 py-1.5 text-sm font-bold shadow-sm" aria-label={`虚拟金币 ${p.coins}`}>
            <Coins size={16} className="text-[var(--gold)]" />{p.coins}
          </span>
        </div>
        {!bonusClaimed && <BonusButton onDone={(m) => { show(m); invalidate(); }} onErr={onErr} />}
      </header>

      <main className="pb-28">
        {tab === "gacha" && <GachaTab data={data} show={show} onErr={onErr} invalidate={invalidate} goStudy={() => setTab("study")} />}
        {tab === "study" && <StudyTab data={data} show={show} onErr={onErr} invalidate={invalidate} goGacha={() => setTab("gacha")} />}
        {tab === "mall" && <MallTab data={data} show={show} onErr={onErr} invalidate={invalidate} />}
        {tab === "bar" && <BarTab data={data} show={show} onErr={onErr} invalidate={invalidate} />}
        {tab === "mine" && <MineTab data={data} show={show} onErr={onErr} invalidate={invalidate} />}
      </main>

      <nav aria-label="主导航" className="fixed inset-x-0 bottom-0 z-30 border-t border-[var(--border)] bg-[var(--surface)]/96 pb-safe backdrop-blur">
        <div className="mx-auto grid max-w-2xl grid-cols-5">
          {([
            ["gacha", "扭蛋", Dices], ["study", "学习", BookOpenCheck], ["mall", "商城", ShoppingBag],
            ["bar", "酒吧", Martini], ["mine", "我的", UserRound],
          ] as [Tab, string, typeof Dices][]).map(([key, label, Icon]) => (
            <button key={key} type="button" aria-label={label} aria-current={tab === key ? "page" : undefined}
              onClick={() => setTab(key)}
              className={`relative flex flex-col items-center gap-0.5 py-2.5 text-xs font-bold ${tab === key ? "text-[var(--accent)]" : "text-[var(--dim)]"}`}>
              <Icon size={22} />{label}
              {key === "mall" && data.cart.length > 0 && (
                <span className="absolute right-[22%] top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[var(--accent)] px-1 text-[11px] text-white">
                  {data.cart.reduce((s, c) => s + c.qty, 0)}
                </span>
              )}
            </button>
          ))}
        </div>
      </nav>
      {toast && <Toast text={toast} />}
    </Shell>
  );
}

function Shell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <SafeAreaTopScrim backgroundColor="var(--bg)" />
      <div className="mx-auto max-w-2xl px-4">{children}</div>
    </div>
  );
}
function Toast({ text }: { text: string }) {
  return <div role="status" className="fixed inset-x-4 bottom-24 z-50 mx-auto max-w-md rounded-2xl bg-[#2a1b3d] px-4 py-3 text-center text-sm font-bold text-white shadow-xl">{text}</div>;
}
function BonusButton({ onDone, onErr }: { onDone: (m: string) => void; onErr: (e: unknown) => void }) {
  const claim = useMutation({
    mutationFn: () => api.claimBonus({ dateKey: todayKey() }),
    onSuccess: (r) => onDone(r.message), onError: onErr,
  });
  return (
    <button type="button" disabled={claim.isPending} onClick={() => claim.mutate()}
      className="flex w-full items-center justify-center gap-2 rounded-full bg-[var(--gold)] py-2 text-sm font-bold text-[#3a2400] disabled:opacity-60">
      <Gift size={16} />领取每日补给：300 虚拟金币 + 1 张扭蛋券
    </button>
  );
}

/* ---------------- onboarding ---------------- */
function Onboarding({ onDone, onErr }: { onDone: (m: string) => void; onErr: (e: unknown) => void }) {
  const [nickname, setNickname] = useState("");
  const [goal, setGoal] = useState("");
  const [error, setError] = useState("");
  const setup = useMutation({
    mutationFn: (loadExample: boolean) => api.setupProfile({ nickname: nickname.trim(), goal: goal.trim(), loadExample, todayKey: todayKey() }),
    onSuccess: (r) => onDone(r.message), onError: onErr,
  });
  const submit = (loadExample: boolean) => {
    if (!nickname.trim()) { setError("先填一个昵称吧，酒吧里大家这样称呼你"); return; }
    setError(""); setup.mutate(loadExample);
  };
  return (
    <div className="pb-10 pt-10">
      <div className="text-center">
        <div className="mx-auto flex w-fit gap-1.5" aria-hidden>
          {["#ff5d8f", "#ffb340", "#3ddc97", "#7c5cff", "#4a9eff"].map((c) => (
            <span key={c} className="h-9 w-9 rounded-full border-4 border-white/70 shadow" style={{ background: `linear-gradient(180deg, ${c} 50%, #fff 50%)` }} />
          ))}
        </div>
        <h1 className="mt-4 font-display text-3xl font-bold leading-snug">学习扭蛋<br />与虚拟商城酒吧</h1>
        <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-[var(--dim)]">
          学习打卡攒扭蛋券，扭出换装装扮；在虚构商城用虚拟金币模拟购物；晚上去酒吧和三位角色聊天点单、涨好感。
        </p>
      </div>
      <form className="mt-8 space-y-4 rounded-3xl bg-[var(--surface)] p-5 shadow-sm" onSubmit={(e: FormEvent) => { e.preventDefault(); submit(false); }}>
        <div>
          <label htmlFor="nickname" className="text-sm font-bold">你的昵称</label>
          <input id="nickname" {...FIELDS.setupProfile.nickname} value={nickname} onChange={(e) => setNickname(e.target.value)}
            placeholder="比如：小满" className="mt-1.5 w-full rounded-2xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 outline-none focus:border-[var(--accent)]" />
        </div>
        <div>
          <label htmlFor="goal" className="text-sm font-bold">学习目标（可选）</label>
          <input id="goal" {...FIELDS.setupProfile.goal} value={goal} onChange={(e) => setGoal(e.target.value)}
            placeholder="比如：每天背 40 个单词" className="mt-1.5 w-full rounded-2xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 outline-none focus:border-[var(--accent)]" />
        </div>
        {error && <p role="alert" className="text-sm font-bold text-[var(--accent)]">{error}</p>}
        <button type="submit" disabled={setup.isPending} className="w-full rounded-full bg-[var(--accent)] py-3.5 font-bold text-white disabled:opacity-60">
          从空白开始（送 3 券 + 2000 虚拟金币）
        </button>
        <button type="button" disabled={setup.isPending} onClick={() => submit(true)}
          className="w-full rounded-full border-2 border-[var(--border)] py-3 font-bold disabled:opacity-60">
          先载入示例看看（可一键清空）
        </button>
      </form>
      <p className="mt-4 text-center text-xs text-[var(--dim)]">商城与酒吧均为虚构模拟，不涉及真实支付与发货。</p>
    </div>
  );
}

/* ---------------- doll ---------------- */
function Doll({ wardrobe }: { wardrobe: WardrobeItem[] }) {
  const eq = (slot: string) => wardrobe.find((w) => w.slot === slot && w.equipped);
  const hair = eq("发型"); const top = eq("上装"); const bottom = eq("下装"); const acc = eq("配饰"); const bg = eq("背景");
  return (
    <div className="relative flex h-64 items-end justify-center overflow-hidden rounded-[2rem]"
      style={{ background: bg ? `linear-gradient(160deg, ${bg.color}, ${bg.color}88 55%, #2a1b3d)` : "linear-gradient(160deg,#7c5cff,#ff5d8f 70%,#ffb340)" }}
      role="img" aria-label={`当前装扮：${[hair, top, bottom, acc, bg].filter(Boolean).map((i) => i!.name).join("、") || "默认装扮"}`}>
      {bg && <span className="absolute right-4 top-3 text-3xl opacity-80" aria-hidden>{bg.symbol}</span>}
      <span className="absolute left-4 top-4 text-lg text-white/70" aria-hidden>✦ ✧ ✦</span>
      <div className="relative mb-0 flex flex-col items-center" aria-hidden>
        <div className="relative">
          <div className="absolute -left-4 -top-3 h-28 w-[7.5rem] rounded-t-full rounded-b-[2.5rem]" style={{ background: hair?.color ?? "#5b4030" }} />
          <div className="relative flex h-24 w-24 flex-col items-center justify-center rounded-full bg-[#ffe3cf] shadow-inner">
            <div className="flex gap-5"><span className="h-2.5 w-2.5 rounded-full bg-[#2a1b3d]" /><span className="h-2.5 w-2.5 rounded-full bg-[#2a1b3d]" /></div>
            <div className="mt-2 flex w-14 justify-between"><span className="h-2 w-4 rounded-full bg-[#ffb3c6]" /><span className="h-2 w-4 rounded-full bg-[#ffb3c6]" /></div>
            <div className="mt-1 h-2 w-5 rounded-b-full border-b-[3px] border-[#c94f6d]" />
          </div>
          {acc && <span className="absolute -right-5 -top-4 rotate-12 text-3xl drop-shadow">{acc.symbol}</span>}
          {hair && <span className="absolute -left-6 top-8 text-xl">{hair.symbol}</span>}
        </div>
        <div className="relative -mt-1 flex h-20 w-28 items-center justify-center rounded-t-[2rem] text-2xl shadow" style={{ background: top?.color ?? "#f2e3c9" }}>
          {top?.symbol ?? "♥"}
        </div>
        <div className="flex h-16 w-24 items-start justify-center rounded-b-xl pt-1 text-lg" style={{ background: bottom?.color ?? "#5b7fa6" }}>
          {bottom?.symbol ?? ""}
        </div>
      </div>
      <div className="absolute bottom-2 left-0 right-0 flex justify-center gap-1.5" aria-hidden>
        {["#ff5d8f", "#ffb340", "#3ddc97", "#4a9eff", "#c084fc", "#ff8c42"].map((c) => (
          <span key={c} className="h-5 w-5 rounded-full border-2 border-white/80" style={{ background: `linear-gradient(180deg, ${c} 50%, #fff 50%)` }} />
        ))}
      </div>
    </div>
  );
}

/* ---------------- gacha ---------------- */
type TabProps = { data: State; show: (m: string) => void; onErr: (e: unknown) => void; invalidate: () => void };
function GachaTab({ data, show, onErr, invalidate, goStudy }: TabProps & { goStudy: () => void }) {
  const [results, setResults] = useState<DrawResult[] | null>(null);
  const [shaking, setShaking] = useState(false);
  const [slotFilter, setSlotFilter] = useState("全部");
  const draw = useMutation({
    mutationFn: (count: 1 | 10) => api.drawGacha({ count }),
    onSuccess: (r) => { setResults(r.results); show(r.message); invalidate(); },
    onError: onErr, onSettled: () => setShaking(false),
  });
  const equip = useMutation({
    mutationFn: (id: number) => api.equipItem({ id }),
    onSuccess: (r) => { show(r.message); invalidate(); }, onError: onErr,
  });
  const tickets = data.profile?.tickets ?? 0;
  const ownedKeys = new Set(data.wardrobe.map((w) => w.itemKey));
  const slots = ["全部", "发型", "上装", "下装", "配饰", "背景"];
  const shownWardrobe = data.wardrobe.filter((w) => slotFilter === "全部" || w.slot === slotFilter);

  return (
    <div className="space-y-6 pt-3">
      <section aria-label="扭蛋机">
        <div className={shaking ? "machine-shake" : ""}><Doll wardrobe={data.wardrobe} /></div>
        <div className="mt-4 grid grid-cols-2 gap-3">
          <button type="button" disabled={draw.isPending} onClick={() => { setShaking(true); draw.mutate(1); }}
            className="rounded-full bg-[var(--accent)] py-3.5 font-bold text-white shadow-lg disabled:opacity-60">
            扭一颗 · 1 券
          </button>
          <button type="button" disabled={draw.isPending} onClick={() => { setShaking(true); draw.mutate(10); }}
            className="rounded-full bg-[var(--violet)] py-3.5 font-bold text-white shadow-lg disabled:opacity-60">
            十连扭 · 9 券
          </button>
        </div>
        <p className="mt-2 text-center text-xs text-[var(--dim)]">
          当前 {tickets} 张券 · 已扭 {data.profile?.totalDraws ?? 0} 次 · SSR 5% / SR 15% / R 35% / N 45%，重复返 20 金币
          {tickets < 1 && <> · <button type="button" onClick={goStudy} className="font-bold text-[var(--accent)] underline">去学习打卡赚券</button></>}
        </p>
      </section>

      <section aria-label="我的衣柜">
        <h2 className="flex items-center gap-2 font-display text-xl font-bold"><Shirt size={20} className="text-[var(--accent)]" />我的衣柜
          <span className="text-sm font-normal text-[var(--dim)]">收集 {ownedKeys.size}/{data.gachaPool.length}</span></h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {slots.map((s) => (
            <button key={s} type="button" aria-label={`筛选${s}`} onClick={() => setSlotFilter(s)}
              className={`rounded-full px-4 py-1.5 text-sm font-bold ${slotFilter === s ? "bg-[var(--accent)] text-white" : "bg-[var(--surface)] text-[var(--dim)]"}`}>{s}</button>
          ))}
        </div>
        {shownWardrobe.length === 0 ? (
          <p className="mt-4 rounded-3xl bg-[var(--surface)] p-6 text-center text-sm text-[var(--dim)]">衣柜还空着，扭一颗胶囊试试手气吧。</p>
        ) : (
          <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {shownWardrobe.map((w) => (
              <li key={w.id} className={`rounded-3xl bg-[var(--surface)] p-3 shadow-sm ${w.equipped ? "ring-2 ring-[var(--accent)]" : ""}`}>
                <div className="flex h-16 items-center justify-center rounded-2xl text-3xl" style={{ background: `${w.color}33` }} aria-hidden>{w.symbol}</div>
                <p className="mt-2 truncate text-sm font-bold">{w.name}{w.count > 1 && <span className="text-[var(--dim)]"> ×{w.count}</span>}</p>
                <p className="text-xs" style={{ color: RARITY_COLOR[w.rarity] }}>{w.rarity} · {w.slot}{w.isExample && " · 示例"}</p>
                <button type="button" disabled={equip.isPending} onClick={() => equip.mutate(w.id)}
                  aria-label={`${w.equipped ? "卸下" : "穿上"}${w.name}`}
                  className={`mt-2 w-full rounded-full py-1.5 text-sm font-bold ${w.equipped ? "bg-[var(--surface2)] text-[var(--dim)]" : "bg-[var(--accent)] text-white"}`}>
                  {w.equipped ? "穿着中 · 卸下" : "穿上"}
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-label="扭蛋池图鉴">
        <h2 className="flex items-center gap-2 font-display text-xl font-bold"><Sparkles size={20} className="text-[var(--gold)]" />扭蛋池图鉴</h2>
        <ul className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4">
          {data.gachaPool.map((item) => {
            const owned = ownedKeys.has(item.key);
            return (
              <li key={item.key} className={`rounded-2xl bg-[var(--surface)] p-2.5 text-center ${owned ? "" : "opacity-45"}`}>
                <div className="text-2xl" aria-hidden>{owned ? item.symbol : "？"}</div>
                <p className="mt-1 truncate text-xs font-bold">{owned ? item.name : "未收集"}</p>
                <p className="text-[11px] font-bold" style={{ color: RARITY_COLOR[item.rarity] }}>{item.rarity} · {item.slot}</p>
              </li>
            );
          })}
        </ul>
      </section>

      {results && (
        <div className="fixed inset-0 z-40 flex items-end justify-center bg-black/55 p-4 pb-safe sm:items-center" role="dialog" aria-label="扭蛋结果">
          <div className="w-full max-w-md rounded-[2rem] bg-[var(--surface)] p-5 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl font-bold">胶囊打开啦</h3>
              <button type="button" aria-label="关闭扭蛋结果" onClick={() => setResults(null)} className="rounded-full bg-[var(--surface2)] p-2"><X size={18} /></button>
            </div>
            <ul className={`mt-4 grid gap-2 ${results.length > 1 ? "grid-cols-2" : "grid-cols-1"}`}>
              {results.map((r, i) => (
                <li key={i} className="capsule-drop rounded-2xl p-3 text-center" style={{ background: `${r.color}2b`, animationDelay: `${i * 70}ms` }}>
                  <div className="text-3xl" aria-hidden>{r.symbol}</div>
                  <p className="mt-1 text-sm font-bold">{r.name}</p>
                  <p className="text-xs font-bold" style={{ color: RARITY_COLOR[r.rarity] }}>
                    {r.rarity} · {r.slot} · {r.isNew ? "NEW!" : "重复 +20 金币"}
                  </p>
                </li>
              ))}
            </ul>
            <button type="button" onClick={() => setResults(null)} className="mt-4 w-full rounded-full bg-[var(--accent)] py-3 font-bold text-white">收进衣柜</button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------------- study ---------------- */
function StudyTab({ data, show, onErr, invalidate, goGacha }: TabProps & { goGacha: () => void }) {
  const [subject, setSubject] = useState("");
  const [minutes, setMinutes] = useState(25);
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const checkIn = useMutation({
    mutationFn: () => api.checkIn({ subject: subject.trim(), minutes, note: note.trim(), dateKey: todayKey() }),
    onSuccess: (r) => { show(r.message); setSubject(""); setNote(""); invalidate(); }, onError: onErr,
  });
  const del = useMutation({
    mutationFn: (id: number) => api.deleteCheckin({ id }),
    onSuccess: (r) => { show(r.message); invalidate(); }, onError: onErr,
  });
  const stats = useMemo(() => {
    const days = new Set(data.checkins.map((c) => c.dateKey));
    let streak = 0;
    let offset = days.has(todayKey()) ? 0 : 1;
    while (days.has(todayKey(-offset))) { streak++; offset++; }
    return {
      streak,
      totalMinutes: data.checkins.reduce((s, c) => s + c.minutes, 0),
      todayMinutes: data.checkins.filter((c) => c.dateKey === todayKey()).reduce((s, c) => s + c.minutes, 0),
    };
  }, [data.checkins]);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!subject.trim()) { setError("写下今天学了什么，再打卡"); return; }
    setError(""); checkIn.mutate();
  };
  return (
    <div className="space-y-6 pt-3">
      <section className="rounded-[2rem] bg-gradient-to-br from-[#7c5cff] to-[#ff5d8f] p-5 text-white shadow-lg" aria-label="学习概览">
        <p className="flex items-center gap-2 text-sm font-bold opacity-90"><GraduationCap size={18} />{data.profile?.goal || "今天也学一点点"}</p>
        <div className="mt-3 grid grid-cols-3 text-center">
          <div><p className="font-display text-3xl font-bold">{stats.streak}</p><p className="text-xs opacity-85">连续打卡天</p></div>
          <div><p className="font-display text-3xl font-bold">{stats.todayMinutes}</p><p className="text-xs opacity-85">今日分钟</p></div>
          <div><p className="font-display text-3xl font-bold">{stats.totalMinutes}</p><p className="text-xs opacity-85">累计分钟</p></div>
        </div>
      </section>

      <form onSubmit={submit} className="space-y-4 rounded-3xl bg-[var(--surface)] p-5 shadow-sm" aria-label="学习打卡表单">
        <h2 className="font-display text-xl font-bold">学习打卡得扭蛋券</h2>
        <div>
          <label htmlFor="subject" className="text-sm font-bold">学了什么</label>
          <input id="subject" {...FIELDS.checkIn.subject} value={subject} onChange={(e) => setSubject(e.target.value)}
            placeholder="比如：英语阅读一篇" className="mt-1.5 w-full rounded-2xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 outline-none focus:border-[var(--accent)]" />
        </div>
        <div>
          <span className="text-sm font-bold" id="minutes-label">学习时长</span>
          <div className="mt-1.5 flex flex-wrap gap-2" role="group" aria-labelledby="minutes-label">
            {[15, 25, 50, 75, 100].map((m) => (
              <button key={m} type="button" aria-label={`${m} 分钟`} aria-pressed={minutes === m} onClick={() => setMinutes(m)}
                className={`rounded-full px-4 py-2 text-sm font-bold ${minutes === m ? "bg-[var(--accent)] text-white" : "bg-[var(--surface2)] text-[var(--dim)]"}`}>{m} 分钟</button>
            ))}
            <label className="flex items-center gap-1 rounded-full bg-[var(--surface2)] px-3 text-sm font-bold">
              自定义
              <input aria-label="自定义分钟数" type="number" {...FIELDS.checkIn.minutes} value={minutes}
                onChange={(e) => setMinutes(Math.max(0, Number(e.target.value) || 0))}
                className="w-16 bg-transparent py-2 text-center outline-none" />
              分钟
            </label>
          </div>
          <p className="mt-1.5 text-xs text-[var(--dim)]">每满 25 分钟得 1 张券，单次最多 4 张 · 本次预计得 {Math.min(4, Math.max(1, Math.floor(minutes / 25)))} 张</p>
        </div>
        <div>
          <label htmlFor="note" className="text-sm font-bold">一句话收获（可选）</label>
          <input id="note" {...FIELDS.checkIn.note} value={note} onChange={(e) => setNote(e.target.value)}
            placeholder="比如：搞懂了虚拟语气" className="mt-1.5 w-full rounded-2xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 outline-none focus:border-[var(--accent)]" />
        </div>
        {error && <p role="alert" className="text-sm font-bold text-[var(--accent)]">{error}</p>}
        <button type="submit" disabled={checkIn.isPending} className="w-full rounded-full bg-[var(--accent)] py-3.5 font-bold text-white disabled:opacity-60">
          打卡领券
        </button>
        <button type="button" onClick={goGacha} className="w-full text-center text-sm font-bold text-[var(--violet)]">攒够了？去扭蛋机 →</button>
      </form>

      <section aria-label="打卡记录">
        <h2 className="font-display text-xl font-bold">打卡记录</h2>
        {data.checkins.length === 0 ? (
          <p className="mt-3 rounded-3xl bg-[var(--surface)] p-6 text-center text-sm text-[var(--dim)]">还没有打卡记录，完成第一次学习就来领券吧。</p>
        ) : (
          <ul className="mt-3 space-y-2">
            {data.checkins.map((c) => (
              <li key={c.id} className="flex items-center gap-3 rounded-3xl bg-[var(--surface)] p-4 shadow-sm">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--surface2)] font-display font-bold text-[var(--violet)]">{c.minutes}<span className="text-[10px]">分</span></span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-bold">{c.subject}{c.isExample && <span className="ml-1 text-xs text-[var(--dim)]">示例</span>}</p>
                  <p className="truncate text-xs text-[var(--dim)]">{c.dateKey}{c.note && ` · ${c.note}`}</p>
                </div>
                <span className="flex items-center gap-0.5 text-sm font-bold text-[var(--accent)]"><Ticket size={15} />+{c.ticketsEarned}</span>
                <button type="button" aria-label={`删除打卡 ${c.subject}`} disabled={del.isPending} onClick={() => del.mutate(c.id)}
                  className="rounded-full p-2 text-[var(--dim)]"><Trash2 size={17} /></button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

/* ---------------- mall ---------------- */
function MallTab({ data, show, onErr, invalidate }: TabProps) {
  const [category, setCategory] = useState("全部");
  const [query, setQuery] = useState("");
  const setQty = useMutation({
    mutationFn: (v: { productKey: string; qty: number }) => api.setCartQty(v),
    onSuccess: (r) => { show(r.message); invalidate(); }, onError: onErr,
  });
  const checkout = useMutation({
    mutationFn: () => api.checkout({}),
    onSuccess: (r) => { show(r.message); invalidate(); }, onError: onErr,
  });
  const advance = useMutation({
    mutationFn: (id: number) => api.advanceOrder({ id }),
    onSuccess: (r) => { show(r.message); invalidate(); }, onError: onErr,
  });
  const cancel = useMutation({
    mutationFn: (id: number) => api.cancelOrder({ id }),
    onSuccess: (r) => { show(r.message); invalidate(); }, onError: onErr,
  });
  const categories = ["全部", ...Array.from(new Set(data.products.map((p) => p.category)))];
  const products = data.products.filter((p) =>
    (category === "全部" || p.category === category) && (p.name.includes(query) || p.desc.includes(query)));
  const cartLines = data.cart.flatMap((c) => {
    const prod = data.products.find((p) => p.key === c.productKey);
    return prod ? [{ prod, qty: c.qty }] : [];
  });
  const total = cartLines.reduce((s, l) => s + l.prod.price * l.qty, 0);
  const coins = data.profile?.coins ?? 0;

  return (
    <div className="space-y-6 pt-3">
      <section className="rounded-[2rem] bg-gradient-to-br from-[#ffb340] to-[#ff5d8f] p-5 text-white shadow-lg" aria-label="商城概览">
        <p className="font-display text-2xl font-bold">云朵集市 · 虚拟商城</p>
        <p className="mt-1 text-sm opacity-92">全部为虚构商品，用虚拟金币模拟下单，不花一分真钱。余额 {coins} 金币。</p>
        <label className="mt-3 flex items-center gap-2 rounded-full bg-white/95 px-4 py-2.5 text-[#2a1b3d]">
          <Search size={17} className="shrink-0 text-[#7a6a96]" />
          <input aria-label="搜索商品" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="搜耳机、台灯、手账本…"
            className="w-full bg-transparent text-sm outline-none" />
        </label>
      </section>

      <div className="flex flex-wrap gap-2" role="group" aria-label="商品分类">
        {categories.map((c) => (
          <button key={c} type="button" aria-label={`分类${c}`} onClick={() => setCategory(c)}
            className={`rounded-full px-4 py-1.5 text-sm font-bold ${category === c ? "bg-[var(--accent)] text-white" : "bg-[var(--surface)] text-[var(--dim)]"}`}>{c}</button>
        ))}
      </div>

      {products.length === 0 ? (
        <p className="rounded-3xl bg-[var(--surface)] p-6 text-center text-sm text-[var(--dim)]">没找到这样的商品，换个关键词试试。</p>
      ) : (
        <ul className="grid grid-cols-2 gap-3" aria-label="商品列表">
          {products.map((p) => {
            const inCart = data.cart.find((c) => c.productKey === p.key)?.qty ?? 0;
            return (
              <li key={p.key} className="flex flex-col rounded-3xl bg-[var(--surface)] p-3 shadow-sm">
                <div className="flex h-24 items-center justify-center rounded-2xl text-5xl" style={{ background: `${p.color}2b` }} aria-hidden>{p.symbol}</div>
                <p className="mt-2 font-bold leading-snug">{p.name}</p>
                <p className="mt-0.5 line-clamp-2 flex-1 text-xs leading-relaxed text-[var(--dim)]">{p.desc}</p>
                <p className="mt-1 text-[11px] text-[var(--dim)]">{p.category} · {p.sales}</p>
                <p className="mt-1"><span className="font-display text-xl font-bold text-[var(--accent)]">{p.price}</span>
                  <span className="ml-1 text-xs text-[var(--dim)] line-through">{p.oldPrice}</span>
                  <span className="text-xs text-[var(--dim)]"> 金币</span></p>
                {inCart === 0 ? (
                  <button type="button" disabled={setQty.isPending} onClick={() => setQty.mutate({ productKey: p.key, qty: 1 })}
                    aria-label={`把${p.name}加入购物车`}
                    className="mt-2 flex items-center justify-center gap-1 rounded-full bg-[var(--accent)] py-2 text-sm font-bold text-white disabled:opacity-60">
                    <ShoppingCart size={15} />加入购物车
                  </button>
                ) : (
                  <div className="mt-2 flex items-center justify-between rounded-full bg-[var(--surface2)] px-1 py-1">
                    <button type="button" aria-label={`减少${p.name}数量`} disabled={setQty.isPending}
                      onClick={() => setQty.mutate({ productKey: p.key, qty: inCart - 1 })} className="rounded-full bg-[var(--surface)] p-1.5"><Minus size={15} /></button>
                    <span className="text-sm font-bold">已加 {inCart}</span>
                    <button type="button" aria-label={`增加${p.name}数量`} disabled={setQty.isPending}
                      onClick={() => setQty.mutate({ productKey: p.key, qty: inCart + 1 })} className="rounded-full bg-[var(--surface)] p-1.5"><Plus size={15} /></button>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}

      <section className="rounded-3xl bg-[var(--surface)] p-5 shadow-sm" aria-label="购物车">
        <h2 className="flex items-center gap-2 font-display text-xl font-bold"><ShoppingCart size={20} className="text-[var(--accent)]" />购物车</h2>
        {cartLines.length === 0 ? (
          <p className="mt-3 text-sm text-[var(--dim)]">购物车是空的，挑一件心仪的虚构好物吧。</p>
        ) : (
          <>
            <ul className="mt-3 space-y-2">
              {cartLines.map(({ prod, qty }) => (
                <li key={prod.key} className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl text-xl" style={{ background: `${prod.color}2b` }} aria-hidden>{prod.symbol}</span>
                  <span className="min-w-0 flex-1 truncate text-sm font-bold">{prod.name}</span>
                  <span className="text-sm text-[var(--dim)]">{prod.price} × {qty}</span>
                  <span className="w-16 text-right text-sm font-bold">{prod.price * qty}</span>
                  <button type="button" aria-label={`从购物车移除${prod.name}`} disabled={setQty.isPending}
                    onClick={() => setQty.mutate({ productKey: prod.key, qty: 0 })} className="rounded-full p-1.5 text-[var(--dim)]"><Trash2 size={16} /></button>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex items-center justify-between border-t border-[var(--border)] pt-3">
              <span className="text-sm text-[var(--dim)]">合计（余额 {coins}）</span>
              <span className="font-display text-2xl font-bold text-[var(--accent)]">{total} 金币</span>
            </div>
            {total > coins && <p className="mt-1 text-right text-xs font-bold text-[var(--accent)]">还差 {total - coins} 金币，可领每日补给或扭蛋重复返金币</p>}
            <button type="button" disabled={checkout.isPending || total > coins} onClick={() => checkout.mutate()}
              className="mt-3 w-full rounded-full bg-[var(--accent)] py-3.5 font-bold text-white disabled:opacity-50">
              虚拟金币结算下单
            </button>
          </>
        )}
      </section>

      <section aria-label="我的订单">
        <h2 className="flex items-center gap-2 font-display text-xl font-bold"><PackageCheck size={20} className="text-[var(--mint)]" />我的订单</h2>
        {data.orders.length === 0 ? (
          <p className="mt-3 rounded-3xl bg-[var(--surface)] p-6 text-center text-sm text-[var(--dim)]">还没有订单，下单后可在这里模拟发货、运输与签收。</p>
        ) : (
          <ul className="mt-3 space-y-2">
            {data.orders.map((o) => (
              <li key={o.id} className="rounded-3xl bg-[var(--surface)] p-4 shadow-sm">
                <div className="flex items-start gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-bold">{o.name} <span className="text-sm font-normal text-[var(--dim)]">×{o.qty}</span>
                      {o.isExample && <span className="ml-1 text-xs text-[var(--dim)]">示例</span>}</p>
                    <p className="mt-0.5 text-xs text-[var(--dim)]">{new Date(o.createdAt).toLocaleString("zh-CN")} · 共 {o.price * o.qty} 金币</p>
                  </div>
                  <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold ${o.status === "已签收" ? "bg-[#3ddc9733] text-[var(--mint)]" : o.status === "已取消" ? "bg-[var(--surface2)] text-[var(--dim)]" : "bg-[#ffb34033] text-[var(--gold)]"}`}>{o.status}</span>
                </div>
                {(o.status === "待发货" || o.status === "运输中") && (
                  <div className="mt-3 flex gap-2">
                    <button type="button" disabled={advance.isPending} onClick={() => advance.mutate(o.id)}
                      aria-label={`推进订单 ${o.name}`}
                      className="flex flex-1 items-center justify-center gap-1 rounded-full bg-[var(--violet)] py-2 text-sm font-bold text-white disabled:opacity-60">
                      <Truck size={15} />{o.status === "待发货" ? "模拟发货" : "模拟签收"}
                    </button>
                    {o.status === "待发货" && (
                      <button type="button" disabled={cancel.isPending} onClick={() => cancel.mutate(o.id)}
                        aria-label={`取消订单 ${o.name}`}
                        className="rounded-full border-2 border-[var(--border)] px-4 py-2 text-sm font-bold disabled:opacity-60">取消退款</button>
                    )}
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

/* ---------------- bar ---------------- */
function affinityLevel(points: number): string {
  if (points >= 80) return "灵魂酒友";
  if (points >= 50) return "无话不谈";
  if (points >= 25) return "熟络常客";
  if (points >= 10) return "点头之交";
  return "初次见面";
}
function BarTab({ data, show, onErr, invalidate }: TabProps) {
  const [charId, setCharId] = useState(data.characters[0]?.id ?? "lin");
  const character = data.characters.find((c) => c.id === charId) ?? data.characters[0]!;
  const points = data.affinity.find((a) => a.characterId === character.id)?.points ?? 0;
  const messages = data.messages.filter((m) => m.characterId === character.id);
  const chat = useMutation({
    mutationFn: (choiceId: string) => api.barChat({ characterId: character.id, choiceId }),
    onSuccess: (r) => { show(r.message); invalidate(); }, onError: onErr,
  });
  const orderDrink = useMutation({
    mutationFn: (drinkKey: string) => api.orderDrink({ drinkKey, characterId: character.id }),
    onSuccess: (r) => { show(r.message); invalidate(); }, onError: onErr,
  });
  return (
    <div className="space-y-6 pt-3">
      <section className="overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#2a1b3d] via-[#4a2566] to-[#7c2d52] p-5 text-white shadow-lg" aria-label="酒吧招牌">
        <p className="font-display text-3xl font-bold tracking-wide">月亮打烊酒吧</p>
        <p className="mt-1 text-sm opacity-85">学累了就来坐坐。聊天、点单都能涨好感，好感越高，角色越愿意分享秘密。</p>
        <div className="mt-4 grid grid-cols-3 gap-2">
          {data.characters.map((c) => {
            const pts = data.affinity.find((a) => a.characterId === c.id)?.points ?? 0;
            const active = c.id === character.id;
            return (
              <button key={c.id} type="button" aria-label={`和${c.name}聊天，${c.role}，好感 ${pts}`} aria-pressed={active}
                onClick={() => setCharId(c.id)}
                className={`rounded-3xl p-3 text-center transition ${active ? "bg-white text-[#2a1b3d] shadow-lg" : "bg-white/12 text-white"}`}>
                <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full text-2xl" style={{ background: `${c.color}55` }} aria-hidden>{c.symbol}</span>
                <span className="mt-1 block font-bold">{c.name}</span>
                <span className={`block text-[11px] ${active ? "text-[#7a6a96]" : "opacity-75"}`}>{c.role}</span>
                <span className="mt-1 flex items-center justify-center gap-0.5 text-xs font-bold text-[var(--accent)]"><Heart size={12} fill="currentColor" />{pts}</span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="rounded-3xl bg-[var(--surface)] p-5 shadow-sm" aria-label={`和${character.name}的对话`}>
        <div className="flex items-center gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-full text-2xl" style={{ background: `${character.color}33` }} aria-hidden>{character.symbol}</span>
          <div className="flex-1">
            <p className="font-bold">{character.name} · {character.role}</p>
            <p className="text-xs text-[var(--dim)]">好感 {points} · {affinityLevel(points)}</p>
          </div>
          <div className="flex gap-0.5" aria-hidden>
            {[10, 25, 50, 80, 120].map((t) => (
              <Heart key={t} size={16} className={points >= t ? "text-[var(--accent)]" : "text-[var(--border)]"} fill={points >= t ? "currentColor" : "none"} />
            ))}
          </div>
        </div>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-[var(--surface2)]" role="progressbar" aria-label={`${character.name}好感进度`} aria-valuenow={Math.min(100, points)} aria-valuemin={0} aria-valuemax={100}>
          <div className="h-full rounded-full bg-[var(--accent)] transition-all" style={{ width: `${Math.min(100, points)}%` }} />
        </div>

        <div className="mt-4 space-y-2.5">
          <Bubble role="npc" speaker={character.name} text={character.intro} color={character.color} />
          {messages.map((m) => (
            <Bubble key={m.id} role={m.role} speaker={m.speaker} text={m.text} color={character.color} example={m.isExample} />
          ))}
          {chat.isPending && <p className="text-center text-xs text-[var(--dim)]">{character.name} 正在想怎么回你…</p>}
        </div>

        <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="对话选项">
          {character.choices.map((choice) => (
            <button key={choice.id} type="button" disabled={chat.isPending} onClick={() => chat.mutate(choice.id)}
              aria-label={`对${character.name}说：${choice.label}`}
              className="rounded-full bg-[var(--surface2)] px-4 py-2 text-sm font-bold disabled:opacity-60">
              {choice.label}
            </button>
          ))}
        </div>
      </section>

      <section aria-label="酒单">
        <h2 className="flex items-center gap-2 font-display text-xl font-bold"><Martini size={20} className="text-[var(--violet)]" />酒单
          <span className="text-sm font-normal text-[var(--dim)]">点单给{character.name}涨 3 好感 · 余额 {data.profile?.coins ?? 0} 金币</span></h2>
        <ul className="mt-3 grid grid-cols-2 gap-3">
          {data.drinks.map((d) => (
            <li key={d.key} className="flex flex-col rounded-3xl bg-[var(--surface)] p-3 shadow-sm">
              <div className="flex h-16 items-center justify-center rounded-2xl text-4xl" style={{ background: `${d.color}2b` }} aria-hidden>{d.symbol}</div>
              <p className="mt-2 font-bold">{d.name}<span className="ml-1.5 rounded-full bg-[var(--surface2)] px-2 py-0.5 text-[11px] text-[var(--dim)]">{d.tag}</span></p>
              <p className="mt-0.5 flex-1 text-xs leading-relaxed text-[var(--dim)]">{d.desc}</p>
              <button type="button" disabled={orderDrink.isPending} onClick={() => orderDrink.mutate(d.key)}
                aria-label={`点一杯${d.name}，${d.price} 虚拟金币`}
                className="mt-2 rounded-full bg-[var(--violet)] py-2 text-sm font-bold text-white disabled:opacity-60">
                点单 · {d.price} 金币
              </button>
            </li>
          ))}
        </ul>
        {data.drinkOrders.length > 0 && (
          <p className="mt-3 text-xs leading-relaxed text-[var(--dim)]">
            最近点单：{data.drinkOrders.slice(0, 5).map((d) => `${d.name}（${d.price}金币${d.isExample ? "·示例" : ""}）`).join("、")}
          </p>
        )}
      </section>
    </div>
  );
}
function Bubble({ role, speaker, text, color, example }: { role: string; speaker: string; text: string; color: string; example?: boolean }) {
  if (role === "system") return <p className="text-center text-xs font-bold text-[var(--gold)]">{text}{example && "（示例）"}</p>;
  const mine = role === "user";
  return (
    <div className={`flex ${mine ? "justify-end" : "justify-start"}`}>
      <div className={`max-w-[85%] rounded-3xl px-4 py-2.5 ${mine ? "rounded-br-md bg-[var(--accent)] text-white" : "rounded-bl-md bg-[var(--surface2)]"}`}>
        <p className={`text-[11px] font-bold ${mine ? "text-white/80" : ""}`} style={mine ? undefined : { color }}>{speaker}{example && " · 示例"}</p>
        <p className="text-sm leading-relaxed">{text}</p>
      </div>
    </div>
  );
}

/* ---------------- mine ---------------- */
function MineTab({ data, show, onErr, invalidate }: TabProps) {
  const [nickname, setNickname] = useState(data.profile?.nickname ?? "");
  const [goal, setGoal] = useState(data.profile?.goal ?? "");
  const [confirmReset, setConfirmReset] = useState(false);
  const update = useMutation({
    mutationFn: () => api.updateProfile({ nickname: nickname.trim(), goal: goal.trim() }),
    onSuccess: (r) => { show(r.message); invalidate(); }, onError: onErr,
  });
  const clearExamples = useMutation({
    mutationFn: () => api.clearExamples({}),
    onSuccess: (r) => { show(r.message); invalidate(); }, onError: onErr,
  });
  const reset = useMutation({
    mutationFn: () => api.resetAll({}),
    onSuccess: (r) => { show(r.message); invalidate(); }, onError: onErr,
  });
  const totalAffinity = data.affinity.reduce((s, a) => s + a.points, 0);
  const stats: [string, string][] = [
    ["扭蛋券", `${data.profile?.tickets ?? 0} 张`],
    ["虚拟金币", `${data.profile?.coins ?? 0}`],
    ["累计扭蛋", `${data.profile?.totalDraws ?? 0} 次`],
    ["衣柜收集", `${data.wardrobe.length}/${data.gachaPool.length} 件`],
    ["学习打卡", `${data.checkins.length} 次 · ${data.checkins.reduce((s, c) => s + c.minutes, 0)} 分钟`],
    ["模拟订单", `${data.orders.length} 单`],
    ["酒吧总好感", `${totalAffinity} 点`],
    ["酒吧点单", `${data.drinkOrders.length} 杯`],
  ];
  return (
    <div className="space-y-6 pt-3">
      <section className="rounded-[2rem] bg-[var(--surface)] p-5 shadow-sm" aria-label="个人资料">
        <h2 className="font-display text-xl font-bold">我的资料</h2>
        <div className="mt-4 space-y-3">
          <div>
            <label htmlFor="edit-nickname" className="text-sm font-bold">昵称</label>
            <input id="edit-nickname" {...FIELDS.updateProfile.nickname} value={nickname} onChange={(e) => setNickname(e.target.value)}
              className="mt-1 w-full rounded-2xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 outline-none focus:border-[var(--accent)]" />
          </div>
          <div>
            <label htmlFor="edit-goal" className="text-sm font-bold">学习目标</label>
            <input id="edit-goal" {...FIELDS.updateProfile.goal} value={goal} onChange={(e) => setGoal(e.target.value)}
              placeholder="比如：每天背 40 个单词" className="mt-1 w-full rounded-2xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 outline-none focus:border-[var(--accent)]" />
          </div>
          <button type="button" disabled={update.isPending || !nickname.trim()} onClick={() => update.mutate()}
            className="w-full rounded-full bg-[var(--accent)] py-3 font-bold text-white disabled:opacity-50">保存资料</button>
        </div>
      </section>

      <section aria-label="成就概览">
        <h2 className="font-display text-xl font-bold">成就概览</h2>
        <dl className="mt-3 grid grid-cols-2 gap-3">
          {stats.map(([k, v]) => (
            <div key={k} className="rounded-3xl bg-[var(--surface)] p-4 shadow-sm">
              <dt className="text-xs text-[var(--dim)]">{k}</dt>
              <dd className="mt-1 font-display text-lg font-bold">{v}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="space-y-3 rounded-3xl bg-[var(--surface)] p-5 shadow-sm" aria-label="数据管理">
        <h2 className="font-display text-xl font-bold">数据管理</h2>
        <p className="text-sm leading-relaxed text-[var(--dim)]">所有记录都保存在这个空间里，关掉再打开还在。商城订单与酒吧点单均为虚拟模拟。</p>
        {data.profile?.hasExample && (
          <button type="button" disabled={clearExamples.isPending} onClick={() => clearExamples.mutate()}
            className="w-full rounded-full border-2 border-[var(--gold)] py-3 font-bold text-[var(--gold)] disabled:opacity-60">
            一键清空示例数据
          </button>
        )}
        {!confirmReset ? (
          <button type="button" onClick={() => setConfirmReset(true)}
            className="flex w-full items-center justify-center gap-2 rounded-full border-2 border-[var(--border)] py-3 font-bold text-[var(--dim)]">
            <RotateCcw size={16} />重置全部数据
          </button>
        ) : (
          <div className="rounded-2xl bg-[#ff5d8f1a] p-4">
            <p className="text-sm font-bold">确定要清空全部记录、回到首次设置吗？此操作不可恢复。</p>
            <div className="mt-3 flex gap-2">
              <button type="button" disabled={reset.isPending} onClick={() => reset.mutate()}
                className="flex-1 rounded-full bg-[var(--accent)] py-2.5 font-bold text-white disabled:opacity-60">确定重置</button>
              <button type="button" onClick={() => setConfirmReset(false)}
                className="flex-1 rounded-full border-2 border-[var(--border)] py-2.5 font-bold">取消</button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
