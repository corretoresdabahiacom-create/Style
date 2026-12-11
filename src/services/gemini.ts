import { GoogleGenAI, Type } from "@google/genai";
import { generateFullStyleImagesOpenAI, generateOutfitBreakdownOpenAI } from "./openai";

const NO_TEXT_INSTRUCTION = "CRITICAL: DO NOT include any text, words, letters, characters, logos, emblems, brand names, or watermarks in the image. All clothing, accessories, and backgrounds must be completely clean and unbranded. No text should appear anywhere in the final image. This is a strict requirement for ALL models (Gemini, OpenAI, Claude, DeepSeek).";

export async function generateHaircutImages(imageB64: string, options: any) {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });
    const model = "gemini-2.5-flash-image";

    const generateSingle = async (index: number) => {
      const variations = [
        "Front view, clear lighting.",
        "Slightly angled view, showing texture.",
        "Close-up on the hair details and style."
      ];

      const prompt = `Generate a highly realistic image of the person in the attached photo with a new haircut and style.
        Style details:
        - Country/Trend: ${options.country}
        - Style: ${options.style}
        - Gender: ${options.gender}
        - Age Group: ${options.ageGroup}
        - Hair Length: ${options.length}
        - Hair Color: ${options.hairColor}
        - Beard/Mustache: ${options.beard ? options.beardType : 'None'}
        
        Variation: ${variations[index]}
        CRITICAL: The person's facial features, identity, and facial structure MUST remain exactly the same as in the original photo. Only change the hair and beard/mustache. Do not modify the face shape, eyes, nose, or mouth.
        ${NO_TEXT_INSTRUCTION}
        The background should be a professional salon or a stylish urban setting. 
        High-quality, 4k, professional photography.`;

      const response = await ai.models.generateContent({
        model,
        contents: {
          parts: [
            { inlineData: { data: imageB64.split(',')[1], mimeType: "image/png" } },
            { text: prompt }
          ]
        },
        config: {
          imageConfig: {
            aspectRatio: "1:1",
            imageSize: "512px"
          }
        }
      });

      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          return `data:image/png;base64,${part.inlineData.data}`;
        }
      }
      throw new Error("No image in response part");
    };

    // Generate 1 distinct image
    const images = await Promise.all([
      generateSingle(0)
    ]);
    return images;
  } catch (error) {
    console.warn("Gemini Haircut Image failed, falling back to OpenAI:", error);
    const { generateHaircutImagesOpenAI } = await import('./openai');
    return generateHaircutImagesOpenAI(imageB64, options);
  }
}

