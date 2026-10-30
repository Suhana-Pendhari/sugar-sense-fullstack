// const axios = require('axios');
// const FoodDatabase = require('../models/FoodDatabase');

// class DatabaseConnector {
//   constructor() {
//     this.sources = {
//       openfoodfacts: {
//         baseUrl: 'https://world.openfoodfacts.org/api/v0',
//         enabled: true,
//       },
//       usda: {
//         baseUrl: 'https://api.nal.usda.gov/fdc/v1',
//         enabled: !!process.env.USDA_API_KEY,
//         apiKey: process.env.USDA_API_KEY,
//       },
//     };
//   }

//   async fetchFromOpenFoodFacts(barcode) {
//     try {
//       const response = await axios.get(
//         `${this.sources.openfoodfacts.baseUrl}/product/${barcode}.json`
//       );

//       if (response.data.status === 1) {
//         const product = response.data.product;
//         return this.transformOpenFoodFactsData(product);
//       }
//       return null;
//     } catch (error) {
//       console.error('Error fetching from OpenFoodFacts:', error);
//       return null;
//     }
//   }

//   async fetchFromUSDA(barcode) {
//     if (!this.sources.usda.enabled) return null;

//     try {
//       const response = await axios.get(
//         `${this.sources.usda.baseUrl}/foods/search`, {
//           params: {
//             query: barcode,
//             api_key: this.sources.usda.apiKey,
//             pageSize: 1,
//           },
//         }
//       );

//       if (response.data.foods && response.data.foods.length > 0) {
//         return this.transformUSDAFoodData(response.data.foods[0]);
//       }
//       return null;
//     } catch (error) {
//       console.error('Error fetching from USDA:', error);
//       return null;
//     }
//   }

//   transformOpenFoodFactsData(product) {
//     return {
//       barcode: product.code,
//       productName: product.product_name,
//       brand: product.brands,
//       manufacturer: product.manufacturing_places,
//       category: product.categories,
//       imageUrl: product.image_url,
//       ingredients: product.ingredients?.map(i => i.text) || [],
//       allergens: product.allergens?.split(',') || [],
//       nutritionalInfo: {
//         servingSize: product.serving_size,
//         servingWeight: product.serving_quantity || 100,
//         calories: product.nutriments?.['energy-kcal'] || 0,
//         totalCarbohydrates: product.nutriments?.carbohydrates || 0,
//         sugars: {
//           total: product.nutriments?.sugars || 0,
//           added: product.nutriments?.['added-sugars'] || 0,
//         },
//         fiber: product.nutriments?.fiber || 0,
//         protein: product.nutriments?.proteins || 0,
//         fat: {
//           total: product.nutriments?.fat || 0,
//           saturated: product.nutriments?.['saturated-fat'] || 0,
//         },
//         sodium: product.nutriments?.sodium || 0,
//       },
//       labels: product.labels?.split(',') || [],
//       origins: product.origins?.split(',') || [],
//       dataSource: 'openfoodfacts',
//       confidenceScore: 70,
//     };
//   }

//   transformUSDAFoodData(food) {
//     // Transform USDA data format
//     const nutrients = {};
//     food.foodNutrients?.forEach(nutrient => {
//       nutrients[nutrient.nutrientName.toLowerCase()] = nutrient.value;
//     });

//     return {
//       barcode: food.gtinUpc,
//       productName: food.description,
//       brand: food.brandOwner,
//       category: food.foodCategory,
//       nutritionalInfo: {
//         servingSize: '100g',
//         servingWeight: 100,
//         calories: nutrients.energy || 0,
//         totalCarbohydrates: nutrients['carbohydrate, by difference'] || 0,
//         sugars: nutrients['sugars, total including nlea'] || 0,
//         fiber: nutrients['fiber, total dietary'] || 0,
//         protein: nutrients.protein || 0,
//         fat: {
//           total: nutrients['total lipid (fat)'] || 0,
//         },
//         sodium: nutrients.sodium || 0,
//       },
//       dataSource: 'usda',
//       confidenceScore: 85,
//     };
//   }

//   async getProductData(barcode, sources = ['openfoodfacts']) {
//     // Try each source in order
//     for (const source of sources) {
//       let data = null;
      
//       switch (source) {
//         case 'openfoodfacts':
//           data = await this.fetchFromOpenFoodFacts(barcode);
//           break;
//         case 'usda':
//           data = await this.fetchFromUSDA(barcode);
//           break;
//       }

