import type { Metadata } from "next";
import OpportunitiesClient from "../../opportunities/OpportunitiesClient";
import { listPublicOpportunities } from "@/lib/opportunities/repository";
import { combineOpportunityCards } from "@/lib/opportunities/card";
import { listGlobalOpportunities } from "@/lib/opportunities/globalRepository";
import { scopeFrom } from "@/lib/opportunities/global";
import { createServerSupabaseClient } from "@/lib/supabaseServer";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Opportunities | POPOK",
  description: "Auditions, collaborations, grants, and residencies for performing artists — all in one place.",
};

export default async function EnglishOpportunitiesPage({ searchParams }: {searchParams:Promise<{scope?:string}>}) {
  const [query, opportunities, international, supabase] = await Promise.all([
    searchParams,
    listPublicOpportunities().catch((error) => { console.error("[opportunities] public query failed",error); return []; }),
    listGlobalOpportunities().catch((error) => { console.error("[opportunities] overseas query failed",error); return []; }),
    createServerSupabaseClient()
  ]);
  const { data: { user } } = await supabase.auth.getUser();
  const { data: artist } = user ? await supabase.from("artists").select("genre, role, city_or_region, works, education, current_activity").eq("owner_id", user.id).maybeSingle() : { data: null };
  const profile = artist ? { genre: artist.genre, role: artist.role, region: artist.city_or_region, careerItemCount: [artist.works, artist.education, artist.current_activity].reduce((sum, value) => sum + (Array.isArray(value) ? value.length : 0), 0) } : null;
  return <OpportunitiesClient locale="en" initialScope={scopeFrom(query.scope)} initialOpportunities={combineOpportunityCards(opportunities,international,"en")} initialUserId={user?.id ?? null} viewerProfile={profile} />;
}
