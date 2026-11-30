const { GoogleGenAI, Type } = require('@google/genai');

// Automatically process.env.GEMINI_API_KEY will be pickedup
const ai = new GoogleGenAI();

const ALLOWED_CATEGORIES = [
  'Food', 'Travel', 'Shopping', 'Bills', 'Entertainment',
  'Health', 'Education', 'Rent', 'Groceries', 'Other'
];

const predictExpenseCategory = async (description) => {
  if (!process.env.GEMINI_API_KEY) {
    console.error('ERROR: GEMINI_API_KEY .env file mein nahi mili!');
    return 'Other';
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash-lite', // Fast & lightweight model
      contents: description,
      config: {
        systemInstruction: `You are a smart Indian personal finance assistant. Categorize the user's natural English or Hinglish expense description into the most accurate category.
Examples:
- Food: "party with friends", "dinner outside", "Zomato", "chai samosa", "lunch"
- Education: "going to school", "college fees", "buying books", "tuition"
- Travel: "going to market", "petrol", "auto fare", "bus ticket", "Uber", "metro"
- Groceries: "going to buy milk 1 liter", "buying vegetables", "sabzi", "ration", "Blinkit", "bread butter"
- Shopping: "shopping", "buying clothes", "shoes", "Amazon order", "mall"
- Entertainment: "watching movies", "PVR tickets", "Netflix", "gaming", "outing fun"
- Bills: "electricity bill", "mobile recharge", "wifi bill", "gas cylinder"
- Health: "doctor visit", "buying medicine", "hospital", "pharmacy"
- Rent: "room rent", "PG rent", "house rent"`,
        temperature: 0,
        maxOutputTokens: 15,
        // Choose from strictly ALLOWED_CATEGORIES 
        responseMimeType: 'text/x.enum',
        responseSchema: {
          type: Type.STRING,
          enum: ALLOWED_CATEGORIES,
        },
      },
    });

    const category = response.text.trim();
    return ALLOWED_CATEGORIES.includes(category) ? category : 'Other';

  } catch (error) {
    console.error('Gemini AI Error:', error.message);
    return 'Other';
  }
};

module.exports = {
  predictExpenseCategory,
  ALLOWED_CATEGORIES,
};
