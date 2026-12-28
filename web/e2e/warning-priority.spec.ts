import { test, expect } from "@playwright/test";
import { seedApp, mockWeatherApis } from "./helpers";

for (const locale of ["en","de"]) {
  test(`${locale}: active local warnings precede the country directory even when model data fails`, async ({page}) => {
    await page.setViewportSize({width:390,height:844});
    await seedApp(page,{locale});await mockWeatherApis(page);
    await page.route('**/api/severe?**', route=>route.fulfill({status:502,json:{error:'upstream_error'}}));
    await page.route('**/api/warnings?**', route=>route.fulfill({json:{status:'ok',checkedAt:new Date().toISOString(),warnings:[{
      id:'local-wind',severity:'warning',icon:'!',title:'Local warning fixture',detail:'Berlin',source:'DWD',derived:false,
    }]}}));
    await page.goto(locale==='en'?'/severe-weather':'/de/severe-weather');
    const local=page.locator('[data-local-warnings]');
    await expect(local.getByText('Local warning fixture',{exact:true})).toBeVisible();
    const countries=page.locator('[data-warning-countries]');
    await expect(countries).toBeVisible();
    expect((await local.boundingBox())!.y).toBeLessThan((await countries.boundingBox())!.y);
    expect(await countries.evaluate(el=>(el as HTMLDetailsElement).open)).toBe(false);
    await countries.locator('summary').click();
    await expect(countries.locator(`a[href='${locale==='en'?'':'/de'}/severe-weather/germany']`)).toBeVisible();
  });
}
