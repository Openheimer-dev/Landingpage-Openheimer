"""Local login UI and fail-closed session tests. No real accounts or email sends."""
import json, os
from playwright.sync_api import sync_playwright
base=os.environ.get('SITE_URL','http://127.0.0.1:3000')
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    page=browser.new_page()
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    calls=[]
    def auth_response(route):
        calls.append(route.request.url)
        if 'sendOobCode' in route.request.url:
            route.fulfill(status=200,content_type='application/json',body=json.dumps({'email':'local-test@example.test'}))
        else:
            route.fulfill(status=400,content_type='application/json',body=json.dumps({'error':{'code':400,'message':'INVALID_LOGIN_CREDENTIALS'}}))
    page.route('https://identitytoolkit.googleapis.com/**',auth_response)
    for width in [390,1440]:
        page.set_viewport_size({'width':width,'height':900})
        page.goto(base+'/cliente/entrar',wait_until='domcontentloaded')
        page.get_by_label('E-mail',exact=True).fill('local-test@example.test')
        page.get_by_label('Senha',exact=True).fill('local-test-password')
        page.get_by_role('button',name='Entrar',exact=True).click()
        page.get_by_role('status').filter(has_text='Não foi possível entrar').wait_for()
        assert page.url.endswith('/cliente/entrar')
        page.get_by_role('button',name='Esqueci minha senha').click()
        page.get_by_role('status').filter(has_text='Se houver uma conta habilitada').wait_for()
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
    assert any('signInWithPassword' in url for url in calls)
    assert any('sendOobCode' in url for url in calls)
    for path in ['/cliente','/cliente/projetos/local-test','/admin','/admin/clientes','/admin/projetos']:
        page.goto(base+path,wait_until='domcontentloaded')
        assert page.url.endswith('/cliente/entrar'),(path,page.url)
    assert page.request.post(base+'/api/auth/session',data={'idToken':'untrusted'}).status==403
    assert page.request.post(base+'/api/auth/session',headers={'Origin':'https://other.example.test'},data={'idToken':'untrusted'}).status==403
    result=page.request.post(base+'/api/auth/session',headers={'Origin':base},data={'idToken':'untrusted'})
    assert result.status in [401,503],result.status
    assert 'set-cookie' not in result.headers
    assert page.request.delete(base+'/api/auth/session',headers={'Origin':'https://other.example.test'}).status==403
    result=page.request.delete(base+'/api/auth/session',headers={'Origin':base})
    assert result.ok and 'Max-Age=0' in result.headers.get('set-cookie','')
    assert not errors,errors
    browser.close()
print('PASS: login errors/reset UX (mocked Firebase, no email sent), mobile/desktop, private route redirects, cross-origin rejection, untrusted token denial, logout cookie clearing. Real Firebase login/session still requires Admin credentials and provider configuration.')
