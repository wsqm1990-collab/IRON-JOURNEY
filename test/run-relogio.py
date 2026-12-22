# The watch (Health Connect) in a desktop Chrome with a fake Android side: connect, today's numbers,
# a workout's heart rate, journey XP from steps, the coach's data, and the builds that don't offer it.
# Usage: python3 test/run-relogio.py <repo root> <output folder>   (build the page first: node tools/build.mjs 99)
import os, sys, json, asyncio
from playwright.async_api import async_playwright
ROOT = sys.argv[1]; OUT = sys.argv[2]
page_html = open(ROOT + '/web/www/index.html', encoding='utf-8').read()
mock = open(ROOT + '/test/mock-capacitor.js').read()
html = page_html.replace('<body>\n', '<body>\n<script>window.__mockSaude = true;</script>\n<script>' + mock + '</script>\n', 1)
ok_n = 0; falhas = []
def check(nome, ok, info=None):
    global ok_n
    if ok: ok_n += 1
    else: falhas.append(nome)
    print(('PASS ' if ok else 'FAIL ') + nome + ('' if info is None else ' — ' + json.dumps(info, ensure_ascii=False)[:300]))

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2)
        page = await ctx.new_page(); errs = []
        page.on('pageerror', lambda e: errs.append('PAGEERROR ' + str(e)))
        # capacitor.js is missing on purpose (the mock stands in for it); any other missing file is an error
        page.on('response', lambda r: errs.append('404 ' + r.url) if r.status == 404 and not r.url.endswith('/capacitor.js') else None)
        page.on('console', lambda m: errs.append('CONSOLE ' + m.text) if m.type == 'error' and 'ERR_' not in m.text and 'Failed to load resource' not in m.text else None)
        await page.route('**/fonts.googleapis.com/**', lambda r: r.abort())
        await page.route('**/capacitor.js', lambda r: r.fulfill(status=404, body=''))
        await page.route('https://api.anthropic.com/**', lambda r: r.fulfill(status=401, body='{}'))
        async def site(route):
            url = route.request.url
            if url.endswith('/index.html'): await route.fulfill(status=200, content_type='text/html', body=html)
            elif '/art/' in url and os.path.exists(os.path.join(ROOT, 'web', 'www', 'art', url.split('/art/', 1)[1])):
                await route.fulfill(status=200, content_type='image/png', body=open(os.path.join(ROOT, 'web', 'www', 'art', url.split('/art/', 1)[1]), 'rb').read())
            else: await route.fulfill(status=404, body='')
        await page.route('https://iron.test/**', site)
        await page.goto('https://iron.test/index.html')
        async def tap(sel, w=150): await page.locator(sel).first.click(timeout=5000); await page.wait_for_timeout(w)
        A = lambda a, extra='': f'[data-a="{a}"]{extra}'
        ev = page.evaluate
        calls = lambda: ev('window.__calls')
        def find(cs, name, m): return [c for c in cs if c[0] == name and c[1] == m]

        await page.wait_for_selector(A('novoPerfil'))
        await tap(A('novoPerfil')); await page.fill('#wz-nome', 'Walter')
        await tap(A('wzAceite')); await tap(A('wzAvancar'))
        await tap(A('wzSet', '[data-v="hipertrofia"]')); await tap(A('wzAvancar')); await tap(A('wzToggle', '[data-v="costas"]')); await tap(A('wzAvancar'))
        await tap(A('wzSet', '[data-v="intermediario"]')); await tap(A('wzAvancar')); await tap(A('wzAvancar')); await page.fill('#wz-idade', '35'); await tap(A('wzAvancar'))
        await tap(A('wzToggle', '[data-v="joelho"]')); await tap(A('wzAvancar')); await tap(A('wzToggle', '[data-v="bike"]')); await tap(A('wzAvancar')); await tap(A('wzAvancar'))
        await page.wait_for_selector('#gym-outros')
        for g in range(4): await page.locator(A('gymTodos')).nth(g).click(); await page.wait_for_timeout(60)
        await tap(A('gymSalvar')); await page.wait_for_selector(A('gerar')); await tap(A('gerar'), 500)
        await tap('.tab[data-tab="hoje"]')

        check('this build reads the watch', await ev("Nat.saude === true && relModo() === 'ok'"))
        check('nothing is read before connecting', len(find(await calls(), 'Health', 'isAvailable')) == 0)
        check('no watch card on Today before connecting', await page.locator('#relHoje').count() == 0)

        # Settings: connect
        await tap('#langBtn', 400)
        check('settings show the watch card with Connect', await page.locator('#relCard ' + A('relConectar')).count() == 1)
        await page.locator('#relCard').scroll_into_view_if_needed(); await page.screenshot(path=OUT + '/r01-settings-connect.png')
        await tap('#relCard ' + A('relConectar'), 600)
        cs = await calls(); rq = find(cs, 'Health', 'requestAuthorization')
        check('asks Health Connect to read 7 types and write none', bool(rq) and len(rq[-1][2]['read']) == 7 and rq[-1][2]['write'] == [], rq[-1][2] if rq else None)
        check('connected and linked to the profile', await ev("relLigado() && LS.get('ij_rel_pid') === S.me"))
        check('settings card shows connected and what is read', 'Connected' in (await page.locator('#relCard').inner_text()), await page.locator('#relCard').inner_text())
        await page.locator('#relCard').scroll_into_view_if_needed(); await page.screenshot(path=OUT + '/r02-settings-connected.png')
        await tap('#sheet ' + A('fecharSheet'))

        # Today
        hoje = await page.locator('#relHoje').inner_text() if await page.locator('#relHoje').count() else ''
        check('Today shows steps, calories, resting heart rate and sleep', all(x in hoje for x in ['6,540', '420', '62', '6h30']), hoje)
        check('Today shows the XP from today\'s steps', '+12 XP' in hoje, hoje)
        await page.locator('#relHoje').scroll_into_view_if_needed(); await page.screenshot(path=OUT + '/r03-today.png')
        d = await ev("jornadaDados(S.me)")
        check('journey XP counts 7 days of steps (12 today + 6 x 18)', d['passosXp'] == 120, d['passosXp'])
        check('steps of each day saved with the profile', await ev("Object.keys((S.passos[S.me] || {}).dias || {}).length") == 7)

        # throttle: renders don't read again
        n0 = len(find(await calls(), 'Health', 'isAvailable'))
        for _ in range(5): await ev('render()'); await page.wait_for_timeout(50)
        n1 = len(find(await calls(), 'Health', 'isAvailable'))
        check('renders within 10 minutes do not read again', n1 == n0, [n0, n1])

        # a workout gets the watch's heart rate and calories
        await tap(A('iniciar')); await page.wait_for_selector('#ex-0')
        await page.fill('#kg-0-0', '100'); await page.fill('#rp-0-0', '10'); await page.locator('[data-a="ok"][data-i="0"][data-j="0"]').click(); await page.wait_for_timeout(300)
        if await page.locator(A('restFechar')).count(): await tap(A('restFechar'))
        await page.wait_for_timeout(1100)
        await tap(A('finalizar')); await tap(A('finSens', '[data-v="ok"]')); await tap(A('salvarTreino'), 500); await tap('#sheet ' + A('fecharSheet'))
        check('the new workout waits for the watch', await ev("relPendentes().length") == 1)
        await ev("relAtualizar(true)"); await page.wait_for_timeout(300)
        rel = await ev("(S.sessoes.find(s => s.pid === S.me) || {}).rel || null")
        check('workout saved with average/max heart rate and calories', bool(rel) and rel.get('fc') == 128 and rel.get('fcMax') == 162 and rel.get('kcal') == 310, rel)
        check('nothing left waiting', await ev("relPendentes().length") == 0)
        # a cardio typed in afterwards has no real clock times: left alone
        await ev("(async () => { S.cform = { modo: 'bike', minutos: '20', km: '', esforco: 6, fc: '', nota: '' }; await salvarCardio(); })()"); await page.wait_for_timeout(300)
        if await page.locator('#sheet:not([hidden]) ' + A('fecharSheet')).count(): await tap('#sheet ' + A('fecharSheet'))
        check('typed-in cardio is not matched to the watch', await ev("relPendentes().length") == 0 and await ev("!!S.cardio.find(c => c.pid === S.me) && !S.cardio.find(c => c.pid === S.me).rel"))
        hist = await ev("viewStats('')")
        check('history shows the workout heart rate and calories', '♥ 128 bpm (max 162)' in hist and '310 kcal' in hist)
        await ev("(() => { S.tab = 'plano'; render(); })()")
        await ev("(() => { document.getElementById('view').innerHTML = viewStats(''); })()"); await page.wait_for_timeout(200)
        await page.screenshot(path=OUT + '/r04-history.png', full_page=True)
        await ev("(() => { S.tab = 'hoje'; render(); })()")

        # coach and journey
        rc = await ev("regrasCoach(S.me)")
        check('coach data has today\'s watch numbers', 'Watch (Health Connect' in rc and 'steps today 6540' in rc and 'resting heart rate 62 bpm' in rc and 'sleep in the last 24 h 6h30' in rc, rc[-420:])
        check('coach data has the workout heart rate', 'watch: avg HR 128, max 162, 310 kcal' in rc)
        check('coach data has the recent steps', 'average steps on the previous 6 days 9200' in rc)
        check('journey explains XP from steps', 'Steps from the watch' in await ev("viewJornada()"))

        # in Portuguese
        await ev("setLang('pt'); render()"); await page.wait_for_timeout(200)
        hoje_pt = await page.locator('#relHoje').inner_text()
        check('Today card in Portuguese', 'Seu dia no relógio' in hoje_pt and '6.540' in hoje_pt and 'passos' in hoje_pt, hoje_pt)
        await page.locator('#relHoje').scroll_into_view_if_needed(); await page.screenshot(path=OUT + '/r05-today-pt.png')
        await tap('#langBtn', 400)
        await page.locator('#relCard').scroll_into_view_if_needed(); await page.screenshot(path=OUT + '/r06-settings-pt.png')
        card_pt = await page.locator('#relCard').inner_text()
        check('settings card in Portuguese', 'Conectado' in card_pt and 'Desconectar' in card_pt and 'Permissões na Conexão Saúde' in card_pt, card_pt)
        await tap('#relCard ' + A('relPerms'))
        check('Permissions opens Health Connect', bool(find(await calls(), 'Health', 'openHealthConnectSettings')))
        await tap('#relCard ' + A('relDesligar'), 300)
        check('disconnect stops reading and hides Today\'s card', await ev("!relLigado()") and await page.locator('#relHoje').count() == 0)
        check('steps XP already earned stays', (await ev("jornadaDados(S.me)"))['passosXp'] == 120)
        await tap('#sheet ' + A('fecharSheet'))
        await ev("setLang('en'); render()")

        # only heart rate allowed: last heart rate instead of resting
        await ev("window.__mockHealth = { available: true, permitir: ['heartRate'] }")
        await ev("relConectar()"); await page.wait_for_timeout(400)
        h2 = await page.locator('#relHoje').inner_text() if await page.locator('#relHoje').count() else ''
        check('only heart rate allowed: shows the last heart rate', '74' in h2 and 'bpm at' in h2 and '6,540' not in h2 and 'resting' not in h2, h2)
        await ev("relDesligar()")

        # nothing allowed
        await ev("window.__mockHealth = { available: true, permitir: [] }")
        await ev("relConectar()"); await page.wait_for_timeout(300)
        check('nothing allowed: stays disconnected', await ev("!relLigado() && LS.get('ij_rel_estado') === 'sem_perm'"))

        # Health Connect missing
        await ev("window.__mockHealth = { available: false }")
        await ev("relConectar()"); await page.wait_for_timeout(300)
        check('no Health Connect: offers Google Play', 'relHc' in await ev("relCardHTML()") and await ev("!relLigado()"))
        await ev("window.__mockHealth = { available: true }; LS.del('ij_rel_estado')")

        # connected, then Health Connect goes away: one try per 10 minutes, not a loop
        await ev("relConectar()"); await page.wait_for_timeout(300)
        await ev("window.__mockHealth.available = false; relAtualizar(true)"); await page.wait_for_timeout(300)
        n0 = len(find(await calls(), 'Health', 'isAvailable'))
        for _ in range(6): await ev('render()'); await page.wait_for_timeout(60)
        n1 = len(find(await calls(), 'Health', 'isAvailable'))
        check('without Health Connect it does not keep asking', n1 == n0, [n0, n1])
        check('the card says Health Connect is missing', 'relHc' in await ev("relCardHTML()"))
        h_ok = await page.locator('#relHoje').inner_text() if await page.locator('#relHoje').count() else ''
        check('Today says when the watch can\'t be read', 'Settings' in h_ok, h_ok)
        await ev("Object.assign(window.__mockHealth, { available: true, vazio: true }); relAtualizar(true)"); await page.wait_for_timeout(300)
        h3 = await page.locator('#relHoje').inner_text() if await page.locator('#relHoje').count() else ''
        check('no numbers yet: says to open the watch app', 'No watch numbers for today yet' in h3, h3)
        await ev("relDesligar()")

        # builds that don't offer it
        await ev("Nat.saude = false")
        check('older APK: settings offer the new version', 'apkNovo' in await ev("relCardHTML()"))
        await ev("Nat.saude = true; Nat.loja = 'play'")
        check('Google Play build: no watch card', await ev("relCardHTML() === '' && relModo() === ''"))
        await ev("Nat.loja = ''")
        check('XP explanation hidden where the watch is not offered (browser)', await ev("(() => { const s = Nat.saude; Nat.saude = null; const r = relXpLinha('x') === ''; Nat.saude = s; return r; })()"))

        # the app opened again while connected: Today's card comes back by itself
        await ev("window.__mockHealth = { available: true }; relConectar()"); await page.wait_for_timeout(400)
        await page.add_init_script("window.__mockHealth = { available: true, granted: ['steps', 'distance', 'calories', 'totalCalories', 'heartRate', 'restingHeartRate', 'sleep'] }")
        await page.reload(); await page.wait_for_selector('.tab[data-tab="hoje"]'); await page.wait_for_timeout(1200)
        h4 = await page.locator('#relHoje').inner_text() if await page.locator('#relHoje').count() else ''
        check('after reopening the app, Today shows the watch card', '6,540' in h4, h4)

        check('no JavaScript errors', not errs, errs[:5])
        print(f'\n{ok_n} passed, {len(falhas)} failed' + (': ' + '; '.join(falhas) if falhas else ''))
        await b.close()
asyncio.run(main())
