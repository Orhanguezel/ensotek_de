import { Poppins, Prompt } from 'next/font/google';

const body = Poppins({
  subsets: ['latin', 'latin-ext'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
  variable: '--font-body',
});

const heading = Prompt({
  subsets: ['latin', 'latin-ext'],
  weight: ['500', '600', '700'],
  display: 'swap',
  variable: '--font-heading',
});

export const fontVariables = `${body.variable} ${heading.variable}`;
