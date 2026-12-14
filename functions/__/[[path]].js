const FIREBASE_AUTH_UPSTREAM = 'https://solyminxorders.firebaseapp.com';
const ALLOWED_PREFIXES = ['/__/auth/', '/__/firebase/'];
const FORWARDED_REQUEST_HEADERS = [
  'accept',
  'accept-language',
  'content-type',
  'cookie',
  'origin',
  'referer',
  'user-agent',
];

export async function onRequest(context) {
  const { request } = context;
  const incomingUrl = new URL(request.url);

  if (!ALLOWED_PREFIXES.some((prefix) => incomingUrl.pathname.startsWith(prefix))) {
    return new Response('Not Found', { status: 404 });
  }

  const upstreamUrl = new URL(incomingUrl.pathname + incomingUrl.search, FIREBASE_AUTH_UPSTREAM);
  const headers = new Headers();

  for (const headerName of FORWARDED_REQUEST_HEADERS) {
    const value = request.headers.get(headerName);
    if (value) {
      headers.set(headerName, value);
    }
  }

  const method = request.method.toUpperCase();
  const hasBody = method !== 'GET' && method !== 'HEAD';

  const upstreamResponse = await fetch(upstreamUrl.toString(), {
    method,
    headers,
    body: hasBody ? request.body : undefined,
    redirect: 'manual',
  });

  const responseHeaders = new Headers(upstreamResponse.headers);
  responseHeaders.delete('x-frame-options');

  return new Response(upstreamResponse.body, {
    status: upstreamResponse.status,
    statusText: upstreamResponse.statusText,
    headers: responseHeaders,
  });
}
