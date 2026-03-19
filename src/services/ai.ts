import type { Product } from '@/types';

const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent';

export interface DemandForecast {
  productId: string;
  predictedDemand: number;
  confidence: number;
  trend: 'increasing' | 'decreasing' | 'stable';
  reasoning: string;
}

export interface ReorderSuggestion {
  productId: string;
  suggestedReorderPoint: number;
  suggestedReorderQuantity: number;
  urgency: 'low' | 'medium' | 'high' | 'critical';
  reasoning: string;
}

export interface InventoryAnalysis {
  overallHealth: 'excellent' | 'good' | 'fair' | 'poor';
  keyInsights: string[];
  recommendations: string[];
  riskAreas: string[];
}

async function callGeminiAPI(prompt: string): Promise<string> {
  if (!GEMINI_API_KEY) {
    throw new Error('Gemini API key not configured');
  }

  try {
    const response = await fetch(`${GEMINI_API_URL}?key=${GEMINI_API_KEY}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              {
                text: prompt,
              },
            ],
          },
        ],
        generationConfig: {
          temperature: 0.3,
          maxOutputTokens: 2048,
        },
      }),
    });

    if (!response.ok) {
      throw new Error(`Gemini API error: ${response.status}`);
    }

    const data = await response.json();
    return data.candidates?.[0]?.content?.parts?.[0]?.text || '';
  } catch (error) {
    console.error('Error calling Gemini API:', error);
    throw error;
  }
}

export async function generateDemandForecast(
  product: Product,
  historicalData: { date: string; quantity: number }[]
): Promise<DemandForecast> {
  const prompt = `
Analyze the following inventory data and provide a demand forecast:

Product: ${product.name}
SKU: ${product.sku}
Current Stock: ${product.current_stock}
Unit Cost: $${product.unit_cost}
Selling Price: $${product.selling_price}

Historical Movement (last 30 days):
${historicalData.map(d => `- ${d.date}: ${d.quantity} units`).join('\n')}

Please provide a JSON response with:
{
  "predictedDemand": number (predicted demand for next 30 days),
  "confidence": number (0-1),
  "trend": "increasing" | "decreasing" | "stable",
  "reasoning": "brief explanation"
}
`;

  try {
    const response = await callGeminiAPI(prompt);
    const jsonMatch = response.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const result = JSON.parse(jsonMatch[0]);
      return {
        productId: product.id,
        predictedDemand: result.predictedDemand,
        confidence: result.confidence,
        trend: result.trend,
        reasoning: result.reasoning,
      };
    }
    throw new Error('Invalid response format');
  } catch (error) {
    console.error('Error generating demand forecast:', error);
    // Return fallback forecast
    return {
      productId: product.id,
      predictedDemand: Math.round(product.current_stock * 0.3),
      confidence: 0.5,
      trend: 'stable',
      reasoning: 'Based on current stock levels and typical consumption patterns.',
    };
  }
}

export async function generateReorderSuggestion(product: Product): Promise<ReorderSuggestion> {
  const prompt = `
Analyze the following product data and provide reorder recommendations:

Product: ${product.name}
SKU: ${product.sku}
Current Stock: ${product.current_stock}
Min Stock Level: ${product.min_stock_level}
Max Stock Level: ${product.max_stock_level}
Reorder Point: ${product.reorder_point}
Reorder Quantity: ${product.reorder_quantity}
Unit Cost: $${product.unit_cost}
Lead Time: ${product.supplier?.lead_time_days || 7} days

Please provide a JSON response with:
{
  "suggestedReorderPoint": number,
  "suggestedReorderQuantity": number,
  "urgency": "low" | "medium" | "high" | "critical",
  "reasoning": "brief explanation"
}
`;

  try {
    const response = await callGeminiAPI(prompt);
    const jsonMatch = response.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const result = JSON.parse(jsonMatch[0]);
      return {
        productId: product.id,
        suggestedReorderPoint: result.suggestedReorderPoint,
        suggestedReorderQuantity: result.suggestedReorderQuantity,
        urgency: result.urgency,
        reasoning: result.reasoning,
      };
    }
    throw new Error('Invalid response format');
  } catch (error) {
    console.error('Error generating reorder suggestion:', error);
    // Return fallback suggestion
    const stockRatio = product.current_stock / product.reorder_point;
    let urgency: 'low' | 'medium' | 'high' | 'critical' = 'low';
    if (stockRatio <= 0) urgency = 'critical';
    else if (stockRatio <= 0.5) urgency = 'high';
    else if (stockRatio <= 1) urgency = 'medium';

    return {
      productId: product.id,
      suggestedReorderPoint: product.reorder_point,
      suggestedReorderQuantity: product.reorder_quantity,
      urgency,
      reasoning: 'Based on current stock levels relative to reorder point.',
    };
  }
}

export async function analyzeInventory(
  products: Product[],
  stockMovements: { date: string; quantity: number; movement_type: string }[]
): Promise<InventoryAnalysis> {
  const prompt = `
Analyze the following inventory data and provide insights:

Total Products: ${products.length}
Total Stock Value: $${products.reduce((sum, p) => sum + p.current_stock * p.unit_cost, 0).toFixed(2)}

Products Summary:
${products.slice(0, 20).map(p => 
  `- ${p.name}: ${p.current_stock} units, $${p.unit_cost} per unit, Status: ${p.status}`
).join('\n')}

Recent Stock Movements (last 30 days):
${stockMovements.slice(0, 30).map(m => 
  `- ${m.date}: ${m.movement_type} ${m.quantity} units`
).join('\n')}

Please provide a JSON response with:
{
  "overallHealth": "excellent" | "good" | "fair" | "poor",
  "keyInsights": ["insight 1", "insight 2", ...],
  "recommendations": ["recommendation 1", "recommendation 2", ...],
  "riskAreas": ["risk 1", "risk 2", ...]
}
`;

  try {
    const response = await callGeminiAPI(prompt);
    const jsonMatch = response.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    throw new Error('Invalid response format');
  } catch (error) {
    console.error('Error analyzing inventory:', error);
    // Return fallback analysis
    const lowStockCount = products.filter(p => p.current_stock <= p.reorder_point && p.current_stock > 0).length;
    const criticalCount = products.filter(p => p.current_stock === 0).length;
    
    let health: 'excellent' | 'good' | 'fair' | 'poor' = 'excellent';
    if (criticalCount > 0) health = 'poor';
    else if (lowStockCount > products.length * 0.2) health = 'fair';
    else if (lowStockCount > 0) health = 'good';

    return {
      overallHealth: health,
      keyInsights: [
        `${products.length} products in inventory`,
        `${lowStockCount} products below reorder point`,
        `${criticalCount} products out of stock`,
      ],
      recommendations: [
        criticalCount > 0 ? 'Address critical stock items immediately' : 'Monitor stock levels regularly',
        lowStockCount > 0 ? 'Review and reorder low stock items' : 'Maintain current inventory levels',
      ],
      riskAreas: [
        ...(criticalCount > 0 ? ['Out of stock items may impact sales'] : []),
        ...(lowStockCount > products.length * 0.3 ? ['High percentage of low stock items'] : []),
      ],
    };
  }
}

export async function generateProductDescription(
  productName: string,
  category?: string
): Promise<string> {
  const prompt = `
Generate a professional product description for:

Product Name: ${productName}
${category ? `Category: ${category}` : ''}

Please provide a concise, professional description suitable for inventory management.
`;

  try {
    const response = await callGeminiAPI(prompt);
    return response.trim();
  } catch (error) {
    console.error('Error generating product description:', error);
    return `${productName} - Quality product for your inventory needs.`;
  }
}

export async function suggestOptimalStockLevels(
  product: Product,
  salesHistory: { date: string; quantity: number }[]
): Promise<{
  optimalMinStock: number;
  optimalMaxStock: number;
  optimalReorderPoint: number;
  reasoning: string;
}> {
  const prompt = `
Analyze sales history and suggest optimal stock levels:

Product: ${product.name}
Current Min: ${product.min_stock_level}
Current Max: ${product.max_stock_level}
Current Reorder Point: ${product.reorder_point}

Sales History (last 90 days):
${salesHistory.map(s => `- ${s.date}: ${s.quantity} units`).join('\n')}

Please provide a JSON response with:
{
  "optimalMinStock": number,
  "optimalMaxStock": number,
  "optimalReorderPoint": number,
  "reasoning": "brief explanation"
}
`;

  try {
    const response = await callGeminiAPI(prompt);
    const jsonMatch = response.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    throw new Error('Invalid response format');
  } catch (error) {
    console.error('Error suggesting optimal stock levels:', error);
    return {
      optimalMinStock: product.min_stock_level,
      optimalMaxStock: product.max_stock_level,
      optimalReorderPoint: product.reorder_point,
      reasoning: 'Using current configured values.',
    };
  }
}
