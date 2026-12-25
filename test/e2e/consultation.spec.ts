import { test, expect } from '@playwright/test';

/**
 * The consultation flow.
 *
 * The site is currently built with no endpoint and no published email address,
 * so the honest outcome is "online submission is not available". These tests
 * assert that outcome and, above all, that no path ever claims an inquiry was
 * delivered when it was not.
 */

const AFFIRMATIVE_DELIVERY = /your (inquiry|enquiry|message|details) (has|have) been (received|sent)|thank you/i;

/**
 * The radio and checkbox inputs are visually hidden and operated through their
 * labels — the standard accessible pattern. Tests click the label, as a pointer
 * user does, rather than forcing a click on a 1px input.
 */
function consentLabel(page: import('@playwright/test').Page) {
  return page.locator('label.checkbox');
}

function contactOption(page: import('@playwright/test').Page, name: string) {
  return page.locator('label.radio').filter({ hasText: name });
}

async function fillValidInquiry(page: import('@playwright/test').Page) {
  await page.getByLabel('Full name').fill('A. Client');
  // By role, because the label "Email" also matches the contact-method radio.
  await page.getByRole('textbox', { name: 'Email', exact: true }).fill('client@example.com');
  await page.getByLabel('What does the matter relate to?').selectOption({ index: 1 });
  await page
    .getByLabel('Brief description of the matter')
    .fill('A contract was breached last month and I need to know where I stand.');

  await consentLabel(page).click();
  await expect(page.getByRole('checkbox')).toBeChecked();
}

test.beforeEach(async ({ page }) => {
  await page.goto('contact');
});

test('both contact values are visible on arrival and can be copied independently', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  for (const [channel, name] of [['phone', 'Copy phone number'], ['mail', 'Copy email address']]) {
    const value = page.locator(`[data-channel="${channel}"] .contact-row__value:visible`);
    await expect(value).toBeInViewport({ ratio: 1 });
    const button = page.getByRole('button', { name });
    await button.click();
    await expect(button).toHaveText('Copied');
    expect(await page.evaluate(() => navigator.clipboard.readText())).toEqual(await value.innerText());
  }
});

test('desktop phone rows stay selectable without dialling, even in a narrow window', async ({ page, isMobile }) => {
  test.skip(isMobile, 'desktop only');
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await expect(page.locator('a[href^="tel:"]:visible')).toHaveCount(0);
    const row = page.locator('main address .contact-row:visible').first();
    await expect(row).toContainText('+91 75037 82318');
    expect(await row.evaluate(el => el.matches('a, button, [role="link"]'))).toBe(false);
    await row.locator('.contact-row__value').click();
    await expect(page.locator('main address a[href^="mailto:"]')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Copy phone number' })).toHaveText('Copy');
  }
});

test('Home offers one consultation action above the fold and explains confirmation', async ({ page }) => {
  await page.goto('');
  const action = page.getByRole('link', { name: 'Book a consultation' });
  await expect(action).toBeInViewport({ ratio: 1 });
  await expect(page.locator('main a.btn')).toHaveCount(1);
  await expect(page.getByText(/appointment.*confirmed separately/i)).toBeVisible();
  await action.click();
  await expect(page).toHaveURL(/\/#consultation$/);
  await expect(page.locator('#consultation h2')).toBeInViewport({ ratio: 1 });
  await expect(page.locator('#fullName')).toBeInViewport({ ratio: 1 });
  await expect(page.locator('#consultation')).toBeFocused();
  await expect(page.getByText(/preferred time is a request/i)).toBeVisible();
  await expect(page.getByLabel('Preferred time to speak')).toBeVisible();
  await page.locator('#consultation [data-submit]').click();
  await expect(page.locator('#fullName')).toBeFocused();
  await expect(page.locator('#fullName-error')).toBeVisible();
});

test('the home form prepares the same unsent draft as Contact', async ({ page }) => {
  await page.goto('');
  const form = page.locator('#consultation form');
  test.skip(!!(await form.getAttribute('data-endpoint')), 'Do not submit a real inquiry');
  await page.route('mailto:**', route => route.abort());
  await fillValidInquiry(page);
  await form.locator('[data-submit]').click();
  await expect(form.locator('[data-result]')).toContainText(/nothing has been sent/i);
  await expect(form.locator('[data-result] a')).toHaveAttribute('href', /^mailto:.*A%20contract/);
  await page.locator('#message').fill('A correction to the first inquiry.');
  await expect(form.locator('[data-result] a')).toHaveCount(0);
});

test('desktop consultation button copies the displayed phone by keyboard and click', async ({ page, context, isMobile }) => {
  test.skip(isMobile, 'desktop only');
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  for (const path of ['practice-areas/civil-matters', 'practice-areas/property-title-search']) {
    await page.goto(path);
    const copy = page.getByRole('button', { name: /Copy phone number/ });
    await expect(copy).toContainText('+91 75037 82318');
    await expect(page.locator('a[href^="tel:"]:visible')).toHaveCount(0);
    if (path.endsWith('property-title-search')) await copy.press('Enter');
    else await copy.click();
    await expect(copy).toHaveText('Copied');
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('+91 75037 82318');
    await expect(copy).toHaveText('+91 75037 82318');
  }
});

test('mobile keeps native calling and separate copy actions', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'phone only');
  await expect(page.locator('main address a[href="tel:+917503782318"]')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Copy phone number' })).toBeVisible();
  await page.goto('');
  await expect(page.locator('main a[href^="tel:"]')).toHaveCount(0);
  await expect(page.locator('footer a[href="tel:+917503782318"]')).toBeVisible();
  await page.goto('practice-areas/property-title-search');
  await expect(page.locator('main a[href="tel:+917503782318"]')).toBeVisible();
  await expect(page.locator('footer a[href="tel:+917503782318"]')).toBeVisible();
  await expect(page.getByRole('button', { name: /Copy phone number/ })).toHaveCount(0);
});

