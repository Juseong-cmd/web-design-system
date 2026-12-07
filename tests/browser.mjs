import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { once } from 'node:events';
import { chromium } from 'playwright';

const files = new Map([['/', ['index.html','text/html']], ['/catalog.js',['catalog.js','text/javascript']], ['/catalog.css',['catalog.css','text/css']]]);
const server = createServer(async (request, response) => {
  const file = files.get(request.url);
  if (!file) { response.writeHead(404); response.end(); return; }
  const data = await readFile(new URL('../docs/' + file[0], import.meta.url));
  response.writeHead(200, {'Content-Type':file[1]}); response.end(data);
});
server.listen(0, '127.0.0.1');
await once(server, 'listening');
const url = `http://127.0.0.1:${server.address().port}`;
let browser;
try {
  browser = await chromium.launch();
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', x => errors.push(x.message));
  await page.goto(url);
  const trigger = page.getByRole('button', {name:'Open dialog'});
  await trigger.click();
  const dialog = page.getByRole('dialog', {name:'Workspace settings'});
  await dialog.waitFor();
  assert.ok(await page.evaluate(() => document.activeElement.closest('dialog')?.open));
  await page.getByRole('button',{name:'Done'}).focus();
  await page.keyboard.press('Tab');
  assert.ok(await page.evaluate(() => document.activeElement === document.body || Boolean(document.activeElement.closest('dialog'))));
  await page.keyboard.press('Tab');
  assert.ok(await page.evaluate(() => Boolean(document.activeElement.closest('dialog'))));
  await page.keyboard.press('Escape');
  await dialog.waitFor({state:'hidden'});
  assert.equal(await trigger.evaluate(element => element === document.activeElement), true);

  const overview = page.getByRole('tab',{name:'Overview'});
  const activity = page.getByRole('tab',{name:'Activity'});
  await overview.focus();
  await page.keyboard.press('ArrowRight');
  assert.equal(await activity.getAttribute('aria-selected'),'true');
  await page.getByRole('tabpanel',{name:'Activity'}).waitFor();
  await page.keyboard.press('End');
  assert.equal(await page.getByRole('tab',{name:'Settings'}).getAttribute('aria-selected'),'true');

  const name = page.getByRole('textbox',{name:'Display name'});
  await page.getByRole('button',{name:'Save changes'}).click();
  assert.equal(await name.getAttribute('aria-invalid'),'true');
  assert.match(await name.getAttribute('aria-describedby'), /-hint .*?-error/);
  await name.fill('Example Name');
  await page.getByRole('button',{name:'Save changes'}).click();
  await page.getByText('Changes saved.').waitFor();

  await page.getByRole('combobox',{name:'Preview state'}).selectOption('error');
  await page.getByRole('alert').getByText('Results are unavailable').waitFor();
  await page.getByRole('button',{name:'Try again'}).click();
  await page.getByRole('status').getByText('Results updated').waitFor();

  const background = await page.locator('body').evaluate(el => getComputedStyle(el).backgroundColor);
  const theme = page.getByRole('switch',{name:'Dark theme'});
  await theme.focus();
  await page.keyboard.press('Space');
  assert.equal(await theme.isChecked(), true);
  await page.locator('html[data-wds-theme="dark"]').waitFor();
  assert.notEqual(await page.locator('body').evaluate(el => getComputedStyle(el).backgroundColor), background);

  const mobile = await browser.newPage({viewport:{width:320,height:760}, isMobile:true, hasTouch:true, reducedMotion:'reduce'});
  await mobile.goto(url);
  await mobile.getByRole('heading',{name:'Component catalog'}).waitFor();
  assert.equal(await mobile.evaluate(() => document.documentElement.scrollWidth <= innerWidth),true);
  const touchButton = mobile.getByRole('button',{name:'Small',exact:true});
  assert.ok((await touchButton.boundingBox()).height >= 44);
  const animation = await mobile.getByRole('button',{name:'Saving'}).locator('.wds-spinner').evaluate(el => getComputedStyle(el).animationName);
  assert.equal(animation,'none');
  await mobile.close();
  assert.deepEqual(errors,[]);
  console.log('Browser checks passed: dialog focus, tabs, form errors, status retry, themes, 320px layout, touch and reduced motion.');
} finally {
  await browser?.close();
  server.close();
}
