import { db, userId } from '../../../lib/db.js';

export async function POST(request) {
  const { id, feedback } = await request.json().catch(() => ({}));
  const user = userId(request);
  if (!user || !id || !['Happy', 'Neutral', 'Not happy'].includes(feedback)) return Response.json({}, { status: 400 });
  const { error } = await db().from('messages').update({ feedback, feedback_source: 'Human Provided' }).eq('id', id).eq('user_id', user);
  return Response.json({}, { status: error ? 500 : 200 });
}