test('copy failure offers manual selection without claiming success', async ({ page }) => {
  await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', { value: undefined }));
  await page.getByRole('button', { name: 'Copy email address' }).click();
  await expect(page.locator('[data-copy-status]')).toContainText('manually');
});

test.describe('validation', () => {
  test('reports every missing field at once, and confirms nothing', async ({ page }) => {
    await page.getByRole('button', { name: /Send Inquiry|Compose Inquiry Email/i }).click();

    const errors = page.locator('[data-error]:not([hidden])');
    await expect(errors).toHaveCount(5);

    const result = page.locator('[data-result]');
    await expect(result).toBeVisible();
    await expect(result).not.toContainText(AFFIRMATIVE_DELIVERY);
  });

  test('associates each error with its field for assistive technology', async ({ page }) => {
    await page.getByRole('button', { name: /Send Inquiry|Compose Inquiry Email/i }).click();

    const name = page.getByLabel('Full name');
    await expect(name).toHaveAttribute('aria-invalid', 'true');

    const describedBy = await name.getAttribute('aria-describedby');
    expect(describedBy).toContain('fullName-error');
    await expect(page.locator('#fullName-error')).toBeVisible();
  });

  test('moves focus to the first field needing attention', async ({ page }) => {
    await page.getByRole('button', { name: /Send Inquiry|Compose Inquiry Email/i }).click();
    await expect(page.getByLabel('Full name')).toBeFocused();
  });

  test('clears an error as soon as the field is corrected', async ({ page }) => {
    await page.getByRole('button', { name: /Send Inquiry|Compose Inquiry Email/i }).click();
    await expect(page.locator('#fullName-error')).toBeVisible();

    await page.getByLabel('Full name').fill('A. Client');
    await expect(page.locator('#fullName-error')).toBeHidden();
  });

  test('rejects a malformed email address', async ({ page }) => {
    await fillValidInquiry(page);
    await page.getByRole('textbox', { name: 'Email', exact: true }).fill('not-an-address');
    await page.getByRole('button', { name: /Send Inquiry|Compose Inquiry Email/i }).click();

    await expect(page.locator('#email-error')).toBeVisible();
  });

  test('asks for a number when the client prefers to be called', async ({ page }) => {
    await fillValidInquiry(page);
    await contactOption(page, 'Phone').click();
    await expect(page.getByRole('radio', { name: 'Phone' })).toBeChecked();

    await page.getByRole('button', { name: /Send Inquiry|Compose Inquiry Email/i }).click();

    await expect(page.locator('#phone-error')).toBeVisible();
  });

  test('requires the consent acknowledgement', async ({ page }) => {
    await fillValidInquiry(page);
    await consentLabel(page).click();
    await expect(page.getByRole('checkbox')).not.toBeChecked();

    await page.getByRole('button', { name: /Send Inquiry|Compose Inquiry Email/i }).click();

    await expect(page.locator('#consent-error')).toBeVisible();
  });

  test('counts characters as the description is written', async ({ page }) => {
    await page.getByLabel('Brief description of the matter').fill('A short note about the matter.');
    await expect(page.locator('[data-counter]')).toContainText('of 3,000 characters');
  });
});

