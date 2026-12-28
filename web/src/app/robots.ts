import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";
import policy from "@/lib/seo/crawler-policy.json";

const publicPaths = { allow: policy.publicAllow, disallow: policy.publicDisallow };

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", ...publicPaths },
      ...policy.bots.flatMap((bot) => {
        if (["training", "collect", "blocked_audit"].includes(bot.category)) {
          return [{ userAgent: [bot.name, ...(bot.aliases ?? [])], disallow: ["/"] }];
        }
        if (bot.robots === "allow") {
          return [{ userAgent: [bot.name, ...(bot.aliases ?? [])], ...publicPaths }];
        }
        return [];
      }),
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
