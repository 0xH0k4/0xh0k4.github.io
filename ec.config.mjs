// @ts-check
import { defineEcConfig } from 'astro-expressive-code';
import { pluginLineNumbers } from '@expressive-code/plugin-line-numbers';
import { pluginCollapsibleSections } from '@expressive-code/plugin-collapsible-sections';
import yara from './src/lib/yara-grammar.mjs';

export default defineEcConfig({
  themes: ['vitesse-black', 'vitesse-light'],
  themeCssSelector: (theme) => `[data-theme='${theme.type}']`,
  useDarkModeMediaQuery: false,
  plugins: [pluginLineNumbers(), pluginCollapsibleSections()],
  defaultProps: {
    showLineNumbers: false,
    wrap: false,
    overridesByLang: {
      'asm,c,cpp,rust,go,python,java,csharp,js,ts,javascript,typescript,php,ruby,yara,kotlin,swift,zig':
        { showLineNumbers: true },
    },
  },
  shiki: {
    langs: [yara],
    langAlias: { nasm: 'asm', x86asm: 'asm', masm: 'asm', yar: 'yara', sigma: 'yaml', ps: 'powershell' },
  },
  styleOverrides: {
    borderRadius: '12px',
    codeFontFamily: "'JetBrains Mono Variable', ui-monospace, SFMono-Regular, Menlo, monospace",
    codeFontSize: '0.84rem',
    codeLineHeight: '1.7',
    codePaddingBlock: '1rem',
    codePaddingInline: '1.15rem',
    uiFontFamily: "'Inter Variable', ui-sans-serif, system-ui, sans-serif",
    uiFontSize: '0.8rem',
    frames: {
      shadowColor: 'transparent',
      frameBoxShadowCssValue: 'none',
    },
  },
});
