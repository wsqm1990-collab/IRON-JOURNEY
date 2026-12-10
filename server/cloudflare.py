# Prepares the Cloudflare account for the Swordbell server, then writes server/wrangler.deploy.toml.
# Runs in .github/workflows/servidor.yml with CLOUDFLARE_API_TOKEN and CLOUDFLARE_ACCOUNT_ID set.
#  1. finds (or creates) the KV namespace that keeps each phone's monthly AI spending;
#  2. finds (or creates) the account's workers.dev address;
#  3. writes the deploy config and prints the server's address for the next steps.
import json, os, secrets, sys, urllib.error, urllib.request

API = 'https://api.cloudflare.com/client/v4'
TOKEN = os.environ['CLOUDFLARE_API_TOKEN'].strip()
CONTA = os.environ['CLOUDFLARE_ACCOUNT_ID'].strip()
AQUI = os.path.dirname(os.path.abspath(__file__))
KV_TITULO = 'swordbell-uso'
NOME = 'swordbell-api'


def chamar(metodo, caminho, corpo=None):
    dados = json.dumps(corpo).encode() if corpo is not None else None
    req = urllib.request.Request(API + caminho, data=dados, method=metodo, headers={
        'Authorization': 'Bearer ' + TOKEN, 'Content-Type': 'application/json'})
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            return json.loads(r.read().decode() or '{}')
    except urllib.error.HTTPError as e:
        try:
            return json.loads(e.read().decode() or '{}')
        except Exception:
            return {'success': False, 'errors': [{'code': e.code, 'message': str(e)}]}


def erros(r):
    return '; '.join(f"{x.get('code')}: {x.get('message')}" for x in (r.get('errors') or [])) or 'unknown error'


# 1. the KV namespace
r = chamar('GET', f'/accounts/{CONTA}/storage/kv/namespaces?per_page=100')
if not r.get('success'):
    sys.exit('Cloudflare refused the token or the account id (' + erros(r) + '). Check the CLOUDFLARE_API_TOKEN and CLOUDFLARE_ACCOUNT_ID secrets.')
kv = next((n['id'] for n in r.get('result') or [] if n.get('title') == KV_TITULO), None)
if not kv:
    r = chamar('POST', f'/accounts/{CONTA}/storage/kv/namespaces', {'title': KV_TITULO})
    if not r.get('success'):
        sys.exit('Could not create the KV namespace: ' + erros(r))
    kv = r['result']['id']
    print('created the KV namespace', KV_TITULO)
else:
    print('KV namespace', KV_TITULO, 'already there')

# 2. the account's workers.dev address
r = chamar('GET', f'/accounts/{CONTA}/workers/subdomain')
sub = (r.get('result') or {}).get('subdomain') if r.get('success') else None
if not sub:
    for _ in range(3):
        nome = 'swordbell-' + secrets.token_hex(3)
        r = chamar('PUT', f'/accounts/{CONTA}/workers/subdomain', {'subdomain': nome})
        if r.get('success'):
            sub = (r.get('result') or {}).get('subdomain') or nome
            print('created the workers.dev address', sub)
            break
    if not sub:
        sys.exit('Could not create a workers.dev address (' + erros(r) + '). Open Workers & Pages once in the Cloudflare dashboard and run this again.')
else:
    print('workers.dev address:', sub)

# 3. the deploy config
base = open(os.path.join(AQUI, 'wrangler.toml'), encoding='utf-8').read().rstrip()
open(os.path.join(AQUI, 'wrangler.deploy.toml'), 'w', encoding='utf-8').write(
    base + f'\n\n[[kv_namespaces]]\nbinding = "USO"\nid = "{kv}"\n')
url = f'https://{NOME}.{sub}.workers.dev'
print('server address:', url)
saida = os.environ.get('GITHUB_OUTPUT')
if saida:
    with open(saida, 'a', encoding='utf-8') as f:
        f.write(f'url={url}\n')
