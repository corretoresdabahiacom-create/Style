import OpenAI from 'openai';

let openaiClient: OpenAI | null = null;

export function getOpenAI(): OpenAI {
  if (!openaiClient) {
    const key = process.env.OPENAI_API_KEY;
    if (!key) {
      throw new Error('OPENAI_API_KEY environment variable is required');
    }
    openaiClient = new OpenAI({
      apiKey: key,
      dangerouslyAllowBrowser: true // Since we are calling from frontend as per guidelines
    });
  }
  return openaiClient;
}

const NO_TEXT_INSTRUCTION = "CRITICAL: DO NOT include any text, words, letters, characters, logos, emblems, brand names, or watermarks in the image. All clothing, accessories, and backgrounds must be completely clean and unbranded. No text should appear anywhere in the final image. This is a strict requirement.";

export async function generateHaircutImagesOpenAI(imageB64: string, options: any): Promise<string[]> {
  const openai = getOpenAI();
  const prompt = `A highly realistic portrait of a ${options.gender}, age ${options.ageGroup}, from ${options.country}. Haircut style: ${options.style}, length: ${options.length}, color: ${options.hairColor}. ${options.beard ? 'Beard: ' + options.beardType : 'Clean shaven'}. Professional salon lighting, 4k. ${NO_TEXT_INSTRUCTION}`;
  
  try {
    const response = await openai.images.generate({
      model: "dall-e-3",
      prompt: prompt,
      n: 1,
      size: "1024x1024",
      quality: "hd",
      response_format: "url"
    });
    return response.data.map(img => img.url || '');
  } catch (error) {
    console.error('OpenAI Haircut Image Error:', error);
    throw error;
  }
}

export async function generateItemImageOpenAI(prompt: string): Promise<string | null> {
  const openai = getOpenAI();
  try {
    const response = await openai.images.generate({
      model: "dall-e-3",
      prompt: `Professional studio product photography of ${prompt}. Isolated on a clean white background. High resolution, 4k, sharp details. ${NO_TEXT_INSTRUCTION}`,
      n: 1,
      size: "1024x1024",
      quality: "hd",
      response_format: "url"
    });
    return response.data[0].url || null;
  } catch (error) {
    console.error('OpenAI Item Image Error:', error);
    throw error;
  }
}

export async function generateOutfitImagesOpenAI(imageB64: string, options: any): Promise<string[]> {
  const openai = getOpenAI();
  const prompt = `A highly realistic fashion photography shot of a ${options.gender}, age ${options.ageGroup}, from ${options.country}. Occasion: ${options.occasion}, Time: ${options.eventTime}. Wearing stylish clothes in color palette: ${options.clothingColor}. Eyewear: ${options.eyewear}. Professional lighting, 4k. ${NO_TEXT_INSTRUCTION}`;
  
  try {
    const response = await openai.images.generate({
      model: "dall-e-3",
      prompt: prompt,
      n: 1,
      size: "1024x1024",
      quality: "hd",
      response_format: "url"
    });
    return response.data.map(img => img.url || '');
  } catch (error) {
    console.error('OpenAI Outfit Image Error:', error);
    throw error;
  }
}

export async function generateGroomedImageOpenAI(imageB64: string, options: any): Promise<string> {
  const openai = getOpenAI();
  const prompt = `A highly realistic portrait of a ${options.gender}, age ${options.ageGroup}, from ${options.country}. Grooming style: ${options.style}. Professional lighting, 4k. ${NO_TEXT_INSTRUCTION}`;
  
  try {
    const response = await openai.images.generate({
      model: "dall-e-3",
      prompt: prompt,
      n: 1,
      size: "1024x1024",
      quality: "hd",
      response_format: "url"
    });
    return response.data[0].url || '';
  } catch (error) {
    console.error('OpenAI Groomed Image Error:', error);
    throw error;
  }
}

export async function generateFullLookImagesOpenAI(imageB64: string, options: any): Promise<string[]> {
  const openai = getOpenAI();
  const prompt = `A highly realistic full-body fashion photography shot of a ${options.gender}, age ${options.ageGroup}, from ${options.country}. Occasion: ${options.occasion}. Wearing a complete stylish outfit with matching accessories and footwear. Professional lighting, 4k. ${NO_TEXT_INSTRUCTION}`;
  
  try {
    const response = await openai.images.generate({
      model: "dall-e-3",
      prompt: prompt,
      n: 1,
      size: "1024x1024",
      quality: "hd",
      response_format: "url"
    });
    return response.data.map(img => img.url || '');
  } catch (error) {
    console.error('OpenAI Full Look Image Error:', error);
    throw error;
  }
}

