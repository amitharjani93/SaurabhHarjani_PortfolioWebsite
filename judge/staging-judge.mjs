import { chromium } from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { performance } from 'node:perf_hooks';
import { evaluatePersonas, jobs } from './personas.mjs';

const base = 'https://amitharjani93.github.io/SaurabhHarjani_PortfolioWebsite/stagingv2/';
const originalStaging = new URL('../staging/', base).href;
const desktop = { width: 1440, height: 900 };
const phone = { width: 390, height: 844 };
const email = 'saurabhharjani1996@gmail.com';
const tel = '+917503782318';
const areas = ['property-title-search', 'real-estate-property', 'corporate-commercial-advisory',
  'intellectual-property-trademarks', 'insolvency-restructuring', 'civil-matters'].map(s => `practice-areas/${s}/`);
const pages = ['', 'profile/', 'practice-areas/', ...areas, 'insights/', 'contact/', 'faq/', 'privacy-policy/', 'legal-disclaimer/'];
const propertyGuides = [areas[0], areas[2]];
const primaryPath = path => propertyGuides.includes(path) ? areas[1] : path;
const labels = ['Property & Real Estate','Civil & Commercial Disputes','Trade Marks','Insolvency & Restructuring'];
const areaEvidence = new Map();
const copyResults = { Phone: [], Desktop: [] };
const result = { base, started: new Date().toISOString(), cases: [], journeys: [], measurements: [], scroll: [], inputs: [], rubric: [] };
const out = process.argv[2] ?? join('evaluation', result.started.replaceAll(':', '-'));
const test = (group, action, expected, ok, evidence) => {
  result.cases.push({ id: `T${String(result.cases.length + 1).padStart(3, '0')}`, group, action,
    expected, status: ok ? 'Pass' : 'Fail', evidence: String(evidence) });
  return Boolean(ok);
};
const percentile = (values, p) => {
  if (!values.length) throw new Error('No timing samples');
  return [...values].sort((a,b) => a-b)[Math.ceil(p * values.length) - 1];
};
const clean = s => s.trim().replace(/\s+/g, ' ');
const go = async (p, path) => {
  const res = await p.goto(base + path, { waitUntil: 'load', timeout: 30000 });
  await p.evaluate(() => document.fonts.ready.then(() => true));
  return res.status();
};
const score = (category, criterion, pass) => result.rubric.push({ category, criterion, points: pass ? 0.5 : 0 });
const data = new Map();
const mobileOptions = { viewport: phone, isMobile: true, hasTouch: true, deviceScaleFactor: 2 };
const newPage = async (browser, options) => {
  const context = await browser.newContext({ serviceWorkers: 'block', ...options });
  const page = await context.newPage();
  page.setDefaultTimeout(10000);
  return page;
};

