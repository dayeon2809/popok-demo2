import type { Metadata } from "next";
import OpportunitiesClient from "./OpportunitiesClient";
import { listPublicOpportunities } from "@/lib/opportunities/repository";
import { combineOpportunityCards } from "@/lib/opportunities/card";
import { listGlobalOpportunities } from "@/lib/opportunities/globalRepository";
import { scopeFrom } from "@/lib/opportunities/global";
import { createServerSupabaseClient } from "@/lib/supabaseServer";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "기회 | POPOK",
  description: "공연예술인을 위한 오디션, 협업, 지원사업, 레지던시 정보를 한곳에서 확인하세요.",
};

export default async function OpportunitiesPage({ searchParams }: {searchParams:Promise<{scope?:string}>}) {
  const [query, opportunities, international, supabase] = await Promise.all([
    searchParams,
    listPublicOpportunities().catch((error) => { console.error("[opportunities] public query failed",error); return []; }),
    listGlobalOpportunities().catch((error) => { console.error("[opportunities] overseas query failed",error); return []; }),
    createServerSupabaseClient()
  ]);
  const { data: { user } } = await supabase.auth.getUser();
  const { data: artist } = user ? await supabase.from("artists").select("genre, role, city_or_region, works, education, current_activity").eq("owner_id", user.id).maybeSingle() : { data: null };
  const profile = artist ? { genre: artist.genre, role: artist.role, region: artist.city_or_region, careerItemCount: [artist.works, artist.education, artist.current_activity].reduce((sum, value) => sum + (Array.isArray(value) ? value.length : 0), 0) } : null;
  return <OpportunitiesClient locale="ko" initialScope={scopeFrom(query.scope)} initialOpportunities={combineOpportunityCards(opportunities,international,"ko")} initialUserId={user?.id ?? null} viewerProfile={profile} />;
}