//       if (data) {
//         // Save to database for caching
//         await this.saveToDatabase(data);
//         return data;
//       }
//     }

//     // Try to get from database cache
//     const cached = await FoodDatabase.findOne({ barcode });
//     return cached;
//   }

//   async saveToDatabase(productData) {
//     try {
//       const options = { upsert: true, new: true, setDefaultsOnInsert: true };
//       const filter = { barcode: productData.barcode };
      
//       const product = await FoodDatabase.findOneAndUpdate(
//         filter,
//         productData,
//         options
//       );

//       return product;
//     } catch (error) {
//       console.error('Error saving to database:', error);
//       return null;
//     }
//   }

//   async bulkImport(products) {
//     const operations = products.map(product => ({
//       updateOne: {
//         filter: { barcode: product.barcode },
//         update: { $set: product },
//         upsert: true,
//       },
//     }));

//     try {
//       const result = await FoodDatabase.bulkWrite(operations);
//       return {
//         success: true,
//         matched: result.matchedCount,
//         modified: result.modifiedCount,
//         upserted: result.upsertedCount,
//       };
//     } catch (error) {
//       console.error('Error in bulk import:', error);
//       return {
//         success: false,
//         error: error.message,
//       };
//     }
//   }
// }

// module.exports = new DatabaseConnector();



const axios = require('axios');

class DatabaseConnector {
  constructor() {
    this.sources = {
      openfoodfacts: {
        baseUrl: 'https://world.openfoodfacts.org/api/v0',
        enabled: true,
      }
    };
    
    // Local fallback data for common Indian products
    this.localFallback = {
      '8901058001127': {
        productName: 'Maggi Noodles',
        brand: 'Nestlé',
        category: 'Noodles',
        imageUrl: 'https://images.openfoodfacts.org/images/products/890/105/800/1127/front_en.3.200.jpg',
        nutritionalInfo: {
          servingSize: '70g',
          calories: 310,
          totalCarbohydrates: 47,
          sugars: { total: 2.5, added: 0 },
          fiber: 2,
          protein: 8,
          fat: { total: 11, saturated: 5 },
          sodium: 780
        }
      },
      '8901234567890': {
        productName: 'Whole Wheat Bread',
        brand: 'Local Bakery',
        category: 'Bakery',
        imageUrl: null,
        nutritionalInfo: {
          servingSize: '1 slice (40g)',
          calories: 120,
          totalCarbohydrates: 22,
          sugars: { total: 3, added: 1 },
          fiber: 4,
          protein: 5,
          fat: { total: 2, saturated: 0.5 },
          sodium: 180
        }
      },
      '8901234567891': {
        productName: 'Cola Soft Drink',
        brand: 'Popular Brand',
        category: 'Beverages',
        imageUrl: null,
        nutritionalInfo: {
          servingSize: '1 can (355ml)',
          calories: 150,
          totalCarbohydrates: 39,
          sugars: { total: 39, added: 39 },
          fiber: 0,
          protein: 0,
          fat: { total: 0, saturated: 0 },
          sodium: 15
        }
      },
      '8901234567892': {
        productName: 'Greek Yogurt',
        brand: 'Dairy Farm',
        category: 'Dairy',
        imageUrl: null,
        nutritionalInfo: {
          servingSize: '1 cup (200g)',
          calories: 150,
          totalCarbohydrates: 9,
          sugars: { total: 7, added: 0 },
          fiber: 0,
          protein: 15,
          fat: { total: 5, saturated: 3 },
          sodium: 50
        }
      }
    };
  }

