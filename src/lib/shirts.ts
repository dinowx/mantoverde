import { hasSupabase, supabaseServer } from "@/lib/supabase/server";
import { supabaseAuth } from "@/lib/supabase/auth";

export type Shirt = {
  id: string; slug: string; title: string; year: number | null; season: string | null;
  manufacturer: string | null; sponsor: string | null; category: "home" | "away" | "third";
  image: string; titles: string[]; avg: number | null; votes: number; owners: number; wanters: number;
  likes: number; dislikes: number; demo: boolean; featured: boolean; isRare: boolean; isUnlocked: boolean;
};
export type Filters = {
  q?: string; decade?: string; year?: string; manufacturer?: string; sponsor?: string;
  category?: string; sort?: "recent" | "rating" | "popular";
};

// DADOS FICTÍCIOS — usados somente quando o Supabase não está configurado.
const IMG = "/demo/placeholder-shirt.svg";
const DEMO: Shirt[] = [
  [1992,"Fabricante Demo 1","Patrocinador Demo X","home",8.4,31,40,12],
  [1996,"Fabricante Demo 1","Patrocinador Demo Y","away",9.1,54,80,45],
  [1999,"Fabricante Demo 2","Patrocinador Demo X","third",7.2,12,15,30],
  [2005,"Fabricante Demo 2","Patrocinador Demo Z","home",6.8,20,22,5],
  [2012,"Fabricante Demo 3","Patrocinador Demo Y","away",7.9,25,35,18],
  [2016,"Fabricante Demo 3","Patrocinador Demo Z","home",8.8,40,60,33],
  [2020,"Fabricante Demo 1","Patrocinador Demo X","third",8.0,18,25,40],
  [2024,"Fabricante Demo 2","Patrocinador Demo Y","home",8.6,33,50,22],
].map(([y,m,s,c,a,v,o,w], i) => ({
  id: `demo-${i+1}`, slug: `demo-${i+1}`, title: `Camisa demonstrativa ${i+1}`, year: y as number,
  season: `${y} (fictício)`, manufacturer: m as string, sponsor: s as string,
  category: c as Shirt["category"], image: IMG, titles: [], avg: a as number, votes: v as number,
  owners: o as number, wanters: w as number, likes: 0, dislikes: 0, demo: true, featured: i === 5, isRare: false, isUnlocked: true,
}));

function apply(list: Shirt[], f: Filters) {
  let r = list.filter((s) =>
    (!f.q || `${s.title} ${s.sponsor} ${s.manufacturer} ${s.year}`.toLowerCase().includes(f.q.toLowerCase())) &&
    (!f.decade || (s.year != null && Math.floor(s.year / 10) * 10 === Number(f.decade))) &&
    (!f.year || s.year === Number(f.year)) &&
    (!f.manufacturer || s.manufacturer === f.manufacturer) &&
    (!f.sponsor || s.sponsor === f.sponsor) &&
    (!f.category || s.category === f.category));
  const by = {
    rating: (a: Shirt, b: Shirt) => (b.avg ?? -1) - (a.avg ?? -1),
    popular: (a: Shirt, b: Shirt) => b.owners + b.wanters - (a.owners + a.wanters),
    recent: (a: Shirt, b: Shirt) => (b.year ?? 0) - (a.year ?? 0),
  }[f.sort ?? "recent"];
  return r.sort(by);
}

export async function getShirts(f: Filters = {}): Promise<Shirt[]> {
  if (!hasSupabase) return apply(DEMO, f);
  const sb = supabaseServer();
  const [{ data: shirts }, { data: ranks }, { data: reactions, error: reactionError }] = await Promise.all([
    sb.from("shirts").select("id,slug,title,year,season,manufacturer,sponsor,category,main_image_url,related_titles,is_featured,is_rare").eq("is_published", true),
    sb.from("shirt_rankings").select("shirt_id,avg_score,votes,owners,wanters"),
    sb.from("shirt_reaction_counts").select("shirt_id,likes,dislikes"),
  ]);
  if (reactionError) throw new Error(`Não foi possível carregar as reações das camisas: ${reactionError.message}`);
  const rk = new Map((ranks ?? []).map((r) => [r.shirt_id, r]));
  const rc = new Map((reactions ?? []).map((r) => [r.shirt_id, r]));
  const list: Shirt[] = (shirts ?? []).map((s) => {
    const r = rk.get(s.id);
    const reaction = rc.get(s.id);
    return { id: s.id, slug: s.slug, title: s.title, year: s.year, season: s.season,
      manufacturer: s.manufacturer, sponsor: s.sponsor, category: s.category, image: s.main_image_url,
      titles: Array.isArray(s.related_titles) ? s.related_titles.filter((title): title is string => typeof title === "string" && title.trim().length > 0) : [],
      avg: r?.avg_score != null ? Number(r.avg_score) : null, votes: Number(r?.votes ?? 0),
      owners: Number(r?.owners ?? 0), wanters: Number(r?.wanters ?? 0),
      likes: Number(reaction?.likes ?? 0), dislikes: Number(reaction?.dislikes ?? 0),
      demo: false, featured: !!s.is_featured,
      isRare: !!s.is_rare, isUnlocked: !s.is_rare };
  });
  return apply(list, f);
}

export async function getMyShirtReactions(shirtIds: string[]): Promise<Map<string, 1 | -1>> {
  const ids = shirtIds.filter((id) => /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id));
  if (!hasSupabase || ids.length === 0) return new Map();

  const auth = await supabaseAuth();
  const { data: { user }, error: authError } = await auth.auth.getUser();
  if (authError && authError.name !== "AuthSessionMissingError") {
    throw new Error(`Não foi possível verificar seu login: ${authError.message}`);
  }
  if (!user) return new Map();

  const { data, error } = await auth.from("shirt_reactions").select("shirt_id,reaction").eq("user_id", user.id).in("shirt_id", ids);
  if (error) throw new Error(`Não foi possível carregar suas reações: ${error.message}`);
  const reactions = new Map<string, 1 | -1>();
  for (const row of data ?? []) reactions.set(row.shirt_id, row.reaction === 1 ? 1 : -1);
  return reactions;
}

export async function getShirtsForViewer(f: Filters = {}): Promise<Shirt[]> {
  const shirts = await getShirts(f);
  if (!hasSupabase) return shirts;

  const auth = await supabaseAuth();
  const { data: { user }, error: authError } = await auth.auth.getUser();
  if (authError && authError.name !== "AuthSessionMissingError") {
    throw new Error(`Não foi possível verificar os desbloqueios: ${authError.message}`);
  }
  if (!user) return shirts;

  const { data: unlocks, error } = await auth.from("shirt_unlocks").select("shirt_id").eq("user_id", user.id);
  if (error) throw new Error(`Não foi possível carregar os desbloqueios: ${error.message}`);
  const unlocked = new Set((unlocks ?? []).map((row) => row.shirt_id));
  return shirts.map((shirt) => ({
    ...shirt,
    isUnlocked: !shirt.isRare || unlocked.has(shirt.id),
  }));
}

export const uniq = (l: Shirt[], k: "manufacturer" | "sponsor") =>
  [...new Set(l.map((s) => s[k]).filter(Boolean) as string[])].sort();

export const CATEGORY_LABEL = { home: "Titular", away: "Reserva", third: "Terceiro" } as const;
