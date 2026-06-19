// Demo traffic analytics. The numbers are generated deterministically from the
// date so the dashboard stays stable across refreshes (no live analytics wired
// yet). When a real provider is connected, only this module changes.

export type DayPoint = {
  iso: string;
  label: string;
  visitors: number;
  views: number;
};

export type BarDatum = { label: string; value: number };

export type Analytics = {
  series: DayPoint[];
  totalVisitors: number;
  totalViews: number;
  avgSessionLabel: string;
  visitorsDeltaPct: number;
  viewsDeltaPct: number;
  sources: BarDatum[];
  byLanguage: BarDatum[];
  topListings: { title: string; slug: string; views: number }[];
};

// Deterministic pseudo-noise in [0,1) from an integer seed.
function noise(n: number): number {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

const sum = (arr: number[]) => arr.reduce((a, b) => a + b, 0);
const pct = (a: number, b: number) => (b === 0 ? 0 : Math.round(((a - b) / b) * 100));

export function getAnalytics(
  listings: { title: string; slug: string }[],
  today: Date,
): Analytics {
  const DAYS = 30;
  const series: DayPoint[] = [];
  for (let i = 0; i < DAYS; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() - (DAYS - 1 - i));
    const dow = d.getDay(); // 0 Sun .. 6 Sat — property browsing peaks on weekends
    const weekend = dow === 0 || dow === 6 ? 1.28 : 1;
    const trend = 78 + (i / (DAYS - 1)) * 92; // gentle upward trend 78 -> 170
    const visitors = Math.max(20, Math.round(trend * weekend * (0.82 + noise(i + 1) * 0.36)));
    const perVisitor = 2.6 + noise(i + 50) * 1.5;
    const views = Math.round(visitors * perVisitor);
    series.push({
      iso: d.toISOString().slice(0, 10),
      label: d.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      visitors,
      views,
    });
  }

  const totalVisitors = sum(series.map((s) => s.visitors));
  const totalViews = sum(series.map((s) => s.views));
  const half = Math.floor(DAYS / 2);
  const recentV = sum(series.slice(half).map((s) => s.visitors));
  const prevV = sum(series.slice(0, half).map((s) => s.visitors));
  const recentViews = sum(series.slice(half).map((s) => s.views));
  const prevViews = sum(series.slice(0, half).map((s) => s.views));

  const share = (frac: number) => Math.round(totalVisitors * frac);
  const sources: BarDatum[] = [
    { label: "Direct", value: share(0.36) },
    { label: "Google", value: share(0.3) },
    { label: "Instagram", value: share(0.19) },
    { label: "Referral", value: share(0.09) },
    { label: "WhatsApp", value: share(0.06) },
  ];
  const byLanguage: BarDatum[] = [
    { label: "Türkçe", value: share(0.44) },
    { label: "English", value: share(0.25) },
    { label: "العربية", value: share(0.19) },
    { label: "Русский", value: share(0.12) },
  ];

  const topListings = listings
    .slice(0, 5)
    .map((l, idx) => ({
      title: l.title,
      slug: l.slug,
      views: Math.round(totalViews * (0.2 - idx * 0.03) * (0.9 + noise(idx + 7) * 0.2)),
    }))
    .sort((a, b) => b.views - a.views);

  return {
    series,
    totalVisitors,
    totalViews,
    avgSessionLabel: "2m 18s",
    visitorsDeltaPct: pct(recentV, prevV),
    viewsDeltaPct: pct(recentViews, prevViews),
    sources,
    byLanguage,
    topListings,
  };
}