export async function generateOutfitBreakdown(imagesB64: string[], gender: string, language: string = 'pt') {
  try {
    // Try Claude first for text analysis
    const { generateOutfitBreakdownAnthropic } = await import('./anthropic');
    return await generateOutfitBreakdownAnthropic(imagesB64, gender, language);
  } catch (anthropicError) {
    console.warn('Claude Breakdown failed, falling back to Gemini:', anthropicError);
    
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });
      const model = "gemini-3-flash-preview";
      
      const isFemale = gender === 'feminino';
      
      const prompt = `Analyze these fashion images and provide a detailed breakdown of every clothing item and accessory shown.
        Include:
        1. Clothing items (tops, bottoms, outerwear).
        2. Accessories (watches, bracelets, chains, eyewear, etc.).
        3. Footwear (shoes, sneakers, boots).
        4. ${isFemale ? 'Detailed makeup description (tones, lipstick color, style).' : 'Grooming details (hair style, beard style if applicable).'}
        
        For each item, provide:
        - name: Short name of the item.
        - description: Detailed description of the item's style, material, and color.
        - imagePrompt: A specific prompt to generate a high-quality studio shot of just this single item on a white background.
        
        IMPORTANT: 
        - The 'name' and 'description' fields MUST be written in ${language === 'pt' ? 'Portuguese (Brazil)' : 'English'}.
        - If gender is ${gender}, you MUST return the ${isFemale ? 'makeup' : 'grooming'} field in the JSON.
        - Provide a 'styleScore' from 0 to 100 representing the overall outfit harmony and trendiness.
        - Return the data in a structured JSON format.`;

      const response = await ai.models.generateContent({
        model,
        contents: {
          parts: [
            ...imagesB64.map(img => ({ inlineData: { data: img.split(',')[1], mimeType: "image/png" } })),
            { text: prompt }
          ]
        },
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              clothingItems: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    description: { type: Type.STRING },
                    imagePrompt: { type: Type.STRING }
                  },
                  required: ["name", "description", "imagePrompt"]
                }
              },
              accessories: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    description: { type: Type.STRING },
                    imagePrompt: { type: Type.STRING }
                  },
                  required: ["name", "description", "imagePrompt"]
                }
              },
              footwear: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    description: { type: Type.STRING },
                    imagePrompt: { type: Type.STRING }
                  },
                  required: ["name", "description", "imagePrompt"]
                }
              },
              makeup: {
                type: Type.OBJECT,
                properties: {
                  description: { type: Type.STRING },
                  tones: { type: Type.STRING },
                  lipstickColor: { type: Type.STRING },
                  imagePrompt: { type: Type.STRING }
                },
                required: ["description", "tones", "lipstickColor", "imagePrompt"]
              },
              grooming: {
                type: Type.OBJECT,
                properties: {
                  description: { type: Type.STRING },
                  imagePrompt: { type: Type.STRING }
                },
                required: ["description", "imagePrompt"]
              },
              styleScore: { type: Type.NUMBER }
            },
            required: ["clothingItems", "accessories", "footwear", "styleScore"]
          }
        }
      });

      return JSON.parse(response.text || '{}');
    } catch (geminiError) {
      console.warn('Gemini Breakdown failed, falling back to OpenAI:', geminiError);
      try {
        const { generateOutfitBreakdownOpenAI } = await import('./openai');
        return await generateOutfitBreakdownOpenAI(imagesB64, gender, language);
      } catch (openaiError) {
        console.warn('OpenAI Breakdown failed, falling back to Claude:', openaiError);
        try {
          const { generateOutfitBreakdownAnthropic } = await import('./anthropic');
          return await generateOutfitBreakdownAnthropic(imagesB64, gender, language);
        } catch (claudeError) {
          console.warn('Claude Breakdown failed, falling back to DeepSeek:', claudeError);
          const { analyzeGroomingDeepSeek } = await import('./deepseek');
          return await analyzeGroomingDeepSeek(imagesB64[0], gender, language);
        }
      }
    }
  }
}

export async function generateItemImage(prompt: string) {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });
    const model = "gemini-2.5-flash-image";

    const response = await ai.models.generateContent({
      model,
      contents: {
        parts: [
          { text: `Professional studio product photography of ${prompt}. Isolated on a clean white background. High resolution, 4k, sharp details. ${NO_TEXT_INSTRUCTION}` }
        ]
      },
      config: {
        imageConfig: {
          aspectRatio: "1:1",
          imageSize: "512px"
        }
      }
    });

    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    return null;
  } catch (error) {
    console.warn("Gemini Item Image failed, falling back to OpenAI:", error);
    const { generateItemImageOpenAI } = await import('./openai');
    return generateItemImageOpenAI(prompt);
  }
}

