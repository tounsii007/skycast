import { test, expect } from "@playwright/test";

test('unknown German paths keep their language, styling and useful onward links', async ({page})=>{
  const response=await page.goto('/de/review-missing-route-20261123');
  expect(response?.status()).toBe(404);
  await expect(page.locator('html')).toHaveAttribute('lang','de');
  await expect(page.getByRole('heading',{level:1,name:'404'})).toBeVisible();
  await expect(page.locator('a[href="/de/search"]')).toBeVisible();
  expect(await page.evaluate(()=>document.styleSheets.length)).toBeGreaterThan(0);
  expect(await page.locator('meta[name="robots"]').getAttribute('content')).toContain('noindex');
});

test('the global error document remains styled and navigable without JavaScript',async({browser,baseURL})=>{
  const context=await browser.newContext({javaScriptEnabled:false,baseURL});
  try{
    const page=await context.newPage();
    for (const path of ['/review-missing-route-20261123', '/unknown/weather/germany/berlin', '/th/country/france']) {
    const response=await page.goto(path);
    expect(response?.status()).toBe(404);
    await expect(page.locator('html')).toHaveAttribute('lang','en');
    await expect(page.getByRole('heading',{name:'404',exact:true})).toBeVisible();
    await expect(page.locator('a[href="/search"]')).toBeVisible();
    expect(await page.locator('style').count()).toBeGreaterThan(0);
    }
  }finally{await context.close();}
});
