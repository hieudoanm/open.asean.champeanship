import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    "",
    "/simulation",
    "/simulation/league",
    "/simulation/league/all",
    "/simulation/league/tier",
    "/simulation/league/top8",
    "/simulation/cup",
    "/simulation/cup/single",
    "/simulation/cup/double",
    "/simulation/cup/league",
    "/simulation/east-asia",
    "/simulation/east-asia/league",
    "/simulation/east-asia/tier",
    "/simulation/east-asia/cup",
    "/simulation/conferences",
    "/simulation/conferences/east-west",
    "/simulation/conferences/east-west/1-division",
    "/simulation/conferences/east-west/2-division",
    "/simulation/conferences/east-west/3-division",
    "/simulation/conferences/east-west/4-division",
    "/simulation/conferences/east-west-south-central",
    "/simulation/conferences/east-west-south-central/1-division",
    "/simulation/conferences/east-west-south-central/2-division",
    "/simulation/conferences/east-west-south-central/cup",
  ].map((path) => ({
    url: `${SITE_URL}${path}`,
    lastModified: "2026-12-18",
    changeFrequency: "monthly",
    priority: path === "" ? 1 : 0.8,
  }));
}
