import * as FileSystem from "expo-file-system";
import * as ImageManipulator from "expo-image-manipulator";

/**
 * Live OCR Service for CashSave
 * Integrates with OpenAI Vision API (gpt-4o).
 */

export const performOCR = async (imageUri) => {
  console.log("====== STARTING OPENAI OCR ======");
  console.log("Image URI:", imageUri);
  
  try {
    const apiKey = process.env.EXPO_PUBLIC_OPENAI_API_KEY;

    if (!apiKey) {
      console.error("ERROR: Missing OpenAI API Key");
      throw new Error("Missing OpenAI API Key. Please add EXPO_PUBLIC_OPENAI_API_KEY to your .env file and restart Expo with `npx expo start -c`.");
    }

    console.log("Compressing image and generating base64...");
    // Crucial fix: Shrink the image so React Native memory doesn't crash on huge Base64 strings
    // and OpenAI payload limits are not exceeded.
    const manipResult = await ImageManipulator.manipulateAsync(
      imageUri,
      [{ resize: { width: 800 } }], // Resize width, keep aspect ratio
      { compress: 0.7, format: ImageManipulator.SaveFormat.JPEG, base64: true }
    );
    
    // Strip any possible newlines
    const base64Data = manipResult.base64.replace(/[\r\n]+/g, "");
    console.log("Image compression successful. Base64 Length:", base64Data.length);

    const url = `https://api.openai.com/v1/chat/completions`;
    
    const body = {
      model: "gpt-4o",
      response_format: { type: "json_object" }, // Crucial fix: Enforce valid JSON structure
      messages: [
        {
          role: "system",
          content: `You are a receipt parser. Extract the following from the receipt image and return ONLY a valid JSON object without markdown formatting. Use this schema:
{
  "merchant": "string",
  "amount": number,
  "date": "YYYY-MM-DD",
  "category": "string (e.g. Food & Dining, Shopping, Transport, Utilities, Entertainment, Groceries, etc)"
}`
        },
        {
          role: "user",
          content: [
            {
              type: "image_url",
              image_url: {
                url: `data:image/jpeg;base64,${base64Data}`    // Strict format requires the data URI prefix
              }
            }
          ]
        }
      ],
      max_tokens: 500,
      temperature: 0.1,
    };

    console.log("Sending request to OpenAI API...");
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`
      },
      body: JSON.stringify(body),
    });

    console.log("OpenAI API response status:", response.status);
    const result = await response.json();
    
    if (result.error) {
       console.error("OpenAI API Error Result:", JSON.stringify(result.error, null, 2));
       throw new Error(`OpenAI API Error: ${result.error.message}`);
    }

    const content = result.choices?.[0]?.message?.content;
    if (!content) {
      throw new Error("No text was recognizable or returned by the model.");
    }

    // Parse the JSON content
    let parsedData;
    try {
      const cleanJson = content.replace(/```json/g, "").replace(/```/g, "").trim();
      parsedData = JSON.parse(cleanJson);
      console.log("Successfully parsed JSON data:", parsedData);
    } catch (e) {
      console.error("Failed to parse JSON strictly. Raw string:", content);
      throw new Error("Failed to parse receipt data. Please check the terminal logs.");
    }

    return { ...parsedData, confidence: 0.95 };

  } catch (err) {
    console.error("====== OCR FATAL FAILURE ======");
    console.error(err);
    throw err;
  }
};

