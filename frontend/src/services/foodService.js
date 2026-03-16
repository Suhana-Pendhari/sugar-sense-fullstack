import api from './api';

export const foodService = {
  // Get food by barcode
  async getFoodByBarcode(barcode) {
    try {
      const response = await api.get(`/food/barcode/${barcode}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Search foods
  async searchFoods(query, filters = {}) {
    try {
      const params = new URLSearchParams({
        query,
        ...filters,
      });
      const response = await api.get(`/food/search?${params}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get food categories
  async getCategories() {
    try {
      const response = await api.get('/food/categories');
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get foods by category
  async getFoodsByCategory(category, page = 1) {
    try {
      const response = await api.get(`/food/category/${category}?page=${page}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get food details
  async getFoodDetails(barcode) {
    try {
      const response = await api.get(`/food/details/${barcode}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Compare multiple foods
  async compareFoods(barcodes) {
    try {
      const response = await api.post('/food/compare', { barcodes });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get similar foods
  async getSimilarFoods(barcode, limit = 5) {
    try {
      const response = await api.get(`/food/similar/${barcode}?limit=${limit}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get food alternatives (healthier options)
  async getAlternatives(barcode, limit = 5) {
    try {
      const response = await api.get(`/food/alternatives/${barcode}?limit=${limit}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get nutritional analysis
  async analyzeNutrition(nutritionalData) {
    try {
      const response = await api.post('/food/analyze', nutritionalData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get glycemic index info
  async getGlycemicIndex(foodName) {
    try {
      const response = await api.get(`/food/glycemic-index?food=${encodeURIComponent(foodName)}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get food recommendations based on preferences
  async getRecommendations(preferences) {
    try {
      const response = await api.post('/food/recommendations', preferences);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get popular foods
  async getPopularFoods(limit = 10) {
    try {
      const response = await api.get(`/food/popular?limit=${limit}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get recently added foods
  async getRecentFoods(limit = 10) {
    try {
      const response = await api.get(`/food/recent?limit=${limit}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Submit new food product
  async submitFood(foodData) {
    try {
      const response = await api.post('/food/submit', foodData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Report incorrect data
  async reportIncorrectData(barcode, reportData) {
    try {
      const response = await api.post(`/food/report/${barcode}`, reportData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get food safety tips
  async getSafetyTips(category) {
    try {
      const response = await api.get(`/food/safety-tips/${category}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Calculate serving size
  async calculateServingSize(nutritionalInfo, desiredCarbs) {
    try {
      const response = await api.post('/food/calculate-serving', {
        nutritionalInfo,
        desiredCarbs,
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get expiration info
  async getExpirationInfo(barcode) {
    try {
      const response = await api.get(`/food/expiration/${barcode}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get storage instructions
  async getStorageInstructions(category) {
    try {
      const response = await api.get(`/food/storage/${category}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },
};

export default foodService;
