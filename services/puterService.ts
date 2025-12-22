import { ClothingItem, UserProfile, WeatherData, OutfitSuggestion } from "../types";

export const puterService = {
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
