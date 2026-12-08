export const globalBenefitKinds = ["flight", "stay", "fee", "production"] as const;
export type GlobalBenefitKind = typeof globalBenefitKinds[number];
export type OpportunityScope = "all" | "domestic" | "international";

export type GlobalDetails = {
  organizer?: string;
  city?: string;
  region?: string;
  type?: string;
  target?: string;
  own_costs?: string;
  verified_at?: string;
  application_url?: string;
  official_image_url?: string;
  deadline_local_time?: string;
  deadline_boundary?: string;
  deadline_timezone?: string;
  benefits?: Partial<Record<GlobalBenefitKind, { confirmed: boolean; amount?: string }>>;
};
export type GlobalOpportunity = {
  id: string;
  scope: "international";
  country?: string;
  genres: string[];
  application_units: string[];
  korea_eligibility: "eligible" | "conditional" | "unknown";
  deadline_at?: string;
  deadline_local_date?: string;
  title: string;
  summary?: string;
  official_url: string;
  updated_at: string;
  details: GlobalDetails;
};

export function scopeFrom(value: unknown): OpportunityScope {
  return value === "international" || value === "domestic" ? value : "all";
}

export function deadlineInKorea(instant?: string) {
  if (!instant) return undefined;
  const date = new Date(instant);
  if (Number.isNaN(date.getTime())) return undefined;
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone:"Asia/Seoul", year:"numeric", month:"2-digit",
    day:"2-digit", hour:"2-digit", minute:"2-digit", hourCycle:"h23" }).formatToParts(date);
  const p = Object.fromEntries(parts.map(({type,value}) => [type,value]));
  return `${p.year}-${p.month}-${p.day} ${p.hour}:${p.minute} KST`;
}

export function globalCountry(code?: string, locale = "ko") {
  return code && /^[A-Z]{2}$/.test(code) ? new Intl.DisplayNames([locale], {type:"region"}).of(code) : "";
}

export function safeGlobalLink(value?: string) {
  try {
    const url = new URL(value ?? "");
    return url.protocol === "https:" && !url.username && !url.password ? url.href : undefined;
  } catch { return undefined; }
}

const labels = {
  ko:{flight:"항공료",stay:"숙박",fee:"공연료",production:"제작비"},
  en:{flight:"Flights",stay:"Accommodation",fee:"Performance fee",production:"Production"}
};
export function globalBenefits(details:GlobalDetails|undefined, locale:"ko"|"en") {
  return globalBenefitKinds.filter((kind) => details?.benefits?.[kind]?.confirmed === true).map((kind) => {
    const amount = details?.benefits?.[kind]?.amount;
    return amount ? labels[locale][kind] + " " + amount : labels[locale][kind];
  });
}
