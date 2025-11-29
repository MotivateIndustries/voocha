import Deal from '../models/Deal.js';
import analyticsService from '../services/analyticsService.js'; // <-- Added analytics import

// In-memory storage for testing when MongoDB is not available
let memoryDeals = [
  {
    id: 1,
    title: "50% Off Pizza",
    description: "Large pizza with any toppings",
    merchant: "Pizza Palace",
    originalPrice: 20,
    discountPrice: 10,
    category: "Food",
    location: "Nairobi CBD",
    coordinates: { lat: -1.286389, lng: 36.817223 },
    images: [],
    expiryDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
    createdAt: new Date(),
    views: 0,
    clicks: 0
  },
  {
    id: 2,
    title: "Free Coffee with Pastry",
    description: "Get a free coffee when you buy any pastry",
    merchant: "Java House",
    originalPrice: 8,
    discountPrice: 4,
    category: "Coffee",
    location: "Westlands",
    coordinates: { lat: -1.267333, lng: 36.806278 },
    images: [],
    expiryDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), // 3 days from now
    createdAt: new Date(),
    views: 0,
    clicks: 0
  },
  {
    id: 3,
    title: "30% Off Electronics",
    description: "Discount on all electronics items",
    merchant: "Samsung Store",
    originalPrice: 300,
    discountPrice: 210,
    category: "Electronics",
    location: "Thika Road",
    coordinates: { lat: -1.206847, lng: 36.860729 },
    images: [],
    expiryDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 14 days from now
    createdAt: new Date(),
    views: 0,
    clicks: 0
  }
];
let nextId = 4;

// Helper to check if MongoDB is connected
const isDBConnected = () => {
  return Deal.db.readyState === 1;
};

// Create a new deal
export const createDeal = async (req, res) => {
  try {
    if (isDBConnected()) {
      const deal = new Deal(req.body);
      const savedDeal = await deal.save();
      
      // Track Project_Created analytics
      await analyticsService.trackProjectCreated(
        req.user?.id || 'anonymous', // Use optional chaining in case no user
        'deal',
        'deal_creation',
        {
          deal_id: savedDeal._id,
          merchant: savedDeal.merchant,
          category: savedDeal.category
        }
      );
      
      return res.status(201).json({
        success: true,
        data: savedDeal,
        message: 'Deal created successfully'
      });
    } else {
      // Fallback to memory storage
      const deal = {
        id: nextId++,
        ...req.body,
        createdAt: new Date(),
        views: 0,
        clicks: 0
      };
      memoryDeals.push(deal);

      // Track Project_Created analytics for memory storage
      await analyticsService.trackProjectCreated(
        req.user?.id || 'anonymous',
        'deal', 
        'deal_creation',
        {
          deal_id: deal.id,
          merchant: deal.merchant,
          category: deal.category
        }
      );

      res.status(201).json({
        success: true,
        data: deal,
        message: 'Deal created successfully (memory storage)'
      });
    }
  } catch (error) {
    res.status(400).json({
      success: false,
      message: 'Error creating deal',
      error: error.message
    });
  }
};

// Get all deals with optional filters
export const getDeals = async (req, res) => {
  try {
    if (isDBConnected()) {
      const { merchant, category, location, minPrice, maxPrice } = req.query;
      
      const filter = {};
      if (merchant) filter.merchant = new RegExp(merchant, 'i');
      if (category) filter.category = new RegExp(category, 'i');
      if (location) filter.location = new RegExp(location, 'i');
      
      if (minPrice || maxPrice) {
        filter.discountPrice = {};
        if (minPrice) filter.discountPrice.$gte = parseFloat(minPrice);
        if (maxPrice) filter.discountPrice.$lte = parseFloat(maxPrice);
      }
      
      filter.expiryDate = { $gte: new Date() };
      
      const deals = await Deal.find(filter)
        .sort({ createdAt: -1 })
        .limit(50);
      
      return res.json({
        success: true,
        count: deals.length,
        data: deals
      });
    } else {
      // Fallback to memory storage
      let deals = [...memoryDeals];
      
      // Apply filters
      const { merchant, category, location, minPrice, maxPrice } = req.query;
      if (merchant) {
        deals = deals.filter(d => d.merchant.toLowerCase().includes(merchant.toLowerCase()));
      }
      if (category) {
        deals = deals.filter(d => d.category.toLowerCase().includes(category.toLowerCase()));
      }
      if (location) {
        deals = deals.filter(d => d.location.toLowerCase().includes(location.toLowerCase()));
      }
      if (minPrice) {
        deals = deals.filter(d => d.discountPrice >= parseFloat(minPrice));
      }
      if (maxPrice) {
        deals = deals.filter(d => d.discountPrice <= parseFloat(maxPrice));
      }
      
      // Filter expired deals
      const now = new Date();
      deals = deals.filter(d => new Date(d.expiryDate) > now);
      
      res.json({
        success: true,
        count: deals.length,
        data: deals,
        message: 'Using memory storage (MongoDB not connected)'
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching deals',
      error: error.message
    });
  }
};

// Get deal by ID
export const getDealById = async (req, res) => {
  try {
    if (isDBConnected()) {
      const deal = await Deal.findById(req.params.id);
      
      if (!deal) {
        return res.status(404).json({
          success: false,
          message: 'Deal not found'
        });
      }
      
      deal.views += 1;
      await deal.save();
      
      return res.json({
        success: true,
        data: deal
      });
    } else {
      // Fallback to memory storage
      const deal = memoryDeals.find(d => d.id == req.params.id);
      
      if (!deal) {
        return res.status(404).json({
          success: false,
          message: 'Deal not found'
        });
      }
      
      deal.views += 1;
      
      res.json({
        success: true,
        data: deal,
        message: 'Using memory storage (MongoDB not connected)'
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching deal',
      error: error.message
    });
  }
};