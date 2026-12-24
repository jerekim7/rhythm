import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {workspaceReturnUrl,isAuthReturn,legacyAuthReturnPath} from '../src/lib/access.ts';
test('OAuth return always uses the initiating origin fixed workspace path',()=>{
  assert.equal(workspaceReturnUrl('https://workinrhythm.online'),'https://workinrhythm.online/app');
  assert.equal(workspaceReturnUrl('https://rhythm-preview.example.test'),'https://rhythm-preview.example.test/app');
});
test('landing does not forward ordinary search or hash navigation',()=>{
  assert.equal(legacyAuthReturnPath('?next=https://example.test','#features'),null);
  assert.equal(legacyAuthReturnPath('',''),null);
});
test('legacy implicit callback forwards recognized synthetic fields only as same-origin hash',()=>{
  const hash='#access_token=fake-access&refresh_token=fake-refresh&expires_in=3600&token_type=bearer&next=https://example.test';
  const result=legacyAuthReturnPath('?redirect=https://example.test',hash);
  assert.equal(result,'/app#access_token=fake-access&refresh_token=fake-refresh&expires_in=3600&token_type=bearer');
});
test('errors and incomplete or unsupported callbacks become safe generic sign-in error',()=>{
  for(const [query,hash] of [['?error=access_denied&error_description=private',''],['','#access_token=incomplete'],['?code=unsupported',''],['?access_token=bad&refresh_token=bad','']]){
    assert.equal(isAuthReturn(query,hash),true);
    assert.equal(legacyAuthReturnPath(query,hash),'/app#error=sign_in_failed');
  }
});
test('workspace metadata excludes private route from indexing; root does not import cloud workspace',()=>{
  const root=readFileSync(new URL('../src/app/page.tsx',import.meta.url),'utf8');
  const workspace=readFileSync(new URL('../src/app/app/page.tsx',import.meta.url),'utf8');
  assert.match(root,/href="\/app"/);
  assert.doesNotMatch(root,/lib\/supabase|components\/workspace|loadCloud/);
  assert.match(workspace,/robots:\{index:false,follow:false\}/);
});
