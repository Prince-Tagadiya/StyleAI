import { ClothingItem, UserProfile, WeatherData, OutfitSuggestion } from "../types";

export const puterService = {
  analyzeClothingItems: async (base64Image: string): Promise<Partial<ClothingItem>[]> => {
    if (!window.puter) {
        throw new Error("Puter.js is not loaded");
    }

    const prompt = `Analyze this image. Detect ALL distinct clothing items (e.g. shirt, pants, shoes, hat) separately. 
    For each item, return a JSON object with: 
    - category (Top, Bottom, Outerwear, Footwear, Accessory) 
    - subCategory (e.g. 'Blue Denim Jeans')
    - color 
    - fabric 
    - seasons (array) 
    - styles (array)
    
    Return ONLY a raw JSON array. Do not use markdown formatting.`;

    try {
        const response = await window.puter.ai.chat(prompt, { image: base64Image });
        
        const text = typeof response === 'string' ? response : (response?.message?.content || JSON.stringify(response));
        
        // Robust JSON extraction: Find first [ and last ]
        const start = text.indexOf('[');
        const end = text.lastIndexOf(']');
        
        if (start !== -1 && end !== -1) {
            const jsonStr = text.substring(start, end + 1);
            return JSON.parse(jsonStr);
        }
        
        // Retry: sometimes it returns just the object if only 1 item
        const startObj = text.indexOf('{');
        const endObj = text.lastIndexOf('}');
        if (startObj !== -1 && endObj !== -1) {
            const jsonStr = text.substring(startObj, endObj + 1);
            const obj = JSON.parse(jsonStr);
            return Array.isArray(obj) ? obj : [obj];
        }

        console.error("Raw AI Response:", text);
        throw new Error("No JSON found in response");
    } catch (e) {
        console.error("Puter Vision Error", e);
        throw e;
    }
  },

  studiofyImage: async (description: string): Promise<string> => {
    if (!window.puter) return '';

    try {
        const prompt = `Remove the background completely. Isolate only the primary clothing item (${description}). Place it on a pure, soft neutral light grey background. Enhance lighting to make it look like a professional studio product photograph for a high-end luxury boutique. The final result should be only the item and the clean background.`;
        
        // Use txt2img directly if available (common in v2)
        // or generateImage
        const anyPuter = window.puter as any;
        
        if (anyPuter.ai.txt2img) {
            const img = await anyPuter.ai.txt2img(prompt);
            return img.src; // txt2img usually returns an Image object
        } else if (anyPuter.ai.generateImage) {
             const img = await anyPuter.ai.generateImage({
                prompt: prompt,
                size: "512x512" 
            });
            return img.src;
        }
        
        throw new Error("Puter image generation not available");
    } catch (e) {
        console.error("Puter Generation Error", e);
        throw new Error("Failed to generate studio image");
    }
  },

  getOutfitSuggestion: async (
    items: ClothingItem[],
    weather: WeatherData,
    profile: UserProfile
  ): Promise<OutfitSuggestion> => {
    if (!window.puter) {
        throw new Error("Puter.js is not loaded");
    }

    const wardrobeContext = items.map(i => `${i.color} ${i.subCategory} (${i.category}) [ID:${i.id}]`).join(', ');

    const prompt = `
      Stylist Persona: High-end luxury curator.
      User Profile: ${profile.name}, Preferred Style: ${profile.styleGender}.
      Context: Today's weather is ${weather.temp}°C and ${weather.condition}.
      Wardrobe Items: ${wardrobeContext}.

      Task: Create a cohesive outfit using 3-4 items from the wardrobe.
      Return the result as a VALID JSON string (and nothing else) with this structure:
      {
        "name": "Creative Name",
        "items": ["itemId1", "itemId2"],
        "reasoning": "Reasoning...",
        "occasion": "Occasion...",
        "tips": ["Tip 1", "Tip 2", "Tip 3"]
      }
    `;

    try {
        // Puter AI Chat
        const response = await window.puter.ai.chat(prompt);
        
        // Handle various response formats (object with message.content, or string)
        const text = typeof response === 'string' ? response : (response?.message?.content || JSON.stringify(response));

        const jsonMatch = text.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
            return JSON.parse(jsonMatch[0]);
        }
        return JSON.parse(text);
    } catch (e) {
        console.error("Puter AI Error", e);
        throw new Error("Stylist is unavailable via Puter.");
    }
  }
};
