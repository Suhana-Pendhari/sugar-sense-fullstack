
import api from './api';

export const scanService = {
    // Scan barcode (supports both string and object input)
    async scanBarcode(barcode) {
        try {
            // Handle both string barcode and object with barcode property
            const barcodeValue = typeof barcode === 'string' ? barcode : barcode?.barcode;
            
            if (!barcodeValue) {
                return {
                    success: false,
                    message: 'Invalid barcode',
                };
            }
            
            const response = await api.get(`/food/barcode/${barcodeValue}`);
            
            return {
                success: true,
                data: {
                    ...response.data.data,
                    barcode: barcodeValue,
                },
            };
        } catch (error) {
            if (error.response?.status === 404) {
                return {
                    success: false,
                    message: 'Product not found',
                };
            }
            console.error('Scan barcode error:', error);
            throw error;
        }
    },

    // Save scan to history
    async saveScan(scanData) {
        try {
            const response = await api.post('/food/scan', scanData);
            return response.data;
        } catch (error) {
            console.error('Save scan error:', error);
            throw error;
        }
    },

    // Get scan history with pagination
    async getScanHistory(page = 1, limit = 20) {
        try {
            const response = await api.get(`/food/history?page=${page}&limit=${limit}`);
            return response.data;
        } catch (error) {
            console.error('Get scan history error:', error);
            throw error;
        }
    },

    // Get scan details by ID
    async getScanDetails(scanId) {
        try {
            const response = await api.get(`/scan/history/${scanId}`);
            return response.data;
        } catch (error) {
            console.error('Get scan details error:', error);
            throw error;
        }
    },

    // Delete scan from history
    async deleteScan(scanId) {
        try {
            const response = await api.delete(`/scan/history/${scanId}`);
            return response.data;
        } catch (error) {
            console.error('Delete scan error:', error);
            throw error;
        }
    },

    // Add product to favorites with proper data formatting
    async addToFavorites(product) {
        try {
            // Ensure all required fields are present with proper structure
            const favoriteData = {
                barcode: product.barcode,
                productName: product.productName || 'Unknown Product',
                brand: product.brand || '',
                category: product.category || '',
                imageUrl: product.imageUrl || '',
                nutritionalInfo: {
                    servingSize: product.nutritionalInfo?.servingSize || '100g',
                    calories: product.nutritionalInfo?.calories || 0,
                    totalCarbohydrates: product.nutritionalInfo?.totalCarbohydrates || 0,
                    sugars: product.nutritionalInfo?.sugars?.total || 
                            product.nutritionalInfo?.sugars || 0,
                    fiber: product.nutritionalInfo?.fiber || 0,
                },
                classification: product.classification || 'unknown',
            };

            console.log('Adding to favorites with data:', favoriteData);
            
            const response = await api.post('/food/favorites', favoriteData);
            return response.data;
        } catch (error) {
            console.error('Add to favorites error:', error.response?.data || error.message);
            throw error;
        }
    },

    // Get all favorites
    async getFavorites() {
        try {
            const response = await api.get('/food/favorites');
            return response.data;
        } catch (error) {
            console.error('Get favorites error:', error);
            throw error;
        }
    },

    // Remove from favorites
    async removeFromFavorites(barcode) {
        try {
            const response = await api.delete(`/food/favorites/${barcode}`);
            return response.data;
        } catch (error) {
            console.error('Remove from favorites error:', error);
            throw error;
        }
    },

    // Update favorite notes
    async updateFavoriteNotes(barcode, notes) {
        try {
            const response = await api.put(`/food/favorites/${barcode}`, { notes });
            return response.data;
        } catch (error) {
            console.error('Update favorite notes error:', error);
            throw error;
        }
    },

    // Check if product is in favorites
    async isFavorite(barcode) {
        try {
            const response = await this.getFavorites();
            const favorites = response.data || [];
            const exists = favorites.some(fav => fav.barcode === barcode);
            return exists;
        } catch (error) {
            console.error('Check favorite error:', error);
            return false;
        }
    },

    // Toggle favorite status with optimistic update support
    async toggleFavorite(product) {
        try {
            const isFav = await this.isFavorite(product.barcode);
            
            if (isFav) {
                const result = await this.removeFromFavorites(product.barcode);
                return { 
                    success: true, 
                    action: 'removed',
                    data: result.data 
                };
            } else {
                // Prepare product data for favorites
                const favoriteData = {
                    barcode: product.barcode,
                    productName: product.productName || 'Unknown Product',
                    brand: product.brand || '',
                    category: product.category || '',
                    imageUrl: product.imageUrl || '',
                    nutritionalInfo: {
                        servingSize: product.nutritionalInfo?.servingSize || '100g',
                        calories: product.nutritionalInfo?.calories || 0,
                        totalCarbohydrates: product.nutritionalInfo?.totalCarbohydrates || 0,
                        sugars: product.nutritionalInfo?.sugars?.total || 
                                product.nutritionalInfo?.sugars || 0,
                        fiber: product.nutritionalInfo?.fiber || 0,
                    },
                    classification: product.classification || 'unknown',
                };
                
                const result = await this.addToFavorites(favoriteData);
                return { 
                    success: true, 
                    action: 'added',
                    data: result.data 
                };
            }
        } catch (error) {
            console.error('Toggle favorite error:', error);
            throw error;
        }
    },

    // Get favorites with product details enriched
    async getFavoritesWithDetails() {
        try {
            const response = await this.getFavorites();
            const favorites = response.data || [];
            
            // Enrich favorites with additional details if needed
            const enrichedFavorites = await Promise.all(
                favorites.map(async (fav) => {
                    try {
                        // Try to get latest product data
                        const productData = await this.scanBarcode(fav.barcode);
                        if (productData.success) {
                            return {
                                ...fav,
                                ...productData.data,
                                // Preserve favorite-specific fields
                                notes: fav.notes,
                                frequency: fav.frequency,
                                lastUsed: fav.lastUsed,
                            };
                        }
                    } catch (error) {
                        console.log(`Could not enrich favorite ${fav.barcode}:`, error.message);
                    }
                    return fav;
                })
            );
            
            return {
                success: true,
                data: enrichedFavorites,
            };
        } catch (error) {
            console.error('Get favorites with details error:', error);
            throw error;
        }
    },

    // Get favorite statistics
    async getFavoriteStats() {
        try {
            const response = await this.getFavorites();
            const favorites = response.data || [];
            
            const stats = {
                total: favorites.length,
                byClassification: {
                    green: favorites.filter(f => f.classification === 'green').length,
                    yellow: favorites.filter(f => f.classification === 'yellow').length,
                    red: favorites.filter(f => f.classification === 'red').length,
                    unknown: favorites.filter(f => f.classification === 'unknown').length,
                },
                mostFrequent: favorites
                    .sort((a, b) => (b.frequency || 0) - (a.frequency || 0))
                    .slice(0, 5)
                    .map(f => ({
                        productName: f.productName,
                        barcode: f.barcode,
                        frequency: f.frequency,
                    })),
                recentlyUsed: favorites
                    .sort((a, b) => new Date(b.lastUsed || 0) - new Date(a.lastUsed || 0))
                    .slice(0, 5)
                    .map(f => ({
                        productName: f.productName,
                        barcode: f.barcode,
                        lastUsed: f.lastUsed,
                    })),
            };
            
            return {
                success: true,
                data: stats,
            };
        } catch (error) {
            console.error('Get favorite stats error:', error);
            throw error;
        }
    },

    // Bulk add to favorites
    async bulkAddToFavorites(products) {
        try {
            const results = [];
            const errors = [];
            
            for (const product of products) {
                try {
                    const result = await this.addToFavorites(product);
                    results.push({
                        barcode: product.barcode,
                        success: true,
                        data: result.data,
                    });
                } catch (error) {
                    errors.push({
                        barcode: product.barcode,
                        success: false,
                        error: error.message,
                    });
                }
            }
            
            return {
                success: true,
                data: {
                    successful: results,
                    failed: errors,
                    totalSuccess: results.length,
                    totalFailed: errors.length,
                },
            };
        } catch (error) {
            console.error('Bulk add to favorites error:', error);
            throw error;
        }
    },

    // Export favorites
    async exportFavorites(format = 'json') {
        try {
            const response = await this.getFavorites();
            const favorites = response.data || [];
            
            if (format === 'json') {
                const dataStr = JSON.stringify(favorites, null, 2);
                const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
                
                const exportFileDefaultName = `sugarsense-favorites-${new Date().toISOString().split('T')[0]}.json`;
                
                const linkElement = document.createElement('a');
                linkElement.setAttribute('href', dataUri);
                linkElement.setAttribute('download', exportFileDefaultName);
                linkElement.click();
            }
            
            return {
                success: true,
                data: favorites,
            };
        } catch (error) {
            console.error('Export favorites error:', error);
            throw error;
        }
    },

    // Upload and scan single image
    async scanFromImage(formData) {
        try {
            const response = await api.post('/scan/upload', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });
            return response.data;
        } catch (error) {
            console.error('Scan from image error:', error);
            throw error;
        }
    },

    // Upload and scan multiple images
    async scanMultipleImages(formData) {
        try {
            const response = await api.post('/scan/upload-multiple', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });
            return response.data;
        } catch (error) {
            console.error('Scan multiple images error:', error);
            throw error;
        }
    },

    // Manual entry of barcode
    async manualEntry(barcode) {
        try {
            const response = await api.post('/scan/manual', { barcode });
            return response.data;
        } catch (error) {
            console.error('Manual entry error:', error);
            throw error;
        }
    },

    // Compare multiple products
    async compareProducts(barcodes) {
        try {
            const response = await api.post('/scan/compare', { barcodes });
            return response.data;
        } catch (error) {
            console.error('Compare products error:', error);
            throw error;
        }
    },

    // Get recent scans (limited to 10)
    async getRecentScans() {
        try {
            const response = await api.get('/scan/recent');
            return response.data;
        } catch (error) {
            console.error('Get recent scans error:', error);
            throw error;
        }
    },

    // Get daily scan statistics
    async getDailyStats(date) {
        try {
            const params = date ? `?date=${date}` : '';
            const response = await api.get(`/scan/stats/daily${params}`);
            return response.data;
        } catch (error) {
            console.error('Get daily stats error:', error);
            throw error;
        }
    },

    // Get weekly scan statistics
    async getWeeklyStats() {
        try {
            const response = await api.get('/scan/stats/weekly');
            return response.data;
        } catch (error) {
            console.error('Get weekly stats error:', error);
            throw error;
        }
    },

    // Batch scan multiple barcodes
    async batchScan(barcodes) {
        try {
            const response = await api.post('/scan/batch', { barcodes });
            return response.data;
        } catch (error) {
            console.error('Batch scan error:', error);
            throw error;
        }
    },

    // Get user's scan statistics
    async getUserStats() {
        try {
            const response = await api.get('/food/stats');
            return response.data;
        } catch (error) {
            console.error('Get user stats error:', error);
            throw error;
        }
    },

    // Get nutrition trends
    async getNutritionTrends(days = 30) {
        try {
            const response = await api.get(`/food/trends?days=${days}`);
            return response.data;
        } catch (error) {
            console.error('Get nutrition trends error:', error);
            throw error;
        }
    },

    // Search foods
    async searchFoods(query, filters = {}) {
        try {
            const params = new URLSearchParams({ query, ...filters });
            const response = await api.get(`/food/search?${params}`);
            return response.data;
        } catch (error) {
            console.error('Search foods error:', error);
            throw error;
        }
    },

    // Get food categories
    async getCategories() {
        try {
            const response = await api.get('/food/categories');
            return response.data;
        } catch (error) {
            console.error('Get categories error:', error);
            throw error;
        }
    },

    // Get foods by category
    async getFoodsByCategory(category, page = 1) {
        try {
            const response = await api.get(`/food/category/${category}?page=${page}`);
            return response.data;
        } catch (error) {
            console.error('Get foods by category error:', error);
            throw error;
        }
    },

    // Get similar foods
    async getSimilarFoods(barcode, limit = 5) {
        try {
            const response = await api.get(`/food/similar/${barcode}?limit=${limit}`);
            return response.data;
        } catch (error) {
            console.error('Get similar foods error:', error);
            throw error;
        }
    },

    // Get healthier alternatives
    async getAlternatives(barcode, limit = 5) {
        try {
            const response = await api.get(`/food/alternatives/${barcode}?limit=${limit}`);
            return response.data;
        } catch (error) {
            console.error('Get alternatives error:', error);
            throw error;
        }
    },

    // Calculate serving size based on desired carbs
    async calculateServingSize(nutritionalInfo, desiredCarbs) {
        try {
            const response = await api.post('/food/calculate-serving', {
                nutritionalInfo,
                desiredCarbs,
            });
            return response.data;
        } catch (error) {
            console.error('Calculate serving size error:', error);
            throw error;
        }
    },

    // Get glycemic index info for a food
    async getGlycemicIndex(foodName) {
        try {
            const response = await api.get(`/food/glycemic-index?food=${encodeURIComponent(foodName)}`);
            return response.data;
        } catch (error) {
            console.error('Get glycemic index error:', error);
            throw error;
        }
    },

    // Submit new product data
    async submitProduct(productData) {
        try {
            const response = await api.post('/food/submit', productData);
            return response.data;
        } catch (error) {
            console.error('Submit product error:', error);
            throw error;
        }
    },

    // Report incorrect data
    async reportIncorrectData(barcode, reportData) {
        try {
            const response = await api.post(`/food/report/${barcode}`, reportData);
            return response.data;
        } catch (error) {
            console.error('Report incorrect data error:', error);
            throw error;
        }
    }
};

export default scanService;