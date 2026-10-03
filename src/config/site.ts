export const siteIdentity = {
  name: 'Portfolio',
  description: 'Technical writing and machine writeups, organized for careful reading.',
} as const;

interface UiConfig {
  postAccent: { headings: boolean; codeTokens: 'vivid' | 'base' };
}

export const ui: UiConfig = {
  postAccent: { headings: true, codeTokens: 'vivid' },
};
