export async function callOpenAIAPI(chatHistory, systemInstruction = "", apiKey) {
  if (!apiKey || apiKey.includes('SUA-CHAVE')) {
    throw new Error("Chave da API do ChatGPT não configurada. Cole-a no arquivo main.js.");
  }
  
  // Endpoint oficial da OpenAI
  const url = `https://api.openai.com/v1/chat/completions`;
  
  const messages = [];
  if (systemInstruction) {
    // Modelos o1 e o3 suportam o papel "developer" para instruções de sistema
    messages.push({ role: "developer", content: systemInstruction });
  }
  
  // Injeta todo o histórico da conversa para dar memória à IA
  messages.push(...chatHistory);
  
  const payload = {
    model: "o3-mini", // O modelo de raciocínio avançado da OpenAI (ele "pensa" e se corrige sozinho antes de responder)
    messages: messages,
    // Modelos de raciocínio (o1/o3) não aceitam o parâmetro temperature, eles mesmos gerenciam isso.
  };

  const response = await fetch(url, {
    method: 'POST',
    headers: { 
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    const err = await response.json();
    throw new Error(err.error?.message || "Erro na API da OpenAI (Verifique se há saldo na conta)");
  }

  const data = await response.json();
  return data.choices[0].message.content;
}
