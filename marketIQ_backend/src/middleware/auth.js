/**
 * Authentication Middleware — Dummy User Injection
 * 
 * WHY a dummy user instead of real auth? The hackathon scope explicitly
 * excludes authentication (OUT OF SCOPE). However, every service layer
 * needs a userId for data ownership. This middleware injects a consistent
 * dummy user, so the codebase is auth-ready — swapping to real JWT/OAuth
 * later requires changing only this middleware.
 */
const mongoose = require('mongoose');

// Fixed ObjectId for the dummy user — deterministic so seed data matches
const DUMMY_USER_ID = new mongoose.Types.ObjectId('65a1b2c3d4e5f6a7b8c9d0e1');

const DUMMY_USER = {
  _id: DUMMY_USER_ID,
  name: 'Demo Trader',
  phone: '+233201234567',
  businessName: 'Demo Market Store',
  businessType: 'market_trader',
  location: {
    market: 'Makola Market',
    city: 'Accra',
    region: 'Greater Accra',
  },
};

function authMiddleware(req, res, next) {
  // Inject dummy user into request for downstream services
  req.user = DUMMY_USER;
  req.userId = DUMMY_USER._id;
  next();
}

module.exports = { authMiddleware, DUMMY_USER, DUMMY_USER_ID };