export async function generateOutfitImages(imageB64: string, options: any) {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });
  const model = "gemini-2.5-flash-image";

  const generateSingle = async (index: number) => {
    const variations = [
      "Full body shot, standing naturally.",
      "Medium shot, focusing on the upper outfit and accessories.",
      "Dynamic pose, showing the outfit in a lifestyle setting."
    ];

    const prompt = `Generate a highly realistic fashion photography image of the person in the attached photo wearing a new outfit.
      Outfit details:
      - Country/Trend: ${options.country}
      - Occasion: ${options.occasion}
      - Event Time: ${options.eventTime}
      - Gender: ${options.gender}
      - Age Group: ${options.ageGroup}
      - Primary Clothing Color: ${options.clothingColor}
      - Accessory Color: ${options.accessoryColor}
      - Accessories to include: ${options.accessories.join(', ')}
      - Eyewear: ${options.eyewear}
      
      Cultural Context: Ensure the outfit respects the traditional fashion norms and cultural aesthetics of ${options.country}. 
      Variation: ${variations[index]}
      CRITICAL: The person's facial features, identity, and facial structure MUST remain exactly the same as in the original photo. Do not modify the face shape, eyes, nose, or mouth.
      ${NO_TEXT_INSTRUCTION}
      The background should be a high-end fashion setting or a location matching the occasion (${options.occasion}) in ${options.country}.
      High-quality, 4k, professional fashion photography.`;

    const response = await ai.models.generateContent({
      model,
      contents: {
        parts: [
          { inlineData: { data: imageB64.split(',')[1], mimeType: "image/png" } },
          { text: prompt }
        ]
      },
      config: {
        imageConfig: {
          aspectRatio: "1:1",
          imageSize: "512px"
        }
      }
    });

    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    throw new Error("No image in response part");
  };

  try {
    // Generate 1 distinct image
    const images = await Promise.all([
      generateSingle(0)
    ]);
    return images;
  } catch (error) {
    console.warn("Gemini Outfit Image failed, falling back to OpenAI:", error);
    const { generateOutfitImagesOpenAI } = await import('./openai');
    return generateOutfitImagesOpenAI(imageB64, options);
  }
}

