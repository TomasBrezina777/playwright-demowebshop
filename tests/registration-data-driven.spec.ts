import { faker } from '@faker-js/faker';
import { test, expect } from './fixtures';
import { RegisterPage } from './pages/RegisterPage';

type RegistrationCase = {
  id: string;
  description: string;
  buildData: (ctx: { duplicateEmail: string }) => {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    confirmPassword?: string;
  };
  expectSuccess: boolean;
  errorMatcher?: RegExp;
};

/**
 * Data-driven registration: one describe, scenarios driven by a case array.
 * Duplicate-email case needs a known existing account → created once in beforeAll (serial).
 */
test.describe.serial('Registration @data-driven', () => {
  let duplicateEmail: string;

  test.beforeAll(async ({ browser }) => {
    duplicateEmail = `dup.${Date.now()}@fixture.test`;
    const context = await browser.newContext({
      baseURL: 'https://demowebshop.tricentis.com/',
    });
    const page = await context.newPage();
    const registerPage = new RegisterPage(page);
    await registerPage.goto();
    await registerPage.fillForm({
      firstName: 'Existing',
      lastName: 'User',
      email: duplicateEmail,
      password: 'ExistingUser123!',
    });
    await registerPage.submit();
    await page.waitForURL(/registerresult|customer\/info/i, { timeout: 60_000 });
    await context.close();
  });

  const cases: RegistrationCase[] = [
    {
      id: 'valid',
      description: 'valid unique email and strong password',
      expectSuccess: true,
      buildData: () => ({
        firstName: faker.person.firstName(),
        lastName: faker.person.lastName(),
        email: `valid.${faker.string.uuid()}@data-driven.test`,
        password: 'ValidPass123!',
      }),
    },
    {
      id: 'short-password',
      description: 'password below minimum length',
      expectSuccess: false,
      errorMatcher: /password|6|characters|least/i,
      buildData: () => ({
        firstName: 'Short',
        lastName: 'Pw',
        email: `shortpw.${faker.string.uuid()}@data-driven.test`,
        password: '1',
        confirmPassword: '1',
      }),
    },
    {
      id: 'duplicate-email',
      description: 'email already registered',
      expectSuccess: false,
      errorMatcher: /already|exist|registered|taken|duplicate/i,
      buildData: (ctx) => ({
        firstName: 'Dup',
        lastName: 'Try',
        email: ctx.duplicateEmail,
        password: 'AnotherTry123!',
      }),
    },
  ];

  for (const scenario of cases) {
    test(`${scenario.id}: ${scenario.description}`, async ({ page }) => {
      const registerPage = new RegisterPage(page);
      await registerPage.goto();
      const data = scenario.buildData({ duplicateEmail });
      await registerPage.fillForm(data);
      await registerPage.submit();

      if (scenario.expectSuccess) {
        await registerPage.expectRegistrationSuccess();
      } else {
        await expect(scenario.errorMatcher).toBeDefined();
        await registerPage.expectValidationError(scenario.errorMatcher!);
      }
    });
  }
});
