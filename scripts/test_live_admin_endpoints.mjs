import assert from 'node:assert/strict';

async function testLiveEndpoints() {
  console.log('=== TESTE DE ENDPOINTS LIVE DE PRODUÇÃO ===\n');
  const urls = [
    { url: 'https://openpage-blush.vercel.app/admin/clientes', name: 'Admin Clientes' },
    { url: 'https://openpage-blush.vercel.app/admin/projetos', name: 'Admin Projetos' },
    { url: 'https://openpage-blush.vercel.app/admin', name: 'Admin Dashboard' },
    { url: 'https://openpage-blush.vercel.app/cliente/ativar', name: 'Cliente Ativar' },
    { url: 'https://openpage-blush.vercel.app/cliente/entrar', name: 'Cliente Entrar' },
  ];

  for (const item of urls) {
    const res = await fetch(item.url, { redirect: 'manual' });
    console.log(`[${item.name}] Status: ${res.status}`);
    assert.ok(res.status === 200 || res.status === 307 || res.status === 302, `Status inesperado para ${item.url}: ${res.status}`);
    const text = await res.text();
    assert.equal(text.includes('42703'), false, `Erro 42703 encontrado em ${item.url}!`);
    assert.equal(text.includes('column "country_code" does not exist'), false, `Erro country_code encontrado em ${item.url}!`);
  }

  console.log('\n✓ Todos os endpoints live responderam sem erro 42703 e sem falhas de banco de dados!');
}

testLiveEndpoints().catch(err => {
  console.error('\n❌ Falha no teste de endpoints:', err);
  process.exit(1);
});
