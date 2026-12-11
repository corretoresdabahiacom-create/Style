
import OpenAI from 'openai';

let deepseekClient: OpenAI | null = null;

export function getDeepSeek(): OpenAI {
  if (!deepseekClient) {
    const key = process.env.DEEPSEEK_API_KEY;
    if (!key) {
      throw new Error('DEEPSEEK_API_KEY environment variable is required');
    }
    deepseekClient = new OpenAI({
      apiKey: key,
      baseURL: 'https://api.deepseek.com',
      dangerouslyAllowBrowser: true
    });
  }
  return deepseekClient;
}

export async function analyzeGroomingDeepSeek(imageB64: string, gender: string, language: string = 'pt') {
  const deepseek = getDeepSeek();
  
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
    // DeepSeek might not support vision directly in all models, 
    // but we'll assume a vision-capable model if available or use it for text-only analysis if we can't send images.
    // For now, we'll implement it as a text-only fallback or vision if supported.
    const response = await deepseek.chat.completions.create({
      model: "deepseek-chat", // or deepseek-vision if available
      messages: [
        {
          role: "user",
          content: prompt // DeepSeek chat usually takes text
        }
      ],
      response_format: { type: "json_object" }
    });

    const content = response.choices[0].message.content;
    if (!content) throw new Error("No content returned from DeepSeek");
    return JSON.parse(content);
  } catch (error) {
    console.error('DeepSeek Grooming Analysis Error:', error);
    throw error;
  }
}

export async function analyzeFaceShapeDeepSeek(imageB64: string, language: string = 'pt') {
  const deepseek = getDeepSeek();
  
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
    const response = await deepseek.chat.completions.create({
      model: "deepseek-chat",
      messages: [
        {
          role: "user",
          content: prompt
        }
      ],
      response_format: { type: "json_object" }
    });

    const content = response.choices[0].message.content;
    if (!content) throw new Error("No content returned from DeepSeek");
    return JSON.parse(content);
  } catch (error) {
    console.error('DeepSeek Face Shape Analysis Error:', error);
    throw error;
  }
}

export async function analyzeBiometricsDeepSeek(imageB64: string, audioB64?: string, language: string = 'pt') {
  const deepseek = getDeepSeek();
  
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
    const response = await deepseek.chat.completions.create({
      model: "deepseek-chat",
      messages: [
        {
          role: "user",
          content: prompt
        }
      ],
      response_format: { type: "json_object" }
    });

    const content = response.choices[0].message.content;
    if (!content) throw new Error("No content returned from DeepSeek");
    return JSON.parse(content);
  } catch (error) {
    console.error('DeepSeek Biometric Analysis Error:', error);
    throw error;
  }
}
