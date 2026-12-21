import { defineAction, z, type ActionsModule, type Ctx } from "@hatch/space-sdk";
import { asc, desc, eq } from "drizzle-orm";
import * as schema from "./schema";

/* ---------------- catalogs (fictional, in-app only) ---------------- */

type GachaItem = { key: string; name: string; slot: string; rarity: string; color: string; symbol: string };
const GACHA_POOL: GachaItem[] = [
  { key: "hair-brown", name: "栗子棕长发", slot: "发型", rarity: "N", color: "#8a5a3b", symbol: "✿" },
  { key: "hair-black", name: "夜幕黑短发", slot: "发型", rarity: "N", color: "#2b2438", symbol: "☾" },
  { key: "hair-pink", name: "樱花粉双马尾", slot: "发型", rarity: "R", color: "#ff8fb5", symbol: "❀" },
  { key: "hair-mint", name: "薄荷绿波浪发", slot: "发型", rarity: "SR", color: "#3ddc97", symbol: "♧" },
  { key: "hair-galaxy", name: "银河渐变长发", slot: "发型", rarity: "SSR", color: "#7c5cff", symbol: "★" },
  { key: "top-tee", name: "奶油白卫衣", slot: "上装", rarity: "N", color: "#f2e3c9", symbol: "♥" },
  { key: "top-denim", name: "牛仔蓝外套", slot: "上装", rarity: "R", color: "#4a7fb5", symbol: "◆" },
  { key: "top-neon", name: "霓虹粉机车夹克", slot: "上装", rarity: "SR", color: "#ff5d8f", symbol: "⚡" },
  { key: "top-star", name: "星空礼服上衣", slot: "上装", rarity: "SSR", color: "#3b2a6d", symbol: "✦" },
  { key: "bottom-jeans", name: "直筒牛仔裤", slot: "下装", rarity: "N", color: "#5b7fa6", symbol: "●" },
  { key: "bottom-skirt", name: "格纹百褶裙", slot: "下装", rarity: "R", color: "#c94f6d", symbol: "▲" },
  { key: "bottom-gold", name: "鎏金阔腿裤", slot: "下装", rarity: "SR", color: "#ffb340", symbol: "♦" },
  { key: "acc-bow", name: "缎带蝴蝶结", slot: "配饰", rarity: "N", color: "#ff8fb5", symbol: "🎀" },
  { key: "acc-glasses", name: "复古圆框眼镜", slot: "配饰", rarity: "R", color: "#2b2438", symbol: "◎" },
  { key: "acc-cat", name: "猫耳发箍", slot: "配饰", rarity: "SR", color: "#ff5d8f", symbol: "♡" },
  { key: "acc-crown", name: "小小星冠", slot: "配饰", rarity: "SSR", color: "#ffd166", symbol: "♛" },
  { key: "bg-cafe", name: "午后咖啡馆背景", slot: "背景", rarity: "R", color: "#c98a5a", symbol: "☕" },
  { key: "bg-bar", name: "霓虹酒吧背景", slot: "背景", rarity: "SR", color: "#7c3aed", symbol: "🍸" },
  { key: "bg-aurora", name: "极光天台背景", slot: "背景", rarity: "SSR", color: "#14b8a6", symbol: "✧" },
];

type Product = { key: string; name: string; category: string; price: number; oldPrice: number; color: string; symbol: string; desc: string; sales: string };
const PRODUCTS: Product[] = [
  { key: "p-headphone", name: "云朵降噪耳机 Pro", category: "数码", price: 899, oldPrice: 1299, color: "#7c5cff", symbol: "🎧", desc: "戴上像被云抱住，图书馆自习神器（虚构商品）。", sales: "已售 2.3万" },
  { key: "p-lamp", name: "月亮护眼台灯", category: "家居", price: 259, oldPrice: 399, color: "#ffb340", symbol: "🌙", desc: "三档色温，陪你刷题到深夜也不刺眼。", sales: "已售 8.1千" },
  { key: "p-notebook", name: "手账本·星图限定", category: "文具", price: 68, oldPrice: 98, color: "#ff5d8f", symbol: "📓", desc: "可平摊装订，记单词和灵感都顺手。", sales: "已售 5.6万" },
  { key: "p-keyboard", name: "奶油机械键盘 75", category: "数码", price: 549, oldPrice: 749, color: "#3ddc97", symbol: "⌨", desc: "打字像敲奶油蛋糕，宿舍友好静音轴。", sales: "已售 1.2万" },
  { key: "p-bag", name: "大容量通勤双肩包", category: "服饰", price: 329, oldPrice: 499, color: "#4a7fb5", symbol: "🎒", desc: "装得下电脑、书和一整天的野心。", sales: "已售 9.4千" },
  { key: "p-tea", name: "桂花乌龙茶礼盒", category: "食品", price: 128, oldPrice: 188, color: "#c98a5a", symbol: "🍵", desc: "学习间隙来一杯，清醒又治愈。", sales: "已售 3.7万" },
  { key: "p-plant", name: "桌面小森林盆栽", category: "家居", price: 89, oldPrice: 139, color: "#22c55e", symbol: "🪴", desc: "不用勤浇水，陪你一起慢慢生长。", sales: "已售 6.2千" },
  { key: "p-watch", name: "番茄钟智能手表", category: "数码", price: 699, oldPrice: 999, color: "#ef4444", symbol: "⌚", desc: "25 分钟专注提醒，学完自动夸你。", sales: "已售 4.8千" },
];

