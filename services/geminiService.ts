import { GoogleGenAI } from "@google/genai";
import { PriceRecord } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getSmartAnalysis = async (vegetableName: string, history: PriceRecord[]) => {
  try {
    // Filter history for specific vegetable and take last 20 entries
    const relevantData = history
      .filter(h => h.vegetable === vegetableName)
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .slice(-20);

    if (relevantData.length < 3) {
      return "Not enough data to analyze. Please add more price entries for accurate prediction.";
    }

    const prompt = `
      You are an expert Indian agricultural consultant helping a farmer.
      Here is the recent price history (₹/kg) for ${vegetableName}:
      ${JSON.stringify(relevantData.map(d => ({ d: d.date, p: d.price })))}
      
      Please provide a short analysis in simple English (mixed with common Hindi agricultural terms like Mandi, Tezi, Mandi, Munafa) covering:
      1. Current trend (Is price increasing or decreasing?)
      2. Prediction for next week based on general seasonality of ${vegetableName} in India.
      3. Advice: Should the farmer sell now or wait?
      
      Keep the response under 100 words. Be encouraging and professional.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });

    return response.text;
  } catch (error) {
    console.error("AI Error:", error);
    return "Could not connect to AI Assistant. Please check your internet connection.";
  }
};

export const getGeneralFarmingTips = async (season: string) => {
    try {
      const prompt = `
        Give 3 very short, practical farming tips for Indian farmers for the ${season} season. 
        Focus on profitability and crop health. 
        Use simple English with Hinglish terms.
        Format as a bulleted list.
      `;
  
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
      });
  
      return response.text;
    } catch (error) {
      return "Stay hydrated and keep checking your crops for pests!";
    }
  };