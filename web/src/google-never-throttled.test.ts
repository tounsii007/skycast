import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const config = readFileSync(join(__dirname, "..", "..", "deploy", "nginx.conf"), "utf8");

describe("Google crawl and indexing safeguards", () => {
  it("requires a crawler product and a published source address for the Google exemption", () => {
    expect(config).toMatch(/geo \$wv_net_google \{\s*default 0;\s*include \/etc\/nginx\/runtime\/google-nets\*\.map;\s*\}/);
    expect(config).toContain("    googlebot $wv_net_google;");
    expect(config).toMatch(/map "\$wv_bot_family:\$wv_bot_verified" \$google_verified \{\s*default 0;\s*"google:verified" 1;/);
    expect(config).toContain("proxy_set_header X-Forwarded-For $remote_addr;");
    expect(config).not.toMatch(/^\s*(set_real_ip_from|real_ip_header)\s/m);
  });

  it("keeps the existing verified Google HTML, sitemap and longbot allowances", () => {
    expect(config).toMatch(/map \$google_verified \$perip_key \{\s*1 "";\s*default \$binary_remote_addr;/);
    expect(config).toMatch(/map "\$google_verified:\$longbot" \$longbot_key \{[^}]*"0:1"\s+\$binary_remote_addr;/);
    expect(config).toMatch(/map "\$google_verified\$rl_exempt\$known_browser" \$globalhtml_key \{\s*"000" "all";\s*default "";/);
  });

  it("applies public API limits regardless of search engine identity", () => {
    expect(config).toContain("limit_req_zone $binary_remote_addr zone=wv_api:");
    const api = config.match(/location \/api\/v1\/ \{([^}]+\}[^}]+)\}/)![1];
    expect(api).toContain("limit_req zone=wv_api burst=40 nodelay;");
  });
});
