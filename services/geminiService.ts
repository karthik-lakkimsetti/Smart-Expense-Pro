import { GoogleGenAI } from "@google/genai";
import { Expense } from "../types";

// Ideally, this key should come from a secure backend or env variable.
// For this demo, we rely on the process.env.API_KEY injected by the environment.
const GEMINI_API_KEY = process.env.API_KEY || '';

let aiClient: GoogleGenAI | null = null;

if (GEMINI_API_KEY) {
  aiClient = new GoogleGenAI({ apiKey: GEMINI_API_KEY });
}

export const getFinancialInsights = async (expenses: Expense[], salary: number): Promise<string> => {
  if (!aiClient) {
    return "Gemini API Key not configured. Please add your API key to enable AI insights.";
  }

  if (expenses.length === 0) {
    return "Track some expenses first to get AI insights!";
  }

  const expenseSummary = expenses.map(e => 
    `- ${e.date.split('T')[0]}: ${e.category} - ₹${e.amount} (${e.note})`
  ).join('\n');

  const prompt = `
    You are a financial assistant for the "SmartExpense Pro" app.
    
    User Salary: ₹${salary}
    Current Month Expenses:
    ${expenseSummary}

    Analyze the spending habits briefly. 
    1. Give a total spent vs salary status.
    2. Identify the highest spending category.
    3. Provide one actionable tip to save money.
    Keep it strictly under 100 words. Tone: Encouraging and professional.
    Use Indian Rupee (₹) for all monetary values.
  `;

  try {
    const response = await aiClient.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    return response.text || "Could not generate insights at this time.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "AI is currently unavailable. Please try again later.";
  }
};