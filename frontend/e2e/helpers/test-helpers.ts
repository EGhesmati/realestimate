import { expect, Page, APIRequestContext } from '@playwright/test';

export const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5202/api';

export const ADMIN_CREDENTIALS = {
  email: process.env.E2E_ADMIN_EMAIL || 'admin@realestate.local',
  password: process.env.E2E_ADMIN_PASSWORD || 'Admin123!',
};

export interface TestUser {
  name: string;
  surname: string;
  email: string;
  phone: string;
  password: string;
}

export function createUniqueUser(prefix = 'e2e'): TestUser {
  const suffix = `${Date.now()}${Math.floor(Math.random() * 1000)}`;
  return {
    name: 'Test',
    surname: 'Kullanici',
    email: `${prefix}.${suffix}@example.com`,
    phone: `0555${suffix.slice(-7)}`,
    password: 'E2ePassword123!',
  };
}

export async function loginViaUi(page: Page, email: string, password: string) {
  await page.goto('/login');
  await page.locator('#emailOrUsername').fill(email);
  await page.locator('#password').fill(password);
  await page.getByRole('button', { name: 'Giriş Yap', exact: true }).click();
}

export async function registerViaUi(page: Page, user: TestUser) {
  await page.goto('/register');
  await page.locator('#reg-name').fill(user.name);
  await page.locator('#reg-surname').fill(user.surname);
  await page.locator('#reg-email').fill(user.email);
  await page.locator('#reg-phone').fill(user.phone);
  await page.locator('#reg-password').fill(user.password);
  await page.locator('#reg-confirm').fill(user.password);
  await page.locator('input[type="checkbox"]').check();
  await page.getByRole('button', { name: 'Kayıt Ol', exact: true }).click();
  await expect(page).toHaveURL(/\/panel/, { timeout: 20_000 });
}

export async function getAuthToken(
  request: APIRequestContext,
  emailOrUsername: string,
  password: string
): Promise<string> {
  const res = await request.post(`${API_URL}/auth/login`, {
    data: { emailOrUsername, password },
  });
  expect(res.ok(), `API login failed for ${emailOrUsername}: ${res.status()}`).toBeTruthy();
  const body = await res.json();
  return body.token || body.accessToken;
}

export async function deleteListingByTitle(
  request: APIRequestContext,
  token: string,
  title: string
): Promise<void> {
  const listRes = await request.get(`${API_URL}/listing/my-listings?page=1&pageSize=50`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!listRes.ok()) return;
  const data = await listRes.json();
  const listings = data.listings || data.data || [];
  for (const item of listings) {
    if (item.title === title) {
      await request.delete(`${API_URL}/listing/${item.id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
    }
  }
}
