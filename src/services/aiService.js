/**
 * Real AI Service for CashSave
 * Integrates with OpenAI Chat Completions API.
 */

export const getFinancialAdvice = async (conversationHistory, transactions) => {
  try {
    const apiKey = process.env.EXPO_PUBLIC_OPENAI_API_KEY;

    if (!apiKey) {
      throw new Error("Missing AI API Key");
    }

    const url = "https://api.openai.com/v1/chat/completions";

    // "Train the algorithm" by grounding it perfectly in the reality of the app's state
    const systemPrompt = `You are a highly intelligent, precise financial advisor embedded in the CashSave app. 
You must analyze the user's uploaded spending data and answer their questions with 100% mathematical accuracy. 
Never guess numbers or hallucinate transactions. If a transaction doesn't exist to answer a query, state you don't have that information.
Your tone should be professional, encouraging, and easy to read.

Here is the user's current exact transaction history in JSON format:
${JSON.stringify(transactions, null, 2)}`;

    // Map our app's message objects into OpenAI's required format
    const mappedMessages = conversationHistory.map((msg) => ({
      role: msg.sender === "user" ? "user" : "assistant",
      content: msg.text
    }));

    const body = {
      model: "gpt-4o",
      messages: [
        { role: "system", content: systemPrompt },
        ...mappedMessages
      ],
      // Low temperature for highly deterministic/accurate math
      temperature: 0.1,
      max_tokens: 1000
    };

    console.log("Sending chat request to OpenAI...", body.messages.length - 1, "messages sent.");
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`
      },
      body: JSON.stringify(body)
    });

    const result = await response.json();

    if (result.error) {
      console.error("OpenAI Chat API Error:", result.error);
      throw new Error(result.error.message);
    }

    const aiMessage = result.choices?.[0]?.message?.content;
    if (!aiMessage) {
      throw new Error("Empty response from OpenAI");
    }

    return aiMessage;
  } catch (error) {
    console.error("AI Service Failure:", error);
    return "I'm having trouble analyzing your financial data right now. Please check your data connection and try again.";
  }
};

