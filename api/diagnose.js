export default async function handler(req, res) {
    if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
    
    const { message, lang } = req.body;
    const apiKey = process.env.GEMINI_API_KEY; 

    if (!apiKey) {
        return res.status(200).json({ reply: "System Error: GEMINI_API_KEY is missing in Vercel settings." });
    }

    const langInstruction = lang === 'zh' 
        ? "Reply in Traditional Chinese (繁體中文)." 
        : lang === 'fr' 
        ? "Reply in French (Français)." 
        : "Reply in English.";

    try {
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${apiKey}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                contents: [{ 
                    parts: [{ 
                        text: `You are a professional automotive technician and electronics specialist for Phoenix Auto.852 (Toronto & GTA mobile service specializing in maintenance/repair, remote starters, electronics upgrades, and computer diagnostics). A customer says: "${message}". Suggest 2-3 likely causes or solutions concisely and professionally. ${langInstruction}` 
                    }] 
                }]
            })
        });
        
        const data = await response.json();

        if (!response.ok) {
            const errMsg = data.error?.message || response.statusText;
            return res.status(200).json({ reply: `API Error: ${errMsg}` });
        }

        const reply = data.candidates?.[0]?.content?.parts?.[0]?.text || "I'm sorry, I can't help with that right now.";
        return res.status(200).json({ reply });
    } catch (e) {
        return res.status(200).json({ reply: "Connection failed. Please try again or contact us on WhatsApp." });
    }
}
