import type { Config } from 'tailwindcss';
const config: Config = { content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'], theme: { extend: { colors: { brand: { red:'#B5121B', deep:'#8F000C', burgundy:'#5C0710', accent:'#E32636', ink:'#111111', charcoal:'#1C1C1C', paper:'#F8F5F3' } }, fontFamily: { display:['Arial Narrow','Impact','sans-serif'], sans:['Arial','Helvetica','sans-serif'] }, boxShadow: { soft:'0 12px 40px rgba(17,17,17,.08)' } } }, plugins: [] };
export default config;
