import {test,expect} from '@playwright/test';
const ids=['accents','accessibility','attic','basement','bathrooms','bedroom-guest-room','closets-storage','dining-room','garage','kitchen-pantry','laundry-utility','living-family-room','custom','concrete','room-additions','themed-rooms'];
test.beforeEach(async({page})=>{
 await page.route('**/api/**',route=>route.fulfill({status:503,json:{error:'Verification unavailable in offline browser test',checkoutEnabled:false}}));
 await page.route(/https:\/\//,route=>route.abort());
});
test('click menus toggle, switch, ignore hovering, and close outside or on Escape',async({page},info)=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/');
 const mobile=!['desktop','firefox'].includes(info.project.name);
 const prefix=mobile?'mobile-':'';
 const projects=page.locator(`[aria-controls="${prefix}projects-menu"]`);
 const shopping=page.locator(`[aria-controls="${prefix}shopping-menu"]`);
 await projects.click();await expect(projects).toHaveAttribute('aria-expanded','true');
 await expect(page.locator(`#${prefix}projects-menu a.project-category-link`)).toHaveCount(16);
 expect(await page.locator(`#${prefix}projects-menu a.project-category-link`).evaluateAll(links=>links.map(x=>new URL(x.href).searchParams.get('project')))).toEqual(ids);
 const cleaning=page.locator(`#${prefix}projects-menu a[href="/cleaning.html"]`);
 await expect(cleaning).toHaveText('Cleaning');
 expect(await cleaning.evaluate(el=>[el.previousElementSibling.textContent,el.nextElementSibling.textContent])).toEqual(['Bedroom','Closets & Storage']);
 const security=page.locator(`#${prefix}projects-menu a[href="/security.html"]`);
 await expect(security).toHaveText('Security');
 expect(await security.evaluate(el=>[el.previousElementSibling.textContent,el.nextElementSibling.textContent])).toEqual(['Room Additions','Themed Rooms']);
 if(!mobile){await shopping.hover();await expect(projects).toHaveAttribute('aria-expanded','true');await expect(shopping).toHaveAttribute('aria-expanded','false');}
 await projects.click();await expect(projects).toHaveAttribute('aria-expanded','false');
 await projects.click();await shopping.click();await expect(projects).toHaveAttribute('aria-expanded','false');await expect(shopping).toHaveAttribute('aria-expanded','true');
 await page.keyboard.press('Escape');await expect(shopping).toHaveAttribute('aria-expanded','false');
 await projects.click();await page.locator('.brandbar').click({position:{x:3,y:3}});await expect(projects).toHaveAttribute('aria-expanded','false');
 expect(errors).toEqual([]);
});
test('main project packages, nested hubs, mobile details and custom workflows remain reachable',async({page},info)=>{
 for(const id of ids){
  await page.goto('/project.html?project='+id);
  const cards=page.locator('.pkg-choice');
  if(id==='room-additions'){
   await expect(page.locator('a[href*="additionType="]')).toHaveCount(4);
   const photo=page.locator('main .room-additions-example img');
   await expect(photo).toBeVisible();
   await expect.poll(()=>photo.evaluate(i=>i.complete&&i.naturalWidth>0)).toBe(true);
   await page.locator('a[href*="additionType="]').first().click();
   await expect(page.locator('main')).toContainText('reviewed on site before pricing');
  }else if(['custom','concrete','themed-rooms'].includes(id)){
   const links=page.locator('#outdoor-project-grid a.tile');await expect(links.first()).toBeVisible();
   for(const href of await links.evaluateAll(links=>links.map(x=>x.getAttribute('href')))){
    expect(href).toMatch(/^\/project.html\?project=/);
   }
  }else{
   await expect(cards).toHaveCount(4);
   expect(await cards.locator('.pkg-image strong').allTextContents()).toEqual(['Basic','Standard','Deluxe','Custom']);
   if(!['desktop','firefox'].includes(info.project.name)){
    await cards.first().locator('summary').click();await expect(cards.first().locator('details')).toHaveAttribute('open','');
   }
   await cards.first().locator('.pkg-add').click();await expect(page.locator('#pkg-measure-form')).toBeVisible();
  }
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),id+' horizontal overflow').toBe(true);
 }
});
test('Single retail product shows a safe estimate and quote option while automated checkout is paused',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>localStorage.setItem('nr-cart',JSON.stringify([{name:'Test fixture',type:'Product',source:'supplier-retail',qty:1,price:100,productId:'1963146233541074945',variantId:'1963146233666904066'}])));
 await page.goto('/project-cart.html');
 await expect(page.locator('.cart-checkout-summary')).toHaveCount(1);
 await expect(page.locator('#cart-pay-button')).toBeHidden();
 await expect(page.getByRole('button',{name:'Request confirmed quote',exact:true})).toBeVisible();
 await expect(page.locator('#standalone-square-pay')).toHaveAttribute('href','/project-payment.html');
 await expect(page.locator('#cart-shipping-zip')).toBeVisible();
 await expect(page.locator('#square-ship-address')).toBeVisible();
 await expect(page.locator('#cart-tax-amount')).toHaveText('$0.00');
 await expect(page.locator('#cart-estimated-total')).toContainText('tax pending');
 await expect(page.locator('#cart-estimated-total')).toBeHidden();
 for(const row of await page.locator('.nr-cart-price-chart > .cart-item:visible').all()){
  const label=await row.locator(':scope > span').boundingBox();
  const value=await row.locator(':scope > strong').boundingBox();
  expect(label).not.toBeNull();expect(value).not.toBeNull();
  expect(value.y>=label.y+label.height || value.x>=label.x+label.width).toBe(true);
 }
 await expect(page.locator('#square-pay')).toHaveCount(0);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
 expect(errors).toEqual([]);
});
test('every project tier keeps distinct photos, visible pricing, usable details and matching links',async({page})=>{
 test.setTimeout(120000);
 await page.goto('/project.html?project=attic');
 const categories=await page.evaluate(()=>[...new Set([...Object.keys(window.PROJECT_PACKAGE_CHOICES),'accents','bathrooms','kitchen-pantry','accessibility'])]);
 expect(categories).toHaveLength(43);
 for(const id of categories){
  await page.goto('/project.html?project='+id);
  const cards=page.locator('.pkg-choice');await expect(cards).toHaveCount(4);
  const photos=await cards.locator('img').evaluateAll(images=>images.map(i=>i.getAttribute('src')));
  expect(new Set(photos).size,id+' distinct photographs').toBe(4);
  for(const card of await cards.all()){
   await expect(card.locator('.pkg-pricing')).toBeVisible();
   for(const href of await card.locator('a[href^="/project.html"]').evaluateAll(a=>a.map(x=>x.href))){
    expect(new URL(href).searchParams.get('project')).toBe(id);
   }
  }
  const details=cards.first().locator('details');await expect(details.locator('summary')).toBeVisible();
  await details.locator('summary').click();await expect(details).toHaveAttribute('open','');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),id+' overflow').toBe(true);
  // The newly selected local photos must actually decode in the browser.
  for(const img of await cards.locator('img[src^="/assets/package-"]').all()){
   await img.scrollIntoViewIfNeeded();await expect.poll(()=>img.evaluate(i=>i.complete&&i.naturalWidth>0)).toBe(true);
  }
 }
});

