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
        
        throw new Error("No JSON array found in response");
    } catch (e) {
        console.error("Puter Vision Error", e);
        throw new Error("Failed to analyze image. Please try again.");
    }
  },

  studiofyImage: async (description: string): Promise<string> => {
    if (!window.puter) return '';

    try {
        // Try standard V2 method first, fallback to chat if needed (though chat doesn't gen images usually)
        // Note: The user's snippet used generateImage. We'll try strictly that, but safeguard it.
        const prompt = `Product photography of ${description}. White background. High fashion studio quality. Minimalist.`;
        
        // Some versions of Puter JS use txt2img, some generateImage.
        const anyPuter = window.puter as any;
        const generator = anyPuter.ai.generateImage || anyPuter.ai.txt2img;
        
        if (typeof generator === 'function') {
             const img = await generator({
                prompt: prompt,
                size: "512x512" 
            });
            return img.src;
        } else {
            console.error("Puter.js Image Generation function not found on window.puter.ai");
            throw new Error("Image generation not supported");
        }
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
