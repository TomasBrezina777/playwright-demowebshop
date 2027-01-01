import { buildCustomer } from '../../src/data/customer';
import { expect, test } from '../../src/fixtures';

test.describe('Registration', () => {
  test.beforeEach(async ({ registerPage }) => {
    await registerPage.goto();
  });

  test(
    'new customer is registered and signed in',
    { tag: '@smoke' },
    async ({ registerPage, header }) => {
      const customer = buildCustomer();
      await registerPage.fillForm(customer);
      await registerPage.submit();

      await expect(registerPage.result).toHaveText('Your registration completed');
      await expect(header.accountLink).toHaveText(customer.email);
    },
  );

  test('all mandatory fields are required', async ({ registerPage }) => {
    await registerPage.submit();

    await expect(registerPage.fieldErrors).toHaveText([
      'First name is required.',
      'Last name is required.',
      'Email is required.',
      'Password is required.',
      'Password is required.',
    ]);
  });

  const invalidInputs = [
    {
      title: 'malformed email',
      customer: buildCustomer({ email: 'not-an-email' }),
      error: 'Wrong email',
    },
    {
      title: 'password shorter than 6 characters',
      customer: buildCustomer({ password: 'abc12' }),
      error: 'The password should have at least 6 characters.',
    },
    {
      title: 'mismatched password confirmation',
      customer: buildCustomer(),
      confirmPassword: 'something-else',
      error: 'The password and confirmation password do not match.',
    },
  ];
  for (const { title, customer, confirmPassword, error } of invalidInputs) {
    test(`rejects ${title}`, async ({ registerPage }) => {
      await registerPage.fillForm(customer, confirmPassword);
      await registerPage.submit();

      await expect(registerPage.fieldErrors).toHaveText([error]);
    });
  }

  test('rejects an email that is already registered', async ({ api, registerPage }) => {
    const existing = buildCustomer();
    await api.register(existing);

    await registerPage.fillForm(buildCustomer({ email: existing.email }));
    await registerPage.submit();

    await expect(registerPage.summaryError).toContainText('The specified email already exists');
  });
});
