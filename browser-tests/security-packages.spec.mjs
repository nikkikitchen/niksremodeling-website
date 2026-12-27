import {test,expect} from '@playwright/test';
test('Security has three responsive package cards and quote-only links',async({page},info)=>{
 await page.goto('/security.html');
 const cards=page.locator('.nr-security-package');
 await expect(cards).toHaveCount(3);
 expect(await cards.locator('h3').allTextContents()).toEqual(['Basic','Standard','Deluxe']);
 expect(await cards.locator('.nr-security-price').allTextContents()).toEqual(['Starting at$225','Starting at$550','Starting at$900']);
 await expect(cards.nth(1)).toContainText('Install two motion security lights');
 await expect(cards.nth(2)).toContainText('Install four motion security lights');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1),'Security page overflow').toBe(true);
 const boxes=await cards.evaluateAll(els=>els.map(el=>({x:el.getBoundingClientRect().x,y:el.getBoundingClientRect().y,width:el.getBoundingClientRect().width})));
 if(info.project.name==='phone'||info.project.name==='tablet'){expect(boxes[1].y).toBeGreaterThan(boxes[0].y);expect(boxes[2].y).toBeGreaterThan(boxes[1].y);}
 else expect(Math.abs(boxes[1].y-boxes[0].y)).toBeLessThan(6);
 for(const [i,tier] of ['basic','standard','deluxe'].entries()){
  if(i)await page.goto('/security.html');
  const link=page.locator('.nr-security-package').nth(i).getByRole('link');
  await expect(link).toHaveAttribute('href','/installation.html#labor-task-security-package-'+tier);
  await link.click();
  await expect(page.locator('#labor-task-security-package-'+tier).getByRole('button',{name:'Add for In-person Quote'})).toBeVisible();
 }
});
