const express = require('express');
const fs = require('fs');
const path = require('path');
const router = express.Router();
const DATA_PATH = path.join(__dirname, '../../../data/items.json');
const { promises: fsPromises } = fs;

// Cache with invalidation strategy
const cache = {
  stats: null,
  fileModTime: 0
};

// Watch for file changes and invalidate cache
fs.watch(DATA_PATH, (eventType, filename) => {
  if (eventType === 'change') {
    cache.stats = null;
    cache.fileModTime = 0;
  }
});

// Compute stats (called only when cache is invalid)
async function computeStats() {
  try {
    const raw = await fsPromises.readFile(DATA_PATH, 'utf8');
    const items = JSON.parse(raw);
    
    const stats = {
      total: items.length,
      averagePrice: items.length > 0 
        ? items.reduce((acc, cur) => acc + cur.price, 0) / items.length
        : 0
    };
    
    return stats;
  } catch (err) {
    throw err;
  }
}

// GET /api/stats
router.get('/', async (req, res, next) => {
  try {
    // Return cached stats if available
    if (cache.stats) {
      return res.json(cache.stats);
    }

    // Compute and cache stats
    const stats = await computeStats();
    cache.stats = stats;
    cache.fileModTime = Date.now();
    res.json(stats);
  } catch (err) {
    next(err);
  }
});

module.exports = router;