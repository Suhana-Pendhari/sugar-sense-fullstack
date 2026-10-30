/**
 * Glycemic Index and Load Calculator
 * Based on international glycemic index tables
 */

class GlycemicCalculator {
  constructor() {
    this.giDatabase = {
      // Common Indian foods
      'rice': 73,
      'wheat': 65,
      'chapati': 62,
      'roti': 62,
      'naan': 71,
      'daal': 38,
      'lentils': 32,
      'chickpeas': 28,
      'beans': 40,
      'potato': 78,
      'sweet potato': 44,
      'corn': 52,
      'oats': 55,
      'quinoa': 53,
      'apple': 36,
      'banana': 51,
      'orange': 43,
      'grapes': 53,
      'watermelon': 72,
      'milk': 31,
      'yogurt': 33,
      'paneer': 27,
      'cheese': 0,
      'nuts': 15,
      'chocolate': 49,
      'biscuit': 70,
      'bread_white': 75,
      'bread_brown': 65,
      'bread_multigrain': 55,
      'pasta': 58,
      'noodles': 61,
      'idli': 65,
      'dosa': 55,
      'samosa': 65,
      'poha': 60,
      'upma': 60,
      'cereal': 70,
      'cornflakes': 81,
      'muesli': 55,
    };
  }

  estimateGlycemicIndex(productName, category, nutritionalInfo) {
    if (!productName) productName = '';
    
    const lowerName = productName.toLowerCase();
    const category_lower = (category || '').toLowerCase();
    
    // Try to find in database
    for (const [food, gi] of Object.entries(this.giDatabase)) {
      if (lowerName.includes(food) || category_lower.includes(food)) {
        return {
          value: gi,
          source: 'database',
          category: this.categorizeGI(gi)
        };
      }
    }

    // Estimate based on nutritional content and category
    return this.estimateFromNutrition(nutritionalInfo, category);
  }

  estimateFromNutrition(nutritionalInfo, category) {
    const totalCarbohydrates = nutritionalInfo?.totalCarbohydrates || 0;
    const sugarsRaw = nutritionalInfo?.sugars;
    const sugars = typeof sugarsRaw === 'object' ? (sugarsRaw.total || 0) : (sugarsRaw || 0);
    const fiber = nutritionalInfo?.fiber || 0;
    
    // Calculate carbohydrate quality score
    const sugarRatio = totalCarbohydrates > 0 ? sugars / totalCarbohydrates : 0;
    const fiberRatio = totalCarbohydrates > 0 ? fiber / totalCarbohydrates : 0;
    
    let estimatedGI = 50; // Base value
    
    // Adjust based on sugar content (higher sugar usually means higher GI)
    if (sugarRatio > 0.5) estimatedGI += 20;
    else if (sugarRatio > 0.2) estimatedGI += 10;
    else if (sugarRatio < 0.1) estimatedGI -= 5;
    
    // Adjust based on fiber (higher fiber means lower GI)
    if (fiberRatio > 0.2) estimatedGI -= 15;
    else if (fiberRatio > 0.1) estimatedGI -= 5;
    else if (fiberRatio < 0.02) estimatedGI += 5;
    
    // Category-based adjustments
    if (category) {
      const category_lower = category.toLowerCase();
      
      if (category_lower.includes('beverage') || category_lower.includes('drink') || category_lower.includes('soda')) {
        estimatedGI = 70;
      } else if (category_lower.includes('snack') || category_lower.includes('chips') || category_lower.includes('cookie')) {
        estimatedGI = 65;
      } else if (category_lower.includes('bakery') || category_lower.includes('bread') || category_lower.includes('cake')) {
        estimatedGI = 70;
      } else if (category_lower.includes('dairy') || category_lower.includes('milk') || category_lower.includes('yogurt')) {
        estimatedGI = 35;
      } else if (category_lower.includes('fruit')) {
        estimatedGI = 45;
      } else if (category_lower.includes('vegetable')) {
        estimatedGI = 40;
      } else if (category_lower.includes('grain') || category_lower.includes('cereal')) {
        estimatedGI = 60;
      } else if (category_lower.includes('protein') || category_lower.includes('meat') || category_lower.includes('egg')) {
        estimatedGI = 30;
      }
    }
    
    // Ensure within bounds
    estimatedGI = Math.max(15, Math.min(100, estimatedGI));
    
    return {
      value: Math.round(estimatedGI),
      source: 'estimated',
      category: this.categorizeGI(estimatedGI)
    };
  }

  categorizeGI(gi) {
    if (gi <= 55) return 'low';
    if (gi <= 69) return 'medium';
    return 'high';
  }

  calculateGlycemicLoad(gi, carbs, servingSize) {
    if (!carbs) return 0;
    const carbsInServing = (carbs * servingSize) / 100;
    return (gi * carbsInServing) / 100;
  }

  interpretGlycemicLoad(gl) {
    if (gl <= 10) return 'low';
    if (gl <= 19) return 'medium';
    return 'high';
  }

  getRecommendation(gi, gl) {
    if (gl < 10 && gi < 55) {
      return '✅ Excellent choice for blood sugar management. Low glycemic impact.';
    } else if (gl < 20 && gi < 70) {
      return '⚠️ Moderate choice - watch portion sizes. Consider pairing with protein or fiber.';
    } else if (gl < 20) {
      return '⚠️ Moderate glycemic load but high GI. Limit portion size.';
    } else {
      return '❌ High glycemic impact - consider alternatives or very small portions (less than 1/4 serving).';
    }
  }
}

module.exports = new GlycemicCalculator();
