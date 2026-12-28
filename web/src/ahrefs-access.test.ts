import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import policy from "./lib/seo/crawler-policy.json";

const config = readFileSync(join(__dirname, "..", "..", "deploy", "nginx.conf"), "utf8");
const productMap = config.match(/map \$http_user_agent \$wv_bot_product \{([^}]+)\}/)![1];
const patterns = [...productMap.matchAll(/"~\*([^"]+)" (\w+);/g)];
const classify = (ua: string) => patterns.find(([, pattern]) => new RegExp(pattern, "i").test(ua))?.[2]
  ?? "unclassified";

const slug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, "_");
const blocked = new Set(["training", "collect", "blocked_audit"]);

describe("crawler product matching at the edge", () => {
  for (const bot of policy.bots) {
    for (const name of [bot.name, ...(bot.aliases ?? [])]) {
      it(name, () => {
        expect(classify(`Mozilla/5.0 (compatible; ${name}/1.0; +https://example.com/crawler)`))
          .toBe(bot.repOnly ? "unclassified" : slug(name));
        if (blocked.has(bot.category) && !bot.repOnly) {
          expect(config).toContain(`    ${slug(name)} ${bot.category};`);
        }
      });
    }
  }

  it("uses the Anthropic product and ignores the vendor contact field", () => {
    expect(classify("Mozilla/5.0 (compatible; Claude-SearchBot/1.0; +claudebot@anthropic.com)"))
      .toBe("claude_searchbot");
    expect(classify("Claude-User/1.0 (+https://example.org/GPTBot/1.0)"))
      .toBe("claude_user");
  });

  it("prioritizes a declared blocked agent when another product is present", () => {
    expect(classify("OAI-SearchBot/1.0 GPTBot/1.0")).toBe("gptbot");
  });

  it("distinguishes unknown automation from substrings in browser products", () => {
    expect(classify("Mozilla/5.0 (compatible; ExampleCrawler/1.0)")).toBe("unknown");
    expect(classify("Mozilla/5.0 CustomAIClient/1.0 AppWithGPT/1.0 RobotGallery/1.0")).toBe("unclassified");
    expect(classify("Mozilla/5.0 (+https://example.org/Googlebot/1.0)")).toBe("unclassified");
    expect(classify("Mozilla/5.0 (compatible; NotGooglebot/1.0)")).toBe("unknown");
  });

  it("puts both Ahrefs products in the same constrained audit family", () => {
    expect(config).toContain("    ahrefsbot audit;");
    expect(config).toContain("    ahrefssiteaudit audit;");
    expect(config).toContain("    ahrefsbot ahrefs;");
    expect(config).toContain("    ahrefssiteaudit ahrefs;");
    expect(config).toMatch(/zone=wv_bot_audit:2m rate=10r\/m;/);
  });
});
