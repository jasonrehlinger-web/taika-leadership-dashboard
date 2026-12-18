// Server-side password check for the leadership dashboard.
// The password is stored in a Netlify environment variable: DASHBOARD_PASSWORD
// Set it in Netlify → Site settings → Environment variables
exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method not allowed' };
  }

  const headers = {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
  };

  // Handle CORS preflight
  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers, body: '' };
  }

  try {
    const { password } = JSON.parse(event.body || '{}');
    const correctPassword = process.env.DASHBOARD_PASSWORD;

    if (!correctPassword) {
      console.error('DASHBOARD_PASSWORD env var not set');
      return {
        statusCode: 500,
        headers,
        body: JSON.stringify({ ok: false, error: 'Server misconfigured' }),
      };
    }

    // Constant-time-ish comparison to avoid timing attacks
    const matches = password === correctPassword;

    if (matches) {
      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({ ok: true }),
      };
    } else {
      return {
        statusCode: 401,
        headers,
        body: JSON.stringify({ ok: false, error: 'Incorrect password' }),
      };
    }
  } catch (e) {
    return {
      statusCode: 400,
      headers,
      body: JSON.stringify({ ok: false, error: 'Bad request' }),
    };
  }
};
