# Swordbell Pro in Chrome, with a fake Android side, a fake Swordbell server and a fake RevenueCat.
# Usage: python3 test/run-pro.py ROOT OUTDIR   (after node tools/build.mjs)
import os, re, sys, json, asyncio
from playwright.async_api import async_playwright
ROOT = sys.argv[1]; OUT = sys.argv[2]
os.makedirs(OUT, exist_ok=True)
API = 'https://api.swordbell.test'
page_html = open(ROOT + '/web/www/index.html', encoding='utf-8').read()
mock = open(ROOT + '/test/mock-capacitor.js').read()
RESULTS = []


def check(name, ok, detail=''):
    RESULTS.append((name, bool(ok)))
    print(('ok   ' if ok else 'FAIL ') + name + (f'  [{detail}]' if detail and not ok else ''))


def html_with(cfg, pre=''):
    h = re.sub(r'window\.IJ_CFG=\{.*?\};window\.IJ_LEGAL', 'window.IJ_CFG=' + json.dumps(cfg) + ';window.IJ_LEGAL', page_html, count=1)
    return h.replace('<body>\n', '<body>\n<script>' + pre + mock + '</script>\n', 1)


def sse(text):
    ev = [{"type": "message_start", "message": {"id": "m", "type": "message", "role": "assistant", "content": [], "usage": {"input_tokens": 10, "output_tokens": 1}}},
          {"type": "content_block_start", "index": 0, "content_block": {"type": "text", "text": ""}}]
    for i in range(0, len(text), 40): ev.append({"type": "content_block_delta", "index": 0, "delta": {"type": "text_delta", "text": text[i:i + 40]}})
    ev += [{"type": "content_block_stop", "index": 0}, {"type": "message_delta", "delta": {"stop_reason": "end_turn"}, "usage": {"output_tokens": 20}}, {"type": "message_stop"}]
    return ''.join(f"event: {e['type']}\ndata: {json.dumps(e)}\n\n" for e in ev)


PACOTES = [
    {"identifier": "$rc_monthly", "packageType": "MONTHLY", "product": {"identifier": "swordbell_pro_monthly", "title": "Swordbell Pro", "priceString": "R$ 14,90", "price": 14.9, "introPrice": None}},
    {"identifier": "$rc_annual", "packageType": "ANNUAL", "product": {"identifier": "swordbell_pro_annual", "title": "Swordbell Pro", "priceString": "R$ 99,90", "price": 99.9,
                                                                   "introPrice": {"price": 0, "priceString": "R$ 0,00", "periodUnit": "DAY", "periodNumberOfUnits": 7, "cycles": 1}}},
]


async def session(p, name, cfg, server, pre=''):
    """One fresh app: its own storage, a fake server whose answers come from `server` (a dict we can change)."""
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, locale='pt-BR')
    await ctx.grant_permissions(['clipboard-read', 'clipboard-write'], origin='https://iron.test')
    page = await ctx.new_page(); errs = []
    page.on('pageerror', lambda e: errs.append('PAGEERROR ' + str(e)))
    await page.route('**/fonts.googleapis.com/**', lambda r: r.abort())
    await page.route('**/capacitor.js', lambda r: r.fulfill(status=404, body=''))
    await page.route('https://api.anthropic.com/**', lambda r: r.fulfill(status=500, body='should not be called'))
    server.setdefault('log', [])

    async def api(route):
        req = route.request; url = req.url; hd = req.headers
        if req.method == 'OPTIONS':
            return await route.fulfill(status=204, headers={'access-control-allow-origin': '*', 'access-control-allow-headers': 'content-type, x-swordbell-device'})
        server['log'].append({'url': url, 'device': hd.get('x-swordbell-device'), 'key': hd.get('x-api-key'), 'body': req.post_data})
        cors = {'access-control-allow-origin': '*'}
        if '/v1/status' in url:
            papel = server.get('papel')
            body = {"pro": bool(papel), "papel": papel, "renova": "2027-01-01T00:00:00.000Z", "servidor": 1, "ia": True}
            if papel: body["uso"] = server.get('uso', 12)
            if papel == 'dono': body.update(usd=0.42, limite=50)
            return await route.fulfill(status=200, content_type='application/json', headers=cors, body=json.dumps(body))
        if '/v1/messages' in url:
            erro = server.get('erro')
            if erro:
                st, tipo = erro
                return await route.fulfill(status=st, content_type='application/json', headers=cors, body=json.dumps({"error": {"type": tipo, "message": tipo, "renova": "2027-01-01T00:00:00.000Z"}}))
            return await route.fulfill(status=200, content_type='text/event-stream', headers=cors, body=sse('**Pro answer!** Brace your core and drive through the heels.'))
        return await route.fulfill(status=404, headers=cors, body='')
    await page.route(API + '/**', api)

    html = html_with(cfg, pre)

    async def site(route):
        url = route.request.url
        if url.endswith('/index.html'): await route.fulfill(status=200, content_type='text/html', body=html)
        elif '/art/' in url and os.path.exists(os.path.join(ROOT, 'web', 'www', 'art', url.split('/art/', 1)[1])):
            await route.fulfill(status=200, content_type='image/png', body=open(os.path.join(ROOT, 'web', 'www', 'art', url.split('/art/', 1)[1]), 'rb').read())
        else: await route.fulfill(status=404, body='')
    await page.route('https://iron.test/**', site)
    await page.goto('https://iron.test/index.html')
    return b, page, errs


