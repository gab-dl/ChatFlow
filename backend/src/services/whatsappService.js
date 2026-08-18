const graphVersion = process.env.WHATSAPP_GRAPH_API_VERSION;
const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
const accessToken = process.env.WHATSAPP_ACCESS_TOKEN;

function getConfiguration() {
  if (!graphVersion || !phoneNumberId || !accessToken) {
    throw new Error('WhatsApp no est\u00e1 configurado. Faltan WHATSAPP_GRAPH_API_VERSION, WHATSAPP_PHONE_NUMBER_ID o WHATSAPP_ACCESS_TOKEN.');
  }

  return { graphVersion, phoneNumberId, accessToken };
}

export function isWhatsAppConfigured() {
  return Boolean(graphVersion && phoneNumberId && accessToken);
}

export async function sendWhatsAppTextMessage(to, body) {
  const config = getConfiguration();
  const response = await fetch(
    `https://graph.facebook.com/${config.graphVersion}/${config.phoneNumberId}/messages`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${config.accessToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        recipient_type: 'individual',
        to,
        type: 'text',
        text: { preview_url: false, body }
      })
    }
  );

  const data = await response.json();
  if (!response.ok) {
    console.error('WhatsApp Cloud API error:', data);
    throw new Error(data?.error?.message || 'WhatsApp no pudo enviar el mensaje');
  }

  return data;
}
