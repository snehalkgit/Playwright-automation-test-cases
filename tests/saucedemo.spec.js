const { test, expect } = require('@playwright/test');

const BASE_URL = 'https://www.saucedemo.com/';
const USERNAME = 'standard_user';
const PASSWORD = 'secret_sauce';

test.describe('SauceDemo Automation Scenarios', async () => {

  // 🔹 Helper function: Login
  const login = async (page) => {
    await page.goto(BASE_URL);
    await page.fill('#user-name', USERNAME);
    await page.fill('#password', PASSWORD);
    await page.click('#login-button');
    await expect(page).toHaveURL(/inventory.html/);
  };

  // 🔹 1. Login with valid credentials
  test('Login with valid credentials', async ({ page }) => {
    await page.goto(BASE_URL);

    await page.fill('#user-name', USERNAME);
    await page.fill('#password', PASSWORD);
    await page.click('#login-button');

    await expect(page).toHaveURL(/inventory.html/);
    await expect(page.locator('.inventory_list')).toBeVisible();
  });

  // 🔹 2. Login with invalid credentials
  test('Login with invalid credentials', async ({ page }) => {
    await page.goto(BASE_URL);

    await page.fill('#user-name', 'invalid_user');
    await page.fill('#password', 'wrong_password');
    await page.click('#login-button');

    const errorMsg = page.locator('[data-test="error"]');
    await expect(errorMsg).toBeVisible();
    await expect(errorMsg).toContainText(
      'Username and password do not match'
    );
  });

  // 🔹 3. Product listing validation
  test('Product listing validation', async ({ page }) => {
    await login(page);

    const products = page.locator('.inventory_item');
    await expect(products).toHaveCount(6);

    await expect(page.locator('.inventory_item_name').first()).toBeVisible();
    await expect(page.locator('.inventory_item_price').first()).toBeVisible();
  });

  // 🔹 4. Add product(s) to cart
  test('Add product to cart', async ({ page }) => {
    await login(page);

    await page.click('[data-test="add-to-cart-sauce-labs-backpack"]');

    const cartBadge = page.locator('.shopping_cart_badge');
    await expect(cartBadge).toHaveText('1');
  });

  // 🔹 5. Cart content validation
  test('Cart content validation', async ({ page }) => {
    await login(page);

    await page.click('[data-test="add-to-cart-sauce-labs-backpack"]');
    await page.click('.shopping_cart_link');

    const cartItem = page.locator('.inventory_item_name');
    await expect(cartItem).toHaveText('Sauce Labs Backpack');
  });

  // 🔹 6. Checkout flow (Happy path)
  test('Checkout flow - happy path', async ({ page }) => {
    await login(page);

    await page.click('[data-test="add-to-cart-sauce-labs-backpack"]');
    await page.click('.shopping_cart_link');
    await page.click('#checkout');

    await page.fill('#first-name', 'Snehal');
    await page.fill('#last-name', 'kamble');
    await page.fill('#postal-code', '411001');

    await page.click('#continue');
    await page.click('#finish');

    const confirmation = page.locator('.complete-header');
    await expect(confirmation).toHaveText('Thank you for your order!');
  });

  // 🔹 7. Logout
  test('Logout from application', async ({ page }) => {
    await login(page);

    await page.click('#react-burger-menu-btn');
    await page.click('#logout_sidebar_link');

    await expect(page).toHaveURL(BASE_URL);
  });

});
