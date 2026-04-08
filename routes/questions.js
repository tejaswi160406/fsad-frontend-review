const express = require('express');
const router = express.Router();
const { pool } = require('../config/db');
const { protect, restrictTo } = require('../middleware/auth');

// @route   GET /api/questions
// @desc    Get all questions (public + answered only for public role; all for expert/admin)
// @access  Private
router.get('/', protect, async (req, res, next) => {
  try {
    let query;
    let params = [];

    if (req.user.role === 'farmer') {
      // Farmer sees only their own questions
      query = `SELECT q.*, u.name as farmer_name 
               FROM questions q 
               JOIN users u ON q.farmer_email = u.email
               WHERE q.farmer_email = ?
               ORDER BY q.created_at DESC`;
      params = [req.user.email];
    } else if (req.user.role === 'public') {
      // Public sees only answered questions
      query = `SELECT q.id, q.farmer_name, q.question, q.answer, q.date, q.created_at
               FROM questions q
               WHERE q.answer IS NOT NULL
               ORDER BY q.created_at DESC`;
    } else {
      // Expert and Admin see all questions
      query = `SELECT q.*, u.name as farmer_name_full
               FROM questions q
               LEFT JOIN users u ON q.farmer_email = u.email
               ORDER BY q.created_at DESC`;
    }

    const [rows] = await pool.query(query, params);
    res.json({ success: true, count: rows.length, questions: rows });
  } catch (err) {
    next(err);
  }
});

// @route   POST /api/questions
// @desc    Farmer posts a new question
// @access  Private (farmer only)
router.post('/', protect, restrictTo('farmer'), async (req, res, next) => {
  try {
    const { question } = req.body;
    if (!question || !question.trim()) {
      return res.status(400).json({ success: false, message: 'Question text is required.' });
    }

    const [result] = await pool.query(
      'INSERT INTO questions (farmer_email, farmer_name, question, date) VALUES (?, ?, ?, CURDATE())',
      [req.user.email, req.user.name, question.trim()]
    );

    res.status(201).json({
      success: true,
      message: 'Question posted successfully.',
      question: {
        id: result.insertId,
        farmer_email: req.user.email,
        farmer_name: req.user.name,
        question: question.trim(),
        answer: null,
        date: new Date().toLocaleDateString(),
      },
    });
  } catch (err) {
    next(err);
  }
});

// @route   PUT /api/questions/:id/answer
// @desc    Expert answers a question
// @access  Private (expert only)
router.put('/:id/answer', protect, restrictTo('expert', 'admin'), async (req, res, next) => {
  try {
    const { answer } = req.body;
    const { id } = req.params;

    if (!answer || !answer.trim()) {
      return res.status(400).json({ success: false, message: 'Answer text is required.' });
    }

    const [existing] = await pool.query('SELECT id FROM questions WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: 'Question not found.' });
    }

    await pool.query(
      'UPDATE questions SET answer = ?, answered_by = ? WHERE id = ?',
      [answer.trim(), req.user.email, id]
    );

    res.json({ success: true, message: 'Answer submitted successfully.' });
  } catch (err) {
    next(err);
  }
});

// @route   DELETE /api/questions/:id
// @desc    Admin deletes a question
// @access  Private (admin only)
router.delete('/:id', protect, restrictTo('admin'), async (req, res, next) => {
  try {
    const [existing] = await pool.query('SELECT id FROM questions WHERE id = ?', [req.params.id]);
    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: 'Question not found.' });
    }

    await pool.query('DELETE FROM questions WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Question deleted successfully.' });
  } catch (err) {
    next(err);
  }
});

// @route   GET /api/questions/stats
// @desc    Get platform statistics (public)
// @access  Private
router.get('/stats', protect, async (req, res, next) => {
  try {
    const [[{ total }]] = await pool.query('SELECT COUNT(*) as total FROM questions');
    const [[{ answered }]] = await pool.query('SELECT COUNT(*) as answered FROM questions WHERE answer IS NOT NULL');
    const [[{ total_users }]] = await pool.query('SELECT COUNT(*) as total_users FROM users');
    const [[{ farmers }]] = await pool.query("SELECT COUNT(*) as farmers FROM users WHERE role = 'farmer'");
    const [[{ experts }]] = await pool.query("SELECT COUNT(*) as experts FROM users WHERE role = 'expert'");

    res.json({
      success: true,
      stats: {
        total_questions: total,
        answered_questions: answered,
        unanswered_questions: total - answered,
        answer_rate: total > 0 ? ((answered / total) * 100).toFixed(1) + '%' : '0%',
        total_users,
        farmers,
        experts,
      },
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
