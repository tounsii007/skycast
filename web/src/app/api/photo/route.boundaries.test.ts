import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getHeroImage, invalidateHeroImage } from "@/lib/images/store";
import { GET } from "./[cc]/[slug]/route";

vi.mock("@/lib/api-stats", () => ({ withApiCounter: (_name: string, _method: string, handler: unknown) => handler }));
vi.mock("@/lib/images/store", () => ({
  getHeroImage: vi.fn().mockResolvedValue({
    image: { provider: "wikimedia", imageUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/a/ab/Berlin.jpg/1280px-Berlin.jpg" },
  }),
  invalidateHeroImage: vi.fn(),
}));

const request = () => new Request("https://weathervio.example/api/photo/de/berlin");
const context = (slug = "berlin") => ({ params: Promise.resolve({ cc: "de", slug }) });
const jpeg = () => new Response(new Uint8Array([255, 216, 255]), { headers: { "content-type": "image/jpeg" } });
const redirect = (location: string) => new Response(null, { status: 302, headers: { location } });

beforeEach(() => vi.clearAllMocks());
afterEach(() => vi.unstubAllGlobals());

describe("photo proxy boundaries", () => {
  it("verifies and follows a relative redirect at an approved image provider", async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(redirect("/image.jpg")).mockResolvedValueOnce(jpeg());
    vi.stubGlobal("fetch", fetchMock);
    const response = await GET(request(), context());
    expect(response.status).toBe(200);
    expect(response.headers.get("x-content-type-options")).toBe("nosniff");
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(String(fetchMock.mock.calls[1][0])).toBe("https://upload.wikimedia.org/image.jpg");
    expect(fetchMock.mock.calls.every(([, options]) => options.redirect === "manual")).toBe(true);
  });

  it("rejects redirects outside the approved origin or port", async () => {
    for (const target of ["https://cdn.example/image.jpg", "https://upload.wikimedia.org:8443/image.jpg"]) {
      const fetchMock = vi.fn().mockResolvedValueOnce(redirect(target));
      vi.stubGlobal("fetch", fetchMock);
      expect((await GET(request(), context())).status).toBe(502);
      expect(fetchMock).toHaveBeenCalledOnce();
    }
    expect(invalidateHeroImage).not.toHaveBeenCalled();
  });

  it("stops a repeated redirect and returns an uncached provider error", async () => {
    const fetchMock = vi.fn(async () => redirect("/image.jpg"));
    vi.stubGlobal("fetch", fetchMock);
    const response = await GET(request(), context());
    expect(response.status).toBe(502);
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(fetchMock).toHaveBeenCalledTimes(4);
  });

  it("serves raster images only", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("<svg/>", {
      headers: { "content-type": "image/svg+xml" },
    })));
    const response = await GET(request(), context());
    expect(response.status).toBe(502);
    expect(await response.text()).toBe("not_an_image");
    expect(invalidateHeroImage).not.toHaveBeenCalled();
  });

  it("returns 400 for malformed path segments without a store lookup", async () => {
    expect((await GET(request(), context("berlin%"))).status).toBe(400);
    expect(getHeroImage).not.toHaveBeenCalled();
  });
});
