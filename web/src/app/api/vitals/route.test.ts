import { beforeEach, describe, expect, it, vi } from "vitest";
const recordVital = vi.hoisted(() => vi.fn().mockResolvedValue(true));
vi.mock("@/lib/api/appstate", () => ({ recordVital }));
import { POST } from "./route";
const request = (body: unknown, agent = "Mozilla/5.0") => new Request("http://localhost/api/vitals", {
  method: "POST", headers: { "content-type": "application/json", "user-agent": agent }, body: JSON.stringify(body),
});
beforeEach(() => recordVital.mockClear());
describe("vitals beacon", () => {
  it("forwards bounded dimensions and no identifiers", async () => {
    const response = await POST(request({ name: "LCP", rating: "good", value: 1500, routeFamily: "weather", deviceClass: "mobile", id: "secret" }));
    expect(response.status).toBe(204);
    expect(recordVital).toHaveBeenCalledWith("LCP", "good", 1500, "weather", "mobile");
  });
  it("drops bots and invalid values", async () => {
    await POST(request({ name: "LCP", rating: "good", value: 1500 }, "Googlebot"));
    await POST(request({ name: "LCP", rating: "good", value: -1 }));
    expect(recordVital).not.toHaveBeenCalled();
  });
  it("drops oversized declared and streamed bodies without forwarding them", async () => {
    const declared = new Request("http://localhost/api/vitals", {
      method: "POST", headers: { "content-length": "5000", "user-agent": "Mozilla/5.0" }, body: "{}",
    });
    expect((await POST(declared)).status).toBe(204);
    const large = new Request("http://localhost/api/vitals", {
      method: "POST", headers: { "user-agent": "Mozilla/5.0" }, body: JSON.stringify({ name: "LCP", detail: "x".repeat(5000) }),
    });
    expect((await POST(large)).status).toBe(204);
    expect(recordVital).not.toHaveBeenCalled();
  });
  it("keeps the beacon best-effort if the backend fails", async () => {
    recordVital.mockRejectedValueOnce(new Error("offline"));
    expect((await POST(request({ name: "CLS", rating: "good", value: .01 }))).status).toBe(204);
  });
});
