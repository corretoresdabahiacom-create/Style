import Anthropic from '@anthropic-ai/sdk';

let anthropicClient: Anthropic | null = null;

export function getAnthropic(): Anthropic {
  if (!anthropicClient) {
    const key = process.env.ANTHROPIC_API_KEY;
    if (!key) {
      throw new Error('ANTHROPIC_API_KEY environment variable is required');
    }
    anthropicClient = new Anthropic({
      apiKey: key,
      dangerouslyAllowBrowser: true // Since we are calling from frontend as per guidelines
    });
  }
  return anthropicClient;
}

const NO_TEXT_INSTRUCTION = "CRITICAL: DO NOT include any text, words, letters, characters, logos, emblems, brand names, or watermarks in the image. All clothing, accessories, and backgrounds must be completely clean and unbranded. No text should appear anywhere in the final image. This is a strict requirement.";

export async function analyzeGroomingAnthropic(imageB64: string, gender: string, language: string = 'pt') {
  const anthropic = getAnthropic();
  
  const prompt = `Analyze this person's face and bust area for grooming and personal care.
    Provide detailed, personalized tips for:
    1. Skin care (based on visible skin type/condition).
    2. Beard/Facial hair (if applicable).
    3. Eyebrows.
    4. Oral care/Smile.
    5. Bust/Posture/Shoulder care.
    
    Also, identify:
    - faceShape: The detected face shape.
    - bustAnalysis: Analysis of the bust/shoulder area.
    - styleScore: A numerical score from 0 to 100 representing the overall style harmony and potential.
    
    IMPORTANT: 
    - All descriptions and tips MUST be written in ${language === 'pt' ? 'Portuguese (Brazil)' : 'English'}.
    - Return ONLY valid JSON data matching this structure:
    {
      "faceShape": "string",
      "bustAnalysis": "string",
      "styleScore": number,
      "tips": {
        "skin": "string",
        "beard": "string",
        "eyebrows": "string",
        "oral": "string",
        "bust": "string"
      }
    }`;

  try {
    const match = imageB64.match(/^data:(image\/[a-zA-Z+]+);base64,(.+)$/);
    if (!match) throw new Error("Invalid image format");

    const response = await anthropic.messages.create({
      model: "claude-3-5-sonnet-20241022",
      max_tokens: 1500,
      messages: [
        {
          role: "user",
          content: [
            {
              type: "image",
              source: {
                type: "base64",
                media_type: match[1] as any,
                data: match[2],
              }
            },
            { type: "text", text: prompt }
          ]
        }
      ]
    });

    const textContent = response.content.find(c => c.type === 'text');
    if (textContent && textContent.type === 'text') {
      const jsonMatch = textContent.text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
      return JSON.parse(textContent.text);
    }
    throw new Error("No text content returned from Claude");
  } catch (error) {
    console.error('Anthropic Grooming Analysis Error:', error);
    throw error;
  }
}