type Drink = { key: string; name: string; price: number; color: string; symbol: string; desc: string; tag: string };
const DRINKS: Drink[] = [
  { key: "d-aurora", name: "极光气泡水", price: 38, color: "#3ddc97", symbol: "🫧", desc: "无酒精，薄荷与青柠，像把极光装进杯子。", tag: "无酒精" },
  { key: "d-sunset", name: "落日余晖", price: 58, color: "#ff8c42", symbol: "🌇", desc: "橙香与石榴的渐变，拍照绝美。", tag: "招牌" },
  { key: "d-star", name: "星尘马天尼", price: 88, color: "#7c5cff", symbol: "✦", desc: "杯口沾着可食用闪粉，微醺限定。", tag: "微醺" },
  { key: "d-coffee", name: "深夜咖啡特调", price: 48, color: "#8a5a3b", symbol: "☕", desc: "冷萃加奶盖，赶 deadline 的续命水。", tag: "提神" },
  { key: "d-berry", name: "莓果莫吉托", price: 68, color: "#ff5d8f", symbol: "🍓", desc: "草莓与薄荷的清爽碰撞。", tag: "清爽" },
  { key: "d-milk", name: "月光牛奶", price: 32, color: "#f2e3c9", symbol: "🥛", desc: "温牛奶加蜂蜜，睡前一杯好梦。", tag: "无酒精" },
];