async def tap(page, sel):
    await page.locator(sel).first.click(timeout=5000); await page.wait_for_timeout(150)
A = lambda a, extra='': f'[data-a="{a}"]{extra}'


async def make_profile(page):
    await page.wait_for_selector(A('novoPerfil'))
    await tap(page, A('novoPerfil')); await page.fill('#wz-nome', 'Walter')
    await tap(page, A('wzAceite')); await tap(page, A('wzAvancar'))
    await tap(page, A('wzSet', '[data-v="hipertrofia"]')); await tap(page, A('wzAvancar')); await tap(page, A('wzToggle', '[data-v="costas"]')); await tap(page, A('wzAvancar'))
    await tap(page, A('wzSet', '[data-v="intermediario"]')); await tap(page, A('wzAvancar')); await tap(page, A('wzAvancar')); await page.fill('#wz-idade', '35'); await tap(page, A('wzAvancar'))
    await tap(page, A('wzAvancar')); await tap(page, A('wzAvancar')); await tap(page, A('wzAvancar'))
    await page.wait_for_selector('#gym-outros')
    for g in range(4): await page.locator(A('gymTodos')).nth(g).click(); await page.wait_for_timeout(60)
    await tap(page, A('gymSalvar')); await page.wait_for_selector(A('gerar'))
    await tap(page, A('gerar')); await page.wait_for_timeout(500)


