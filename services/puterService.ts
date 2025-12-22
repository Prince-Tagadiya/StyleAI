import { ClothingItem, UserProfile, WeatherData, OutfitSuggestion } from "../types";

export const puterService = {
  analyzeClothingItems: async (base64Image: string): Promise<Partial<ClothingItem>[]> => {
    if (!window.puter) {
        throw new Error("Puter.js is not loaded");
    }

    // Puter Chat with Image
    // Note: Puter.js v2 chat accepts image in messages array
    const prompt = "Analyze this image. Detect individual clothing items. For each item, return a JSON object with: category (Top, Bottom, Outerwear, Footwear, Accessory), subCategory (e.g. 'Slim Fit Jeans'), color, fabric, seasons (array), and styles (array). Return an array of these objects.";

    try {
        const response = await window.puter.ai.chat(prompt, { image: base64Image });
        
        const text = typeof response === 'string' ? response : (response?.message?.content || JSON.stringify(response));
        const jsonMatch = text.match(/\[[\s\S]*\]/);
        
        if (jsonMatch) {
            return JSON.parse(jsonMatch[0]);
        }
        return JSON.parse(text);
    } catch (e) {
        console.error("Puter Vision Error", e);
        // Fallback or retry? 
        throw new Error("Failed to analyze image with Puter.");
    }
  },

  studiofyImage: async (description: string): Promise<string> => {
    if (!window.puter) {
         // Fallback if Puter not loaded
         return '';
    }

    try {
        const img = await window.puter.ai.generateImage({
            prompt: `Remove the background completely. Isolate only the primary clothing item (${description}). Place it on a pure, soft neutral light grey background. Enhance lighting to make it look like a professional studio product photograph for a high-end luxury boutique. The final result should be only the item and the clean background.`,
            size: "1024x1024"
        });
        return img.src;
    } catch (e) {
        console.error("Puter Generation Error", e);
        // Return empty or throw, AddItem will handle it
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
