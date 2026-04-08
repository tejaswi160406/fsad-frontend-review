const express = require('express');
const router = express.Router();
const { pool } = require('../config/db');
const { protect, restrictTo } = require('../middleware/auth');

// @route   GET /api/users
// @desc    Get all users
// @access  Private (admin only)
router.get('/', protect, restrictTo('admin'), async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      'SELECT id, name, email, role, created_at FROM users ORDER BY created_at DESC'
    );
    res.json({ success: true, count: rows.length, users: rows });
  } catch (err) {
    next(err);
  }
});

// @route   DELETE /api/users/:id
// @desc    Delete a user
// @access  Private (admin only)
router.delete('/:id', protect, restrictTo('admin'), async (req, res, next) => {
  try {
    const [existing] = await pool.query('SELECT id, role FROM users WHERE id = ?', [req.params.id]);
    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }
    if (existing[0].role === 'admin') {
      return res.status(403).json({ success: false, message: 'Cannot delete an admin user.' });
    }

    await pool.query('DELETE FROM users WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'User deleted successfully.' });
  } catch (err) {
    next(err);
  }
});

// @route   PUT /api/users/:id/role
// @desc    Update a user's role
// @access  Private (admin only)
router.put('/:id/role', protect, restrictTo('admin'), async (req, res, next) => {
  try {
    const { role } = req.body;
    const allowedRoles = ['farmer', 'expert', 'public', 'admin'];

    if (!allowedRoles.includes(role)) {
      return res.status(400).json({ success: false, message: 'Invalid role.' });
    }

    const [existing] = await pool.query('SELECT id FROM users WHERE id = ?', [req.params.id]);
    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    await pool.query('UPDATE users SET role = ? WHERE id = ?', [role, req.params.id]);
    res.json({ success: true, message: `User role updated to ${role}.` });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
