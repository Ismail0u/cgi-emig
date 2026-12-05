const TZ = "Africa/Niamey";

const dateFmt = new Intl.DateTimeFormat("fr-FR", {
  timeZone: TZ,
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
});
const timeFmt = new Intl.DateTimeFormat("fr-FR", {
  timeZone: TZ,
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});
const partsFmt = new Intl.DateTimeFormat("fr-FR", {
  timeZone: TZ,
  day: "numeric",
  month: "short",
  year: "numeric",
});

export function formatDate(iso: string): string {
  return dateFmt.format(new Date(iso));
}

/** "15 h 30" */
export function formatTime(iso: string): string {
  const [h, m] = timeFmt.format(new Date(iso)).split(":");
  return `${Number(h)} h ${m}`;
}

export function dateParts(iso: string): { day: string; month: string; year: string } {
  const parts = partsFmt.formatToParts(new Date(iso));
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return { day: get("day"), month: get("month").replace(".", ""), year: get("year") };
}

export function formatWhen(startIso: string, endIso: string | null, hasTime: boolean): string {
  const day = formatDate(startIso);
  if (!hasTime) return day;
  const start = `${day}, à ${formatTime(startIso)}`;
  return endIso ? `${start}, jusqu'à ${formatTime(endIso)}` : start;
}

export function isUpcoming(startIso: string, now: Date = new Date()): boolean {
  // Events without a known time count as "upcoming" for the whole day.
  return new Date(startIso).getTime() >= now.getTime() - 24 * 3600 * 1000;
}

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
}
