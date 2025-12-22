
import { GoogleGenAI, Type } from "@google/genai";
import { ClothingItem, Category, UserProfile, WeatherData, OutfitSuggestion } from "../types";

export const geminiService = {
  getAI() {
    return new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  },

  analyzeClothingItems: async (base64Image: string): Promise<Partial<ClothingItem>[]> => {
    const ai = geminiService.getAI();
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: {
        parts: [
          { inlineData: { data: base64Image.split(',')[1], mimeType: 'image/jpeg' } },
          { text: "Analyze this image. Detect individual clothing items. For each item, return a JSON object with: category (Top, Bottom, Outerwear, Footwear, Accessory), subCategory (e.g. 'Slim Fit Jeans'), color, fabric, seasons (array), and styles (array). Return an array of these objects." }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              category: { type: Type.STRING },
              subCategory: { type: Type.STRING },
              color: { type: Type.STRING },
              fabric: { type: Type.STRING },
              seasons: { type: Type.ARRAY, items: { type: Type.STRING } },
              styles: { type: Type.ARRAY, items: { type: Type.STRING } }
            },
            required: ["category", "subCategory", "color", "fabric", "seasons", "styles"]
          }
        }
      }
    });

    try {
      return JSON.parse(response.text || '[]');
    } catch (e) {
      console.error("Gemini Parse Error", e);
      throw new Error("Failed to interpret image data.");
    }
  },

  studiofyImage: async (base64Image: string): Promise<string> => {
    const ai = geminiService.getAI();
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          { inlineData: { data: base64Image.split(',')[1], mimeType: 'image/jpeg' } },
          { text: 'Remove the background completely. Isolate only the primary clothing item. Place it on a pure, soft neutral light grey background. Enhance lighting to make it look like a professional studio product photograph for a high-end luxury boutique. The final result should be only the item and the clean background.' }
        ]
      }
    });

    const imagePart = response.candidates?.[0]?.content?.parts.find(p => p.inlineData);
    if (imagePart?.inlineData) {
      return `data:image/png;base64,${imagePart.inlineData.data}`;
    }
    
    return base64Image;
  },

  getOutfitSuggestion: async (
    items: ClothingItem[], 
    weather: WeatherData, 
    profile: UserProfile
  ): Promise<OutfitSuggestion> => {
    const ai = geminiService.getAI();
    const wardrobeContext = items.map(i => `${i.color} ${i.subCategory} (${i.category}) [ID:${i.id}]`).join(', ');
    
    const prompt = `
      Stylist Persona: High-end luxury curator.
      User Profile: ${profile.name}, Preferred Style: ${profile.styleGender}.
      Context: Today's weather is ${weather.temp}°C and ${weather.condition}.
      Wardrobe Items: ${wardrobeContext}.
      
      Task: Create a cohesive outfit using 3-4 items from the wardrobe. 
      Return: 
      1. A creative Name for the look.
      2. An array of exact Item IDs used.
      3. Reasoning based on the weather and style.
      4. Occasion appropriate for this look.
      5. 3 short practical style tips.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            items: { type: Type.ARRAY, items: { type: Type.STRING } },
            reasoning: { type: Type.STRING },
            occasion: { type: Type.STRING },
            tips: { type: Type.ARRAY, items: { type: Type.STRING } }
          },
          required: ["name", "items", "reasoning", "occasion", "tips"]
        }
      }
    });

    try {
      return JSON.parse(response.text || '{}');
    } catch (e) {
      throw new Error("Stylist is unavailable at the moment.");
    }
  }
};