export async function analyzeFaceShapeAnthropic(imageB64: string, language: string = 'pt') {
  const anthropic = getAnthropic();
  
  const prompt = `Analyze this person's face shape and provide a brief style recommendation for hair and clothing. 
    Also provide a 'styleScore' from 0 to 100 representing the overall facial harmony.
    
    IMPORTANT: 
    - The 'faceShape' and 'recommendation' fields MUST be written in ${language === 'pt' ? 'Portuguese (Brazil)' : 'English'}.
    - Return ONLY valid JSON data matching this structure:
    {
      "faceShape": "string",
      "recommendation": "string",
      "styleScore": number
    }`;

  try {
    const match = imageB64.match(/^data:(image\/[a-zA-Z+]+);base64,(.+)$/);
    if (!match) throw new Error("Invalid image format");

    const response = await anthropic.messages.create({
      model: "claude-3-5-sonnet-20241022",
      max_tokens: 1000,
      messages: [
        {
          role: "user",
          content: [
            {
              type: "image",
              source: {
                type: "base64",
                media_type: match[1] as any,
                data: match[2],
              }
            },
            { type: "text", text: prompt }
          ]
        }
      ]
    });

    const textContent = response.content.find(c => c.type === 'text');
    if (textContent && textContent.type === 'text') {
      const jsonMatch = textContent.text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
      return JSON.parse(textContent.text);
    }
    throw new Error("No text content returned from Claude");
  } catch (error) {
    console.error('Anthropic Face Shape Analysis Error:', error);
    throw error;
  }
}
export async function generateOutfitBreakdownAnthropic(
  imagesB64: string[],
  gender: string,
  language: string = 'pt'
): Promise<any> {
  const anthropic = getAnthropic();
  const isFemale = gender === 'feminino';

  const prompt = `
    Analyze these fashion images and provide a detailed breakdown of every clothing item and accessory shown.
    Include:
    1. Clothing items (tops, bottoms, outerwear).
    2. Accessories (watches, bracelets, chains, eyewear, etc.).
    3. Footwear (shoes, sneakers, boots).
    4. ${isFemale ? 'Detailed makeup description (tones, lipstick color, style).' : 'Grooming details (hair style, beard style if applicable).'}
    
    For each item, provide:
    - name: Short name of the item.
    - description: Detailed description of the item's style, material, and color.
    - imagePrompt: A specific prompt to generate a high-quality studio shot of just this single item on a white background. ${NO_TEXT_INSTRUCTION}
    
    IMPORTANT: 
    - The 'name' and 'description' fields MUST be written in ${language === 'pt' ? 'Portuguese (Brazil)' : 'English'}.
    - If gender is ${gender}, you MUST return the ${isFemale ? 'makeup' : 'grooming'} field in the JSON.
    - Provide a 'styleScore' from 0 to 100 representing the overall outfit harmony and trendiness.
    - Return ONLY valid JSON data matching this structure:
    {
      "styleScore": number,
      "clothingItems": [{ "name": "string", "description": "string", "imagePrompt": "string" }],
      "accessories": [{ "name": "string", "description": "string", "imagePrompt": "string" }],
      "footwear": [{ "name": "string", "description": "string", "imagePrompt": "string" }],
      "makeup": { "description": "string", "tones": "string", "lipstickColor": "string", "imagePrompt": "string" },
      "grooming": { "description": "string", "style": "string", "imagePrompt": "string" }
    }
  `;

  try {
    const contentBlocks: any[] = imagesB64.map(img => {
      // Extract base64 data and mime type
      const match = img.match(/^data:(image\/[a-zA-Z+]+);base64,(.+)$/);
      if (!match) return null;
      return {
        type: "image",
        source: {
          type: "base64",
          media_type: match[1],
          data: match[2],
        }
      };
    }).filter(Boolean);

    contentBlocks.push({ type: "text", text: prompt });

    const response = await anthropic.messages.create({
      model: "claude-3-5-sonnet-20241022",
      max_tokens: 2000,
      messages: [
        {
          role: "user",
          content: contentBlocks
        }
      ]
    });

    // Parse the JSON response from Claude
    const textContent = response.content.find(c => c.type === 'text');
    if (textContent && textContent.type === 'text') {
      // Find JSON block in case Claude wraps it in markdown
      const jsonMatch = textContent.text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
      return JSON.parse(textContent.text);
    }
    
    throw new Error("No text content returned from Claude");
  } catch (error) {
    console.error('Anthropic Breakdown Error:', error);
    throw error;
  }
}

export async function analyzeBiometricsAnthropic(imageB64: string, audioB64?: string, language: string = 'pt') {
  const anthropic = getAnthropic();
  
  const prompt = `Analyze this person's facial expression and micro-expressions to detect:
    1. Current Mood (e.g., Energetic, Calm, Stressed, Creative).
    2. Estimated Heart Rate (BPM) based on subtle skin color variations (simulated analysis).
    3. Psychological State (e.g., Focused, Relaxed, Anxious, Confident).
    
    IMPORTANT: 
    - The 'mood', 'psychologicalState', and 'recommendation' fields MUST be written in ${language === 'pt' ? 'Portuguese (Brazil)' : 'English'}.
    - Return ONLY valid JSON data matching this structure:
    {
      "mood": "string",
      "heartRate": number,
      "psychologicalState": "string",
      "recommendation": "string"
    }`;

  try {
    const match = imageB64.match(/^data:(image\/[a-zA-Z+]+);base64,(.+)$/);
    if (!match) throw new Error("Invalid image format");

    const response = await anthropic.messages.create({
      model: "claude-3-5-sonnet-20241022",
      max_tokens: 1000,
      messages: [
        {
          role: "user",
          content: [
            {
              type: "image",
              source: {
                type: "base64",
                media_type: match[1] as any,
                data: match[2],
              }
            },
            { type: "text", text: prompt }
          ]
        }
      ]
    });

    const textContent = response.content.find(c => c.type === 'text');
    if (textContent && textContent.type === 'text') {
      const jsonMatch = textContent.text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
      return JSON.parse(textContent.text);
    }
    throw new Error("No text content returned from Claude");
  } catch (error) {
    console.error('Anthropic Biometric Analysis Error:', error);
    throw error;
  }
}