export async function generateStyleMixerImagesOpenAI(userImageB64: string, clothingImageB64: string, options: any): Promise<string[]> {
  const openai = getOpenAI();
  const prompt = `A highly realistic fashion photography shot of a ${options.gender}, age ${options.ageGroup}, from ${options.country}. Occasion: ${options.occasion}. Wearing a stylish outfit. Professional lighting, 4k. ${NO_TEXT_INSTRUCTION}`;
  
  try {
    const response = await openai.images.generate({
      model: "dall-e-3",
      prompt: prompt,
      n: 1,
      size: "1024x1024",
      quality: "hd",
      response_format: "url"
    });
    return response.data.map(img => img.url || '');
  } catch (error) {
    console.error('OpenAI Style Mixer Image Error:', error);
    throw error;
  }
}

export async function generateFullStyleImagesOpenAI(
  userPhotos: string[],
  clothingPhotos: string[],
  options: any,
  language: string = 'pt'
): Promise<string[]> {
  const openai = getOpenAI();

  const prompt = `
    Create a high-fidelity fashion photography image of a person with the following characteristics:
    - Gender: ${options.gender}
    - Age Group: ${options.ageGroup}
    - Occasion: ${options.occasion}
    - Event Time: ${options.eventTime}
    - Reference Country: ${options.country}
    - Eyewear: ${options.eyewear}

    The person should be wearing the combination of clothing items shown in the provided reference images. 
    The style should be ultra-realistic, professional lighting, 8k resolution.
    Ensure the person's face is a blend of the features seen in the user photos.
    The background should match the occasion and country.
    ${NO_TEXT_INSTRUCTION}
  `;

  try {
    const response = await openai.images.generate({
      model: "dall-e-3",
      prompt: prompt,
      n: 1,
      size: "1024x1024",
      quality: "hd",
      response_format: "url"
    });

    return response.data.map(img => img.url || '');
  } catch (error) {
    console.error('OpenAI Image Generation Error:', error);
    throw error;
  }
}

export async function analyzeGroomingOpenAI(imageB64: string, gender: string, language: string = 'pt') {
  const openai = getOpenAI();
  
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
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "user",
          content: [
            { type: "text", text: prompt },
            {
              type: "image_url",
              image_url: {
                url: imageB64,
              },
            },
          ],
        },
      ],
      response_format: { type: "json_object" },
    });

    const content = response.choices[0].message.content;
    if (!content) throw new Error("No content returned from OpenAI");
    return JSON.parse(content);
  } catch (error) {
    console.error('OpenAI Grooming Analysis Error:', error);
    throw error;
  }
}

export async function analyzeFaceShapeOpenAI(imageB64: string, language: string = 'pt') {
  const openai = getOpenAI();
  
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
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "user",
          content: [
            { type: "text", text: prompt },
            {
              type: "image_url",
              image_url: {
                url: imageB64,
              },
            },
          ],
        },
      ],
      response_format: { type: "json_object" },
    });

    const content = response.choices[0].message.content;
    if (!content) throw new Error("No content returned from OpenAI");
    return JSON.parse(content);
  } catch (error) {
    console.error('OpenAI Face Shape Analysis Error:', error);
    throw error;
  }
}
export async function generateOutfitBreakdownOpenAI(
  clothingPhotos: string[],
  gender: string,
  language: string = 'pt'
): Promise<any> {
  const openai = getOpenAI();

  const prompt = `
    Analyze the clothing items in the provided images and provide a detailed breakdown of the outfit for a ${gender} person.
    Return the response in JSON format with the following structure:
    {
      "styleScore": number (0-100),
      "clothingItems": [
        { "name": "string", "description": "string", "imagePrompt": "string" }
      ],
      "accessories": [
        { "name": "string", "description": "string", "imagePrompt": "string" }
      ],
      "footwear": [
        { "name": "string", "description": "string", "imagePrompt": "string" }
      ],
      "makeup": { "name": "string", "description": "string", "imagePrompt": "string" } (optional),
      "grooming": { "name": "string", "description": "string", "imagePrompt": "string" } (optional)
    }
    The language of the response should be ${language === 'pt' ? 'Portuguese' : 'English'}.
  `;

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "user",
          content: [
            { type: "text", text: prompt },
            ...clothingPhotos.map(photo => ({
              type: "image_url" as const,
              image_url: { url: photo }
            }))
          ]
        }
      ],
      response_format: { type: "json_object" }
    });

    const content = response.choices[0].message.content;
    return content ? JSON.parse(content) : null;
  } catch (error) {
    console.error('OpenAI Breakdown Error:', error);
    throw error;
  }
}

export async function analyzeBiometricsOpenAI(imageB64: string, audioB64?: string, language: string = 'pt') {
  const openai = getOpenAI();
  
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
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "user",
          content: [
            { type: "text", text: prompt },
            { type: "image_url", image_url: { url: imageB64 } }
          ]
        }
      ],
      response_format: { type: "json_object" }
    });

    const content = response.choices[0].message.content;
    if (!content) throw new Error("No content returned from OpenAI");
    return JSON.parse(content);
  } catch (error) {
    console.error('OpenAI Biometric Analysis Error:', error);
    throw error;
  }
}
