import { db, userId } from '../../../lib/db.js';

export async function GET(request) {
  const user = userId(request) || crypto.randomUUID();
  const { data, error } = await db().from('messages').select('*').eq('user_id', user).order('created_at', { ascending: false }).limit(300);
  if (error) console.error('history:', error.message);
  return Response.json({ rows: (data || []).reverse() }, {
    headers: { 'Set-Cookie': `uid=${user}; Path=/; HttpOnly; SameSite=Lax; Max-Age=31536000${process.env.NODE_ENV === 'production' ? '; Secure' : ''}` },
  });
}
