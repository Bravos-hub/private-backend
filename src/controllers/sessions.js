const pool = require('../config/database');
const { v4: uuidv4 } = require('uuid');
const { HTTP_OK, HTTP_CREATED, HTTP_NOT_FOUND, HTTP_BAD_REQUEST, SESSION_STATUS_ACTIVE, SESSION_STATUS_COMPLETED, DEFAULT_PAGE_SIZE } = require('../config/constants');

// GET /api/sessions
const getSessions = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const { chargerId, status } = req.query;
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(parseInt(req.query.limit) || DEFAULT_PAGE_SIZE, 100);
    const offset = (page - 1) * limit;

    let query = `SELECT s.* FROM sessions s
                 JOIN chargers c ON s.charger_id = c.id
                 JOIN sites si ON c.site_id = si.id
                 WHERE si.user_id = $1`;
    let params = [userId];

    if (chargerId) {
      query += ' AND s.charger_id = $' + (params.length + 1);
      params.push(chargerId);
    }

    if (status) {
      query += ' AND s.status = $' + (params.length + 1);
      params.push(status);
    }

    const countResult = await pool.query(`SELECT COUNT(*) FROM (${query}) as count_query`, params);

    query += ` ORDER BY s.started_at DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`;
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

// POST /api/sessions/start
const startSession = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const { chargerId, userId: sessionUserId } = req.body;

    if (!chargerId) {
      return res.status(HTTP_BAD_REQUEST).json({
        success: false,
        message: 'Charger ID is required',
      });
    }

    // Verify charger ownership
    const chargerCheck = await pool.query(
      `SELECT c.id FROM chargers c
       JOIN sites s ON c.site_id = s.id
       WHERE c.id = $1 AND s.user_id = $2`,
      [chargerId, userId]
    );

    if (chargerCheck.rows.length === 0) {
      return res.status(HTTP_NOT_FOUND).json({
        success: false,
        message: 'Charger not found',
      });
    }

    const sessionId = uuidv4();

    const result = await pool.query(
      `INSERT INTO sessions (id, charger_id, user_id, status, started_at, energy_consumed_kwh, cost, created_at, updated_at)
       VALUES ($1, $2, $3, $4, NOW(), 0, 0, NOW(), NOW())
       RETURNING id, charger_id, user_id, status, started_at, energy_consumed_kwh, cost`,
      [sessionId, chargerId, sessionUserId || userId, SESSION_STATUS_ACTIVE]
    );

    // Update charger status to occupied
    await pool.query(
      'UPDATE chargers SET status = $1, updated_at = NOW() WHERE id = $2',
      ['occupied', chargerId]
    );

    res.status(HTTP_CREATED).json({
      success: true,
      message: 'Session started successfully',
      data: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/sessions/:id
const getSessionById = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const { id } = req.params;

    const result = await pool.query(
      `SELECT s.* FROM sessions s
       JOIN chargers c ON s.charger_id = c.id
       JOIN sites si ON c.site_id = si.id
       WHERE s.id = $1 AND si.user_id = $2`,
      [id, userId]
    );

    if (result.rows.length === 0) {
      return res.status(HTTP_NOT_FOUND).json({
        success: false,
        message: 'Session not found',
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

// POST /api/sessions/:id/stop
const stopSession = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const { id } = req.params;
    const { energyConsumed, finalCost } = req.body;

    const sessionResult = await pool.query(
      `SELECT s.*, c.id as charger_id FROM sessions s
       JOIN chargers c ON s.charger_id = c.id
       JOIN sites si ON c.site_id = si.id
       WHERE s.id = $1 AND si.user_id = $2 AND s.status = $3`,
      [id, userId, SESSION_STATUS_ACTIVE]
    );

    if (sessionResult.rows.length === 0) {
      return res.status(HTTP_NOT_FOUND).json({
        success: false,
        message: 'Active session not found',
      });
    }

    const session = sessionResult.rows[0];

    const result = await pool.query(
      `UPDATE sessions 
       SET status = $1, ended_at = NOW(), energy_consumed_kwh = COALESCE($2, energy_consumed_kwh), cost = COALESCE($3, cost), updated_at = NOW()
       WHERE id = $4
       RETURNING id, charger_id, user_id, status, started_at, ended_at, energy_consumed_kwh, cost`,
      [SESSION_STATUS_COMPLETED, energyConsumed, finalCost, id]
    );

    // Update charger status back to available
    await pool.query(
      'UPDATE chargers SET status = $1, updated_at = NOW() WHERE id = $2',
      ['available', session.charger_id]
    );

    res.status(HTTP_OK).json({
      success: true,
      message: 'Session stopped successfully',
      data: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getSessions,
  startSession,
  getSessionById,
  stopSession,
};
