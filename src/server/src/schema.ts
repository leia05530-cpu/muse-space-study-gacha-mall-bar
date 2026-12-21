import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const profile = sqliteTable("profile", {
  id: integer("id").primaryKey(),
  nickname: text("nickname").notNull(),
  goal: text("goal").notNull().default(""),
  tickets: integer("tickets").notNull().default(3),
  coins: integer("coins").notNull().default(2000),
  totalDraws: integer("total_draws").notNull().default(0),
  lastBonusDate: text("last_bonus_date").notNull().default(""),
  hasExample: integer("has_example").notNull().default(0),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull().$defaultFn(() => new Date()),
});

export const checkins = sqliteTable("checkins", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  subject: text("subject").notNull(),
  minutes: integer("minutes").notNull(),
  note: text("note").notNull().default(""),
  ticketsEarned: integer("tickets_earned").notNull(),
  dateKey: text("date_key").notNull(),
  isExample: integer("is_example").notNull().default(0),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull().$defaultFn(() => new Date()),
});

export const wardrobe = sqliteTable("wardrobe", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  itemKey: text("item_key").notNull(),
  name: text("name").notNull(),
  slot: text("slot").notNull(),
  rarity: text("rarity").notNull(),
  color: text("color").notNull(),
  symbol: text("symbol").notNull(),
  count: integer("count").notNull().default(1),
  equipped: integer("equipped").notNull().default(0),
  isExample: integer("is_example").notNull().default(0),
  obtainedAt: integer("obtained_at", { mode: "timestamp_ms" }).notNull().$defaultFn(() => new Date()),
});

export const cartItems = sqliteTable("cart_items", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  productKey: text("product_key").notNull(),
  qty: integer("qty").notNull().default(1),
});

export const orders = sqliteTable("orders", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  productKey: text("product_key").notNull(),
  name: text("name").notNull(),
  price: integer("price").notNull(),
  qty: integer("qty").notNull(),
  status: text("status", { enum: ["待发货", "运输中", "已签收", "已取消"] }).notNull().default("待发货"),
  isExample: integer("is_example").notNull().default(0),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull().$defaultFn(() => new Date()),
});

export const barAffinity = sqliteTable("bar_affinity", {
  characterId: text("character_id").primaryKey(),
  points: integer("points").notNull().default(0),
});

export const barMessages = sqliteTable("bar_messages", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  characterId: text("character_id").notNull(),
  role: text("role", { enum: ["user", "npc", "system"] }).notNull(),
  speaker: text("speaker").notNull(),
  text: text("text").notNull(),
  isExample: integer("is_example").notNull().default(0),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull().$defaultFn(() => new Date()),
});

export const drinkOrders = sqliteTable("drink_orders", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  drinkKey: text("drink_key").notNull(),
  name: text("name").notNull(),
  price: integer("price").notNull(),
  characterId: text("character_id").notNull(),
  isExample: integer("is_example").notNull().default(0),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull().$defaultFn(() => new Date()),
});