export async function analyzeGrooming(imageB64: string, gender: string, language: string = 'pt') {
  try {
    // Try Claude first for text analysis
    const { analyzeGroomingAnthropic } = await import('./anthropic');
    return await analyzeGroomingAnthropic(imageB64, gender, language);
  } catch (anthropicError) {
    console.warn('Claude Grooming Analysis failed, falling back to Gemini:', anthropicError);
    
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });
      const model = "gemini-3-flash-preview";
      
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
        - Return the data in a structured JSON format.`;

      const response = await ai.models.generateContent({
        model,
        contents: {
          parts: [
            { inlineData: { data: imageB64.split(',')[1], mimeType: "image/png" } },
            { text: prompt }
          ]
        },
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              faceShape: { type: Type.STRING },
              bustAnalysis: { type: Type.STRING },
              styleScore: { type: Type.NUMBER },
              tips: {
                type: Type.OBJECT,
                properties: {
                  skin: { type: Type.STRING },
                  beard: { type: Type.STRING },
                  eyebrows: { type: Type.STRING },
                  oral: { type: Type.STRING },
                  bust: { type: Type.STRING }
                },
                required: ["skin", "eyebrows", "oral", "bust"]
              }
            },
            required: ["faceShape", "bustAnalysis", "tips", "styleScore"]
          }
        }
      });

      return JSON.parse(response.text || '{}');
    } catch (geminiError) {
      console.warn('Gemini Grooming Analysis failed, falling back to OpenAI:', geminiError);
      try {
        const { analyzeGroomingOpenAI } = await import('./openai');
        return await analyzeGroomingOpenAI(imageB64, gender, language);
      } catch (openaiError) {
        console.warn('OpenAI Grooming Analysis failed, falling back to Claude:', openaiError);
        try {
          const { analyzeGroomingAnthropic } = await import('./anthropic');
          return await analyzeGroomingAnthropic(imageB64, gender, language);
        } catch (claudeError) {
          console.warn('Claude Grooming Analysis failed, falling back to DeepSeek:', claudeError);
          const { analyzeGroomingDeepSeek } = await import('./deepseek');
          return await analyzeGroomingDeepSeek(imageB64, gender, language);
        }
      }
    }
  }
}

export async function generateGroomedImage(imageB64: string, options: any) {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });
    const model = "gemini-2.5-flash-image";

    const prompt = `Generate a highly realistic image of the person in the attached photo with enhanced grooming and personal care.
      Enhancements:
      - Perfectly groomed skin (clear, healthy glow).
      - Well-defined eyebrows.
      - If male, a perfectly trimmed and styled beard/mustache or clean-shaven look as requested.
      - Bright, healthy smile.
      - Confident posture.
      
      Gender: ${options.gender}
      Style: ${options.style}
      
      CRITICAL: The person's facial features, identity, and facial structure MUST remain exactly the same as in the original photo. Only enhance the grooming aspects. Do not modify the face shape, eyes, nose, or mouth.
      ${NO_TEXT_INSTRUCTION}
      The background should be a clean, high-end bathroom or a professional studio setting.
      High-quality, 4k, professional photography.`;

    const response = await ai.models.generateContent({
      model,
      contents: {
        parts: [
          { inlineData: { data: imageB64.split(',')[1], mimeType: "image/png" } },
          { text: prompt }
        ]
      },
      config: {
        imageConfig: {
          aspectRatio: "1:1",
          imageSize: "512px"
        }
      }
    });

    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    throw new Error("No image in response part");
  } catch (error) {
    console.warn("Gemini Groomed Image failed, falling back to OpenAI:", error);
    const { generateGroomedImageOpenAI } = await import('./openai');
    return generateGroomedImageOpenAI(imageB64, options);
  }
}

export async function analyzeFaceShape(imageB64: string, language: string = 'pt') {
  try {
    // Try Claude first for text analysis
    const { analyzeFaceShapeAnthropic } = await import('./anthropic');
    return await analyzeFaceShapeAnthropic(imageB64, language);
  } catch (anthropicError) {
    console.warn('Claude Face Shape Analysis failed, falling back to Gemini:', anthropicError);
    
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });
      const model = "gemini-3-flash-preview";
      const response = await ai.models.generateContent({
        model,
        contents: {
          parts: [
            { inlineData: { data: imageB64.split(',')[1], mimeType: "image/png" } },
            { text: `Analyze this person's face shape and provide a brief style recommendation for hair and clothing. 
              Also provide a 'styleScore' from 0 to 100 representing the overall facial harmony.
              IMPORTANT: The 'faceShape' and 'recommendation' fields MUST be written in ${language === 'pt' ? 'Portuguese (Brazil)' : 'English'}.
              Return as JSON with 'faceShape', 'recommendation', and 'styleScore' fields.` }
          ]
        },
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              faceShape: { type: Type.STRING },
              recommendation: { type: Type.STRING },
              styleScore: { type: Type.NUMBER }
            },
            required: ["faceShape", "recommendation", "styleScore"]
          }
        }
      });

      return JSON.parse(response.text || '{}');
    } catch (geminiError) {
      console.warn('Gemini Face Shape Analysis failed, falling back to OpenAI:', geminiError);
      try {
        const { analyzeFaceShapeOpenAI } = await import('./openai');
        return await analyzeFaceShapeOpenAI(imageB64, language);
      } catch (openaiError) {
        console.warn('OpenAI Face Shape Analysis failed, falling back to Claude:', openaiError);
        try {
          const { analyzeFaceShapeAnthropic } = await import('./anthropic');
          return await analyzeFaceShapeAnthropic(imageB64, language);
        } catch (claudeError) {
          console.warn('Claude Face Shape Analysis failed, falling back to DeepSeek:', claudeError);
          const { analyzeFaceShapeDeepSeek } = await import('./deepseek');
          return await analyzeFaceShapeDeepSeek(imageB64, language);
        }
      }
    }
  }
}

export async function analyzeBiometrics(imageB64: string, audioB64?: string, language: string = 'pt') {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });
    const model = "gemini-3-flash-preview";
    
    const parts: any[] = [
      { inlineData: { data: imageB64.split(',')[1], mimeType: "image/png" } },
      { text: `Analyze this person's facial expression, micro-expressions, and vocal frequency (if audio provided) to detect:
        1. Current Mood (e.g., Energetic, Calm, Stressed, Creative).
        2. Estimated Heart Rate (BPM) based on subtle skin color variations (simulated analysis).
        3. Psychological State (e.g., Focused, Relaxed, Anxious, Confident).
        
        IMPORTANT: 
        - The 'mood', 'psychologicalState', and 'recommendation' fields MUST be written in ${language === 'pt' ? 'Portuguese (Brazil)' : 'English'}.
        - Return the data in a structured JSON format with 'mood', 'heartRate', 'psychologicalState', and 'recommendation' (how this affects style).` }
    ];

    if (audioB64) {
      parts.push({ inlineData: { data: audioB64.split(',')[1], mimeType: "audio/wav" } });
    }

    const response = await ai.models.generateContent({
      model,
      contents: { parts },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            mood: { type: Type.STRING },
            heartRate: { type: Type.NUMBER },
            psychologicalState: { type: Type.STRING },
            recommendation: { type: Type.STRING }
          },
          required: ["mood", "heartRate", "psychologicalState", "recommendation"]
        }
      }
    });

    return JSON.parse(response.text || '{}');
  } catch (geminiError) {
    console.warn('Biometric Analysis failed, falling back to OpenAI:', geminiError);
    try {
      const { analyzeBiometricsOpenAI } = await import('./openai');
      return await analyzeBiometricsOpenAI(imageB64, audioB64, language);
    } catch (openaiError) {
      console.warn('OpenAI Biometric Analysis failed, falling back to Claude:', openaiError);
      try {
        const { analyzeBiometricsAnthropic } = await import('./anthropic');
        return await analyzeBiometricsAnthropic(imageB64, audioB64, language);
      } catch (claudeError) {
        console.warn('Claude Biometric Analysis failed, falling back to DeepSeek:', claudeError);
        try {
          const { analyzeBiometricsDeepSeek } = await import('./deepseek');
          return await analyzeBiometricsDeepSeek(imageB64, audioB64, language);
        } catch (deepseekError) {
          console.error('All Biometric Analysis fallbacks failed:', deepseekError);
          return {
            mood: language === 'pt' ? 'Equilibrado' : 'Balanced',
            heartRate: 72,
            psychologicalState: language === 'pt' ? 'Focado' : 'Focused',
            recommendation: language === 'pt' ? 'Estilo minimalista e elegante.' : 'Minimalist and elegant style.'
          };
        }
      }
    }
  }
}

export async function generateFullLookImages(imageB64: string, options: any, biometrics?: any) {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });
  const model = "gemini-2.5-flash-image";

  const generateSingle = async (index: number) => {
    const variations = [
      "Full body fashion photography, showing both the new haircut and the complete outfit.",
      "Medium shot, focusing on the synergy between the hairstyle and the clothing style.",
      "Dynamic fashion pose, highlighting the complete transformation."
    ];

    const biometricContext = biometrics ? `
      BIOMETRIC CONTEXT:
      - Detected Mood: ${biometrics.mood}
      - Psychological State: ${biometrics.psychologicalState}
      - AI Recommendation: ${biometrics.recommendation}
      Ensure the style, colors, and overall vibe of the look resonate with this emotional and psychological state.
    ` : '';

    const prompt = `Generate a highly realistic fashion photography image of the person in the attached photo with a COMPLETE NEW LOOK (Haircut + Outfit).
      ${biometricContext}
      
      HAIRCUT DETAILS:
      - Style: ${options.hairStyle}
      - Hair Length: ${options.hairLength}
      - Hair Color: ${options.hairColor}
      - Beard/Mustache: ${options.beard ? options.beardType : 'None'}
      
      OUTFIT DETAILS:
      - Country/Trend: ${options.country}
      - Occasion: ${options.occasion}
      - Event Time: ${options.eventTime}
      - Primary Clothing Color: ${options.clothingColor}
      - Accessory Color: ${options.accessoryColor}
      - Accessories: ${options.accessories.join(', ')}
      - Eyewear: ${options.eyewear}
      
      GENERAL CONTEXT:
      - Gender: ${options.gender}
      - Age Group: ${options.ageGroup}
      - Cultural Context: Ensure the look respects the traditional fashion norms and cultural aesthetics of ${options.country}. 
      
      Variation: ${variations[index]}
      CRITICAL: The person's facial features, identity, and facial structure MUST remain exactly the same as in the original photo. Do not modify the face shape, eyes, nose, or mouth.
      ${NO_TEXT_INSTRUCTION}
      The background should be a high-end fashion setting or a location matching the occasion (${options.occasion}) in ${options.country}.
      High-quality, 4k, professional fashion photography.`;

    const response = await ai.models.generateContent({
      model,
      contents: {
        parts: [
          { inlineData: { data: imageB64.split(',')[1], mimeType: "image/png" } },
          { text: prompt }
        ]
      },
      config: {
        imageConfig: {
          aspectRatio: "1:1",
          imageSize: "512px"
        }
      }
    });

    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    throw new Error("No image in response part");
  };

  try {
    const images = await Promise.all([
      generateSingle(0)
    ]);
    return images;
  } catch (error) {
    console.warn("Gemini Full Look Image failed, falling back to OpenAI:", error);
    const { generateFullLookImagesOpenAI } = await import('./openai');
    return generateFullLookImagesOpenAI(imageB64, options);
  }
}

export async function generateArtDirection(imageB64: string, context: string, language: string = 'pt') {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });
  
  // 1. Generate the report
  const reportModel = "gemini-3-flash-preview";
  const reportPrompt = `Você é um Diretor de Arte e Editor Profissional. 
    Analise a imagem enviada e o contexto: "${context}".
    
    Siga OBRIGATORIAMENTE este formato de resposta em Markdown:
    
    # 1. ANÁLISE TÉCNICA DA IMAGEM
    - Tipo de rosto, tom de pele, iluminação, ângulo, proporções e estilo atual.
    
    # 2. REFERÊNCIAS REAIS SUGERIDAS
    - Descreva modelos, roupas ou cortes reais compatíveis (Unsplash/Pexels).
    
    # 3. SELEÇÃO DE ELEMENTOS
    - O que deve ser extraído das referências (cabelo, barba, acessórios).
    
    # 4. PLANO DE MONTAGEM PROFISSIONAL (Passo a Passo)
    - Recorte, encaixe, perspectiva, correção de cor e sombras.
    
    # 5. DIRETRIZES DE REALISMO AVANÇADO
    - Consistência de luz, granulação e nitidez.
    
    # 6. CHECKLIST FINAL E FERRAMENTAS
    - Ferramentas sugeridas e checklist de qualidade.
    
    Além disso, forneça um 'imagePrompt' em inglês para gerar uma imagem que represente o resultado final ideal desta direção de arte. 
    IMPORTANT: The 'imagePrompt' MUST NOT include any instructions to add text, titles, or logos. It should focus purely on the visual composition.
    Retorne como JSON com os campos 'report' (o markdown acima) e 'imagePrompt'.`;

  const reportResponse = await ai.models.generateContent({
    model: reportModel,
    contents: {
      parts: [
        { inlineData: { data: imageB64.split(',')[1], mimeType: "image/png" } },
        { text: reportPrompt }
      ]
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          report: { type: Type.STRING },
          imagePrompt: { type: Type.STRING }
        },
        required: ["report", "imagePrompt"]
      }
    }
  });

  const { report, imagePrompt } = JSON.parse(reportResponse.text || '{}');

  // 2. Generate the image
  const imageModel = "gemini-2.5-flash-image";
  const imageResponse = await ai.models.generateContent({
    model: imageModel,
    contents: {
      parts: [
        { inlineData: { data: imageB64.split(',')[1], mimeType: "image/png" } },
        { text: `Generate a highly realistic professional art direction result based on this prompt: ${imagePrompt}. 
          CRITICAL: The person's facial features and identity MUST remain exactly the same as in the original photo. 
          ${NO_TEXT_INSTRUCTION}
          The result should look like a high-end fashion magazine cover or a professional studio portrait. 4k, sharp details.` }
      ]
    },
    config: {
      imageConfig: {
        aspectRatio: "1:1",
        imageSize: "512px"
      }
    }
  });

  let resultImage = null;
  for (const part of imageResponse.candidates[0].content.parts) {
    if (part.inlineData) {
      resultImage = `data:image/png;base64,${part.inlineData.data}`;
      break;
    }
  }

  return { report, resultImage };
}

export async function generateStyleMixerImages(userImageB64: string, clothingImageB64: string, options: any) {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });
    const model = "gemini-2.5-flash-image";

    const prompt = `Generate a highly realistic fashion photography image.
      TASK: Take the person from the FIRST image (user photo) and dress them in the EXACT clothing shown in the SECOND image (clothing photo).
      
      Style Details:
      - Gender: ${options.gender}
      - Occasion: ${options.occasion}
      - Age Group: ${options.ageGroup}
      - Country/Trend: ${options.country}
      
      ADDITIONAL STYLING:
      - Haircut: Apply a modern, stylish haircut that complements the face shape and the chosen outfit.
      - Beard/Grooming: If male, add a perfectly trimmed beard or clean-shaven look.
      - Makeup: If female, apply professional makeup suitable for the occasion (${options.occasion}).
      - Accessories: Add accessories (watch, glasses, jewelry) that match the style, age group, and country.
      
      CRITICAL: 
      1. The person's facial features, identity, and facial structure MUST remain exactly the same as in the FIRST photo. Do not modify the face shape, eyes, nose, or mouth.
      2. The clothing MUST be an exact or very close representation of the clothing in the SECOND photo.
      3. ${NO_TEXT_INSTRUCTION}
      
      The background should be a high-end fashion setting or a location matching the occasion (${options.occasion}) in ${options.country}.
      High-quality, 4k, professional fashion photography.`;

    const response = await ai.models.generateContent({
      model,
      contents: {
        parts: [
          { inlineData: { data: userImageB64.split(',')[1], mimeType: "image/png" } },
          { inlineData: { data: clothingImageB64.split(',')[1], mimeType: "image/png" } },
          { text: prompt }
        ]
      },
      config: {
        imageConfig: {
          aspectRatio: "1:1",
          imageSize: "512px"
        }
      }
    });

    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        return [`data:image/png;base64,${part.inlineData.data}`];
      }
    }
    throw new Error("No image in response part");
  } catch (error) {
    console.warn("Gemini Style Mixer Image failed, falling back to OpenAI:", error);
    const { generateStyleMixerImagesOpenAI } = await import('./openai');
    return generateStyleMixerImagesOpenAI(userImageB64, clothingImageB64, options);
  }
}

export async function generateFullStyleImages(userImagesB64: string[], clothingImagesB64: string[], options: any) {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });
    const model = "gemini-2.5-flash-image";

    const prompt = `Generate a highly realistic fashion photography image of a complete transformation.
      
      TASK: Take the person from the provided user photos and dress them in the combination of clothing shown in the clothing photos.
      
      USER CONTEXT:
      - Gender: ${options.gender}
      - Age Group: ${options.ageGroup}
      - Country/Culture: ${options.country}
      - Occasion: ${options.occasion}
      - Event Time: ${options.eventTime}
      - Eyewear: ${options.eyewear}
      
      TRANSFORMATION DETAILS (MANDATORY):
      1. CLOTHING: The person must be wearing the exact outfit combination shown in the clothing photos.
      2. HAIRCUT: Apply a professional, modern haircut that perfectly matches the selected occasion (${options.occasion}), age group, and country's trends.
      3. GROOMING: 
         - If male: Add a perfectly groomed beard, mustache, or a clean-shaven look that fits the style.
         - If female: Apply professional makeup (lipstick, eyeshadow, foundation) that is appropriate for the occasion (${options.occasion}).
      4. ACCESSORIES: Add stylish accessories (watches, jewelry, glasses, belts) that complement the outfit and fit the cultural context of ${options.country}.
      
      CRITICAL: 
      - The person's facial features, identity, and facial structure MUST remain exactly the same as in the original user photos. Use all provided user photos to maintain perfect identity consistency. Do not modify the face shape, eyes, nose, or mouth.
      - The final result must look like a professional high-end fashion magazine shot.
      - ${NO_TEXT_INSTRUCTION}
      
      The background should be a location that matches the occasion (${options.occasion}) in ${options.country}.
      High-quality, 4k, professional fashion photography.`;

    const response = await ai.models.generateContent({
      model,
      contents: {
        parts: [
          ...userImagesB64.map(img => ({ inlineData: { data: img.split(',')[1], mimeType: "image/png" } })),
          ...clothingImagesB64.map(img => ({ inlineData: { data: img.split(',')[1], mimeType: "image/png" } })),
          { text: prompt }
        ]
      },
      config: {
        imageConfig: {
          aspectRatio: "1:1",
          imageSize: "1K"
        }
      }
    });

    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        return [`data:image/png;base64,${part.inlineData.data}`];
      }
    }
    throw new Error("No image in response part");
  } catch (error) {
    console.warn('Gemini Image Generation failed, falling back to OpenAI:', error);
    return generateFullStyleImagesOpenAI(userImagesB64, clothingImagesB64, options);
  }
}
