import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {normalizeAppearance,isDarkAppearance,nextAppearance} from '../src/lib/appearance.ts';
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
  const workflow=readFileSync(new URL('../src/components/landing-workflow.tsx',import.meta.url),'utf8');
  for(const stage of ['Backlog','Ready','In Progress','Done'])assert.ok(workflow.includes(stage));
  assert.match(page,/<LandingWorkflow\/>/);
  assert.match(workflow,/aria-pressed/);
  assert.match(workflow,/aria-live="polite"/);
  assert.match(page,/canonical:"\/"/);
  assert.doesNotMatch(page,/lib\/supabase|components\/workspace|loadCloud/);
});
test('sitemap contains only the production landing page and routes retain noindex',()=>{
  const sitemap=readFileSync(new URL('../src/app/sitemap.ts',import.meta.url),'utf8');
  assert.match(sitemap,/VERCEL_ENV==="production"/);
  assert.match(sitemap,/https:\/\/workinrhythm\.online\//);
  assert.doesNotMatch(sitemap,/\.online\/app/);
});

test('icon theme control cycles through each mode and back to system',()=>{
  assert.equal(nextAppearance('system'),'light');
  assert.equal(nextAppearance('light'),'dark');
  assert.equal(nextAppearance('dark'),'system');
  const theme=readFileSync(new URL('../src/components/landing-theme.tsx',import.meta.url),'utf8');
  assert.match(theme,/aria-label/);
  assert.match(theme,/savePublicAppearance\(next\)/);
  assert.doesNotMatch(theme,/<select/);
});

test('landing navigation is in-page and footer no longer advertises open source',()=>{
  const page=readFileSync(new URL('../src/app/page.tsx',import.meta.url),'utf8');
  const nav=readFileSync(new URL('../src/components/landing-nav.tsx',import.meta.url),'utf8');
  for(const id of ['how-it-works','features','faq']){
    assert.ok(page.includes(`id="${id}"`));
    assert.ok(nav.includes(`#${id}`));
  }
  assert.doesNotMatch(page,/github\.com|open-source project/);
  assert.match(page,/<LandingReveal as="details"/);
});
test('reveal motion is optional and product images are manually selectable',()=>{
  const reveal=readFileSync(new URL('../src/components/landing-reveal.tsx',import.meta.url),'utf8');
  const visual=readFileSync(new URL('../src/components/product-visual.tsx',import.meta.url),'utf8');
  assert.match(reveal,/IntersectionObserver/);
  assert.match(reveal,/prefers-reduced-motion/);
  assert.match(visual,/aria-pressed/);
  assert.match(visual,/onPointerLeave/);
  assert.match(visual,/prefers-reduced-motion/);
});

test('approved workspace screenshots exist with their original dimensions and manual view labels',async()=>{
  const {screenshots}=await import('../src/lib/product-screenshots.ts');
  assert.deepEqual(screenshots.map(shot=>shot.label),['Overview','Board']);
  for(const shot of screenshots){
    const image=readFileSync(new URL('../public'+shot.src,import.meta.url));
    assert.equal(image.toString('hex',0,8),'89504e470d0a1a0a');
    assert.equal(image.readUInt32BE(16),shot.width);
    assert.equal(image.readUInt32BE(20),shot.height);
    assert.ok(shot.alt.length>20);
    assert.ok(shot.description.length>20);
  }
});

test('footer links to the approved founder LinkedIn profile',()=>{
  const page=readFileSync(new URL('../src/app/page.tsx',import.meta.url),'utf8');
  assert.match(page,/href="https:\/\/www\.linkedin\.com\/in\/jeremy-kimingiri-5b8649290\/"/);
  assert.match(page,/rel="noopener noreferrer"/);
  assert.match(page,/aria-label="Connect with Jeremy Kimingiri on LinkedIn/);
  assert.doesNotMatch(page,/github\.com|open-source project/);
});

test('landing uses a centred fixed vector mark and Manrope navigation',()=>{
  const page=readFileSync(new URL('../src/app/page.tsx',import.meta.url),'utf8');
  const mark=readFileSync(new URL('../src/components/rhythm-mark.tsx',import.meta.url),'utf8');
  const css=readFileSync(new URL('../src/app/landing.module.css',import.meta.url),'utf8');
  assert.match(page,/<RhythmMark\/>/);
  assert.doesNotMatch(page,/↝/);
  assert.match(mark,/viewBox="0 0 24 16"/);
  assert.match(mark,/stroke="currentColor"/);
  assert.match(mark,/aria-hidden="true"/);
  assert.match(css,/\.brandLink :global\(\.brand-mark\) svg\{display:block/);
  assert.match(css,/\.nav a\{font-family:var\(--font-manrope\)/);
});

test('mobile hero preserves the approved copy, centred layout and responsive hierarchy',()=>{
  const page=readFileSync(new URL('../src/app/page.tsx',import.meta.url),'utf8');
  const css=readFileSync(new URL('../src/app/landing.module.css',import.meta.url),'utf8');
  assert.match(page,/A personal workspace for finding a sustainable rhythm across your commitments\./);
  assert.match(page,/Organize your projects and tasks with a personal Kanban board\./);
  assert.match(css,/\.hero\{text-align:center/);
  assert.match(css,/\.positioning\{font-size:1rem;line-height:1\.45;max-width:100%/);
  assert.match(css,/\.intro\{font-size:\.94rem;line-height:1\.5;max-width:100%/);
  assert.match(page,/className=\{styles\.mobileCopy\}>Find a sustainable rhythm across<br\/>your commitments\.<\/span>/);
  assert.match(page,/className=\{styles\.mobileCopy\}>Your personal Kanban board\.<\/span>/);
  assert.match(css,/\.mobileCopy\{display:none\}/);
  assert.match(css,/\.desktopCopy\{display:none\}\.mobileCopy\{display:inline\}/);
});

test('hero colour motion uses a finite brand-derived cycle and respects reduced motion',()=>{
  const css=readFileSync(new URL('../src/app/landing.module.css',import.meta.url),'utf8');
  assert.match(css,/@media\(prefers-reduced-motion:no-preference\)\{\.hero h1 span\{animation:hero-colour 9s ease-in-out 1/);
  assert.match(css,/@keyframes hero-colour\{0%,100%\{color:var\(--landing-accent\)\}33%\{color:var\(--landing-motion-blue\)\}66%\{color:var\(--sage\)\}/);
  assert.doesNotMatch(css,/hue-rotate/);
});
test('theme and mobile menu are transparent accessible controls with animated icon states',()=>{
  const theme=readFileSync(new URL('../src/components/landing-theme.tsx',import.meta.url),'utf8');
  const css=readFileSync(new URL('../src/app/globals.css',import.meta.url),'utf8');
  const landing=readFileSync(new URL('../src/app/landing.module.css',import.meta.url),'utf8');
  for(const [icon,mode] of [['Monitor','system'],['Sun','light'],['Moon','dark']]){
    assert.ok(theme.includes('<'+icon+' data-active={theme==="'+mode+'"}'));
  }
  assert.match(css,/landing-theme-toggle:focus\{background:transparent\}/);
  assert.match(css,/landing-theme-toggle:focus-visible\{outline:/);
  assert.match(css,/landing-theme-icons svg\[data-active="true"\]\{opacity:1;transform:rotate\(0\) scale\(1\)/);
  assert.match(landing,/mobileNavButton\{display:inline-grid;place-items:center;order:3;width:44px;height:44px;border:0;border-radius:10px;background:transparent/);
  assert.match(css,/prefers-reduced-motion:reduce/);
});

test('scroll reveals target the individual workflow stages, features and FAQ details without hiding parent sections',()=>{
  const page=readFileSync(new URL('../src/app/page.tsx',import.meta.url),'utf8');
  const workflow=readFileSync(new URL('../src/components/landing-workflow.tsx',import.meta.url),'utf8');
  const reveal=readFileSync(new URL('../src/components/landing-reveal.tsx',import.meta.url),'utf8');
  const css=readFileSync(new URL('../src/app/landing.module.css',import.meta.url),'utf8');
  assert.match(workflow,/<LandingReveal as="li"/);
  assert.match(page,/<LandingReveal><Layers3/);
  assert.match(page,/<LandingReveal><Target/);
  assert.match(page,/<LandingReveal><Smartphone/);
  assert.match(page,/<LandingReveal as="details" key=\{question\}><summary>/);
  assert.match(reveal,/observer.observe\(node\)/);
  assert.match(reveal,/observer.disconnect\(\)/);
  assert.match(reveal,/onFocusCapture/);
  assert.match(css,/--reveal-delay:240ms/);
  assert.match(css,/:focus-within\{opacity:1!important;translate:none!important;animation:none!important/);
  assert.match(css,/\[data-landing-reveal\]\[data-reveal\]\{opacity:1;translate:none;animation:none/);
});
test('footer displays the requested copyright notice centred on desktop and mobile',()=>{
  const page=readFileSync(new URL('../src/app/page.tsx',import.meta.url),'utf8');
  const css=readFileSync(new URL('../src/app/landing.module.css',import.meta.url),'utf8');
  assert.match(page,/<p className=\{styles.copyright\}>© 2026 Rhythm\.<\/p>/);
  assert.match(css,/\.footerInner\{display:grid;grid-template-columns:minmax\(0,1fr\) auto minmax\(0,1fr\)/);
  assert.match(css,/\.footerInner \.copyright\{grid-column:1\/-1;grid-row:2;justify-self:center/);
});

test('preview selectors have neutral selection and preserve focus while primary CTA retains gold treatment',()=>{
  const css=readFileSync(new URL('../src/app/landing.module.css',import.meta.url),'utf8');
  assert.match(css,/\.productControls button\[aria-pressed="true"\]\{color:var\(--text\);border-color:var\(--border\);background:var\(--surface\)/);
  assert.match(css,/\.productControls button:hover\{color:var\(--text\);background:var\(--panel\)/);
  assert.match(css,/\.productControls button:focus-visible/);
  assert.match(css,/\.hero \.cta\{[^}]*min-height:52px/);
});

test('workspace shares the fixed centred mark with the landing page',()=>{
  const workspace=readFileSync(new URL('../src/components/workspace.tsx',import.meta.url),'utf8');
  const css=readFileSync(new URL('../src/app/globals.css',import.meta.url),'utf8');
  assert.match(workspace,/<RhythmMark\/>/);
  assert.doesNotMatch(workspace,/↝/);
  assert.match(css,/\.brand-mark\{height:39px;width:39px;flex:none;line-height:1;letter-spacing:normal;display:grid;place-items:center/);
  assert.match(css,/\.brand-mark svg\{display:block;flex:none;width:22px;height:auto/);
});

test('landing discovery metadata identifies the product and creator without indexing the workspace or preview',()=>{
  const page=readFileSync(new URL('../src/app/page.tsx',import.meta.url),'utf8');
  const root=readFileSync(new URL('../src/app/layout.tsx',import.meta.url),'utf8');
  const workspace=readFileSync(new URL('../src/app/app/page.tsx',import.meta.url),'utf8');
  const robots=readFileSync(new URL('../src/app/robots.ts',import.meta.url),'utf8');
  assert.match(page,/Rhythm — Personal Kanban Board \| Work in rhythm/);
  assert.match(page,/creatorName="Jeremy Kimingiri"/);
  assert.match(page,/const searchDescription="Rhythm is a personal Kanban board\. Organize your projects and tasks, manage work in progress and sync across devices\."/);
  assert.doesNotMatch(page,/const searchDescription="[^"]*Jeremy Kimingiri/);
  assert.match(page,/STC Learn, STC Hub and STC-Chama/);
  assert.match(page,/application\/ld\+json/);
  for(const type of ['WebSite','WebApplication','Person'])assert.ok(page.includes('"@type":"'+type+'"'));
  assert.match(page,/twitter:\{card:"summary_large_image"/);
  assert.match(page,/Rhythm is an independent personal project, not an STC product/);
  assert.doesNotMatch(page,/keywords:/);
  assert.match(root,/VERCEL_ENV==="production"\?\{index:true,follow:true\}:\{index:false,follow:false\}/);
  assert.match(workspace,/robots:\{index:false,follow:false\}/);
  assert.match(robots,/userAgent:"\*",allow:"\/"/);
});

test('editorial features use the approved local portrait, accessible text and responsive reading order',()=>{
  const page=readFileSync(new URL('../src/app/page.tsx',import.meta.url),'utf8');
  const css=readFileSync(new URL('../src/app/landing.module.css',import.meta.url),'utf8');
  const photo=readFileSync(new URL('../public/editorial/workspace.webp',import.meta.url));
  assert.equal(photo.toString('ascii',0,4),'RIFF');
  assert.equal(photo.toString('ascii',8,12),'WEBP');
  assert.ok(photo.length<200_000);
  assert.match(page,/src="\/editorial\/workspace\.webp" width=\{1365\} height=\{2047\} alt="[^"]+" sizes="[^"]+" loading="lazy"/);
  assert.match(page,/className=\{styles\.editorialPhoto\}/);
  assert.ok(page.indexOf('id="features-title"')<page.indexOf('src="/editorial/workspace.webp"'));
  assert.ok(page.indexOf('src="/editorial/workspace.webp"')<page.indexOf('className={styles.capabilities}'));
  assert.match(css,/grid-template-areas:"\. photo" "intro photo" "features photo" "\. photo"/);
  assert.match(css,/grid-template-areas:"intro" "photo" "features"/);
  assert.match(css,/max-width:1080px;margin-inline:auto/);
  assert.match(css,/--reveal-duration:\.95s/);
});

test('editorial and hero hover zoom preserve the tilt and respect motion preferences',()=>{
  const css=readFileSync(new URL('../src/app/landing.module.css',import.meta.url),'utf8');
  const visual=readFileSync(new URL('../src/components/product-visual.tsx',import.meta.url),'utf8');
  assert.match(css,/@media\(hover:hover\) and \(pointer:fine\) and \(prefers-reduced-motion:no-preference\)\{/);
  assert.match(css,/\.editorialFrame:hover \.editorialImage\{transform:scale\(1\.035\)/);
  assert.match(css,/\.productPerspective:hover \.productFrame\{animation:product-hover-zoom 2s ease-in-out 1/);
  assert.match(css,/@keyframes product-hover-zoom\{0%,100%\{scale:1\}42%,58%\{scale:1\.018\}/);
  assert.match(css,/transform:rotateX\(var\(--tilt-x\)\) rotateY\(var\(--tilt-y\)\)/);
  assert.match(visual,/onPointerMove=\{tilt\}/);
  assert.match(css,/\.editorialImage,\.productPerspective:hover \.productFrame\{transition:none;animation:none;scale:1;transform:none/);
});

test('editorial spacing expands the text stack without shifting the portrait or changing alignment',()=>{
  const css=readFileSync(new URL('../src/app/landing.module.css',import.meta.url),'utf8');
  assert.match(css,/@media\(min-width:1040px\)\{\s*\.features \.editorialIntro\{margin-bottom:clamp\(28px,2\.6vw,34px\)\}/);
  assert.match(css,/padding-block:clamp\(24px,calc\(4vw - 18px\),32px\)/);
  assert.match(css,/\.editorialLayout \.capabilities\{margin-top:6px\}/);
  assert.match(css,/\.editorialLayout \.capabilities>div\{padding:24px 0\}/);
  assert.match(css,/\.features \.editorialIntro\{[^}]*text-align:left/);
  assert.match(css,/\.editorialFrame\{overflow:hidden;aspect-ratio:2\/3/);
  assert.match(css,/\.editorialFrame\{aspect-ratio:4\/5\}/);
});

test('phone-only editorial spacing, centered icons and workflow line break preserve approved desktop rules',()=>{
  const page=readFileSync(new URL('../src/app/page.tsx',import.meta.url),'utf8');
  const css=readFileSync(new URL('../src/app/landing.module.css',import.meta.url),'utf8');
  assert.match(page,/Four stages to help you decide<br className=\{styles\.workflowMobileBreak\}\/> what to work on next\./);
  assert.match(page,/<h2 id="features-title">How Rhythm fits into your day<\/h2>/);
  assert.match(css,/\.workflowMobileBreak\{display:none\}/);
  assert.match(css,/@media\(max-width:560px\)\{\s*\.workflowMobileBreak\{display:inline\}\s*\.features\{padding-bottom:28px\}\s*\.editorialLayout\{row-gap:50px\}\s*\.editorialLayout \.capabilities\{margin-top:0\}\s*\.editorialLayout \.capabilities svg\{width:24px;height:24px;align-self:center;justify-self:center;margin:0\}/);
  assert.match(css,/\.editorialLayout \.capabilities svg\{grid-row:1\/3;margin:2px 0 0\}/);
});


test('compact phone workflow cards retain badges, icons, selection and desktop sizing',()=>{
  const css=readFileSync(new URL('../src/app/landing.module.css',import.meta.url),'utf8');
  const workflow=readFileSync(new URL('../src/components/landing-workflow.tsx',import.meta.url),'utf8');
  assert.match(css,/@media\(max-width:560px\)\{\s*\.workflowMobileBreak\{display:inline\}[\s\S]*?\.stageButton\{padding:15px 8px 14px;gap:7px;min-height:44px\}\s*\.stageTitle\{font-size:1\.06rem\}\s*\.stageDescription\{font-size:\.82rem\}\s*\}/);
  assert.match(css,/\.stageButton\{display:flex;align-items:center;flex-direction:column;gap:10px;padding:25px 17px 22px/);
  assert.match(css,/\.stageTitle,\.capabilities h3\{[^}]*font-size:1\.25rem/);
  assert.match(css,/\.stageDescription,\.capabilities p\{[^}]*font-size:\.94rem/);
  assert.match(workflow,/styles\.stageName/);
  assert.match(workflow,/styles\.stageIcon/);
  assert.match(workflow,/aria-pressed=/);
});
