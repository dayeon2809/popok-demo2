import { deadlineInKorea, globalCountry, safeGlobalLink, type GlobalOpportunity } from "./global";
import { getOpportunityTypeLabel } from "./labels";
import { isOpportunityClosingSoon } from "./status";
import type { Opportunity } from "./types";

export function mapOpportunityRow(row: any, locale:"ko"|"en"): Opportunity {
  return {
    id: row.id,
    category: row.opportunity_type === "job" ? "collaboration" : row.opportunity_type === "grant" ? "grant" : "international",
    scope:"domestic",
    typeLabel: getOpportunityTypeLabel(row.opportunity_type, locale),
    title: row.title, organization: row.organization, summary: row.summary, description: row.description,
    opportunityType: row.opportunity_type, location: row.region, deadline: row.deadline?.slice(0,10),
    sourceUrl: `/opportunities/${row.id}`, thumbnailUrl: row.thumbnail_url, createdAt: row.created_at,
    artGenres: row.art_genres, targetAudience: row.target_audience, applicationStartAt: row.application_start_at?.slice(0,10),
    isClosingSoon: isOpportunityClosingSoon(row.deadline)
  };
}

const types:Record<string,{ko:string;en:string;key:string}> = {
  festival_call:{ko:"페스티벌",en:"Festival",key:"open_call"}, performance_call:{ko:"공연 작품 모집",en:"Performance",key:"open_call"},
  media_call:{ko:"미디어아트 공모",en:"Media arts",key:"open_call"}, residency:{ko:"레지던시",en:"Residency",key:"residency"},
  grant:{ko:"지원금",en:"Grant",key:"grant"}
};

export function mapGlobalOpportunity(row:GlobalOpportunity, locale:"ko"|"en"):Opportunity {
  const {details} = row;
  const type = types[details.type ?? ""] ?? {ko:"해외 공고",en:"International call",key:"open_call"};
  const korean = deadlineInKorea(row.deadline_at);
  return {
    id:row.id, category:"international", scope:"international", title:row.title, summary:row.summary,
    organization:details.organizer ?? "", location:[globalCountry(row.country,locale) || details.region,details.city].filter(Boolean).join(" · "),
    country:row.country, regionGroup:details.region, typeLabel:type[locale], opportunityType:type.key,
    artGenres:row.genres.map((genre) => ["theatre","performance"].includes(genre) ? "theatre_musical" : genre),
    targetAudience:row.application_units, koreaEligibility:row.korea_eligibility, globalDetails:details,
    deadline:korean?.slice(0,10) ?? row.deadline_local_date, exactDeadline:row.deadline_at,
    isClosingSoon:isOpportunityClosingSoon(row.deadline_at ?? row.deadline_local_date), sourceUrl:`/opportunities/${row.id}`,
    thumbnailUrl:safeGlobalLink(details.official_image_url), createdAt:row.updated_at
  };
}

export function combineOpportunityCards(domestic:any[], international:GlobalOpportunity[], locale:"ko"|"en") {
  const seen = new Set(international.map((r) => r.id));
  return [...domestic.filter((r) => !seen.has(r.id)).map((r) => mapOpportunityRow(r, locale)),
    ...international.map((row) => mapGlobalOpportunity(row,locale))];
}