test('Garage Standard deposit, completed-work balance and checkout lock remain clear on every screen',async({page})=>{
 const garage={name:'Garage — Standard',source:'room-project-package',projectId:'garage',packageId:'standard',
  type:'Service',qty:1,price:null,startingAt:1920,depositEstimate:407.95,
  laborEstimate:1325.25,overheadAllowance:186.80,quoteRequired:true};
 await page.addInitScript(item=>localStorage.setItem('nr-cart',JSON.stringify([item])),garage);
 await page.goto('/project-cart.html');
 await expect(page.locator('#cart-shipping-zip')).toBeVisible();
 await expect(page.locator('#cart-shipping-amount')).toHaveText('$0.00');
 await expect(page.locator('.nr-cart-balance-row')).toBeHidden();
 await expect(page.locator('#cart-due-now')).toContainText('$407.95');
 await expect(page.locator('#cart-combined-project-total')).toContainText('$1,920.00');
 await expect(page.locator('.cart-checkout-summary')).toContainText('$1,512.05');
 await expect(page.locator('#cart-tax-amount')).toContainText('$0.00');
 await expect(page.locator('#cart-pay-button')).toBeDisabled();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
});

test('home page keeps the simplified introduction and project gallery readable',async({page},info)=>{
 await page.goto('/');
 const heading=page.locator('.hero h1');
 await expect(heading).toHaveText('Home remodeling in East Alabama and West Georgia');
 await expect(heading).toBeVisible();
 await expect(page.locator('.hero p').filter({hasText:'review everything in one cart'})).toBeVisible();
 await expect(page.locator('#projects h2')).toHaveText('Choose Your Room or Project');
 expect(await heading.evaluate(el=>getComputedStyle(el).color)).toBe('rgb(255, 255, 255)');
 if(info.project.name==='phone'){
  const box=await heading.boundingBox();expect(box.y).toBeLessThan(page.viewportSize().height);
  const first=await page.locator('#projects .tile').nth(0).boundingBox(),second=await page.locator('#projects .tile').nth(1).boundingBox();
  expect(Math.abs(first.y-second.y)).toBeLessThan(2);expect(second.x).toBeGreaterThan(first.x);
 }
});


