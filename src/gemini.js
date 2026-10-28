export async function callGeminiProAPI(prompt, systemInstruction = "", apiKey) {
  if (!apiKey) {
    throw new Error("Chave da API não configurada. Salve-a na aba Assistente IA.");
  }
  
  // Voltando definitivamente para o Google AI usando a versão Gemini 3.5 Flash
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash:generateContent?key=${apiKey}`;
  
  const finalPrompt = systemInstruction ? `${systemInstruction}\n\n[Mensagem do Usuário]: ${prompt}` : prompt;
  
  const payload = {
    contents: [{
      role: "user",
      parts: [{ text: finalPrompt }]
    }]
  };

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    const err = await response.json();
    throw new Error(err.error?.message || "Erro na API do Google");
  }

  const data = await response.json();
  return data.candidates[0].content.parts[0].text;
}
