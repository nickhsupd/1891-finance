export const config = {
  matcher: '/((?!_vercel|favicon.ico).*)',
}

const PASSWORD = 'calbeta'
const COOKIE_NAME = 'phipsi_auth'
const COOKIE_VALUE = 'ok'
const MAX_AGE = 60 * 60 * 24 * 30 // 30 days

function safeRedirect(value) {
  if (typeof value !== 'string' || !value.startsWith('/')) return '/'
  if (value.startsWith('//')) return '/'
  return value
}

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function unlockPage(redirect, opts = {}) {
  const { error = false } = opts
  const safeRedir = escapeHtml(safeRedirect(redirect))
  const errBlock = error
    ? '<p class="error">Incorrect password.</p>'
    : ''
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Stanford Phi Psi Endowment</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;700&family=Playfair+Display:wght@700&display=swap" rel="stylesheet">
<style>
  * { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; height: 100%; }
  body {
    font-family: 'Inter', system-ui, sans-serif;
    background: #fff;
    color: #2E2D29;
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 100vh;
    padding: 2rem;
  }
  main {
    width: 100%;
    max-width: 380px;
    text-align: center;
  }
  .eyebrow {
    font-size: 0.72rem;
    font-weight: 700;
    letter-spacing: 0.18em;
    text-transform: uppercase;
    color: #8C1515;
    margin: 0 0 0.6rem;
  }
  h1 {
    font-family: 'Playfair Display', Georgia, serif;
    font-weight: 700;
    font-size: 2.4rem;
    margin: 0 0 0.5rem;
    letter-spacing: -0.01em;
    color: #2E2D29;
  }
  .subtitle {
    color: #53534e;
    font-size: 0.95rem;
    margin: 0 0 2.5rem;
  }
  form {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
  }
  input[type=password] {
    width: 100%;
    padding: 0.75rem 1rem;
    font-family: inherit;
    font-size: 1rem;
    color: #2E2D29;
    background: #fff;
    border: 1px solid #d1d5db;
    border-radius: 6px;
    outline: none;
    transition: border-color 0.15s ease;
  }
  input[type=password]:focus {
    border-color: #8C1515;
  }
  button {
    width: 100%;
    padding: 0.75rem 1rem;
    font-family: inherit;
    font-size: 0.95rem;
    font-weight: 600;
    color: #fff;
    background: #8C1515;
    border: none;
    border-radius: 6px;
    cursor: pointer;
    transition: background 0.15s ease;
  }
  button:hover { background: #5E0B0B; }
  .error {
    margin: 0.5rem 0 0;
    color: #b91c1c;
    font-size: 0.85rem;
  }
  .footer {
    margin-top: 2.5rem;
    font-size: 0.75rem;
    color: #9ca3af;
  }
</style>
</head>
<body>
<main>
<p class="eyebrow">Phi Kappa Psi &#183; California Beta</p>
<h1>Stanford Phi Psi Endowment</h1>
<p class="subtitle">For brothers and alumni</p>
<form method="POST" action="/_unlock" autocomplete="off">
<input type="hidden" name="redirect" value="${safeRedir}">
<input type="password" name="password" placeholder="Enter password" autofocus required>
<button type="submit">Unlock</button>
${errBlock}
</form>
<p class="footer">Confidential</p>
</main>
</body>
</html>`
  return new Response(html, {
    status: error ? 401 : 200,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  })
}

export default async function middleware(request) {
  const url = new URL(request.url)

  if (url.pathname === '/_unlock' && request.method === 'POST') {
    let password = ''
    let redirect = '/'
    try {
      const form = await request.formData()
      password = String(form.get('password') || '')
      redirect = String(form.get('redirect') || '/')
    } catch (_) {}

    if (password === PASSWORD) {
      return new Response(null, {
        status: 302,
        headers: {
          'Location': safeRedirect(redirect),
          'Set-Cookie': `${COOKIE_NAME}=${COOKIE_VALUE}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${MAX_AGE}`,
          'Cache-Control': 'no-store',
        },
      })
    }

    return unlockPage(redirect, { error: true })
  }

  const cookies = request.headers.get('cookie') || ''
  const authed = cookies.split(';').some(c => c.trim() === `${COOKIE_NAME}=${COOKIE_VALUE}`)

  if (authed) return

  return unlockPage(url.pathname + url.search)
}
