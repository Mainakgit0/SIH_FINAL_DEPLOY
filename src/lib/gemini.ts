// Gemini AI Service for Water Monitoring Insights

const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY || '';
// Using gemini-2.0-flash which is the latest available model
const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent';

// Debug: Log if API key is loaded (only shows first/last chars for security)
if (GEMINI_API_KEY) {
  console.log('Gemini API Key loaded:', GEMINI_API_KEY.slice(0, 4) + '...' + GEMINI_API_KEY.slice(-4));
} else {
  console.warn('Gemini API Key not found. Make sure VITE_GEMINI_API_KEY is set in .env and restart the dev server.');
}

interface WaterData {
  siteName: string;
  currentLevel: number;
  warningLevel: number;
  dangerLevel: number;
  historicalData: { date: string; level: number }[];
}

export async function generateWaterInsights(data: WaterData[]): Promise<string> {
  if (!GEMINI_API_KEY) {
    return "API key not configured. Please add VITE_GEMINI_API_KEY to your .env file.";
  }

  const prompt = `You are a water resource analyst. Analyze the following water monitoring data and provide insights:

${data.map(site => `
Site: ${site.siteName}
Current Level: ${site.currentLevel}m
Warning Level: ${site.warningLevel}m
Danger Level: ${site.dangerLevel}m
Recent Readings: ${site.historicalData.slice(-7).map(d => `${d.date}: ${d.level}m`).join(', ')}
`).join('\n')}

Provide a brief analysis (3-4 paragraphs) covering:
1. Current status overview across all sites
2. Sites requiring immediate attention
3. Trends observed in the data
4. Recommendations for water management

Keep the response professional and actionable.`;

  try {
    const response = await fetch(`${GEMINI_API_URL}?key=${GEMINI_API_KEY}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 1024,
        }
      })
    });

    const result = await response.json();
    
    if (!response.ok) {
      console.error('Gemini API response:', result);
      throw new Error(result.error?.message || `API error: ${response.status}`);
    }

    return result.candidates?.[0]?.content?.parts?.[0]?.text || "Unable to generate insights.";
  } catch (error) {
    console.error('Gemini API error:', error);
    return `Failed to generate insights: ${error instanceof Error ? error.message : 'Unknown error'}`;
  }
}

export async function predictWaterLevels(
  siteName: string,
  historicalData: { date: string; level: number }[]
): Promise<{ date: string; predicted: number }[]> {
  if (!GEMINI_API_KEY) {
    // Return mock predictions if no API key
    return generateMockPredictions(historicalData);
  }

  const prompt = `You are a hydrological prediction model. Based on the following historical water level data for ${siteName}, predict the water levels for the next 7 days.

Historical Data (last 14 days):
${historicalData.slice(-14).map(d => `${d.date}: ${d.level}m`).join('\n')}

Respond ONLY with a JSON array of predictions in this exact format (no other text):
[{"date": "YYYY-MM-DD", "predicted": number}, ...]

Provide 7 predictions for the next 7 days. Consider seasonal patterns, recent trends, and typical water level behavior.`;

  try {
    const response = await fetch(`${GEMINI_API_URL}?key=${GEMINI_API_KEY}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.3,
          maxOutputTokens: 512,
        }
      })
    });

    const result = await response.json();
    
    if (!response.ok) {
      console.error('Gemini API response:', result);
      throw new Error(result.error?.message || `API error: ${response.status}`);
    }

    const text = result.candidates?.[0]?.content?.parts?.[0]?.text || "";
    
    // Extract JSON from response
    const jsonMatch = text.match(/\[[\s\S]*\]/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    
    return generateMockPredictions(historicalData);
  } catch (error) {
    console.error('Prediction error:', error);
    return generateMockPredictions(historicalData);
  }
}

function generateMockPredictions(historicalData: { date: string; level: number }[]): { date: string; predicted: number }[] {
  const lastLevel = historicalData[historicalData.length - 1]?.level || 50;
  const predictions: { date: string; predicted: number }[] = [];
  
  for (let i = 1; i <= 7; i++) {
    const date = new Date();
    date.setDate(date.getDate() + i);
    const variation = (Math.random() - 0.5) * 5;
    predictions.push({
      date: date.toISOString().split('T')[0],
      predicted: Math.round((lastLevel + variation) * 100) / 100
    });
  }
  
  return predictions;
}
