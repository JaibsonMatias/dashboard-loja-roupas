import { expect, test } from "@playwright/test";

test("health endpoint returns a stable readiness payload", async ({ request }) => {
  const response = await request.get("/api/health");

  expect(response.status()).toBe(200);
  expect(await response.json()).toEqual({
    status: "ok",
    service: "loja-roupas-dashboard",
  });
});
