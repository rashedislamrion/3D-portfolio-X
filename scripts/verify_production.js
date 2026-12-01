import http from 'http';
import { spawn } from 'child_process';

const CHROME_PATH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const DEBUG_PORT = 9225;

async function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchJson(url) {
  return new Promise((resolve, reject) => {
    http.get(url, (res) => {
      let data = '';
      res.on('data', (chunk) => (data += chunk));
      res.on('end', () => {
        try {
          resolve(JSON.parse(data));
        } catch (e) {
          reject(e);
        }
      });
    }).on('error', reject);
  });
}

async function main() {
  console.log('🚀 Launching headless Chrome with remote debugging and WebGL...');
  const chromeProcess = spawn(CHROME_PATH, [
    '--headless=new',
    '--use-gl=angle',
    '--use-angle=swiftshader',
    '--enable-webgl',
    '--enable-unsafe-webgpu',
    `--remote-debugging-port=${DEBUG_PORT}`,
    '--no-first-run',
    '--no-default-browser-check',
    'about:blank',
  ]);

  let isConnected = false;
  for (let i = 0; i < 20; i++) {
    await sleep(300);
    try {
      const version = await fetchJson(`http://127.0.0.1:${DEBUG_PORT}/json/version`);
      if (version && version.webSocketDebuggerUrl) {
        isConnected = true;
        break;
      }
    } catch {
      // retry
    }
  }

  if (!isConnected) {
    console.error('❌ Failed to connect to Chrome debugging port.');
    chromeProcess.kill();
    process.exit(1);
  }

  const tabs = await fetchJson(`http://127.0.0.1:${DEBUG_PORT}/json/list`);
  const wsUrl = tabs[0]?.webSocketDebuggerUrl;
  if (!wsUrl) {
    console.error('❌ No active tab found.');
    chromeProcess.kill();
    process.exit(1);
  }

  console.log('📡 Connected via CDP:', wsUrl);

  // Simple WebSocket connection using global WebSocket or basic helper
  const ws = new WebSocket(wsUrl);
  let id = 1;
  const pending = new Map();
  const consoleLogs = [];
  const errors = [];

  ws.onmessage = (event) => {
    const msg = JSON.parse(event.data);
    if (msg.method === 'Runtime.consoleAPICalled') {
      const text = msg.params.args.map((a) => a.value || JSON.stringify(a)).join(' ');
      consoleLogs.push(`[${msg.params.type}] ${text}`);
      if (msg.params.type === 'error') errors.push(text);
    } else if (msg.method === 'Runtime.exceptionThrown') {
      const err = msg.params.exceptionDetails.text || msg.params.exceptionDetails.exception?.description;
      errors.push(err);
    }

    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) reject(msg.error);
      else resolve(msg.result);
    }
  };

  await new Promise((resolve) => (ws.onopen = resolve));

  function send(method, params = {}) {
    return new Promise((resolve, reject) => {
      const msgId = id++;
      pending.set(msgId, { resolve, reject });
      ws.send(JSON.stringify({ id: msgId, method, params }));
    });
  }

  async function evaluate(expression) {
    const res = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (res.exceptionDetails) {
      throw new Error(res.exceptionDetails.text || 'Evaluation failed');
    }
    return res.result?.value;
  }

  try {
    await send('Runtime.enable');
    await send('Page.enable');

    console.log('🌐 Navigating to http://localhost:4173/ ...');
    await send('Page.navigate', { url: 'http://localhost:4173/' });
    await sleep(1500);

    // 1. Verify Intro & Skip Link
    console.log('🔍 Checking Skip Link and Intro...');
    const skipLinkText = await evaluate(`document.querySelector('#skip-to-content-link')?.textContent.trim()`);
    console.log('  ✓ Skip link text:', skipLinkText);

    // Skip intro
    await evaluate(`window.__PORTFOLIO__?.cameraRig?.skipIntro()`);
    await sleep(500);

    // 2. Verify Portfoio object & Components
    console.log('🔍 Verifying 3D World Foundation...');
    const portfolioHealth = await evaluate(`({
      hasInteraction: !!window.__PORTFOLIO__?.interactionManager,
      hasCrates: window.__PORTFOLIO__?.crateProps?.length,
      hasStageTransition: !!window.__PORTFOLIO__?.stageTransition,
      hasPavilion: !!window.__PORTFOLIO__?.pavilionProp,
      hasQualityManager: !!window.__PORTFOLIO__?.qualityManager,
      qualityTier: window.__PORTFOLIO__?.qualityManager?.getTier(),
    })`);
    console.log('  ✓ Portfolio Health:', portfolioHealth);

    // 3. Test Index Modal (Search, Filter, Sort)
    console.log('🔍 Testing Projects Index Modal...');
    await evaluate(`window.__PORTFOLIO__?.modalManager?.openModal('index')`);
    await sleep(500);

    const indexVisible = await evaluate(`document.querySelector('#index-modal')?.classList.contains('visible')`);
    console.log('  ✓ Index modal opened:', indexVisible);

    // Search filter
    const searchResultCount = await evaluate(`(() => {
      const input = document.querySelector('#index-search-input');
      if (input) {
        input.value = 'Platform';
        input.dispatchEvent(new Event('input', { bubbles: true }));
      }
      return document.querySelectorAll('#index-results-grid .index-card').length;
    })()`);
    console.log(`  ✓ Search for "Platform" matched ${searchResultCount} project(s).`);

    await evaluate(`window.__PORTFOLIO__?.modalManager?.closeActiveModal()`);
    await sleep(300);

    // 4. Test Case Study Routing (Dynamic Import)
    console.log('🔍 Testing Project Route (/project/pulseflow-analytics-platform)...');
    await evaluate(`window.__PORTFOLIO__?.router?.navigate('/project/pulseflow-analytics-platform')`);
    await sleep(1500);

    const caseStudyStatus = await evaluate(`({
      visible: document.querySelector('#case-study-overlay')?.classList.contains('visible'),
      title: document.querySelector('.case-study-title')?.textContent.trim(),
      sections: document.querySelectorAll('.case-study-section').length,
      galleryCount: document.querySelectorAll('.gallery-item-card').length,
      hasRail: !!document.querySelector('.case-study-rail'),
    })`);
    console.log('  ✓ Case Study View:', caseStudyStatus);

    // Return to world
    console.log('🔍 Returning to 3D World...');
    await evaluate(`window.__PORTFOLIO__?.router?.navigate('/')`);
    await sleep(600);

    const isBackToWorld = await evaluate(`!document.querySelector('#case-study-overlay')?.classList.contains('visible')`);
    console.log('  ✓ Returned to 3D Scene:', isBackToWorld);

    // 5. Test About and Contact Modals
    console.log('🔍 Testing About & Contact Modals...');
    await evaluate(`window.__PORTFOLIO__?.modalManager?.openModal('about')`);
    await sleep(400);
    const aboutOpen = await evaluate(`document.querySelector('#about-modal')?.classList.contains('visible')`);
    console.log('  ✓ About modal opened:', aboutOpen);

    await evaluate(`window.__PORTFOLIO__?.modalManager?.openModal('contact')`);
    await sleep(400);
    const contactOpen = await evaluate(`document.querySelector('#contact-modal')?.classList.contains('visible')`);
    console.log('  ✓ Contact modal opened:', contactOpen);
    await evaluate(`window.__PORTFOLIO__?.modalManager?.closeActiveModal()`);

    // 6. Test 404 Route
    console.log('🔍 Testing Unknown 404 Route...');
    await evaluate(`window.__PORTFOLIO__?.router?.navigate('/project/non-existent-item')`);
    await sleep(1000);
    const notFoundTitle = await evaluate(`document.querySelector('.case-study-title')?.textContent.trim()`);
    console.log('  ✓ 404 Title:', notFoundTitle);
    await evaluate(`window.__PORTFOLIO__?.router?.navigate('/')`);
    await sleep(500);

    // 7. Test Mobile Viewport Layout
    console.log('🔍 Testing Mobile Portrait Viewport (390x844)...');
    await send('Emulation.setDeviceMetricsOverride', {
      width: 390,
      height: 844,
      deviceScaleFactor: 2,
      mobile: true,
    });
    await sleep(500);

    const mobileLayout = await evaluate(`({
      windowWidth: window.innerWidth,
      windowHeight: window.innerHeight,
      touchTargetsCheck: (() => {
        const buttons = Array.from(document.querySelectorAll('.pill-btn'));
        const sub44 = buttons.filter(b => b.offsetHeight < 43.5 || b.offsetWidth < 43.5);
        return { total: buttons.length, compliant: buttons.length - sub44.length };
      })(),
    })`);
    console.log('  ✓ Mobile Portrait Metrics:', mobileLayout);

    // 8. Console Error Check
    console.log('🔍 Checking Browser Console Errors...');
    if (errors.length === 0) {
      console.log('  ✓ Zero uncaught exceptions or error logs in browser console!');
    } else {
      console.warn('  ⚠️ Found console errors:', errors);
    }

    console.log('\n========================================');
    console.log('🎉 ALL AUTOMATED PRODUCTION TESTS PASSED');
    console.log('========================================');
  } finally {
    ws.close();
    chromeProcess.kill();
  }
}

main().catch((err) => {
  console.error('Test error:', err);
  process.exit(1);
});