  async fetchFromOpenFoodFacts(barcode) {
    try {
      console.log(`🔍 Fetching from Open Food Facts: ${barcode}`);
      
      // Try with longer timeout and multiple attempts
      const response = await axios.get(
        `${this.sources.openfoodfacts.baseUrl}/product/${barcode}.json`,
        {
          headers: {
            'User-Agent': 'SugarSense/1.0 (educational project)',
            'Accept': 'application/json',
          },
          timeout: 30000, // Increase to 30 seconds
          maxRedirects: 5,
        }
      );

      if (response.data && response.data.status === 1) {
        const product = response.data.product;
        console.log('✅ Product found in Open Food Facts:', product.product_name);
        return this.transformOpenFoodFactsData(product);
      }
      
      console.log('❌ Product not found in Open Food Facts');
      return null;
    } catch (error) {
      console.error('Error fetching from OpenFoodFacts:', error.message);
      
      // Check if it's a timeout
      if (error.code === 'ECONNABORTED') {
        console.log('⚠️ Connection timeout - trying alternative endpoint...');
        
        // Try alternative endpoint
        try {
          const altResponse = await axios.get(
            `https://world.openfoodfacts.org/api/v2/product/${barcode}.json`,
            {
              headers: { 'User-Agent': 'SugarSense/1.0' },
              timeout: 30000
            }
          );
          
          if (altResponse.data && altResponse.data.status === 1) {
            console.log('✅ Product found on alternative endpoint');
            return this.transformOpenFoodFactsData(altResponse.data.product);
          }
        } catch (altError) {
          console.log('Alternative endpoint also failed:', altError.message);
        }
      }
      
      return null;
    }
  }

  transformOpenFoodFactsData(product) {
    const nutriments = product.nutriments || {};
    
    return {
      barcode: product.code,
      productName: product.product_name || 'Unknown Product',
      brand: product.brands || 'Unknown Brand',
      manufacturer: product.manufacturing_places || '',
      category: product.categories || 'Uncategorized',
      imageUrl: product.image_url || product.image_small_url || null,
      ingredients: product.ingredients?.map(i => i.text) || [],
      allergens: product.allergens?.split(',').map(a => a.trim()) || [],
      nutritionalInfo: {
        servingSize: product.serving_size || '100g',
        servingWeight: product.serving_quantity || 100,
        calories: parseFloat(nutriments['energy-kcal_100g'] || 
                           nutriments['energy_100g'] || 
                           nutriments['energy-kcal'] || 0),
        totalCarbohydrates: parseFloat(nutriments['carbohydrates_100g'] || 
                                      nutriments.carbohydrates || 0),
        sugars: {
          total: parseFloat(nutriments['sugars_100g'] || 
                           nutriments.sugars || 0),
          added: parseFloat(nutriments['added-sugars_100g'] || 
                           nutriments['added-sugars'] || 0),
        },
        fiber: parseFloat(nutriments['fiber_100g'] || 
                         nutriments.fiber || 0),
        protein: parseFloat(nutriments['proteins_100g'] || 
                           nutriments.proteins || 0),
        fat: {
          total: parseFloat(nutriments['fat_100g'] || 
                           nutriments.fat || 0),
          saturated: parseFloat(nutriments['saturated-fat_100g'] || 
                               nutriments['saturated-fat'] || 0),
        },
        sodium: parseFloat(nutriments['sodium_100g'] || 
                          nutriments.sodium || 0),
      },
      labels: product.labels?.split(',').map(l => l.trim()) || [],
      origins: product.origins?.split(',').map(o => o.trim()) || [],
      dataSource: 'openfoodfacts',
      confidenceScore: 70,
      lastUpdated: new Date(),
    };
  }

  async getProductData(barcode, sources = ['openfoodfacts']) {
    // Try each source
    for (const source of sources) {
      let data = null;
      
      switch (source) {
        case 'openfoodfacts':
          data = await this.fetchFromOpenFoodFacts(barcode);
          break;
      }

      if (data) {
        console.log(`✅ Data found from ${source}`);
        await this.saveToDatabase(data);
        return data;
      }
    }

    // If all sources fail, try local fallback
    console.log('⚠️ Trying local fallback data...');
    if (this.localFallback[barcode]) {
      console.log('✅ Using local fallback data for barcode:', barcode);
      const fallbackData = {
        ...this.localFallback[barcode],
        barcode: barcode,
        dataSource: 'manual',
        lastUpdated: new Date(),
      };
      await this.saveToDatabase(fallbackData);
      return fallbackData;
    }

    console.log('❌ No data found from any source');
    return null;
  }

  async saveToDatabase(productData) {
    try {
      const FoodDatabase = require('../models/FoodDatabase');
      
      const options = { upsert: true, new: true };
      const filter = { barcode: productData.barcode };
      
      const product = await FoodDatabase.findOneAndUpdate(
        filter,
        productData,
        options
      );

      console.log(`✅ Saved to database: ${productData.productName}`);
      return product;
    } catch (error) {
      console.error('Error saving to database:', error);
      return null;
    }
  }
}

module.exports = new DatabaseConnector();
