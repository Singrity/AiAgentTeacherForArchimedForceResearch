const input = $input.first().json;

const body = input.body || {};

const sessionId =
  body.session_id ||
  `sess_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;

const userMessage = (body.user_message || '').trim();

if (!userMessage) {
  throw new Error('user_message is required');
}

return [{
  json: {
    session_id: sessionId,
    user_message: userMessage,
  }
}];