async function inventory(browser) {
  const page = await newPage(browser, { viewport: desktop, reducedMotion: 'reduce' });
  const faults = [];
  page.on('pageerror', e => faults.push(e.message));
  page.on('console', msg => { if (msg.type() === 'error') faults.push(msg.text()); });
  page.on('response', r => { if (r.status() >= 400) faults.push(`${r.status()} ${r.url()}`); });
  for (const path of pages) {
    const status = await go(page, path);
    const name = path || 'Home';
    const info = await page.evaluate(() => {
      const links = [...document.querySelectorAll('a[href]')];
      const main = document.querySelector('main');
      return {
        text: main.innerText, title: document.title, h1: document.querySelectorAll('h1').length,
        answers: [...main.querySelectorAll('details .faq__answer')].map(el=>el.textContent.trim()),
        experience: [...main.querySelectorAll('.prose-legal, .credential__value')].map(el=>el.innerText).join(' '),
        links: links.map(a=>a.href), ids: [...document.querySelectorAll('[id]')].map(el=>el.id),
        robots: document.querySelector('meta[name=robots]')?.content,
        nav: [...document.querySelectorAll('header nav a')].map(a=>a.textContent.trim()),
        contactCounts: ['header','[data-nav-panel]'].map(s=>document.querySelectorAll(`${s} a[href$="/contact"]`).length),
        paragraphs: [...main.querySelectorAll('p')].filter(p=>!p.closest('.disclaimer, nav, details, .consult-form'))
          .map(p=>p.innerText.trim().replace(/\s+/g,' ')).filter(t=>t.split(' ').length>=18),
        active: document.querySelector('header nav [aria-current=page]')?.innerText,
        topics: [...main.querySelectorAll('.hero__index-item')].map(e=>e.innerText),
        categories: [...main.querySelectorAll(main.querySelector('.hero') ? '.hero__index-title' :
          '.pa-row__title, #practiceArea option:not([disabled]), section[id] h2')].map(e=>e.textContent.trim()),
        brokenImages: [...document.images].filter(i=>i.complete && !i.naturalWidth).length,
        questions: main.querySelectorAll('details').length,
        footer: [...document.querySelectorAll('footer a')].filter(a=>a.getClientRects().length).map(a=>a.href),
        footerPhone: document.querySelector('footer [data-phone-text]')?.innerText.trim().replace(/\s/g,''),
        hidden: [...main.querySelectorAll('.reveal')].filter(el=>+getComputedStyle(el).opacity<0.95).length,
      };
    });
    data.set(path,info);
    test('Route', `Open ${name}`, 'HTTPS 200, one H1 and correct final staging path', status===200 && info.h1===1 && page.url()===base+path, `${status}; ${info.h1} H1; ${page.url()}`);
    test('Rendering', name, 'No console errors, failed responses or broken loaded images', faults.length===0 && !info.brokenImages, faults.splice(0).join('; ') || `${info.brokenImages} broken images`);
    test('Navigation', name, 'All five primary destinations plus both legal links in footer',
      info.nav.join('|')==='Home|Profile|Practice Areas|FAQs|Contact' && ['privacy-policy','legal-disclaimer'].every(s=>info.footer.includes(base+s)), info.nav.join(', '));
    test('Sharing', name, 'Desktop footer has a selectable phone number, no dial link and a working email link',
      info.footerPhone===tel && !info.footer.some(h=>h.startsWith('tel:')) && info.footer.includes(`mailto:${email}`),
      `${info.footerPhone}; ${info.footer.find(h=>h.startsWith('mailto:'))}`);
    test('Review boundary', name, 'Search indexing disabled', /noindex/.test(info.robots),info.robots);
    test('Motion', name, 'Reduced motion exposes every reveal block', info.hidden===0,`${info.hidden} hidden`);
    const widths = [];
    for (const width of [320,390,768,1024,1440]) {
      await page.setViewportSize({width,height:900});
      if (await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth)) widths.push(width);
    }
    test('Layout', name, 'No horizontal overflow at 320, 390, 768, 1024 or 1440 px', !widths.length,widths.join(', ')||'5 widths fit');
    const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze();
    test('Accessibility', name, 'No automated WCAG A/AA findings on desktop',!violations.length,violations.map(v=>`${v.id}: ${v.nodes.length}`).join('; ')||'No violations detected');
  }
  for (const [path, info] of data) {
    const links = info.links.filter(h=>/^https?:/.test(h));
    const bad = links.filter(h=>{
      const u = new URL(h);
      const relative = u.pathname.slice(new URL(base).pathname.length).replace(/\/?$/, '/');
      const dest = data.get(relative==='/'?'':relative);
      return !h.startsWith(base) || !dest || (u.hash && !dest.ids.includes(decodeURIComponent(u.hash.slice(1))));
    });
    test('Links',path||'Home','Every web link and fragment maps to a verified staging destination',!bad.length,bad.join('; ')||`${links.length} links resolve`);
  }
  test('Metadata','Compare page titles','Every route has a unique title',new Set([...data.values()].map(d=>d.title)).size===pages.length,`${pages.length} routes`);
  await go(page,'faq/');
  const broken=[];
  for (const item of await page.locator('main details').all()) {
    await item.locator('summary').click();
    if (!await item.locator('.faq__answer').isVisible()) broken.push(await item.getAttribute('id'));
  }
  test('FAQ','Expand every FAQ','All 29 answers open on click',!broken.length && data.get('faq/').questions===29,broken.join(', ')||`${data.get('faq/').questions} answers`);
  await page.locator('#faq-general-0 summary').focus();
  const wasOpen = await page.locator('#faq-general-0').evaluate(el=>el.open);
  await page.keyboard.press('Enter');
  test('FAQ','Toggle a focused question with Enter','Open state changes',wasOpen!==await page.locator('#faq-general-0').evaluate(el=>el.open),'Keyboard toggle');
  await go(page,'insights/');
  await page.locator('main .link-rule').first().click();
  test('Insights','Follow the reading link','Leads to the property title guide, not a sample',page.url()===base+areas[0],page.url());
  await go(page,'profile/');
  await page.locator('header .site-header__brand').click();
  test('Navigation','Click the logo from Profile','Returns to staging home',page.url()===base,page.url());
  const missing = await go(page,'judge-missing-page/');
  const homeLink = await page.locator('main a').first().getAttribute('href');
  test('Recovery','Open an unknown staging path','HTTP 404 and recovery stays within staging',missing===404 && new URL(homeLink,base).href===base,`${missing}; first recovery link: ${homeLink}`);
  await page.context().close();
}