test('Get a Quote and Beyond the Roof remain visible and separate on every screen',async({page},info)=>{
 const mobile=!['desktop','firefox'].includes(info.project.name);
 for(const pathname of ['/','/shopping.html','/about-niks.html','/installation.html']){
  await page.goto(pathname);
  const quote=page.locator(mobile?'nav.nav .nr-mobile-secondary-actions > a.nr-quote-link':'nav.nav .nr-desktop-quote > a.nr-quote-link');
  await expect(quote).toBeVisible();
  await expect(quote).toHaveText('Get a Quote');
  await expect(quote).toHaveAttribute('href','/contact.html#quote');
  expect((await quote.boundingBox()).height).toBeGreaterThanOrEqual(44);
  await quote.click();
  await expect(page).toHaveURL(/\/contact\.html#quote$/);
  await expect(page.locator('main h1')).toHaveText('Get a Quote');
  await expect(page.getByText('niksremodeling@gmail.com',{exact:true})).toBeVisible();
  await page.goto(pathname);
  if(mobile){
   const link=page.locator('nav.nav .nr-mobile-secondary-actions > a.beyond-roof-link');
   await expect(link).toHaveCount(1);
   await expect(link).toBeVisible();
   await expect(link).toHaveAttribute('href','/beyond-the-roof.html');
   const bounds=await link.boundingBox();
   expect(bounds.height).toBeGreaterThanOrEqual(44);
   expect(bounds.width).toBeLessThan(page.viewportSize().width*0.65);
   const quoteBounds=await quote.boundingBox();
   expect(bounds.x).toBeGreaterThanOrEqual(quoteBounds.x+quoteBounds.width-1);
   expect(Math.abs(bounds.y-quoteBounds.y)).toBeLessThan(3);
   await expect(page.locator('nav.nav .mobile-top-nav > .review-link')).toBeVisible();
   await link.click();
  }else{
   const toggle=page.locator('nav.nav .simple-nav [aria-controls="beyond-roof-menu"]');
   await expect(toggle).toBeVisible();await toggle.click();
   await page.locator('#beyond-roof-menu a[href="/beyond-the-roof.html"]').click();
  }
  await expect(page).toHaveURL(/\/beyond-the-roof\.html$/);
  await expect(page.locator('main h1')).toHaveText('Beyond the Roof');
  const teaser=page.locator('#ocoee-cam-teaser');
  await expect(teaser.getByRole('heading',{name:'Coming Soon: OcoeeCam'})).toBeVisible();
  await expect(teaser).toContainText('Camera sales and installation bookings are not available at this time.');
  await expect(teaser.locator('a,button')).toHaveCount(0);
  expect(await teaser.evaluate(el=>!!(el.compareDocumentPosition(document.querySelector('.btr-grid'))&Node.DOCUMENT_POSITION_FOLLOWING))).toBe(true);
  await expect(page.locator('.btr-grid .btr-card')).toHaveCount(4);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1),'Beyond the Roof horizontal overflow').toBe(true);
 }
});

test('Cleaning page fits the viewport with real cart counts and retains its quote links',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>localStorage.setItem('nr-cart',JSON.stringify([{name:'Layout test fixture',type:'Service',qty:12,price:1}])));
 await page.goto('/cleaning.html');
 await expect(page.locator('main h1')).toHaveText('Cleaning');
 await expect(page.locator('.nr-clean-card')).toHaveCount(3);
 const quoteLinks=page.locator('.nr-clean-card a.btn');
 expect(await quoteLinks.evaluateAll(links=>links.map(a=>a.getAttribute('href')))).toEqual([
  '/installation.html#labor-task-cleaning-light','/installation.html#labor-task-cleaning-basic','/installation.html#labor-task-cleaning-deep'
 ]);
 const badges=page.locator('.topline-cart .cart-count:visible,nav.nav .review-link .cart-count:visible');
 expect(await badges.count()).toBeGreaterThan(0);
 for(const badge of await badges.all()){
  await expect(badge).toHaveText('12');
  expect(await badge.evaluate(el=>{
   const r=el.getBoundingClientRect(),p=el.closest('a').getBoundingClientRect();
   return r.left>=p.left-1&&r.right<=p.right+1&&r.left>=-1&&r.right<=document.documentElement.clientWidth+1;
  })).toBe(true);
 }
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1),'cleaning horizontal overflow').toBe(true);
 expect(errors).toEqual([]);
});

