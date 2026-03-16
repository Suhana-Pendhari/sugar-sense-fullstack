/**
 * Nutrition Classification Algorithm
 * Based on ADA and IDF guidelines for diabetic patients
 */

class NutritionClassifier {
  constructor() {
    this.thresholds = {
      sugars: {
        green: 5, // Less than 5g per serving
        yellow: 15, // 5-15g per serving
        red: 15 // More than 15g per serving
      },
      addedSugars: {
        green: 2.5,
        yellow: 7.5,
        red: 7.5,
              },
      netCarbs: {
        green: 10,
        yellow: 25,
        red: 25
      },
      fiber: {
        green: 5, // High fiber is good
        yellow: 2.5,
        red: 2.5
      },
      glycemicIndex: {
        low: 55,
        medium: 70,
        high: 70
      }
    };
  }

  calculateNetCarbs(totalCarbs, fiber) {
    return totalCarbs - (fiber || 0);
  }

  calculateGlycemicLoad(glycemicIndex, carbs) {
    return (glycemicIndex * carbs) / 100;
  }

  classifyFood(nutritionalData) {
    const {
      totalSugars = 0,
      addedSugars = 0,
      totalCarbohydrates = 0,
      fiber = 0,
    } = nutritionalData;

    const netCarbs = this.calculateNetCarbs(totalCarbohydrates, fiber);
    
    // Classification logic based on multiple factors
    let redFlags = 0;
    let yellowFlags = 0;

    // Sugar classification
    if (totalSugars > this.thresholds.sugars.red) redFlags++;
    else if (totalSugars > this.thresholds.sugars.green) yellowFlags++;

    // Added sugar classification
    if (addedSugars > this.thresholds.addedSugars.red) redFlags++;
    else if (addedSugars > this.thresholds.addedSugars.green) yellowFlags++;

    // Net carbs classification
    if (netCarbs > this.thresholds.netCarbs.red) redFlags++;
    else if (netCarbs > this.thresholds.netCarbs.green) yellowFlags++;

    // Fiber classification (inverse - more fiber is better)
    if (fiber < this.thresholds.fiber.red) redFlags++;
    else if (fiber < this.thresholds.fiber.green) yellowFlags++;

    // Determine final classification
    let classification = 'green';
    if (redFlags >= 2) classification = 'red';
    else if (redFlags === 1 || yellowFlags >= 2) classification = 'yellow';

    // Calculate safe serving recommendation
    const safeServing = this.calculateSafeServing(netCarbs, totalSugars);

    return {
      classification,
      netCarbs: parseFloat(netCarbs.toFixed(1)),
      safeServing,
      analysis: {
        redFlags,
        yellowFlags,
        details: {
          sugars: totalSugars <= this.thresholds.sugars.green ? 'good' : 
                  totalSugars <= this.thresholds.sugars.yellow ? 'moderate' : 'high',
          addedSugars: addedSugars <= this.thresholds.addedSugars.green ? 'good' :
                       addedSugars <= this.thresholds.addedSugars.yellow ? 'moderate' : 'high',
          netCarbs: netCarbs <= this.thresholds.netCarbs.green ? 'good' :
                    netCarbs <= this.thresholds.netCarbs.yellow ? 'moderate' : 'high',
          fiber: fiber >= this.thresholds.fiber.green ? 'good' :
                 fiber >= this.thresholds.fiber.yellow ? 'moderate' : 'low'
        }
      }
    };
  }

  calculateSafeServing(netCarbs, sugars) {
    // Based on standard diabetic meal planning (45-60g carbs per meal)
    const maxCarbsPerMeal = 60;
    const maxCarbsPerSnack = 30;
    
    if (netCarbs <= 0) return { 
      type: 'unlimited', 
      mealServing: 'Can be consumed freely',
      snackServing: 'Can be consumed freely',
      explanation: 'This food has negligible carbohydrates and can be consumed freely.' 
    };
    
    const mealServings = Math.floor(maxCarbsPerMeal / netCarbs);
    const snackServings = Math.floor(maxCarbsPerSnack / netCarbs);
    
    return {
      type: netCarbs > maxCarbsPerMeal ? 'avoid' : 'moderate',
      mealServing: mealServings > 0 ? `${mealServings} serving(s)` : 'Not recommended for meals',
      snackServing: snackServings > 0 ? `${snackServings} serving(s)` : 'Not recommended for snacks',
      explanation: this.generateServingExplanation(netCarbs, sugars, mealServings, snackServings)
    };
  }

  generateServingExplanation(netCarbs, sugars, mealServings, snackServings) {
    if (netCarbs > 60) {
      return 'This food is very high in carbohydrates. Consider avoiding or consuming in very small quantities (<1/4 serving).';
    } else if (netCarbs > 30) {
      return `This food can be consumed in moderation. Limit to ${mealServings} serving per meal or ${snackServings} serving as snack.`;
    } else {
      return 'This food is relatively low in carbohydrates. Can be included in regular diet while monitoring portion sizes.';
    }
  }
}

module.exports = new NutritionClassifier();