test.describe('submission', () => {
  /** The transport the current build is configured for. */
  async function transport(page: import('@playwright/test').Page) {
    const form = page.locator('form[data-consultation-form]');
    return {
      endpoint: (await form.getAttribute('data-endpoint')) ?? '',
      email: (await form.getAttribute('data-email')) ?? '',
    };
  }

  test('states plainly that online submission is unavailable, rather than pretending', async ({ page }) => {
    const { endpoint, email } = await transport(page);
    test.skip(endpoint !== '' || email !== '', 'a delivery transport is configured');

    await fillValidInquiry(page);
    await page.getByRole('button', { name: /Send Inquiry/i }).click();

    const result = page.locator('[data-result]');
    await expect(result).toContainText(/not available/i);
    await expect(result).not.toContainText(AFFIRMATIVE_DELIVERY);
  });

  test('hands the inquiry to the mail client, and says nothing has been sent yet', async ({ page }) => {
    const { endpoint, email } = await transport(page);
    test.skip(endpoint !== '' || email === '', 'the email fallback is not the active transport');

    // The page asks the browser to open a mailto: URL, which has no handler here.
    await page.route('mailto:**', (route) => route.abort());

    await fillValidInquiry(page);
    await page.getByRole('button', { name: /Compose Inquiry Email/i }).click();

    const result = page.locator('[data-result]');
    await expect(result).toContainText(/nothing has been sent/i);
    await expect(result).not.toContainText(AFFIRMATIVE_DELIVERY);

    const openMail = result.getByRole('link');
    await expect(openMail).toHaveAttribute('href', /^mailto:[^?]+\?/);

    const href = (await openMail.getAttribute('href')) ?? '';
    const query = href.slice(href.indexOf('?') + 1);
    expect(query, 'spaces must be %20; mail clients render "+" literally').not.toContain('+');
    expect(decodeURIComponent(query)).toContain('A. Client');
    expect(decodeURIComponent(query)).toContain('A contract was breached');
    await page.locator('#message').fill('Corrected information about my contract.');
    await expect(result).toBeHidden();
    await expect(openMail).toHaveCount(0);
    await page.getByRole('button', { name: /Compose Inquiry Email/i }).click();
    await expect(openMail).toHaveAttribute('href', /Corrected%20information/);
    await consentLabel(page).click();
    await expect(openMail).toHaveCount(0);
  });

  test('a configured endpoint handles rejection and retry without opening an email app', async ({ page }) => {
    const { endpoint } = await transport(page);
    test.skip(!endpoint, 'requires the endpoint-mode build');
    let attempts = 0;
    await page.route(endpoint, async (route) => {
      expect(route.request().method()).toBe('POST');
      expect(route.request().postDataJSON()).toMatchObject({ email: 'client@example.com', fullName: 'A. Client' });
      await route.fulfill({ status: ++attempts === 1 ? 503 : 202, json: {} });
    });
    await fillValidInquiry(page);
    const send = page.getByRole('button', { name: 'Send Inquiry' });
    await send.click();
    await expect(page.locator('[data-result]')).toContainText('could not be sent');
    await expect(page.locator('#fullName')).toHaveValue('A. Client');
    await send.click();
    await expect(page.locator('[data-result]')).toContainText('Inquiry received');
    await expect(page.locator('[data-result] a')).toHaveCount(0);
    await expect(page.locator('#fullName')).toHaveValue('');
    expect(attempts).toBe(2);
  });

  test('never posts anywhere when no endpoint is configured', async ({ page }) => {
    const { endpoint } = await transport(page);
    test.skip(endpoint !== '', 'an endpoint is configured');

    const posts: string[] = [];
    page.on('request', (request) => {
      if (request.method() === 'POST') posts.push(request.url());
    });
    await page.route('mailto:**', (route) => route.abort());

    await fillValidInquiry(page);
    await page.getByRole('button', { name: /Send Inquiry|Compose Inquiry Email/i }).click();
    await expect(page.locator('[data-result]')).toBeVisible();

    expect(posts).toEqual([]);
  });
});

test.describe('compliance notices', () => {
  test('warns against sending confidential material before the form', async ({ page }) => {
    const notice = page.locator('.disclaimer--form');
    await expect(notice).toBeVisible();
    await expect(notice).toContainText(/do not (send|submit) confidential/i);
    await expect(notice).toContainText(/does not by itself create an advocate-client relationship/i);
  });

  test('asks the client to acknowledge it before sending', async ({ page }) => {
    // The accessible name is what a screen reader announces, and unlike
    // textContent it has its whitespace collapsed.
    await expect(page.getByRole('checkbox')).toHaveAccessibleName(
      /does not create an advocate-client relationship/i,
    );
  });

  test('tells the client not to attach documents yet', async ({ page }) => {
    await expect(page.getByText(/do not attach documents to your first inquiry/i)).toBeVisible();
  });
});
