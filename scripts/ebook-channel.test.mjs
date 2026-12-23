// node --test scripts/ebook-channel.test.mjs
// The reader's own utm_* tags must reach the sign-up page unchanged from a book page and the shelf.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const read = (path) => fs.readFileSync(new URL(path, import.meta.url), 'utf8');
const ALL = 'utm_source=xhs&utm_medium=social&utm_campaign=dec&utm_content=hero&utm_term=fde';
const storage = (data = {}) => ({ getItem: (k) => data[k] ?? null, setItem: (k, v) => { data[k] = v; }, data });

function openBook(search, { session = {}, local = {}, cookie = '' } = {}) {
  const pdf = { attrs: {}, removeAttribute() {}, setAttribute(k, v) { this.attrs[k] = v; }, addEventListener() {} };
  const listeners = {};
  const events = [];
  const styles = [];
  const sessionStorage = storage(session);
  const document = {
    currentScript: { getAttribute: () => 'fde-tech-handbook' },
    documentElement: { lang: 'zh-CN' },
    head: { appendChild: (el) => styles.push(el.textContent || '') },
    cookie,
    readyState: 'complete',
    createElement: () => ({}),
    querySelector: () => null,
    querySelectorAll: (selector) => (selector.includes('.pdf') ? [pdf] : []),
    addEventListener: (name, run) => { listeners[name] = run; }
  };
  const window = { gtag: (...args) => events.push(args) };
  vm.runInNewContext(read('../gate/register-gate.js'), {
    document, window, URLSearchParams, Date, JSON, atob, addEventListener() {}, sessionStorage, localStorage: storage(local),
    location: { hostname: 'jracademy.ai', pathname: '/ebooks/fde-tech-handbook', search, hash: '' }
  });
  const link = (href, inFaq) => ({
    protocol: new URL(href).protocol, hostname: new URL(href).hostname, pathname: new URL(href).pathname,
    closest(selector) { return selector === '.jr-faq' ? (inFaq ? {} : null) : this; }
  });
  return {
    styles: styles.join(''),
    signUp: new URL(pdf.attrs.href || '/', 'https://jracademy.ai').searchParams,
    saved: sessionStorage.data.jr_ebook_utm,
    click: (href, inFaq) => { events.length = 0; listeners.click({ target: link(href, inFaq) }); return events[0]; }
  };
}
const SIGNED_IN = `token=x.${btoa(JSON.stringify({ exp: 4102444800 }))}.x`;
const tags = (params) => [...params].filter(([k]) => k.startsWith('utm_')).map(([k, v]) => `${k}=${v}`).join('&');

test('a book page passes all five tags, uncut', () => {
  assert.equal(tags(openBook(`?${ALL}`).signUp), ALL);
  const long = 'c'.repeat(100);
  assert.equal(tags(openBook(`?utm_campaign=${long}`).signUp), `utm_campaign=${long}`);
  assert.equal(tags(openBook('').signUp), '');
});

test('a book page falls back to this tab, then to the last day on the main site', () => {
  assert.equal(tags(openBook('', { session: { jr_ebook_utm: ALL } }).signUp), ALL);
  assert.equal(tags(openBook('?utm_campaign=new', { session: { jr_ebook_utm: ALL } }).signUp), 'utm_campaign=new');
  const visit = (timestamp) => ({ jr_attribution: JSON.stringify({ utmSource: 'google', utmMedium: 'cpc', timestamp }) });
  const recent = openBook('', { local: visit(new Date().toISOString()) });
  assert.equal(tags(recent.signUp), 'utm_source=google&utm_medium=cpc');
  assert.equal(recent.saved, 'utm_source=google&utm_medium=cpc');
  assert.equal(tags(openBook('', { local: visit('2020-01-01T00:00:00Z') }).signUp), '');
});

test('links to the main site are counted with the book and the target page', () => {
  const book = openBook('');
  assert.deepEqual({ ...book.click('https://jracademy.ai/learn/ai-content', true)[2] }, {
    book: 'fde-tech-handbook', target: '/learn/ai-content', placement: 'faq', send_to: 'jr_sites'
  });
  for (const href of ['https://openai.com/careers/', 'https://jracademy.ai/user/sign-up', 'https://jracademy.ai/ebooks/x/a.pdf'])
    assert.equal(book.click(href, true), undefined);
});

test('the shelf passes all five tags, uncut', () => {
  const html = read('../index.html');
  const code = html.slice(html.indexOf('const channel = new URLSearchParams();'), html.indexOf("for (const link of document.querySelectorAll('.book-pdf[data-member-pdf]'))"));
  const shelf = (search, session = {}) => vm.runInNewContext(`(() => { ${code}; return signUpHref('/user/sign-up?entry=x'); })()`, {
    URLSearchParams, location: { search }, sessionStorage: storage(session)
  });
  assert.equal(shelf(`?${ALL}`), `/user/sign-up?entry=x&${ALL}`);
  assert.equal(shelf('?utm_campaign=dec'), '/user/sign-up?entry=x&utm_campaign=dec');
  assert.equal(shelf('', { jr_ebook_utm: ALL }), `/user/sign-up?entry=x&${ALL}`);
  assert.equal(shelf(''), '/user/sign-up?entry=x');
});

test('signed-in readers get the question page styles and the link events too', () => {
  const book = openBook('', { cookie: SIGNED_IN });
  assert.match(book.styles, /\.jr-faq a\{/);
  assert.doesNotMatch(book.styles, /jr-gated/);
  assert.equal(book.click('https://jracademy.ai/learn/ai-content', true)[1], 'ebook_link_click');
});