async function editorialChecks(browser) {
  const page=await newPage(browser,mobileOptions);
  const measure=async url=>{
    const response=await page.goto(url);
    if(response.status()!==200) throw new Error(`Could not compare ${url}: HTTP ${response.status()}`);
    await page.evaluate(()=>document.fonts.ready.then(()=>true));
    return page.evaluate(()=>{
      const main=document.querySelector('main');
      const hrefs=[...main.querySelectorAll('a[href*="/practice-areas/"]')].map(a=>a.pathname);
      return {
        beforeFooter:Math.round(document.querySelector('footer').getBoundingClientRect().top),
        total:document.documentElement.scrollHeight, height:innerHeight,
        words:main.innerText.trim().split(/\s+/).length,
        introductionWords:[...main.querySelectorAll(':scope > section:not(#consultation)')]
          .map(s=>s.innerText).join(' ').trim().split(/\s+/).length,
        practiceLinks:hrefs.length,distinct:new Set(hrefs).size,
        sections:main.querySelectorAll(':scope > section').length,
      };
    });
  };
  const previous=await measure(originalStaging);
  const current=await measure(base);
  result.homeComparison={previous,current};
  test('Brevity','Measure Home at 390 x 844 after font load','No more than four screens before footer',
    current.beforeFooter<=4*current.height,`${current.beforeFooter}px vs ${previous.beforeFooter}px`);
  test('Brevity','Count homepage editorial copy','At most 150 words before the consultation form section',
    current.introductionWords<=150,`${current.introductionWords} editorial words; ${current.words} total including consultation`);
  const layout=await page.locator('main > section').evaluateAll(sections=>sections.map(s=>s.querySelector('h1,h2')?.innerText.trim().replace(/\s+/g,' ')));
  test('Navigation','Follow the vertical homepage sequence','Introduction, practice areas, reasons and consultation',
    layout.length===4 && layout.slice(1).join('|')==='Areas of practice|Why clients choose us|Consultation',layout.join('; '));
  const cta=page.getByRole('link',{name:'Book a consultation'});
  await cta.click();
  await page.locator('#consultation #fullName').waitFor();
  await page.waitForFunction(()=>document.querySelector('#fullName').getBoundingClientRect().bottom<=innerHeight,null,{timeout:5000});
  test('Navigation','Use Book a consultation','Jump to the form on Home without changing pages',
    page.url()===`${base}#consultation` && await page.locator('#consultation').evaluate(el=>el===document.activeElement),page.url());
  test('Brevity','Count practice destinations on Home','One link to each of four practice areas',
    current.distinct===4 && current.practiceLinks===4,`${current.practiceLinks} links to ${current.distinct} destinations`);
  const home=data.get('');
  const repeats=home.paragraphs.filter(p=>pages.slice(1).some(path=>data.get(path).paragraphs.includes(p)));
  test('Brevity','Compare Home to all other pages','No repeated overview paragraphs of 18+ words outside notices',
    !repeats.length,repeats.join('; ')||'No repeated long paragraphs');
  test('Brevity','Check header and drawer across routes','One Contact destination in each menu',
    [...data.values()].every(v=>v.contactCounts.every(n=>n===1)),`${pages.length} pages checked`);
  for(const path of ['', 'practice-areas/','faq/','contact/']){
    const cats=data.get(path).categories.filter(label=>label!=='The process' && !/not sure|please choose/i.test(label));
    test('Choices',path||'Home','Same four labels in the same order',cats.join('|')===labels.join('|'),cats.join('; '));
  }
  const narrative=['','profile/',...areas,'faq/'];
  const thirdPerson=/Saurabh(?: Harjani)?(?:[’']s| (?:is|has|examines|advises|drafts))|\bhis (work|experience|practice)\b/i;
  for(const path of narrative){
    const info=data.get(path);
    const text=[info.text,...info.answers].join(' ');
    test('Voice',path||'Home','Practice voice without third-person biographical phrasing',
      /\b(we|our)\b/i.test(text) && !thirdPerson.test(text),text.match(thirdPerson)?.[0]||'Checked practice voice');
  }
  for(const task of jobs){
    const links=await page.locator('.hero__index-item').evaluateAll(items=>items.map(a=>({text:a.innerText,href:a.href})));
    const matches=links.filter(item=>task.shortcut.test(item.text));
    test('First choice',task.job,'One relevant shortcut matches the intended area',
      matches.length===1 && matches[0].href+'/'===base+primaryPath(areas[task.area]),matches.map(m=>clean(m.text)).join('; ')||'No match');
  }
  await page.context().close();
}

async function tasks(browser, mobile) {
  const device=mobile?'Phone':'Desktop';
  const page=await newPage(browser, mobile?mobileOptions:{viewport:desktop});
  if (mobile) {
    await go(page,'');
    await page.locator('[data-nav-toggle]').click();
    await page.waitForTimeout(500);
    const inMenu=await page.locator('[data-nav-panel]').evaluate(el=>el.contains(document.activeElement));
    await page.keyboard.press('Escape');
    await page.waitForTimeout(600);
    test('Navigation','Open phone menu, then Escape','Focus enters, closes and returns to menu toggle',
      inMenu && !await page.locator('[role=dialog]').isVisible() && await page.locator('[data-nav-toggle]').evaluate(el=>el===document.activeElement),`Initial focus inside: ${inMenu}; dialog visible: ${await page.locator('[role=dialog]').isVisible()}`);
  }
  for (const path of areas) {
    await go(page,'');
    const entry=primaryPath(path);
    const link=page.locator(`.hero__index a[href="${new URL(base+entry).pathname.slice(0,-1)}"]`);
    const label=clean(await link.innerText());
    const firstFold=await link.evaluate(a=>a.getBoundingClientRect().bottom<=innerHeight);
    await link.click();
    await page.waitForLoadState('load');
    if(entry!==path){
      const guide=page.locator(`nav[aria-label="Property guides"] a[href="${new URL(base+path).pathname.slice(0,-1)}"]`);
      await guide.click();
      await page.waitForLoadState('load');
    }
    const match=page.url()===base+path;
    // A cross-link to another practice is not evidence of work on this page.
    const evidence=await page.locator('main > section').evaluateAll(sections=>sections
      .filter(s=>!s.querySelector('.pa-nav, .consult-step')).map(s=>s.innerText).join('\n'));
    if (!mobile) areaEvidence.set(path,{label,text:[evidence,...data.get(path).answers].join(' ')});
    const nav=await page.locator('header nav a[aria-current=page]').textContent();
    const byJob=jobs.filter(j=>areas[j.area]===path);
    test('Journey',`${device}: Home to ${path}`,'Correct practice page and active parent navigation',match && nav?.trim()==='Practice Areas',`${page.url()}; active: ${nav}`);
    if (mobile) {
      await page.locator('[data-nav-toggle]').click();
      await page.waitForTimeout(500);
      const menu=await page.locator('[data-nav-panel] address').evaluate(el=>{
        const a=[...el.querySelectorAll('a')];
        return a.map(link=>({href:link.href,visible:link.getBoundingClientRect().bottom<=innerHeight &&
          link.contains(document.elementFromPoint(link.getBoundingClientRect().left+10,link.getBoundingClientRect().top+15))}));
      });
      const hasShortcut=test('Shortcut',`Phone: open menu from ${path}`,'Phone and email visible and actionable within drawer',
        [`mailto:${email}`,`tel:${tel}`].every(h=>menu.some(a=>a.visible && a.href===h)),JSON.stringify(menu));
      areaEvidence.get(path).menu=hasShortcut;
      await page.locator('[data-nav-panel] nav a').filter({hasText:'Contact'}).click();
    } else await page.locator('header nav a').filter({hasText:'Contact'}).click();
    await page.waitForLoadState('load');
    const contact=await page.locator('main address').evaluate(el=>{
      const row=[...el.querySelectorAll('[data-channel="phone"] .contact-row')].find(r=>r.getClientRects().length);
      const mail=el.querySelector('a[href^="mailto:"]');
      return {
        phone:row?.querySelector('.contact-row__value')?.innerText.replace(/\s/g,''),
        action:row?.getAttribute('href'), email:mail?.href,
        phoneTop:Math.round(row?.getBoundingClientRect().top),
        emailTop:Math.round(mail?.getBoundingClientRect().top),height:innerHeight,
      };
    });
    const reached=page.url()===base+'contact/' && contact.email===`mailto:${email}` && contact.phone===tel &&
      contact.action===(mobile?`tel:${tel}`:null);
    test('Journey',`${device}: ${path} to Contact`,'Both actions are available with correct destinations',reached,`Phone at ${contact.phoneTop}px; email at ${contact.emailTop}px; screen ${contact.height}px`);
    for (const {audience,job,cues:[a,b]} of byJob) {
      const supported=match && a.test(evidence) && b.test(evidence);
      const through=re=>{const m=evidence.match(re);return m?m.index+m[0].length:0;};
      const words=clean(evidence.slice(0,Math.max(through(a),through(b)))).split(' ').length;
      const stepCount=(mobile?4:3)+(entry===path?0:1);
      const fit=Math.round((entry===path?8:16)+words*60/210);
      result.journeys.push({audience,job,path,device,supported,reached,firstFold,contact,words,stepCount,fit,
        contactSeconds:fit+(mobile?12:6)+(contact.emailTop>=contact.height?5:0)});
      test('Fit',`${device}: ${job}`,'Both task-specific terms are present and direct contact is reachable',supported&&reached,`${path} | ${a.source}, ${b.source} | ${words} words through evidence`);
    }
  }
  await page.context().close();
}

async function contact(browser,mobile) {
  const device=mobile?'Phone':'Desktop';
  const page=await newPage(browser,{...(mobile?mobileOptions:{viewport:desktop}),reducedMotion:'reduce'});
  const posts=[];
  await page.route('**/*',route=>{
    const req=route.request();
    if (req.method()!=='GET' || !req.url().startsWith(base)) {
      posts.push(req.method());
      return route.abort();
    }
    return route.continue();
  });
  await page.route('mailto:**',route=>route.abort());
  await go(page,'contact/');
  for (const [type,expected] of [['tel','+91 75037 82318'],['mailto',email],['availability','Consultations are arranged by appointment.']]) {
    const value=page.locator(type==='availability'?'main .contact-row--static .contact-row__value':
      `[data-channel="${type==='tel'?'phone':'mail'}"] .contact-row__value:visible`);
    await value.scrollIntoViewIfNeeded();
    const selected=await value.evaluate(el=>{
      const selection=getSelection();
      selection.selectAllChildren(el);
      return [selection.toString(),getComputedStyle(el).userSelect];
    });
    await page.keyboard.press('Control+c');
    const target=page.locator('#message');
    await target.fill('');
    await target.focus();
    await page.keyboard.press('Control+v');
    const pasted=await target.inputValue();
    const copied=test('Copy',`${device}: copy ${type} to another field`,'Selectable text survives browser copy and paste exactly',
      selected[1]!=='none' && selected[0]===expected && pasted===expected,`Selected: ${selected[0]===expected}; round trip: ${pasted===expected}`);
    if (type !== 'availability') copyResults[device].push(copied);
    await target.fill('');
  }
  const quick=await page.getByRole('button',{name:/copy|share|save contact/i}).count();
  test('Convenience',`${device}: look for copy or share actions`,'Dedicated quick-share action available',quick>0,`${quick} buttons`);
  const submit=page.locator('form [data-submit]');
  const mode=await page.locator('[data-consultation-form]').getAttribute('data-endpoint');
  if (mode || !/Compose Inquiry Email/i.test(await submit.innerText())) throw new Error('Expected an email-only form; stopping before entry');
  await submit.click();
  const errors=await page.locator('form [data-invalid]').count();
  const focus=await page.evaluate(()=>document.activeElement.id);
  test('Validation',`${device}: submit blank`,'Five errors and focus on name',errors===5 && focus==='fullName',`${errors} errors; focus ${focus}`);
  await page.fill('#fullName','Website Review');
  await page.fill('#email','review@');
  await page.locator('label.radio').filter({hasText:'Phone'}).click();
  await page.fill('#message','Too short');
  await submit.click();
  for (const key of ['phone','email','message','consent']) {
    test('Validation',`${device}: missing phone with callback, bad email, short text, no consent - ${key}`,
      'Field marked invalid',await page.locator(`[data-field="${key}"][data-invalid]`).count()===1,key);
  }
  await page.fill('#phone','123abc');
  await submit.click();
  test('Validation',`${device}: alphabetic phone`,'Flag invalid phone',!!await page.locator('[data-field="phone"][data-invalid]').count(),'123abc');
  await page.fill('#phone','------');
  await submit.click();
  test('Validation',`${device}: punctuation-only callback`,'Reject a phone value containing no digits',!!await page.locator('[data-field="phone"][data-invalid]').count(),'Six hyphens');
  await page.fill('#email','review+qa@example.com');
  await page.fill('#phone','+1 202 555 0147');
  await page.selectOption('#preferredTime',{index:1});
  await page.selectOption('#practiceArea',{index:1});
  await page.locator('label.checkbox').click();
  await page.fill('#message','x'.repeat(3001));
  const length=await page.locator('#message').evaluate(el=>el.value.length);
  test('Input',`${device}: enter 3,001 characters`,'Maximum 3,000 and accurate counter',length===3000 && /3,?000/.test(await page.locator('[data-counter]').innerText()),`${length} characters kept`);
  await page.fill('#message','');
  const message='Check title & deed + co-owner? Review test only.';
  await page.evaluate(()=>{
    window.keyTimes=[];
    document.querySelector('#message').addEventListener('input',()=>{
      const t=performance.now();
      requestAnimationFrame(()=>requestAnimationFrame(()=>window.keyTimes.push(performance.now()-t)));
    });
  });
  if (mobile) {
    const cdp=await page.context().newCDPSession(page);
    await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
  }
  await page.locator('#message').pressSequentially(message,{delay:24});
  await page.waitForTimeout(150);
  const delays=await page.evaluate(()=>window.keyTimes);
  const p95=Math.round(percentile(delays,0.95));
  result.inputs.push({device,p95,samples:delays.length});
  test('Input',`${device}: type a ${message.length}-character inquiry`,'Exact value and input-to-second-frame p95 under 100ms',
    await page.inputValue('#message')===message && delays.length===message.length && p95<100,`${delays.length} events, p95 ${p95}ms`);
  const values=await page.locator('form').evaluate(el=>Object.fromEntries(new FormData(el)));
  await submit.click();
  const href=await page.locator('[data-result] a').getAttribute('href');
  const draft=new URL(href);
  const body=draft.searchParams.get('body');
  const keys=['fullName','email','phone','preferredContact','preferredTime','practiceArea','message'];
  const lost=keys.filter(k=>!values[k] || !body.includes(values[k]));
  test('Draft',`${device}: compose using synthetic details`,'Correct address and all seven fields encoded, including special characters',
    !lost.length && draft.pathname===email && draft.protocol==='mailto:' && draft.searchParams.get('subject').includes(values.practiceArea),
    lost.length?`Missing ${lost.join(', ')}`:'All seven fields and recipient checked');
  const notice=clean(await page.locator('[data-result]').innerText());
  test('Draft',`${device}: review status and fallback`,'Explicitly unsent; fallback available and no network submission',
    /nothing has been sent/i.test(notice) && /does not open/i.test(notice) && !posts.length,`${notice}; blocked requests ${posts.length}`);
  await page.fill('#message','A changed draft must not reuse the first inquiry.');
  const stale=await page.locator('[data-result] a').isVisible() && await page.locator('[data-result] a').getAttribute('href')===href;
  test('Draft',`${device}: edit after composing`,'Old mail link clears or reflects new text',!stale,stale?'Old draft still clickable':'No stale draft');
  await submit.click();
  const revised=new URL(await page.locator('[data-result] a').getAttribute('href')).searchParams.get('body');
  test('Draft recovery',`${device}: compose again after correcting the text`,'New draft contains only the corrected message',
    revised.includes('A changed draft') && !revised.includes(message) && !posts.length,'Second compose; no outbound delivery');
  await page.context().close();
}

async function noScript(browser) {
  const page=await newPage(browser,{javaScriptEnabled:false,viewport:phone});
  for (const path of pages) {
    const status=await go(page,path);
    const readable=await page.evaluate(()=>document.querySelector('main').innerText.trim().length>180 &&
      [...document.querySelectorAll('.reveal')].every(e=>+getComputedStyle(e).opacity===1));
    test('No JS',path||'Home','Main content readable without scripts',status===200 && readable,`HTTP ${status}; readable: ${readable}`);
  }
  await go(page,'contact/');
  const visible=await page.locator('form [data-submit]').isVisible();
  const method=await page.locator('form').evaluate(f=>f.method);
  test('No JS','Contact form fallback without scripts','No active compose control submitting by default GET',!visible || method!=='get',`Visible: ${visible}; native method: ${method}; not submitted`);
  await page.context().close();
}

async function performanceChecks(browser,mobile) {
  const device=mobile?'Phone':'Desktop';
  for(let i=0;i<3;i++) {
    const page=await newPage(browser,mobile?mobileOptions:{viewport:desktop});
    const cdp=await page.context().newCDPSession(page);
    if(mobile) {
      await cdp.send('Network.enable');
      await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:100,downloadThroughput:500000,uploadThroughput:125000});
      await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
    }
    await page.addInitScript(()=>{
      window.metrics={lcp:0,shift:0};
      new PerformanceObserver(list=>{window.metrics.lcp=list.getEntries().at(-1).startTime;}).observe({type:'largest-contentful-paint',buffered:true});
      new PerformanceObserver(list=>{for(const e of list.getEntries())if(!e.hadRecentInput)window.metrics.shift+=e.value;}).observe({type:'layout-shift',buffered:true});
    });
    await go(page,'');
    await page.waitForTimeout(1250);
    const sample=await page.evaluate(()=>({...window.metrics,load:performance.getEntriesByType('navigation')[0].loadEventEnd}));
    const link=page.locator('.hero__index a').first();
    await link.scrollIntoViewIfNeeded();
    const start=performance.now();
    await link.click();
    await page.locator('main h1').waitFor();
    await page.waitForLoadState('load');
    if(page.url()!==base+areas[1])throw new Error('Wrong timing target');
    result.measurements.push({device,run:i+1,...sample,click:Math.round(performance.now()-start)});
    if(i===0) {
      for (const path of [areas[0],'','practice-areas/','profile/','faq/']) {
        await go(page,path);
        await page.waitForTimeout(1100);
        const metrics=await page.evaluate(async()=>{
          const items=[...document.querySelectorAll('main .reveal')];
          const times=new Map(),frames=[],samples=[];
          const end=document.documentElement.scrollHeight-innerHeight;
          const start=performance.now();
          let previous=start;
          await new Promise(resolve=>{
            function frame(t){
              if(previous>start) frames.push(t-previous);
              previous=t;
              const y=Math.min(end,(t-start)*1.6);
              scrollTo({top:y,behavior:'instant'});
              for(const item of items){
                const box=item.getBoundingClientRect();
                if(box.top<innerHeight*0.9 && box.bottom>0 && !times.has(item))times.set(item,t);
                if(times.has(item) && times.get(item)!==null && +getComputedStyle(item).opacity>=0.9){
                  samples.push(Math.round(t-times.get(item)));
                  times.set(item,null);
                }
              }
              if(y>=end)resolve(); else requestAnimationFrame(frame);
            }
            requestAnimationFrame(frame);
          });
          await new Promise(resolve=>setTimeout(resolve,1300));
          return {height:end+innerHeight,frames,samples,items:items.length,hidden:items.filter(el=>+getComputedStyle(el).opacity<0.9).length};
        });
        const {frames,samples,...rest}=metrics;
        const row={device,path:path||'home',...rest,frames:frames.length,slow:frames.filter(x=>x>50).length,
          frame95:Math.round(percentile(frames,0.95)),maxGap:Math.round(Math.max(...frames)),
          reveal95:samples.length?percentile(samples,0.95):null,maxReveal:samples.length?Math.max(...samples):null,seen:samples.length};
        result.scroll.push(row);
        test('Scroll',`${device}: scroll ${row.path} at 1,600px/s`,'p95 frame gap <=33ms; no hidden content after settling',
          row.frame95<=33 && !row.hidden,`${row.frame95}ms p95; ${row.slow}/${row.frames} gaps >50ms; ${row.hidden} hidden`);
        if(row.items)test('Reveal',`${device}: new content on ${row.path}`,'p95 to 90% opacity <=500ms after entering top 90% of viewport',
          row.seen===row.items && row.reveal95<=500,`${row.seen}/${row.items} measured; p95 ${row.reveal95}ms`);
      }
    }
    await page.context().close();
  }
  const samples=result.measurements.filter(m=>m.device===device);
  const med=key=>Math.round(percentile(samples.map(m=>m[key]),0.5));
  test('Loading',`${device}: three fresh home visits`,'Median observed largest paint <=2.5s and accumulated early shift <=0.1',
    samples.every(m=>m.lcp>0 && m.shift<=0.1) && med('lcp')<=2500,`Median ${med('lcp')}ms; max shift ${Math.max(...samples.map(s=>s.shift)).toFixed(3)}`);
  test('Navigation speed',`${device}: home to property, three runs`,'Median click to loaded destination <=1.5s',med('click')<=1500,`Median ${med('click')}ms`);
}

