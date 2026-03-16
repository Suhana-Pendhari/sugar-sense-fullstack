const axios = require('axios');

async function testOpenFoodFacts() {
    console.log('🔍 Testing Open Food Facts API...\n');
    
    // Test with a known working barcode (Coca-Cola)
    const testBarcodes = [
        '5449000000996', // Coca-Cola
        '3017620422003', // Nutella
        '5000112545630', // KitKat
        '8901058001127', // Maggi
    ];
    
    for (const barcode of testBarcodes) {
        console.log(`Testing barcode: ${barcode}`);
        try {
            const response = await axios.get(
                `https://world.openfoodfacts.org/api/v0/product/${barcode}.json`,
                {
                    headers: {
                        'User-Agent': 'SugarSense/1.0 (test)'
                    },
                    timeout: 10000
                }
            );
            
            if (response.data && response.data.status === 1) {
                const product = response.data.product;
                console.log('✅ SUCCESS!');
                console.log('   Product:', product.product_name);
                console.log('   Brand:', product.brands);
                console.log('   Image:', product.image_url ? 'Yes' : 'No');
                console.log('   Nutrients:', {
                    calories: product.nutriments?.['energy-kcal_100g'],
                    carbs: product.nutriments?.carbohydrates_100g,
                    sugars: product.nutriments?.sugars_100g,
                });
            } else {
                console.log('❌ Product not found');
                console.log('   API Response:', response.data.status_verbose);
            }
        } catch (error) {
            console.log('❌ Error:', error.message);
            if (error.code === 'ECONNABORTED') {
                console.log('   Request timeout');
            }
        }
        console.log('---');
    }
}

testOpenFoodFacts();
