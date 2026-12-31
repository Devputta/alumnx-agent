export function proxy(request) {
  const expected = 'Basic ' + btoa(`admin:${process.env.ADMIN_PASSWORD}`);
  if (process.env.ADMIN_PASSWORD && request.headers.get('authorization') === expected) return;
  return new Response('Login required', { status: 401, headers: { 'WWW-Authenticate': 'Basic realm="Dashboard"' } });
}
export const config = { matcher: ['/dashboard', '/dashboard/:path*'] };
