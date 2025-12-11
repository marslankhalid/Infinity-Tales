import { GoogleGenAI, Type, Schema } from "@google/genai";
import { ImageSize, StoryNode } from "../types";

// We'll create the client instance dynamically to ensure we capture the latest API key if it changes via the selector
const getAiClient = () => {
    return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

const STORY_MODEL = "gemini-2.5-flash-lite-latest"; // Fast responses
const IMAGE_MODEL = "gemini-3-pro-image-preview"; // High quality images
const CHAT_MODEL = "gemini-3-pro-preview"; // Intelligent chat

export const checkApiKeySelection = async (): Promise<boolean> => {
    if (window.aistudio && window.aistudio.hasSelectedApiKey) {
        return await window.aistudio.hasSelectedApiKey();
    }
    return true; // Fallback for dev environments if window.aistudio isn't present, though prompt implies it is.
};

export const promptApiKeySelection = async (): Promise<void> => {
    if (window.aistudio && window.aistudio.openSelectKey) {
        await window.aistudio.openSelectKey();
    }
};

const storySchema: Schema = {
    type: Type.OBJECT,
    properties: {
        narrative: {
            type: Type.STRING,
            description: "The next segment of the story. Be descriptive but concise (max 150 words).",
        },
        choices: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "2-4 distinct choices for the player.",
        },
        inventoryUpdate: {
            type: Type.OBJECT,
            properties: {
                add: { type: Type.ARRAY, items: { type: Type.STRING } },
                remove: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
            description: "Items to add or remove from inventory.",
        },
        questUpdate: {
            type: Type.STRING,
            description: "Update the current main quest objective if it changes. Return 'NO_CHANGE' if unchanged.",
        },
        imagePrompt: {
            type: Type.STRING,
            description: "A detailed visual description of the current scene for an image generator.",
        },
    },
    required: ["narrative", "choices", "inventoryUpdate", "imagePrompt", "questUpdate"],
};

export const generateStorySegment = async (
    history: { role: string; text: string }[],
    action: string,
    currentInventory: string[],
    currentQuest: string,
    theme: string
): Promise<StoryNode> => {
    const ai = getAiClient();

    const systemPrompt = `
    You are the 'Infinity Tales' engine, an infinite choose-your-own-adventure game master.
    Theme: ${theme}.
    Current Inventory: ${JSON.stringify(currentInventory)}.
    Current Quest: ${currentQuest}.
    
    Rules:
    1. Continue the story based on the user's last action.
    2. Maintain a consistent ${theme} tone.
    3. Manage inventory explicitly. If the user picks up an item, add it. If they use it, remove it.
    4. Update the quest if the story progression warrants it.
    5. Provide an image prompt that describes the scene visually, ensuring the style matches the ${theme} theme.
    6. Return valid JSON.
    `;

    // Construct the full conversation for context
    // We only send the last few turns to keep context tight for the Lite model if needed, but 2.5 context window is large enough.
    const prompt = `Action: ${action}`;
    
    // We can't pass the full history array directly to generateContent contents easily in one go if we want to mix system instructions properly with the API 
    // structured output. The best way is to pass the history as a chat or concatenated text.
    // For simplicity and statelessness of this specific function, we will format the input.
    
    try {
        const response = await ai.models.generateContent({
            model: STORY_MODEL,
            contents: [
                ...history.map(h => ({ role: h.role === 'model' ? 'model' : 'user', parts: [{ text: h.text }] })),
                { role: 'user', parts: [{ text: prompt }] }
            ],
            config: {
                systemInstruction: systemPrompt,
                responseMimeType: "application/json",
                responseSchema: storySchema,
                temperature: 0.7,
            }
        });

        const text = response.text;
        if (!text) throw new Error("No response from AI");
        return JSON.parse(text) as StoryNode;
    } catch (error) {
        console.error("Story generation failed", error);
        // Fallback or re-throw
        throw error;
    }
};

export const generateSceneImage = async (prompt: string, size: ImageSize, theme: string): Promise<string | null> => {
    const ai = getAiClient();
    
    // Enforce consistent style
    const styleSuffix = ` Art style: ${theme}, high quality, detailed, atmospheric.`;
    const finalPrompt = prompt + styleSuffix;

    try {
        const response = await ai.models.generateContent({
            model: IMAGE_MODEL,
            contents: { parts: [{ text: finalPrompt }] },
            config: {
                imageConfig: {
                    imageSize: size,
                    aspectRatio: "16:9", // Cinematic
                }
            }
        });

        for (const part of response.candidates?.[0]?.content?.parts || []) {
            if (part.inlineData) {
                return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
            }
        }
        return null;
    } catch (error) {
        console.error("Image generation failed", error);
        return null;
    }
};

export const createChatSession = (systemInstruction: string) => {
    const ai = getAiClient();
    return ai.chats.create({
        model: CHAT_MODEL,
        config: {
            systemInstruction,
        }
    });
};
