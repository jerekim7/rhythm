import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {normalizeAppearance,isDarkAppearance} from '../src/lib/appearance.ts';
test('public theme accepts explicit choices and otherwise follows system',()=>{
  assert.equal(normalizeAppearance('invalid'),'system');
  assert.equal(normalizeAppearance(null),'system');
  assert.equal(normalizeAppearance('light'),'light');
  assert.equal(normalizeAppearance('dark'),'dark');
  assert.equal(isDarkAppearance('system',true),true);
  assert.equal(isDarkAppearance('system',false),false);
  assert.equal(isDarkAppearance('light',true),false);
  assert.equal(isDarkAppearance('dark',false),true);
});
test('landing includes the approved CTA, hero, workflow and canonical domain',()=>{
  const page=readFileSync(new URL('../src/app/page.tsx',import.meta.url),'utf8');
  assert.match(page,/Work in <span>rhythm\.<\/span>/);
  assert.match(page,/Open workspace/);
  for(const stage of ['Backlog','Ready','In Progress','Done'])assert.ok(page.includes(stage));
  assert.match(page,/canonical:"\/"/);
  assert.doesNotMatch(page,/lib\/supabase|components\/workspace|loadCloud/);
});
test('sitemap contains only the production landing page and routes retain noindex',()=>{
  const sitemap=readFileSync(new URL('../src/app/sitemap.ts',import.meta.url),'utf8');
  assert.match(sitemap,/VERCEL_ENV==="production"/);
  assert.match(sitemap,/https:\/\/workinrhythm\.online\//);
  assert.doesNotMatch(sitemap,/\.online\/app/);
});
