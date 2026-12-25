import { test, expect } from '@playwright/test';

/** The FAQ accordion, insights and practice navigation. */

test.describe('FAQ accordion', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('faq');
  });

  test('starts closed and opens on click', async ({ page }) => {
    const first = page.locator('details.faq__item').first();
    await expect(first.locator('.faq__answer')).toBeHidden();

    await first.locator('summary').click();
    await expect(first.locator('.faq__answer')).toBeVisible();
  });

  test('keeps only one question open within a group', async ({ page }) => {
    const items = page.locator('#faq-general-0, #faq-general-1');

    await page.locator('#faq-general-0 summary').click();
    await expect(page.locator('#faq-general-0')).toHaveAttribute('open', '');

    await page.locator('#faq-general-1 summary').click();
    await expect(page.locator('#faq-general-1')).toHaveAttribute('open', '');
    await expect(page.locator('#faq-general-0')).not.toHaveAttribute('open', '');

    await expect(items).toHaveCount(2);
  });

  test('is operable from the keyboard', async ({ page }) => {
    const summary = page.locator('#faq-general-0 summary');
    await summary.focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('#faq-general-0')).toHaveAttribute('open', '');
  });

  test('jumps to a section from the index', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'the section index is a desktop affordance');

    await page.getByRole('navigation', { name: 'Question groups' }).getByRole('link').nth(1).click();
    await expect(page).toHaveURL(/#/);
  });
});

test('directs readers to the title guide while articles are in draft', async ({ page }) => {
  await page.goto('insights');
  await page.getByRole('link', { name: 'Property title guide' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Property Title Search and Due Diligence');
  await page.getByText('Is a 30-year title search always required?').click();
  await expect(page.getByText(/No single period applies/)).toBeVisible();
});

test('offers the featured practice first in the consultation form', async ({ page }) => {
  await page.goto('contact');
  const options = page.locator('#practiceArea option');
  await expect(options).toHaveCount(6);
  await expect(options.nth(1)).toHaveText('Property & Real Estate');
});

test.describe('practice area pages', () => {
  test('cross-link to the other areas', async ({ page }) => {
    await page.goto('practice-areas/civil-matters');
    const nav = page.getByRole('navigation', { name: 'Other areas of practice' });
    await expect(nav.getByRole('link')).toHaveCount(3);

    await nav.getByRole('link').first().click();
    await expect(page).toHaveURL(/\/practice-areas\/[a-z-]+$/);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  });

  test('home offers four direct routes, with two more guides under property', async ({ page }) => {
    await page.goto('');
    await expect(page.locator('main a[href*="/practice-areas/"]')).toHaveCount(4);
    await page.locator('.hero__index-item').first().click();
    const guides = page.getByRole('navigation', { name: 'Property guides' });
    await expect(guides.getByRole('link')).toHaveCount(2);
    for (const slug of ['property-title-search', 'corporate-commercial-advisory']) {
      await guides.locator(`a[href$="/${slug}"]`).click();
      await expect(page).toHaveURL(new RegExp(`/${slug}/?$`));
      await page.goBack();
    }
  });

  test('carry a disclaimer and a route to a consultation', async ({ page }) => {
    await page.goto('practice-areas/real-estate-property');
    await expect(page.getByText(/not legal advice/i).first()).toBeVisible();
    await expect(page.getByRole('main').getByRole('link', { name: 'Contact details' })).toHaveAttribute('href', /\/contact$/);
  });
});