async def main():
    cfg_apk = {"api": API, "revenuecat": {"android": "goog_test", "ios": "appl_test"}, "entitlement": "pro"}
    async with async_playwright() as p:
        # 1. A stranger on the APK build: no AI, the coach points to Pro, and the Pro page says where to subscribe
        srv = {'papel': None}
        b, page, errs = await session(p, 'stranger', cfg_apk, srv)
        await make_profile(page)
        await page.wait_for_timeout(1500)
        check('a stranger has no AI', not await page.evaluate('AI.on'))
        await tap(page, '.tab[data-tab="coach"]')
        check('the coach tab offers Swordbell Pro', await page.locator('#view ' + A('proAbrir')).count() == 1)
        await page.screenshot(path=OUT + '/p1-coach-stranger.png')
        await tap(page, '#view ' + A('proAbrir'))
        txt = await page.locator('#sheetBody').inner_text()
        check('the APK build says subscriptions are in the stores', 'Play Store' in txt and 'App Store' in txt, txt[:200])
        await page.screenshot(path=OUT + '/p2-pro-apk.png')
        dev = await page.evaluate('APARELHO.id')
        check('this phone has a code', re.fullmatch(r'[0-9a-f-]{36}', dev or '') is not None, dev)
        check('the status asked the server with that code', any(l['device'] == dev and '/v1/status' in l['url'] for l in srv['log']))
        await tap(page, '#sheet ' + A('fecharSheet'))
        # seven taps on the version line: the owner's options appear
        await tap(page, '#langBtn'); await page.wait_for_timeout(300)
        check('an APK install (the family) shows the owner options', await page.locator(A('betaToggle')).count() == 1)
        url0 = await page.evaluate('UPD.url')
        await page.screenshot(path=OUT + '/p3-settings-owner-options.png', full_page=True)
        await tap(page, A('betaToggle')); await page.wait_for_timeout(600)
        url1 = await page.evaluate('UPD.url')
        fetched = [c for c in await page.evaluate('window.__calls') if c[1] == 'fetchText']
        check('turning it on looks for the newest build right away', fetched and fetched[-1][2]['url'].endswith('/releases/download/beta/version.json'), fetched[-1][2] if fetched else None)
        if not await page.locator(A('proCopiar')).first.is_visible(): await tap(page, '#langBtn'); await page.wait_for_timeout(300)
        check('stable channel reads the released version', url0.endswith('/releases/latest/download/version.json'), url0)
        check('"get new versions first" reads the beta channel', url1.endswith('/releases/download/beta/version.json'), url1)
        await tap(page, A('proCopiar'))
        toast = await page.locator('#toast').inner_text()
        check('the code can be copied', 'copiado' in toast.lower() or 'copied' in toast.lower() or dev in toast, toast)
        check('backups keep the phone code', 'ij_device' in await page.evaluate('JSON.stringify(dadosBackup().dados)'))
        check('no page errors (stranger)', not errs, errs)
        await b.close()

        # 2. The owner: the server says "dono", the AI works without a key, through the server
        srv = {'papel': None}
        b, page, errs = await session(p, 'owner', cfg_apk, srv)
        await make_profile(page)  # with the built-in plan; then the server recognises the owner
        srv['papel'] = 'dono'
        await page.evaluate('PRO.atualizar()'); await page.wait_for_timeout(600)
        check('the owner has the AI without a key', await page.evaluate('AI.on') and not await page.evaluate('CHAVE.get()'))
        await tap(page, '.tab[data-tab="coach"]')
        await tap(page, A('chatChip')); await page.wait_for_timeout(900)
        ans = await page.locator('.msg.a').last.inner_text()
        check('the coach answers through the server', 'Pro answer' in ans, ans[:80])
        msgs = [l for l in srv['log'] if '/v1/messages' in l['url']]
        body = json.loads(msgs[-1]['body']) if msgs else {}
        check('the request carries the phone code and no Anthropic key', msgs and msgs[-1]['device'] and not msgs[-1]['key'])
        check('the request names a tier, not a model', 'tier' in body and 'model' not in body, list(body))
        await page.screenshot(path=OUT + '/p4-owner-chat.png')
        await tap(page, '#langBtn'); await page.wait_for_timeout(300)
        st = await page.locator('#sheetBody').inner_text()
        check('settings show the owner\'s Pro and the spending', ('dono' in st.lower() or 'owner' in st.lower()) and 'US$ 0.42' in st, st[:300])
        check('the owner sees the owner options without the taps', await page.locator(A('betaToggle')).count() == 1)
        await page.screenshot(path=OUT + '/p5-settings-owner.png', full_page=True)
        await tap(page, '#sheet ' + A('fecharSheet'))
        # the server's Anthropic account is out of credit: the owner is told
        srv['erro'] = (503, 'no_credit')
        await page.fill('#chatTxt', 'Is it ok to train legs twice a week?'); await tap(page, A('chatEnviar')) if await page.locator(A('chatEnviar')).count() else await page.press('#chatTxt', 'Enter')
        await page.wait_for_timeout(800)
        view = await page.locator('#toast').inner_text()
        check('the owner is told the server has no credit', 'crédito' in view or 'credit' in view, view[-300:])
        # the month is used up
        srv['erro'] = (429, 'pro_limit')
        await page.evaluate("S.chatBusy = false")
        await page.fill('#chatTxt', 'And cardio?'); await tap(page, A('chatEnviar')) if await page.locator(A('chatEnviar')).count() else await page.press('#chatTxt', 'Enter')
        await page.wait_for_timeout(800)
        view = await page.locator('#toast').inner_text()
        check('a used-up month says when it comes back', 'janeiro' in view.lower() or 'january' in view.lower(), view[-300:])
        # the server says this phone is no longer Pro: the AI turns off and the Pro offer comes back
        srv['erro'] = (402, 'not_pro'); srv['papel'] = None
        await page.evaluate("S.chatBusy = false")
        await page.fill('#chatTxt', 'Hello?'); await tap(page, A('chatEnviar')) if await page.locator(A('chatEnviar')).count() else await page.press('#chatTxt', 'Enter')
        await page.wait_for_timeout(900)
        check('after "not Pro" the AI is off', not await page.evaluate('AI.on'))
        check('and the coach offers Pro again', await page.locator('#view ' + A('proAbrir')).count() == 1)
        check('no page errors (owner)', not errs, errs)
        await b.close()

        # 3. A Play Store install: the plans come from the store, buying turns Pro on
        srv = {'papel': None}
        pre = "window.__mockInstaller='com.android.vending'; window.__rc={packages:" + json.dumps(PACOTES) + "};"
        b, page, errs = await session(p, 'buyer', cfg_apk, srv, pre)
        await make_profile(page)
        await page.wait_for_timeout(4500)
        cfgd = await page.evaluate('window.__rc.configured')
        check('RevenueCat is set up with the phone code', cfgd and cfgd.get('apiKey') == 'goog_test' and cfgd.get('appUserID') == await page.evaluate('APARELHO.id'), cfgd)
        await tap(page, '#langBtn'); await page.wait_for_timeout(300)
        check('a Play Store install shows no owner options', await page.locator(A('betaToggle')).count() == 0)
        for i in range(7): await page.locator(A('versaoToque')).click(); await page.wait_for_timeout(60)
        await page.wait_for_timeout(200)
        check('seven taps on the version show them', await page.locator(A('betaToggle')).count() == 1)
        await tap(page, '#sheet ' + A('fecharSheet'))
        await tap(page, '.tab[data-tab="coach"]'); await tap(page, '#view ' + A('proAbrir')); await page.wait_for_timeout(600)
        planos = await page.locator('.pro-plano').all_inner_texts()
        check('two plans with store prices', len(planos) == 2 and 'R$ 14,90' in planos[0] and 'R$ 99,90' in planos[1], planos)
        check('the yearly plan shows the free week', '7 dias grátis' in planos[1] or '7 days free' in planos[1], planos)
        corpo = (await page.locator('#sheetBody').inner_text()).lower()
        check('restore and the renewal terms are there', await page.locator(A('proRestaurar')).count() == 1 and ('renova' in corpo or 'renews' in corpo))
        await page.screenshot(path=OUT + '/p6-paywall.png', full_page=True)
        # cancelled purchase: nothing changes, no error message
        await page.evaluate('window.__rc.cancel = true')
        await tap(page, '.pro-plano[data-i="1"]'); await page.wait_for_timeout(500)
        check('a cancelled purchase changes nothing', not await page.evaluate('PRO.ativo'))
        await page.evaluate('window.__rc.cancel = false')
        srv['papel'] = 'assinante'
        await tap(page, '.pro-plano[data-i="1"]'); await page.wait_for_timeout(1200)
        bought = [c for c in await page.evaluate('window.__calls') if c[0] == 'Purchases' and c[1] == 'purchasePackage']
        check('the yearly package went to the store', bought and bought[-1][2]['aPackage']['identifier'] == '$rc_annual', bought[-1][2] if bought else None)
        check('after buying, Pro and the AI are on', await page.evaluate('PRO.papel') == 'assinante' and await page.evaluate('AI.on'))
        check('the server was asked fresh after buying', any('novo=1' in l['url'] for l in srv['log']))
        sheet = await page.locator('#sheetBody').inner_text()
        check('the Pro page now shows the subscription', 'Você tem o Swordbell Pro' in sheet or 'You have Swordbell Pro' in sheet, sheet[:200])
        await page.screenshot(path=OUT + '/p7-pro-active.png', full_page=True)
        await tap(page, A('proGerenciar'))
        cs = [c for c in await page.evaluate('window.__calls') if c[1] == 'openApp']
        check('"Manage subscription" opens the Play Store', cs and 'play.google.com/store/account/subscriptions' in cs[-1][2].get('url', ''), cs[-1][2] if cs else None)
        check('no page errors (buyer)', not errs, errs)
        await b.close()

        # 4. No server configured yet: the app behaves as before (key only), and the Pro page says "coming soon"
        srv = {'papel': 'dono'}
        b, page, errs = await session(p, 'noserver', {"api": "", "revenuecat": {"android": "", "ios": ""}}, srv)
        await make_profile(page); await page.wait_for_timeout(1200)
        check('without a server address nothing is asked', not srv['log'])
        check('and there is no AI without a key', not await page.evaluate('AI.on'))
        await tap(page, '.tab[data-tab="coach"]'); await tap(page, '#view ' + A('proAbrir'))
        corpo = (await page.locator('#sheetBody').inner_text()).lower()
        check('the Pro page says it is coming soon', 'em breve' in corpo or 'coming soon' in corpo, corpo[:200])
        check('no page errors (no server)', not errs, errs)
        await b.close()

    bad = [n for n, ok in RESULTS if not ok]
    print(f'\n{len(RESULTS) - len(bad)} passed, {len(bad)} failed' + (': ' + '; '.join(bad) if bad else ''))
    sys.exit(1 if bad else 0)
asyncio.run(main())
