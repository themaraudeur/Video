exports.handler = async (event) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Content-Type': 'application/json'
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers, body: '' };
  }

  try {
    const apiKey = process.env.REPLICATE_API_KEY;
    if (!apiKey) throw new Error('Clé API Replicate manquante dans les variables Netlify');

    // GET = poll prediction, POST = create prediction
    let url, method, body;

    if (event.httpMethod === 'GET') {
      const id = event.queryStringParameters?.id;
      if (!id) throw new Error('ID de prédiction manquant');
      url = `https://api.replicate.com/v1/predictions/${id}`;
      method = 'GET';
    } else {
      url = 'https://api.replicate.com/v1/predictions';
      method = 'POST';
      body = event.body;
    }

    const res = await fetch(url, {
      method,
      headers: {
        'Authorization': `Token ${apiKey}`,
        'Content-Type': 'application/json',
        'Prefer': 'respond-async'
      },
      ...(body ? { body } : {})
    });

    const data = await res.json();
    return { statusCode: res.status, headers, body: JSON.stringify(data) };

  } catch (err) {
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ detail: err.message })
    };
  }
};
