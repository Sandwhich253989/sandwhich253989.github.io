export const siteIdentity = {
  name: 'Sandwhich253989',
  description: 'Security articles and machine writeups by Sandwhich253989, sharing methods and lessons learned.',
} as const;

interface UiConfig {
  postAccent: { headings: boolean; codeTokens: 'vivid' | 'base' };
  scrollbar: { enabled: boolean; variant: 'aurora' | 'minimal' };
}

export const ui: UiConfig = {
  postAccent: { headings: false, codeTokens: 'vivid' },
  scrollbar: { enabled: false, variant: 'aurora' },
};
