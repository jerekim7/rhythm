import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=(p)=>readFileSync(new URL('../'+p,import.meta.url));
const manifest=JSON.parse(read('src/app/manifest.webmanifest'));
test('manifest launches workspace on the current origin, with stable identity and correct scope',()=>{
  assert.equal(manifest.name,'Rhythm');
  assert.equal(manifest.short_name,'Rhythm');
  assert.equal(manifest.start_url,'/app');
  assert.equal(manifest.id,'/app');
  assert.equal(manifest.scope,'/');
  assert.equal(manifest.display,'standalone');
  assert.equal(manifest.theme_color,'#101727');
  assert.equal(manifest.background_color,'#F5F3EE');
});
test('all declared PNG icons exist with the correct actual dimensions and separate maskable purpose',()=>{
  assert.deepEqual(manifest.icons.map(i=>[i.sizes,i.purpose]),[['192x192','any'],['512x512','any'],['512x512','maskable']]);
  function pngSize(path,expected){
    const png=read(path);
    assert.equal(png.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
    assert.equal(png.readUInt32BE(16),expected);
    assert.equal(png.readUInt32BE(20),expected);
  }
  for(const icon of manifest.icons){
    assert.equal(icon.type,'image/png');
    pngSize('public'+icon.src,Number(icon.sizes.split('x')[0]));
  }
  pngSize('src/app/apple-icon.png',180);
  const ico=read('src/app/favicon.ico');
  assert.equal(ico.readUInt16LE(2),1);
  assert.equal(ico[6],32);
  assert.equal(ico[7],32);
});
test('install assets preserve the approved mark and palette',()=>{
  const mark=read('src/components/rhythm-mark.tsx').toString().match(/<path d="([^"]+)"/)[1];
  for(const path of ['src/app/icon.svg','public/icons/rhythm-maskable.svg']){
    const svg=read(path).toString();
    assert.ok(svg.includes(mark));
    assert.match(svg,path==='src/app/icon.svg'?/#1C2751/:/#101727/);
    assert.match(svg,/#B09B79/);
  }
});
test('installation is optional settings-only guidance, not a forced browser prompt',()=>{
  const workspace=read('src/components/workspace.tsx').toString();
  const help=read('src/components/install-help.tsx').toString();
  assert.match(workspace,/modal==="settings".*<InstallHelp\/>/s);
  assert.match(help,/<details className="install-help">/);
  assert.match(help,/iPhone · Safari/);
  assert.match(help,/Android · Chrome/);
  assert.match(help,/internet connection/);
  assert.doesNotMatch(help,/beforeinstallprompt|serviceWorker|Notification\.requestPermission/);
  assert.doesNotMatch(read('src/app/page.tsx').toString(),/InstallHelp/);
});
test('Home Screen master contains only the full-bleed background and larger borderless mark',()=>{
  const svg=read('public/icons/rhythm-maskable.svg').toString();
  assert.equal((svg.match(/<rect\b/g)||[]).length,1);
  assert.match(svg,/translate\(58 124\) scale\(16\.5\)/);
  assert.doesNotMatch(svg,/stroke-opacity|\brx=/);
  assert.match(svg,/<rect width="512" height="512" fill="#101727"\/>/);
  assert.match(svg,/stroke="#B09B79"/);
  assert.match(read('src/app/globals.css').toString(),/html\.dark\{--paper:#101727/);
  assert.deepEqual(read('public/icons/rhythm-512.png'),read('public/icons/rhythm-maskable-512.png'));
});
