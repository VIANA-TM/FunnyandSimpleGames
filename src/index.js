export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    // مدیریت CORS برای تست راحت‌تر
    if (request.method === 'OPTIONS') {
      return new Response(null, {
        status: 204,
        headers: corsHeaders(),
      });
    }

    // 1) Webhook بات تلگرام
    if (url.pathname === '/api/telegram/webhook' && request.method === 'POST') {
      try {
        const update = await request.json();
        await handleTelegramUpdate(update, url.origin, env);
        return new Response('OK', { status: 200 });
      } catch (err) {
        return new Response('Bad Request', { status: 400 });
      }
    }

    // 2) تست سلامت بک‌اند
    if (url.pathname === '/api/health' && request.method === 'GET') {
      return jsonResponse({ ok: true, message: 'Backend is running on Cloudflare Worker' });
    }

    // 3) ثبت نتیجه بازی (نمونه ساده برای تمرین)
    if (url.pathname === '/api/result' && request.method === 'POST') {
      try {
        const body = await request.json();
        const { mode, winner, user } = body;

        // اگر KV ساخته و در wrangler.toml وصل کرده باشی، اینجا ذخیره می‌شود
        if (env.GAME_KV) {
          const key = `result:${Date.now()}:${user?.id || 'guest'}`;
          await env.GAME_KV.put(key, JSON.stringify({ mode, winner, user, at: new Date().toISOString() }));
        }

        return jsonResponse({ ok: true, saved: Boolean(env.GAME_KV), received: { mode, winner } });
      } catch (err) {
        return jsonResponse({ ok: false, error: 'Invalid JSON' }, 400);
      }
    }

    // 4) سرو فایل‌های فرانت‌اند از پوشه public
    if (env.ASSETS) {
      return env.ASSETS.fetch(request);
    }

    return new Response('Not Found', { status: 404 });
  },
};

async function handleTelegramUpdate(update, origin, env) {
  const message = update.message;
  if (!message || !message.chat) return;

  const chatId = message.chat.id;
  const text = (message.text || '').trim();
  const miniAppUrl = `${origin}/`;

  if (text === '/start' || text === '/games') {
    const payload = {
      chat_id: chatId,
      text: 'سلام! برای شروع بازی «نبرد سربازان» روی دکمه زیر بزن:',
      reply_markup: {
        inline_keyboard: [
          [
            {
              text: '🎮 باز کردن مینی‌اپ',
              web_app: { url: miniAppUrl },
            },
          ],
        ],
      },
    };

    await fetch(`https://api.telegram.org/bot${env.BOT_TOKEN}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  }
}

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...corsHeaders(),
    },
  });
}

function corsHeaders() {
  return {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  };
}