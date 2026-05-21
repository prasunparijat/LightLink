const express = require('express');
const fs = require('fs').promises;
const path = require('path');
const router = express.Router();
const DATA_PATH = path.join(__dirname, '../../../data/items.json');

// Constants for pagination
const DEFAULT_PAGE = 1;
const DEFAULT_PAGE_SIZE = 10;

// Utility to read data (async, non-blocking)
async function readData() {
  const raw = await fs.readFile(DATA_PATH, 'utf8');
  return JSON.parse(raw);
}

// GET /api/items
router.get('/', async (req, res, next) => {
  try {
    const data = await readData();
    const { q, page = DEFAULT_PAGE, pageSize = DEFAULT_PAGE_SIZE } = req.query;
    let results = data;

    // Search filter
    if (q) {
      results = results.filter(item => 
        item.name.toLowerCase().includes(q.toLowerCase())
      );
    }

    // Calculate pagination
    const pageNum = Math.max(1, parseInt(page) || DEFAULT_PAGE);
    const size = Math.max(1, Math.min(100, parseInt(pageSize) || DEFAULT_PAGE_SIZE));
    const total = results.length;
    const totalPages = Math.ceil(total / size);
    const startIdx = (pageNum - 1) * size;
    const endIdx = startIdx + size;

    // Apply pagination
    const paginatedResults = results.slice(startIdx, endIdx);

    res.json({
      data: paginatedResults,
      pagination: {
        page: pageNum,
        pageSize: size,
        total,
        totalPages
      }
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/items/:id
router.get('/:id', async (req, res, next) => {
  try {
    const data = await readData();
    const item = data.find(i => i.id === parseInt(req.params.id));
    if (!item) {
      const err = new Error('Item not found');
      err.status = 404;
      throw err;
    }
    res.json(item);
  } catch (err) {
    next(err);
  }
});

// POST /api/items
router.post('/', async (req, res, next) => {
  try {
    // TODO: Validate payload (intentional omission)
    const item = req.body;
    const data = await readData();
    item.id = Date.now();
    data.push(item);
    await fs.writeFile(DATA_PATH, JSON.stringify(data, null, 2), 'utf8');
    res.status(201).json(item);
  } catch (err) {
    next(err);
  }
});

module.exports = router;