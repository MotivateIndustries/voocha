import Merchant from '../models/Merchant.js';

// In-memory storage for testing when MongoDB is not available
let memoryMerchants = [
  {
    id: 1,
    name: "Pizza Palace",
    description: "Best pizza in town with authentic Italian recipes",
    category: "Restaurant",
    location: "Nairobi CBD",
    coordinates: { lat: -1.286389, lng: 36.817223 },
    contact: {
      phone: "+254712345678",
      email: "info@pizzapalace.co.ke",
      website: "https://pizzapalace.co.ke"
    },
    logo: "",
    images: [],
    rating: {
      average: 4.5,
      count: 128
    },
    isVerified: true,
    featured: true,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: 2,
    name: "Java House",
    description: "Premium coffee and pastries in a cozy atmosphere",
    category: "Coffee Shop",
    location: "Westlands",
    coordinates: { lat: -1.267333, lng: 36.806278 },
    contact: {
      phone: "+254723456789",
      email: "westlands@javahouse.co.ke",
      website: "https://javahouse.co.ke"
    },
    logo: "",
    images: [],
    rating: {
      average: 4.2,
      count: 95
    },
    isVerified: true,
    featured: true,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: 3,
    name: "Samsung Store",
    description: "Official Samsung electronics and gadgets",
    category: "Electronics",
    location: "Thika Road",
    coordinates: { lat: -1.206847, lng: 36.860729 },
    contact: {
      phone: "+254734567890",
      email: "thika@samsung.co.ke",
      website: "https://samsung.co.ke"
    },
    logo: "",
    images: [],
    rating: {
      average: 4.3,
      count: 67
    },
    isVerified: true,
    featured: false,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: 4,
    name: "Nakumatt Supermarket",
    description: "Your one-stop shop for groceries and household items",
    category: "Supermarket",
    location: "Uhuru Highway",
    coordinates: { lat: -1.292066, lng: 36.821945 },
    contact: {
      phone: "+254745678901",
      email: "uhuru@nakumatt.com",
      website: "https://nakumatt.com"
    },
    logo: "",
    images: [],
    rating: {
      average: 4.0,
      count: 203
    },
    isVerified: true,
    featured: true,
    createdAt: new Date(),
    updatedAt: new Date()
  }
];
let nextMerchantId = 5;

// Helper to check if MongoDB is connected
const isDBConnected = () => {
  return Merchant.db.readyState === 1;
};

// Get all merchants with optional filters
export const getMerchants = async (req, res) => {
  try {
    if (isDBConnected()) {
      const { category, location, featured } = req.query;
      
      const filter = {};
      if (category) filter.category = new RegExp(category, 'i');
      if (location) filter.location = new RegExp(location, 'i');
      if (featured !== undefined) filter.featured = featured === 'true';
      
      const merchants = await Merchant.find(filter)
        .sort({ featured: -1, 'rating.average': -1 })
        .limit(50);
      
      return res.json({
        success: true,
        count: merchants.length,
        data: merchants
      });
    } else {
      // Fallback to memory storage
      let merchants = [...memoryMerchants];
      
      // Apply filters
      const { category, location, featured } = req.query;
      if (category) {
        merchants = merchants.filter(m => 
          m.category.toLowerCase().includes(category.toLowerCase())
        );
      }
      if (location) {
        merchants = merchants.filter(m => 
          m.location.toLowerCase().includes(location.toLowerCase())
        );
      }
      if (featured !== undefined) {
        merchants = merchants.filter(m => 
          m.featured === (featured === 'true')
        );
      }
      
      // Sort by featured and rating
      merchants.sort((a, b) => {
        if (a.featured !== b.featured) return b.featured - a.featured;
        return b.rating.average - a.rating.average;
      });
      
      res.json({
        success: true,
        count: merchants.length,
        data: merchants,
        message: 'Using memory storage (MongoDB not connected)'
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching merchants',
      error: error.message
    });
  }
};

// Get merchant by ID
export const getMerchantById = async (req, res) => {
  try {
    if (isDBConnected()) {
      const merchant = await Merchant.findById(req.params.id);
      
      if (!merchant) {
        return res.status(404).json({
          success: false,
          message: 'Merchant not found'
        });
      }
      
      return res.json({
        success: true,
        data: merchant
      });
    } else {
      // Fallback to memory storage
      const merchant = memoryMerchants.find(m => m.id == req.params.id);
      
      if (!merchant) {
        return res.status(404).json({
          success: false,
          message: 'Merchant not found'
        });
      }
      
      res.json({
        success: true,
        data: merchant,
        message: 'Using memory storage (MongoDB not connected)'
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching merchant',
      error: error.message
    });
  }
};

// Get merchants by category
export const getMerchantsByCategory = async (req, res) => {
  try {
    const { category } = req.params;
    
    if (isDBConnected()) {
      const merchants = await Merchant.find({ 
        category: new RegExp(category, 'i') 
      }).sort({ 'rating.average': -1 });
      
      return res.json({
        success: true,
        count: merchants.length,
        data: merchants
      });
    } else {
      const merchants = memoryMerchants.filter(m => 
        m.category.toLowerCase().includes(category.toLowerCase())
      ).sort((a, b) => b.rating.average - a.rating.average);
      
      res.json({
        success: true,
        count: merchants.length,
        data: merchants,
        message: 'Using memory storage (MongoDB not connected)'
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching merchants by category',
      error: error.message
    });
  }
};