type Choice = { id: string; label: string; userText: string; gain: number; replies: string[] };
type Character = { id: string; name: string; role: string; color: string; symbol: string; intro: string; choices: Choice[] };
const CHARACTERS: Character[] = [
  {
    id: "lin", name: "霖", role: "调酒师", color: "#7c5cff", symbol: "🍸",
    intro: "吧台后擦着杯子，抬眼一笑：「今晚想喝点什么？还是想聊聊？」",
    choices: [
      { id: "greet", label: "打个招呼", userText: "晚上好，今天店里好热闹。", gain: 2, replies: ["「晚上好。热闹是他们的，你这一杯我单独调。」他把杯垫推到你面前。", "「你来了，吧台就没那么吵了。老位置给你留着。」"] },
      { id: "study", label: "聊聊学习", userText: "我今天学了好久，脑子快冒烟了。", gain: 3, replies: ["「冒烟说明在运转。来杯极光气泡水，降降温，学霸。」他眨眨眼。", "「坚持打卡的人最性感——我是说，最值得敬一杯。」"] },
      { id: "recommend", label: "求推荐", userText: "有什么推荐的吗？纠结星人上线。", gain: 2, replies: ["「看心情：开心点落日余晖，累了就月光牛奶。今晚你是哪种？」", "「新出的星尘马天尼，杯口有闪粉，像你今天的努力在发光。」"] },
      { id: "secret", label: "问个秘密", userText: "这家酒吧有什么不为人知的秘密吗？", gain: 4, replies: ["他压低声音：「三号卡座的墙后面，藏着历任常客写的愿望纸条。好感够高，我带你去看。」", "「秘密嘛……我调的每一杯招牌，都藏了一个只有常客才懂的暗号。」"] },
    ],
  },
  {
    id: "momo", name: "桃桃", role: "驻唱歌手", color: "#ff5d8f", symbol: "🎤",
    intro: "抱着吉他坐在高脚凳上：「点歌吗？还是想听我新写的副歌？」",
    choices: [
      { id: "greet", label: "打个招呼", userText: "桃桃，今天的舞台妆好好看！", gain: 2, replies: ["「真的吗！这可是我练了半小时的眼线。下一首歌送你。」她笑出小虎牙。", "「你每次来都夸我，我都快把你写进歌词里了。」"] },
      { id: "song", label: "点一首歌", userText: "能唱一首适合学习的轻音乐吗？", gain: 3, replies: ["她拨了两下弦：「那就唱《晚自习的月亮》，我自己写的，首唱给你。」", "「好呀，听完这首，你明天打卡肯定更有劲。」"] },
      { id: "dream", label: "聊聊梦想", userText: "你以后想去大舞台唱歌吗？", gain: 4, replies: ["「想啊。但大舞台之前，先把这间小酒吧唱满一百个夜晚。你会来听的吧？」", "「梦想和学习一样，都得一天天打卡。你陪我，我陪你。」"] },
      { id: "encore", label: "喊安可", userText: "安可！安可！", gain: 2, replies: ["「好好好，再来一首！不过这首要你跟我一起哼副歌。」", "她假装无奈地站起来：「真是拿你没办法——最后一首哦。」"] },
    ],
  },
  {
    id: "acheng", name: "阿澄", role: "常客作家", color: "#3ddc97", symbol: "✒",
    intro: "角落里敲着笔记本电脑，推了推眼镜：「新章节卡住了，陪我聊两句找灵感？」",
    choices: [
      { id: "greet", label: "打个招呼", userText: "阿澄，今天写了多少字了？", gain: 2, replies: ["「三千字，删了两千八。剩下两百字，句句是精华。」他苦笑。", "「你一来，灵感就来了。奇怪，你是不是我的缪斯？」"] },
      { id: "story", label: "听个故事", userText: "给我讲讲你小说里主角的故事吧。", gain: 3, replies: ["「主角是个靠打卡攒扭蛋券的家伙……等等，这不就是你吗？」他若有所思。", "「她每学完一课，就去酒吧点一杯月光牛奶。后来，她成了整条街的传说。」"] },
      { id: "advice", label: "求学习建议", userText: "写作和学习怎么坚持下来啊？", gain: 4, replies: ["「把大目标切成小到不好意思拒绝的份量。每天二十分钟，比周末突击八小时管用。」", "「给坚持配个奖励系统——比如你那个扭蛋机，就很聪明。」"] },
      { id: "toast", label: "碰个杯", userText: "来，碰个杯，敬今晚。", gain: 2, replies: ["「敬今晚，敬还没放弃的我们。」杯子轻轻一碰，脆响。", "「这一杯下肚，明天我多写一千字，你多学一课，成交？」"] },
    ],
  },
];

/* ---------------- helpers ---------------- */

async function getProfile(ctx: Ctx) {
  const db = ctx.db<typeof schema>();
  const rows = await db.select().from(schema.profile).limit(1);
  return rows[0] ?? null;
}
async function requireProfile(ctx: Ctx) {
  const p = await getProfile(ctx);
  if (!p) throw new Error("请先完成首次设置");
  return p;
}
function pickGacha(): GachaItem {
  const roll = Math.random() * 100;
  const rarity = roll < 5 ? "SSR" : roll < 20 ? "SR" : roll < 55 ? "R" : "N";
  const pool = GACHA_POOL.filter((i) => i.rarity === rarity);
  return pool[Math.floor(Math.random() * pool.length)] ?? GACHA_POOL[0]!;
}
async function addAffinity(ctx: Ctx, characterId: string, gain: number) {
  const db = ctx.db<typeof schema>();
  const rows = await db.select().from(schema.barAffinity).where(eq(schema.barAffinity.characterId, characterId));
  const cur = rows[0]?.points ?? 0;
  if (rows[0]) await db.update(schema.barAffinity).set({ points: cur + gain }).where(eq(schema.barAffinity.characterId, characterId));
  else await db.insert(schema.barAffinity).values({ characterId, points: gain });
  return cur + gain;
}

const okMsg = z.object({ ok: z.literal(true), message: z.string() });
const dateKeyRe = /^\d{4}-\d{2}-\d{2}$/;

/* ---------------- actions ---------------- */

