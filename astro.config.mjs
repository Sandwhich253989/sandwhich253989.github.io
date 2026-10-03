// @ts-check
import { defineConfig } from 'astro/config';
import { readFileSync } from 'node:fs';
import mdx from '@astrojs/mdx';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';
import expressiveCode from 'astro-expressive-code';
import { pluginCollapsibleSections } from '@expressive-code/plugin-collapsible-sections';
import { pluginLineNumbers } from '@expressive-code/plugin-line-numbers';
import { ui } from './src/config/site.ts';

const vividTheme = JSON.parse(readFileSync(new URL('./src/styles/code-theme-vivid.json', import.meta.url), 'utf8'));

const codeTheme = {
  name: 'portfolio', type: 'dark',
  colors: {
    'editor.background': '#1a1b1f', 'editor.foreground': '#e7e7ee',
    'terminal.background': '#1a1b1f', 'terminal.foreground': '#e7e7ee',
    'editorLineNumber.foreground': '#a8abbc',
  },
  tokenColors: [
    { scope: ['comment', 'punctuation.definition.comment'], settings: { foreground: '#a8abbc' } },
    { scope: ['keyword', 'storage', 'entity.name.tag'], settings: { foreground: '#c4b5fd' } },
    { scope: ['string', 'entity.name.type'], settings: { foreground: '#5eead4' } },
    { scope: ['entity.name.function', 'support.function'], settings: { foreground: '#a5b4fc' } },
    { scope: ['constant', 'variable', 'support', 'entity.other.attribute-name'], settings: { foreground: '#c7d2fe' } },
    { scope: ['invalid', 'markup.deleted'], settings: { foreground: '#fda4af' } },
    { scope: ['markup.inserted'], settings: { foreground: '#5eead4' } },
  ],
};

export default defineConfig({
  site: "https://sandwhich253989.github.io",
  integrations: [expressiveCode({
    themes: [ui.postAccent.codeTokens === 'vivid' ? vividTheme : codeTheme], minSyntaxHighlightingColorContrast: 4.5,
    plugins: [pluginCollapsibleSections(), pluginLineNumbers(), {
      name: 'portfolio-terminal-dots',
      baseStyles: readFileSync(new URL('./src/styles/terminal-dots.css', import.meta.url), 'utf8'),
    }, {
      name: 'portfolio-frame-titles',
      hooks: { preprocessMetadata: ({ codeBlock }) => {
        if (!codeBlock.metaOptions.getString('title')) codeBlock.props.title = codeBlock.language || 'Code';
        if (!codeBlock.metaOptions.getString('frame')) {
          codeBlock.props.frame = /^(bash|sh|shell|powershell|ps1|console|shellsession)$/.test(codeBlock.language) ? 'terminal' : 'code';
        }
      } },
    }],
    defaultProps: { showLineNumbers: false, collapseStyle: 'collapsible-auto', wrap: true },
    frames: { extractFileNameFromCode: false, removeCommentsWhenCopyingTerminalFrames: false },
    styleOverrides: {
      borderRadius: 'var(--radius)', borderColor: 'var(--color-border)',
      codeFontFamily: 'var(--font-mono)', codeFontSize: '0.875rem', codeLineHeight: '1.65',
      frames: {
        shadowColor: 'transparent', editorBackground: '#1a1b1f', terminalBackground: '#1a1b1f',
        editorTabBarBackground: '#29292f', editorActiveTabBackground: '#1a1b1f',
        editorActiveTabForeground: '#e7e7ee', terminalTitlebarBackground: '#29292f',
        terminalTitlebarForeground: '#e7e7ee', inlineButtonForeground: '#e7e7ee',
        inlineButtonBorder: '#a8abbc', tooltipSuccessBackground: '#29292f', tooltipSuccessForeground: '#5eead4',
      },
      textMarkers: { markBackground: '#5367e92e', insBackground: '#2dd4bf24', delBackground: '#fb718524' },
    },
  }), mdx(), react()],
  vite: { plugins: [tailwindcss()] },
});
