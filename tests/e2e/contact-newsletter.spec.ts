import { expect, test } from '../../src/fixtures';

// Only the validation is covered: valid submissions would send messages to the shop's operators.
test('contact form requires name, email and enquiry', async ({ page }) => {
  await page.goto('/contactus');
  await page.getByRole('button', { name: 'Submit' }).click();

  await expect(page.locator('.field-validation-error')).toHaveText([
    'Enter your name',
    'Enter email',
    'Enter enquiry',
  ]);
});

test('newsletter rejects a malformed email', async ({ page }) => {
  await page.goto('/');
  await page.locator('#newsletter-email').fill('not-an-email');
  await page.getByRole('button', { name: 'Subscribe' }).click();

  await expect(page.locator('#newsletter-result-block')).toHaveText('Enter valid email');
});