export const Actions = {
  getState: defineAction({
    description: "读取全部状态：资料、打卡、衣柜、购物车、订单、酒吧好感与对话、以及扭蛋池/商品/酒单/角色目录。",
    request: z.object({}),
    response: z.object({
      profile: z.object({
        nickname: z.string(), goal: z.string(), tickets: z.number(), coins: z.number(),
        totalDraws: z.number(), lastBonusDate: z.string(), hasExample: z.boolean(),
      }).nullable(),
      checkins: z.array(z.object({ id: z.number(), subject: z.string(), minutes: z.number(), note: z.string(), ticketsEarned: z.number(), dateKey: z.string(), isExample: z.boolean() })),
      wardrobe: z.array(z.object({ id: z.number(), itemKey: z.string(), name: z.string(), slot: z.string(), rarity: z.string(), color: z.string(), symbol: z.string(), count: z.number(), equipped: z.boolean(), isExample: z.boolean() })),
      cart: z.array(z.object({ productKey: z.string(), qty: z.number() })),
      orders: z.array(z.object({ id: z.number(), productKey: z.string(), name: z.string(), price: z.number(), qty: z.number(), status: z.string(), isExample: z.boolean(), createdAt: z.string() })),
      affinity: z.array(z.object({ characterId: z.string(), points: z.number() })),
      messages: z.array(z.object({ id: z.number(), characterId: z.string(), role: z.string(), speaker: z.string(), text: z.string(), isExample: z.boolean() })),
      drinkOrders: z.array(z.object({ id: z.number(), name: z.string(), price: z.number(), characterId: z.string(), isExample: z.boolean(), createdAt: z.string() })),
      gachaPool: z.array(z.object({ key: z.string(), name: z.string(), slot: z.string(), rarity: z.string(), color: z.string(), symbol: z.string() })),
      products: z.array(z.object({ key: z.string(), name: z.string(), category: z.string(), price: z.number(), oldPrice: z.number(), color: z.string(), symbol: z.string(), desc: z.string(), sales: z.string() })),
      drinks: z.array(z.object({ key: z.string(), name: z.string(), price: z.number(), color: z.string(), symbol: z.string(), desc: z.string(), tag: z.string() })),
      characters: z.array(z.object({
        id: z.string(), name: z.string(), role: z.string(), color: z.string(), symbol: z.string(), intro: z.string(),
        choices: z.array(z.object({ id: z.string(), label: z.string() })),
      })),
    }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      const p = await getProfile(ctx);
      const [checkins, wardrobe, cart, orders, affinity, messages, drinkOrders] = await Promise.all([
        db.select().from(schema.checkins).orderBy(desc(schema.checkins.id)).limit(100),
        db.select().from(schema.wardrobe).orderBy(asc(schema.wardrobe.id)),
        db.select().from(schema.cartItems).orderBy(asc(schema.cartItems.id)),
        db.select().from(schema.orders).orderBy(desc(schema.orders.id)).limit(50),
        db.select().from(schema.barAffinity),
        db.select().from(schema.barMessages).orderBy(asc(schema.barMessages.id)).limit(200),
        db.select().from(schema.drinkOrders).orderBy(desc(schema.drinkOrders.id)).limit(30),
      ]);
      return {
        profile: p ? {
          nickname: p.nickname, goal: p.goal, tickets: p.tickets, coins: p.coins,
          totalDraws: p.totalDraws, lastBonusDate: p.lastBonusDate, hasExample: p.hasExample === 1,
        } : null,
        checkins: checkins.map((c) => ({ id: c.id, subject: c.subject, minutes: c.minutes, note: c.note, ticketsEarned: c.ticketsEarned, dateKey: c.dateKey, isExample: c.isExample === 1 })),
        wardrobe: wardrobe.map((w) => ({ id: w.id, itemKey: w.itemKey, name: w.name, slot: w.slot, rarity: w.rarity, color: w.color, symbol: w.symbol, count: w.count, equipped: w.equipped === 1, isExample: w.isExample === 1 })),
        cart: cart.map((c) => ({ productKey: c.productKey, qty: c.qty })),
        orders: orders.map((o) => ({ id: o.id, productKey: o.productKey, name: o.name, price: o.price, qty: o.qty, status: o.status, isExample: o.isExample === 1, createdAt: o.createdAt.toISOString() })),
        affinity: affinity.map((a) => ({ characterId: a.characterId, points: a.points })),
        messages: messages.map((m) => ({ id: m.id, characterId: m.characterId, role: m.role, speaker: m.speaker, text: m.text, isExample: m.isExample === 1 })),
        drinkOrders: drinkOrders.map((d) => ({ id: d.id, name: d.name, price: d.price, characterId: d.characterId, isExample: d.isExample === 1, createdAt: d.createdAt.toISOString() })),
        gachaPool: GACHA_POOL,
        products: PRODUCTS,
        drinks: DRINKS,
        characters: CHARACTERS.map((c) => ({ id: c.id, name: c.name, role: c.role, color: c.color, symbol: c.symbol, intro: c.intro, choices: c.choices.map((ch) => ({ id: ch.id, label: ch.label })) })),
      };
    },
  }),

  setupProfile: defineAction({
    description: "首次设置昵称与学习目标，可选择载入可清空的示例数据或从空白开始。",
    request: z.object({
      nickname: z.string().trim().min(1, "请填一个昵称").max(20),
      goal: z.string().trim().max(60).default(""),
      loadExample: z.boolean(),
      todayKey: z.string().regex(dateKeyRe),
    }),
    response: okMsg,
    async handler(ctx, args): Promise<z.infer<typeof okMsg>> {
      const db = ctx.db<typeof schema>();
      if (await getProfile(ctx)) throw new Error("已经设置过了");
      await db.insert(schema.profile).values({
        id: 1, nickname: args.nickname, goal: args.goal,
        tickets: 3, coins: 2000, hasExample: args.loadExample ? 1 : 0,
      });
      if (args.loadExample) {
        const yesterday = new Date(`${args.todayKey}T00:00:00`);
        yesterday.setDate(yesterday.getDate() - 1);
        const yKey = yesterday.toISOString().slice(0, 10);
        await db.insert(schema.checkins).values([
          { subject: "英语单词（示例）", minutes: 30, note: "背了 40 个新词", ticketsEarned: 2, dateKey: yKey, isExample: 1 },
          { subject: "数学错题复盘（示例）", minutes: 25, note: "搞懂了两道大题", ticketsEarned: 1, dateKey: args.todayKey, isExample: 1 },
        ]);
        await db.insert(schema.wardrobe).values([
          { itemKey: "hair-pink", name: "樱花粉双马尾", slot: "发型", rarity: "R", color: "#ff8fb5", symbol: "❀", equipped: 1, isExample: 1 },
          { itemKey: "top-tee", name: "奶油白卫衣", slot: "上装", rarity: "N", color: "#f2e3c9", symbol: "♥", equipped: 1, isExample: 1 },
          { itemKey: "acc-cat", name: "猫耳发箍", slot: "配饰", rarity: "SR", color: "#ff5d8f", symbol: "♡", equipped: 1, isExample: 1 },
        ]);
        await db.insert(schema.orders).values({
          productKey: "p-notebook", name: "手账本·星图限定", price: 68, qty: 1, status: "运输中", isExample: 1,
        });
        await db.insert(schema.barAffinity).values({ characterId: "lin", points: 12 });
        await db.insert(schema.barMessages).values([
          { characterId: "lin", role: "user", speaker: args.nickname, text: "晚上好，今天店里好热闹。（示例对话）", isExample: 1 },
          { characterId: "lin", role: "npc", speaker: "霖", text: "「晚上好。热闹是他们的，你这一杯我单独调。」他把杯垫推到你面前。", isExample: 1 },
        ]);
      }
      ctx.invalidateQueries();
      return { ok: true, message: args.loadExample ? "已载入示例数据，可在「我的」里一键清空" : "设置完成，送你 3 张扭蛋券和 2000 虚拟金币" };
    },
  }),

  updateProfile: defineAction({
    description: "修改昵称与学习目标。",
    request: z.object({ nickname: z.string().trim().min(1, "昵称不能为空").max(20), goal: z.string().trim().max(60) }),
    response: okMsg,
    async handler(ctx, args): Promise<z.infer<typeof okMsg>> {
      const db = ctx.db<typeof schema>();
      await requireProfile(ctx);
      await db.update(schema.profile).set({ nickname: args.nickname, goal: args.goal }).where(eq(schema.profile.id, 1));
      ctx.invalidateQueries();
      return { ok: true, message: "资料已更新" };
    },
  }),

  checkIn: defineAction({
    description: "学习打卡：按时长发放扭蛋券（每满 25 分钟 1 张，单次上限 4 张）。",
    request: z.object({
      subject: z.string().trim().min(1, "请填写学了什么").max(40),
      minutes: z.number().int().min(5, "至少学 5 分钟再打卡").max(600),
      note: z.string().trim().max(120).default(""),
      dateKey: z.string().regex(dateKeyRe),
    }),
    response: z.object({ ok: z.literal(true), message: z.string(), ticketsEarned: z.number() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const p = await requireProfile(ctx);
      const earned = Math.min(4, Math.max(1, Math.floor(args.minutes / 25)));
      await db.insert(schema.checkins).values({
        subject: args.subject, minutes: args.minutes, note: args.note,
        ticketsEarned: earned, dateKey: args.dateKey,
      });
      await db.update(schema.profile).set({ tickets: p.tickets + earned }).where(eq(schema.profile.id, 1));
      ctx.invalidateQueries();
      return { ok: true as const, message: `打卡成功，获得 ${earned} 张扭蛋券`, ticketsEarned: earned };
    },
  }),

  deleteCheckin: defineAction({
    description: "删除一条打卡记录（已发放的扭蛋券不回收）。",
    request: z.object({ id: z.number().int() }),
    response: okMsg,
    async handler(ctx, args): Promise<z.infer<typeof okMsg>> {
      const db = ctx.db<typeof schema>();
      await db.delete(schema.checkins).where(eq(schema.checkins.id, args.id));
      ctx.invalidateQueries();
      return { ok: true, message: "已删除这条打卡" };
    },
  }),

  drawGacha: defineAction({
    description: "扭蛋抽换装：单抽 1 券，十连 9 券；重复物品自动叠加并返 20 虚拟金币。",
    request: z.object({ count: z.union([z.literal(1), z.literal(10)]) }),
    response: z.object({
      ok: z.literal(true), message: z.string(),
      results: z.array(z.object({ name: z.string(), slot: z.string(), rarity: z.string(), color: z.string(), symbol: z.string(), isNew: z.boolean() })),
    }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const p = await requireProfile(ctx);
      const cost = args.count === 10 ? 9 : 1;
      if (p.tickets < cost) throw new Error(`扭蛋券不够啦，还差 ${cost - p.tickets} 张，先去学习打卡吧`);
      const results: { name: string; slot: string; rarity: string; color: string; symbol: string; isNew: boolean }[] = [];
      let coinBack = 0;
      for (let i = 0; i < args.count; i++) {
        const item = pickGacha();
        const existing = await db.select().from(schema.wardrobe).where(eq(schema.wardrobe.itemKey, item.key));
        const row = existing[0];
        if (row) {
          await db.update(schema.wardrobe).set({ count: row.count + 1 }).where(eq(schema.wardrobe.id, row.id));
          coinBack += 20;
          results.push({ ...item, isNew: false });
        } else {
          await db.insert(schema.wardrobe).values({
            itemKey: item.key, name: item.name, slot: item.slot, rarity: item.rarity,
            color: item.color, symbol: item.symbol,
          });
          results.push({ ...item, isNew: true });
        }
      }
      await db.update(schema.profile).set({
        tickets: p.tickets - cost, coins: p.coins + coinBack, totalDraws: p.totalDraws + args.count,
      }).where(eq(schema.profile.id, 1));
      ctx.invalidateQueries();
      return {
        ok: true as const,
        message: coinBack > 0 ? `扭蛋完成，重复物品返还 ${coinBack} 虚拟金币` : "扭蛋完成，新装扮已进衣柜",
        results,
      };
    },
  }),

  equipItem: defineAction({
    description: "穿上或卸下衣柜里的某件装扮（同部位只能穿一件）。",
    request: z.object({ id: z.number().int() }),
    response: okMsg,
    async handler(ctx, args): Promise<z.infer<typeof okMsg>> {
      const db = ctx.db<typeof schema>();
      const rows = await db.select().from(schema.wardrobe).where(eq(schema.wardrobe.id, args.id));
      const item = rows[0];
      if (!item) throw new Error("这件装扮不在衣柜里");
      if (item.equipped === 1) {
        await db.update(schema.wardrobe).set({ equipped: 0 }).where(eq(schema.wardrobe.id, item.id));
        ctx.invalidateQueries();
        return { ok: true, message: `已卸下「${item.name}」` };
      }
      const sameSlot = await db.select().from(schema.wardrobe).where(eq(schema.wardrobe.slot, item.slot));
      for (const s of sameSlot) {
        if (s.equipped === 1) await db.update(schema.wardrobe).set({ equipped: 0 }).where(eq(schema.wardrobe.id, s.id));
      }
      await db.update(schema.wardrobe).set({ equipped: 1 }).where(eq(schema.wardrobe.id, item.id));
      ctx.invalidateQueries();
      return { ok: true, message: `已穿上「${item.name}」` };
    },
  }),

  setCartQty: defineAction({
    description: "加入购物车或调整数量，数量为 0 时移出购物车。",
    request: z.object({ productKey: z.string(), qty: z.number().int().min(0).max(99) }),
    response: okMsg,
    async handler(ctx, args): Promise<z.infer<typeof okMsg>> {
      const db = ctx.db<typeof schema>();
      await requireProfile(ctx);
      if (!PRODUCTS.some((p) => p.key === args.productKey)) throw new Error("商品不存在");
      const rows = await db.select().from(schema.cartItems).where(eq(schema.cartItems.productKey, args.productKey));
      const row = rows[0];
      if (args.qty === 0) {
        if (row) await db.delete(schema.cartItems).where(eq(schema.cartItems.id, row.id));
      } else if (row) {
        await db.update(schema.cartItems).set({ qty: args.qty }).where(eq(schema.cartItems.id, row.id));
      } else {
        await db.insert(schema.cartItems).values({ productKey: args.productKey, qty: args.qty });
      }
      ctx.invalidateQueries();
      return { ok: true, message: args.qty === 0 ? "已移出购物车" : "购物车已更新" };
    },
  }),

  checkout: defineAction({
    description: "用虚拟金币结算购物车，生成模拟订单（不涉及真实支付与发货）。",
    request: z.object({}),
    response: okMsg,
    async handler(ctx): Promise<z.infer<typeof okMsg>> {
      const db = ctx.db<typeof schema>();
      const p = await requireProfile(ctx);
      const cart = await db.select().from(schema.cartItems);
      if (cart.length === 0) throw new Error("购物车是空的，先挑点东西吧");
      let total = 0;
      const lines = cart.map((c) => {
        const prod = PRODUCTS.find((x) => x.key === c.productKey);
        if (!prod) throw new Error("购物车里有已下架的商品");
        total += prod.price * c.qty;
        return { productKey: prod.key, name: prod.name, price: prod.price, qty: c.qty, status: "待发货" as const };
      });
      if (p.coins < total) throw new Error(`虚拟金币不足，还差 ${total - p.coins}，可领取每日补给`);
      await db.insert(schema.orders).values(lines);
      await db.delete(schema.cartItems);
      await db.update(schema.profile).set({ coins: p.coins - total }).where(eq(schema.profile.id, 1));
      ctx.invalidateQueries();
      return { ok: true, message: `下单成功，共 ${total} 虚拟金币（模拟订单）` };
    },
  }),

  advanceOrder: defineAction({
    description: "推进模拟订单状态：待发货 → 运输中 → 已签收。",
    request: z.object({ id: z.number().int() }),
    response: okMsg,
    async handler(ctx, args): Promise<z.infer<typeof okMsg>> {
      const db = ctx.db<typeof schema>();
      const rows = await db.select().from(schema.orders).where(eq(schema.orders.id, args.id));
      const order = rows[0];
      if (!order) throw new Error("订单不存在");
      const next = order.status === "待发货" ? "运输中" : order.status === "运输中" ? "已签收" : null;
      if (!next) throw new Error("这个订单不能再推进了");
      await db.update(schema.orders).set({ status: next }).where(eq(schema.orders.id, order.id));
      ctx.invalidateQueries();
      return { ok: true, message: `订单已更新为「${next}」` };
    },
  }),

  cancelOrder: defineAction({
    description: "取消待发货的模拟订单并退回虚拟金币。",
    request: z.object({ id: z.number().int() }),
    response: okMsg,
    async handler(ctx, args): Promise<z.infer<typeof okMsg>> {
      const db = ctx.db<typeof schema>();
      const p = await requireProfile(ctx);
      const rows = await db.select().from(schema.orders).where(eq(schema.orders.id, args.id));
      const order = rows[0];
      if (!order) throw new Error("订单不存在");
      if (order.status !== "待发货") throw new Error("只有待发货的订单能取消");
      const refund = order.price * order.qty;
      await db.update(schema.orders).set({ status: "已取消" }).where(eq(schema.orders.id, order.id));
      await db.update(schema.profile).set({ coins: p.coins + refund }).where(eq(schema.profile.id, 1));
      ctx.invalidateQueries();
      return { ok: true, message: `订单已取消，退回 ${refund} 虚拟金币` };
    },
  }),

  claimBonus: defineAction({
    description: "领取每日补给：300 虚拟金币 + 1 张扭蛋券，每天一次。",
    request: z.object({ dateKey: z.string().regex(dateKeyRe) }),
    response: okMsg,
    async handler(ctx, args): Promise<z.infer<typeof okMsg>> {
      const db = ctx.db<typeof schema>();
      const p = await requireProfile(ctx);
      if (p.lastBonusDate === args.dateKey) throw new Error("今天的补给已经领过啦，明天再来");
      await db.update(schema.profile).set({
        coins: p.coins + 300, tickets: p.tickets + 1, lastBonusDate: args.dateKey,
      }).where(eq(schema.profile.id, 1));
      ctx.invalidateQueries();
      return { ok: true, message: "补给到账：+300 虚拟金币，+1 张扭蛋券" };
    },
  }),

  barChat: defineAction({
    description: "和酒吧角色对话：选择话题，角色按好感阶段回复并增加好感。",
    request: z.object({ characterId: z.string(), choiceId: z.string() }),
    response: z.object({ ok: z.literal(true), message: z.string(), reply: z.string(), affinity: z.number() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const p = await requireProfile(ctx);
      const character = CHARACTERS.find((c) => c.id === args.characterId);
      const choice = character?.choices.find((c) => c.id === args.choiceId);
      if (!character || !choice) throw new Error("这位角色不在店里");
      const prior = await db.select().from(schema.barMessages).where(eq(schema.barMessages.characterId, character.id));
      const reply = choice.replies[prior.length % choice.replies.length] ?? choice.replies[0]!;
      await db.insert(schema.barMessages).values([
        { characterId: character.id, role: "user", speaker: p.nickname, text: choice.userText },
        { characterId: character.id, role: "npc", speaker: character.name, text: reply },
      ]);
      const affinity = await addAffinity(ctx, character.id, choice.gain);
      ctx.invalidateQueries();
      return { ok: true as const, message: `${character.name} 好感 +${choice.gain}`, reply, affinity };
    },
  }),

  orderDrink: defineAction({
    description: "在酒吧点一杯饮品，用虚拟金币支付并增加当前角色好感。",
    request: z.object({ drinkKey: z.string(), characterId: z.string() }),
    response: okMsg,
    async handler(ctx, args): Promise<z.infer<typeof okMsg>> {
      const db = ctx.db<typeof schema>();
      const p = await requireProfile(ctx);
      const drink = DRINKS.find((d) => d.key === args.drinkKey);
      const character = CHARACTERS.find((c) => c.id === args.characterId) ?? CHARACTERS[0]!;
      if (!drink) throw new Error("酒单上没有这杯");
      if (p.coins < drink.price) throw new Error(`虚拟金币不足，还差 ${drink.price - p.coins}`);
      await db.update(schema.profile).set({ coins: p.coins - drink.price }).where(eq(schema.profile.id, 1));
      await db.insert(schema.drinkOrders).values({
        drinkKey: drink.key, name: drink.name, price: drink.price, characterId: character.id,
      });
      await db.insert(schema.barMessages).values({
        characterId: character.id, role: "system", speaker: "吧台",
        text: `你点了「${drink.name}」（${drink.price} 虚拟金币），${character.name} 好感 +3。`,
      });
      await addAffinity(ctx, character.id, 3);
      ctx.invalidateQueries();
      return { ok: true, message: `「${drink.name}」已上桌，${character.name} 好感 +3` };
    },
  }),

  clearExamples: defineAction({
    description: "一键清空全部示例数据（示例打卡/装扮/订单/对话），保留你自己的记录。",
    request: z.object({}),
    response: okMsg,
    async handler(ctx): Promise<z.infer<typeof okMsg>> {
      const db = ctx.db<typeof schema>();
      await requireProfile(ctx);
      await db.delete(schema.checkins).where(eq(schema.checkins.isExample, 1));
      await db.delete(schema.wardrobe).where(eq(schema.wardrobe.isExample, 1));
      await db.delete(schema.orders).where(eq(schema.orders.isExample, 1));
      await db.delete(schema.barMessages).where(eq(schema.barMessages.isExample, 1));
      await db.delete(schema.drinkOrders).where(eq(schema.drinkOrders.isExample, 1));
      await db.update(schema.profile).set({ hasExample: 0 }).where(eq(schema.profile.id, 1));
      ctx.invalidateQueries();
      return { ok: true, message: "示例数据已清空" };
    },
  }),

  resetAll: defineAction({
    description: "重置全部数据，回到首次设置。",
    request: z.object({}),
    response: okMsg,
    async handler(ctx): Promise<z.infer<typeof okMsg>> {
      const db = ctx.db<typeof schema>();
      await db.delete(schema.checkins);
      await db.delete(schema.wardrobe);
      await db.delete(schema.cartItems);
      await db.delete(schema.orders);
      await db.delete(schema.barAffinity);
      await db.delete(schema.barMessages);
      await db.delete(schema.drinkOrders);
      await db.delete(schema.profile);
      ctx.invalidateQueries();
      return { ok: true, message: "已重置全部数据" };
    },
  }),
} satisfies ActionsModule;