function grade(){
  const ok=(...groups)=>groups.every(g=>result.cases.some(t=>t.group===g) && result.cases.filter(t=>t.group===g).every(t=>t.status==='Pass'));
  const home=data.get(''), profile=data.get('profile/'), contact=data.get('contact/');
  const all=pages.map(p=>data.get(p).text).join(' ');
  score('Clarity','Concise Home identifies the advocate and work',ok('Brevity') && /advocate/i.test(home.text.split(/\s+/).slice(0,80).join(' ')) && /property titles/i.test(home.text.slice(0,500)));
  score('Clarity','Practice voice, examples and process',ok('Voice') && areas.every(p=>/common situations/i.test(data.get(p).text) && /how we work/i.test(data.get(p).text)));
  score('Clarity','Distinct and consistent client choices',ok('Choices','First choice') && /consumer/i.test(home.topics.join(' ')) && /recover|invoice/i.test(home.topics.join(' ')));
  score('Clarity','Process and title limitations are explained',/cannot guarantee clear title/i.test(all) &&
    data.get('faq/').answers.some(t=>/no single period/i.test(t)) && ok('FAQ'));
  score('Fit','All eleven client tasks have supporting text and a contact path',ok('Fit'));
  score('Fit','Specific transaction and litigation experience without academic credentials',
    /title examination/i.test(profile.experience) && /recovery suits|suits.*recover/i.test(profile.experience) &&
    !/BBA-LLB|IPR Honours|qualifications?\b/i.test(all));
  score('Fit','Profile or contact identifies a city, courts or regions served',/office address|chambers|courts & forums|jurisdiction|based in|practis(?:es|ing) in|serves clients in/i.test(profile.text+contact.text));
  score('Fit','Explains inquiry versus engagement',/does not by itself create/i.test(contact.text));
  score('Navigation','All destinations load with valid internal links',ok('Links','Route'));
  score('Navigation','Desktop and mobile routes reach Contact and highlight the correct section',ok('Journey','Navigation'));
  score('Navigation','Keyboard FAQ and Insights guidance work',ok('FAQ','Insights'));
  score('Navigation','Missing pages recover within staging',ok('Recovery'));
  score('Contact','Phone and email copy correctly across screen sizes',ok('Copy','Sharing'));
  score('Contact','Direct email visible on first Contact screen at both widths',result.journeys.every(j=>j.contact.emailTop<j.contact.height));
  score('Contact','Form rejects bad details and never offers stale data',ok('Draft','Validation','No JS'));
  score('Contact','Dedicated quick sharing action',ok('Convenience'));
  score('Speed','Load and navigation budgets met on both profiles',ok('Loading','Navigation speed'));
  score('Speed','Scrolling stays within the frame budget',ok('Scroll'));
  score('Speed','Content appears within the reveal budget',ok('Reveal','Motion'));
  score('Speed','Typing is responsive and accurate',ok('Input'));
  if(result.rubric.length!==20 || result.journeys.length!==jobs.length*2)throw new Error('Incomplete evaluation');
  result.score=result.rubric.reduce((total,row)=>total+row.points,0);
  result.personas=evaluatePersonas(result.journeys,{
    areas:areaEvidence, profile:profile.experience,
    privacy:/do not send confidential/i.test(contact.text) && /other people’s names/i.test(contact.text),
    phoneCopy:copyResults.Phone.length===2 && copyResults.Phone.every(Boolean),
    desktopCopy:copyResults.Desktop.length===2 && copyResults.Desktop.every(Boolean),
    draft:ok('Draft','Draft recovery'),
  });
}

const browser=await chromium.launch({executablePath:process.env.JUDGE_CHROMIUM || undefined});
try{
  result.browser=browser.version();
  await inventory(browser);
  await editorialChecks(browser);
  await noScript(browser);
  for(const mobile of [false,true]){
    await tasks(browser,mobile);
    await contact(browser,mobile);
    await performanceChecks(browser,mobile);
  }
  grade();
  result.finished=new Date().toISOString();
  mkdirSync(out,{recursive:true});
  writeFileSync(join(out,'evaluation.json'),JSON.stringify(result,null,2),{flag:'wx'});
  const keys=Object.keys(result.cases[0]);
  const csv=[keys,...result.cases.map(t=>keys.map(k=>t[k]))].map(row=>row.map(v=>`"${v.replaceAll('"','""')}"`).join(',')).join('\r\n');
  writeFileSync(join(out,'test-cases.csv'),'\uFEFF'+csv,{flag:'wx'});
  console.log({score:result.score,total:result.cases.length,failed:result.cases.filter(t=>t.status==='Fail').length,output:out});
} finally {
  await browser.close();
}
