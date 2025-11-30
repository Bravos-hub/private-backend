const pool = require('../config/database');
const { v4: uuidv4 } = require('uuid');
const { HTTP_OK, HTTP_CREATED, HTTP_NOT_FOUND, HTTP_BAD_REQUEST, CHARGER_STATUS_AVAILABLE, DEFAULT_PAGE_SIZE } = require('../config/constants');

// GET /api/chargers
const getChargers = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const { siteId } = req.query;
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(parseInt(req.query.limit) || DEFAULT_PAGE_SIZE, 100);
    const offset = (page - 1) * limit;

    let query = `SELECT c.* FROM chargers c
                 JOIN sites s ON c.site_id = s.id
                 WHERE s.user_id = $1`;
    let params = [userId];

    if (siteId) {
      query += ' AND c.site_id = $' + (params.length + 1);
      params.push(siteId);
    }

    const countResult = await pool.query(`SELECT COUNT(*) FROM (${query}) as count_query`, params);

    query += ` ORDER BY c.created_at DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`;
    params.push(limit, offset);

    const result = await pool.query(query, params);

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

// POST /api/chargers (Onboarding)
const createCharger = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const { siteId, name, model, serialNumber, connectorCount } = req.body;

    if (!siteId || !name || !model) {
      return res.status(HTTP_BAD_REQUEST).json({
        success: false,
        message: 'Site ID, name, and model are required',
      });
    }

    // Verify site ownership
    const siteCheck = await pool.query(
      'SELECT id FROM sites WHERE id = $1 AND user_id = $2',
      [siteId, userId]
    );

    if (siteCheck.rows.length === 0) {
      return res.status(HTTP_NOT_FOUND).json({
        success: false,
        message: 'Site not found',
      });
    }

    const chargerId = uuidv4();

    const result = await pool.query(
      `INSERT INTO chargers (id, site_id, name, model, serial_number, connector_count, status, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, NOW(), NOW())
       RETURNING id, site_id, name, model, serial_number, connector_count, status, created_at`,
      [chargerId, siteId, name, model, serialNumber, connectorCount || 1, CHARGER_STATUS_AVAILABLE]
    );

    res.status(HTTP_CREATED).json({
      success: true,
      message: 'Charger created successfully',
      data: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/chargers/:id
const getChargerById = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const { id } = req.params;

    const result = await pool.query(
      `SELECT c.* FROM chargers c
       JOIN sites s ON c.site_id = s.id
       WHERE c.id = $1 AND s.user_id = $2`,
      [id, userId]
    );

    if (result.rows.length === 0) {
      return res.status(HTTP_NOT_FOUND).json({
        success: false,
        message: 'Charger not found',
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

// GET /api/chargers/:id/status
const getChargerStatus = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const { id } = req.params;

    const result = await pool.query(
      `SELECT c.id, c.status, c.updated_at,
              (SELECT COUNT(*) FROM sessions WHERE charger_id = c.id AND status = 'active') as active_sessions
       FROM chargers c
       JOIN sites s ON c.site_id = s.id
       WHERE c.id = $1 AND s.user_id = $2`,
      [id, userId]
    );

    if (result.rows.length === 0) {
      return res.status(HTTP_NOT_FOUND).json({
        success: false,
        message: 'Charger not found',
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

// PUT /api/chargers/:id
const updateCharger = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const { id } = req.params;
    const { name, model, status } = req.body;

    const result = await pool.query(
      `UPDATE chargers 
       SET name = COALESCE($1, name),
           model = COALESCE($2, model),
           status = COALESCE($3, status),
           updated_at = NOW()
       FROM sites
       WHERE chargers.id = $4 AND chargers.site_id = sites.id AND sites.user_id = $5
       RETURNING chargers.id, chargers.site_id, chargers.name, chargers.model, chargers.status`,
      [name, model, status, id, userId]
    );

    if (result.rows.length === 0) {
      return res.status(HTTP_NOT_FOUND).json({
        success: false,
        message: 'Charger not found',
      });
    }

    res.status(HTTP_OK).json({
      success: true,
      message: 'Charger updated successfully',
      data: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/chargers/:id
const deleteCharger = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const { id } = req.params;

    const result = await pool.query(
      `DELETE FROM chargers 
       WHERE id = $1 AND site_id IN (SELECT id FROM sites WHERE user_id = $2)
       RETURNING id`,
      [id, userId]
    );

    if (result.rows.length === 0) {
      return res.status(HTTP_NOT_FOUND).json({
        success: false,
        message: 'Charger not found',
      });
    }

    res.status(HTTP_OK).json({
      success: true,
      message: 'Charger deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getChargers,
  createCharger,
  getChargerById,
  getChargerStatus,
  updateCharger,
  deleteCharger,
};
