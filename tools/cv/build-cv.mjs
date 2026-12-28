#!/usr/bin/env node
// Génère les deux CV (français et anglais) dans src/assets/files à partir de
// content.mjs, avec Chrome en mode headless.
//
//   node tools/cv/build-cv.mjs
//
// CHROME_PATH désigne un autre exécutable Chrome si besoin.

import { execFileSync } from 'node:child_process';
import {
  existsSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { en, fr } from './content.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '../..');

const chrome = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  '/usr/bin/google-chrome',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
].find((path) => path && existsSync(path));

if (!chrome) throw new Error('Chrome introuvable : renseignez CHROME_PATH.');

const base64 = (file) => readFileSync(join(here, file)).toString('base64');

const fontFace = (family, file, weight) =>
  `@font-face{font-family:'${family}';font-weight:${weight};src:url(data:font/woff2;base64,${base64(`fonts/${file}`)}) format('woff2')}`;

const fonts = [
  ...[400, 500, 600, 700].map((w) =>
    fontFace('Inter', `inter-latin-${w}-normal.woff2`, w),
  ),
  fontFace('Space Grotesk', 'space-grotesk-latin-700-normal.woff2', 700),
].join('');

// Les icônes sont celles du portfolio.
const icons = readFileSync(join(root, 'src/app/shared/data/icons.ts'), 'utf8');
const icon = (name) => {
  const match = icons.match(new RegExp(`\\n  '?${name}'?: \\{([^}]*)\\}`));
  const d = match?.[1].match(/d: '([^']+)'/)?.[1];
  if (!d) throw new Error(`Icône inconnue : ${name}`);
  const paint = match[1].includes('filled: true')
    ? 'fill="currentColor"'
    : 'fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"';
  return `<svg viewBox="0 0 24 24" ${paint}><path d="${d}"/></svg>`;
};

const bold = (text) => text.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
const map = (list, render) => list.map(render).join('');
const tags = (list) =>
  `<ul class="tags">${map(list, (t) => `<li>${t}</li>`)}</ul>`;
const side = (title) => `<h3>${title}</h3>`;
const title = (name, text) =>
  `<h2><span class="badge">${icon(name)}</span>${text}</h2>`;
const footer = (text) =>
  `<footer><p>${text}</p><a href="https://portfolio-brice.web.app/">portfolio-brice.web.app</a></footer>`;

function job(j) {
  return `<article class="job${j.current ? ' current' : ''}">
    <header><h4>${j.title}</h4><span class="period">${j.period}</span></header>
    <p class="company">${j.company} · client <em>${j.client}</em></p>
    <p>${bold(j.intro)}</p>
    ${j.missions ? `<div class="missions">${map(j.missions, ([name, when, text]) => `<p><strong>${name}</strong> <span>— ${when}</span><br>${bold(text)}</p>`)}</div>` : ''}
    <ul class="bullets">${map(j.bullets, (b) => `<li>${bold(b)}</li>`)}</ul>
    ${j.tags ? tags(j.tags) : ''}
  </article>`;
}

function page1(cv) {
  return `<section class="page first">
  <aside>
    <img class="photo" src="data:image/webp;base64,${base64('photo.webp')}" alt="">
    <h1>Brice<br><span>Lecomte</span></h1>
    <p class="role">${cv.role}</p><p class="stack">ANGULAR · JAVA</p>
    ${side(cv.h.contact)}
    <ul class="contact">${map(cv.contact, ([name, label, href]) => `<li>${icon(name)}${href ? `<a href="${href}">${label}</a>` : label}</li>`)}</ul>
    ${side(cv.h.education)}
    <ul class="timeline">${map(cv.education, ([year, name, school]) => `<li><span class="year">${year}</span><strong>${name}</strong><small>${school}</small></li>`)}</ul>
    ${side(cv.h.languages)}
    <dl>${map(cv.languages, ([name, levels]) => `<dt>${name}</dt><dd>${levels.join('<br>')}</dd>`)}</dl>
    <p class="abroad">${bold(cv.abroad)}</p>
    ${side(cv.h.interests)}${tags(cv.interests)}
    <p class="number">1 / 2 — ${cv.pages[0]}</p>
  </aside>
  <main>
    ${title('user', cv.h.profile)}<p class="intro">${bold(cv.profile)}</p>
    <ul class="stats">${map(cv.stats, ([name, value, label]) => `<li><span class="badge">${icon(name)}</span><strong>${value}</strong><small>${label}</small></li>`)}</ul>
    ${title('briefcase', cv.h.experience)}${map(cv.jobs, job)}
    ${footer(cv.footers[0])}
  </main>
</section>`;
}

function page2(cv) {
  return `<section class="page second">
  <aside>
    <p class="name">BRICE LECOMTE</p>
    ${map(cv.skills, ([group, list]) => `${side(group)}<ul class="skills">${map(list, ([name, level]) => `<li><span>${name}</span><small>${level}</small><i><b style="width:${level}%"></b></i></li>`)}</ul>`)}
    ${side(cv.toolsTitle)}${tags(cv.tools)}
    ${side(cv.h.strengths)}
    <ul class="timeline">${map(cv.strengths, ([name, text]) => `<li><strong>${name}</strong><small>${text}</small></li>`)}</ul>
    <p class="number">2 / 2 — ${cv.pages[1]}</p>
  </aside>
  <main>
    ${title('code', cv.h.projects)}<p class="intro">${cv.projectsIntro}</p>
    ${map(
      cv.projects,
      ([name, years, url, text, stack]) => `<article class="project">
      <header><h4><a href="${url}">${name}</a> <span>${years}</span></h4><span class="online">${cv.online}</span></header>
      <p>${bold(text)}</p>${tags(stack)}</article>`,
    )}
    ${title('target', cv.h.services)}
    <ul class="grid">${map(cv.services, ([name, text]) => `<li><strong>${name}</strong>${text}</li>`)}</ul>
    ${title('shield', cv.h.values)}
    <ul class="grid">${map(cv.values, ([name, text]) => `<li><strong>${name}</strong>${text}</li>`)}</ul>
    ${footer(cv.footers[1])}
  </main>
</section>`;
}

const html = (cv) =>
  `<!doctype html><html lang="${cv.lang}"><head><meta charset="utf-8"><title>${cv.title}</title>
<style>${fonts}${readFileSync(join(here, 'cv.css'), 'utf8')}</style></head>
<body>${page1(cv)}${page2(cv)}</body></html>`;

const work = mkdtempSync(join(tmpdir(), 'cv-'));
try {
  for (const cv of [fr, en]) {
    const source = join(work, `${cv.lang}.html`);
    writeFileSync(source, html(cv));
    execFileSync(
      chrome,
      [
        '--headless',
        '--disable-gpu',
        ...(process.getuid?.() === 0 ? ['--no-sandbox'] : []),
        '--no-pdf-header-footer',
        `--print-to-pdf=${join(root, 'src/assets/files', cv.file)}`,
        pathToFileURL(source).href,
      ],
      { stdio: 'ignore' },
    );
    console.log(`✓ ${cv.file}`);
  }
} finally {
  rmSync(work, { recursive: true, force: true });
}