test('Cleaning package prices and recurring estimator are accurate, responsive, and quote-only',async({page},info)=>{
 await page.goto('/cleaning.html');
 const cards=page.locator('.nr-clean-card');
 expect(await cards.locator('h2').allTextContents()).toEqual(['Basic Cleaning','Standard Cleaning','Deluxe Cleaning']);
 expect(await cards.locator('.nr-clean-price').allTextContents()).toEqual(['Starting at$190','Starting at$300','Starting at$450']);
 const view=page.viewportSize();
 const bounds=await Promise.all((await cards.all()).map(card=>card.boundingBox()));
 for(const b of bounds){expect(b.x).toBeGreaterThanOrEqual(0);expect(b.x+b.width).toBeLessThanOrEqual(view.width+1);}
 if(view.width<=900){expect(bounds[1].y).toBeGreaterThanOrEqual(bounds[0].y+bounds[0].height-1);expect(bounds[2].y).toBeGreaterThanOrEqual(bounds[1].y+bounds[1].height-1);}
 else{expect(Math.abs(bounds[1].y-bounds[0].y)).toBeLessThan(2);expect(bounds[1].x).toBeGreaterThan(bounds[0].x);}
 const pkg=page.locator('#clean-plan-package'),freq=page.locator('#clean-plan-frequency'),price=page.locator('#clean-plan-price'),quote=page.locator('#clean-plan-quote');
 expect(await pkg.locator('option').allTextContents()).toEqual(['Basic Cleaning','Standard Cleaning','Deluxe Cleaning']);
 for(const [key,bi,monthly] of [['light',150,165],['heavy',240,260],['premium',360,390]]){
  await pkg.selectOption(key);
  for(const [frequency,rate] of [['biweekly',bi],['monthly',monthly]]){
   await freq.selectOption(frequency);
   await expect(price).toHaveText('$'+rate);expect(rate).toBeGreaterThanOrEqual(150);
   await expect(quote).toHaveAttribute('href','/installation.html#labor-task-cleaning-scheduled-'+key+'-'+frequency);
   await expect(page.locator('.nr-clean-estimate')).toContainText('Standard Cleaning from $300');
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
  }
 }
 await quote.click();
 await expect(page).toHaveURL(/installation\.html#labor-task-cleaning-scheduled-premium-monthly/);
 const task=page.locator('#labor-task-cleaning-scheduled-premium-monthly');
 await expect(task).toContainText('Scheduled Deluxe Cleaning — Monthly');
 await expect(task).toContainText('from $390 each');
 await expect(task.getByRole('button',{name:'Add for In-person Quote'})).toBeVisible();
});

test('Security project has four accessible quote-only services and camera teaser',async({page})=>{
 await page.goto('/security.html');
 await expect(page.locator('main h1')).toHaveText('Security');
 const cards=page.locator('.nr-security-card');await expect(cards).toHaveCount(4);
 const camera=page.locator('.nr-security-coming');
 await expect(camera).toContainText('Camera sales and installation bookings are not available at this time.');
 await expect(camera.getByRole('link')).toHaveAttribute('href','/beyond-the-roof.html#ocoee-cam-teaser');
 expect(await camera.evaluate(el=>!!(el.compareDocumentPosition(document.querySelector('.nr-security-grid'))&Node.DOCUMENT_POSITION_FOLLOWING))).toBe(true);
 const links=cards.locator('a');
 expect(await links.evaluateAll(a=>a.map(x=>x.getAttribute('href')))).toEqual(['door-locks','window-locks','door-reinforcement','lighting'].map(s=>'/installation.html#labor-task-security-'+s));
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1)).toBe(true);
 await links.first().click();
 await expect(page.locator('#labor-task-security-door-locks').getByRole('button',{name:'Add for In-person Quote'})).toBeVisible();
});
