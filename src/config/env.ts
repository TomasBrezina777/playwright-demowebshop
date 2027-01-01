/** Runtime configuration. Everything here can be overridden with an environment variable. */
export const env = {
  baseURL: process.env.BASE_URL ?? 'https://demowebshop.tricentis.com',
  isCI: Boolean(process.env.CI),
} as const;
