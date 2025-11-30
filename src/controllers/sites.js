const pool = require('../config/database');
const { v4: uuidv4 } = require('uuid');
const { HTTP_OK, HTTP_CREATED, HTTP_NOT_FOUND, HTTP_BAD_REQUEST, DEFAULT_PAGE_SIZE } = require('../config/constants');

// GET /api/sites
const getSites = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(parseInt(req.query.limit) || DEFAULT_PAGE_SIZE, 100);
    const offset = (page - 1) * limit;

    const countResult = await pool.query(
      'SELECT COUNT(*) FROM sites WHERE user_id = $1',
      [userId]
    );

    const result = await pool.query(
      `SELECT id, name, address, city, country, latitude, longitude, created_at, updated_at
       FROM sites WHERE user_id = $1
       ORDER BY created_at DESC
       LIMIT $2 OFFSET $3`,
      [userId, limit, offset]
    );

    const total = parseInt(countResult.rows[0].count);

    res.status(HTTP_OK).json({
      success: true,
      data: result.rows,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/sites
const createSite = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const { name, address, city, country, latitude, longitude } = req.body;

    if (!name || !address) {
      return res.status(HTTP_BAD_REQUEST).json({
        success: false,
        message: 'Name and address are required',
      });
    }

    const siteId = uuidv4();

    const result = await pool.query(
      `INSERT INTO sites (id, user_id, name, address, city, country, latitude, longitude, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW(), NOW())
       RETURNING id, name, address, city, country, latitude, longitude, created_at`,
      [siteId, userId, name, address, city, country, latitude, longitude]
    );

    res.status(HTTP_CREATED).json({
      success: true,
      message: 'Site created successfully',
      data: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/sites/:id
const getSiteById = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const { id } = req.params;

    const result = await pool.query(
      'SELECT id, name, address, city, country, latitude, longitude, created_at, updated_at FROM sites WHERE id = $1 AND user_id = $2',
      [id, userId]
    );

    if (result.rows.length === 0) {
      return res.status(HTTP_NOT_FOUND).json({
        success: false,
        message: 'Site not found',
      });
    }

    res.status(HTTP_OK).json({
      success: true,
      data: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
};

// PUT /api/sites/:id
const updateSite = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const { id } = req.params;
    const { name, address, city, country, latitude, longitude } = req.body;

    const result = await pool.query(
      `UPDATE sites 
       SET name = COALESCE($1, name),
           address = COALESCE($2, address),
           city = COALESCE($3, city),
           country = COALESCE($4, country),
           latitude = COALESCE($5, latitude),
           longitude = COALESCE($6, longitude),
           updated_at = NOW()
       WHERE id = $7 AND user_id = $8
       RETURNING id, name, address, city, country, latitude, longitude, updated_at`,
      [name, address, city, country, latitude, longitude, id, userId]
    );

    if (result.rows.length === 0) {
      return res.status(HTTP_NOT_FOUND).json({
        success: false,
        message: 'Site not found',
      });
    }

    res.status(HTTP_OK).json({
      success: true,
      message: 'Site updated successfully',
      data: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/sites/:id
const deleteSite = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const { id } = req.params;

    const result = await pool.query(
      'DELETE FROM sites WHERE id = $1 AND user_id = $2 RETURNING id',
      [id, userId]
    );

    if (result.rows.length === 0) {
      return res.status(HTTP_NOT_FOUND).json({
        success: false,
        message: 'Site not found',
      });
    }

    res.status(HTTP_OK).json({
      success: true,
      message: 'Site deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getSites,
  createSite,
  getSiteById,
  updateSite,
  deleteSite,
};
