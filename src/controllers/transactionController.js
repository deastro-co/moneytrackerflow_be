const db = require('../config/db');

exports.getTransactions = async (req, res) => {
  const { type, month, date } = req.query;
  const userId = req.userId;

  try {
    let query = 'SELECT * FROM transactions WHERE user_id = ?';
    let params = [userId];

    if (type) {
      query += ' AND type = ?';
      params.push(type);
    }
    
    if (date) {
      // date format: YYYY-MM-DD
      query += ' AND date = ?';
      params.push(date);
    } else if (month) {
      // month format: YYYY-MM
      query += ' AND DATE_FORMAT(date, "%Y-%m") = ?';
      params.push(month);
    }

    query += ' ORDER BY date DESC, id DESC';

    const [rows] = await db.query(query, params);
    
    // cast dates properly if needed, but mysql2 returns Date objects
    res.json({ status: 'success', data: rows });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: 'error', message: 'Internal server error' });
  }
};

exports.createTransaction = async (req, res) => {
  const { label, category, amount, type, date, icon_name } = req.body;
  const userId = req.userId;

  if (!label || !category || !amount || !type || !date) {
    return res.status(400).json({ status: 'error', message: 'Missing required fields' });
  }

  try {
    const [result] = await db.query(
      'INSERT INTO transactions (user_id, label, category, amount, type, date, icon_name) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [userId, label, category, amount, type, date, icon_name || null]
    );

    res.status(201).json({ status: 'success', data: { id: result.insertId } });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: 'error', message: 'Internal server error' });
  }
};

exports.updateTransaction = async (req, res) => {
  const { id } = req.params;
  const { label, category, amount, type, date, icon_name } = req.body;
  const userId = req.userId;

  try {
    const [existing] = await db.query('SELECT id FROM transactions WHERE id = ? AND user_id = ?', [id, userId]);
    if (existing.length === 0) {
      return res.status(404).json({ status: 'error', message: 'Transaction not found' });
    }

    await db.query(
      'UPDATE transactions SET label = ?, category = ?, amount = ?, type = ?, date = ?, icon_name = ? WHERE id = ?',
      [label, category, amount, type, date, icon_name || null, id]
    );

    res.json({ status: 'success', message: 'Transaction updated successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: 'error', message: 'Internal server error' });
  }
};

exports.deleteTransaction = async (req, res) => {
  const { id } = req.params;
  const userId = req.userId;

  try {
    const [result] = await db.query('DELETE FROM transactions WHERE id = ? AND user_id = ?', [id, userId]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ status: 'error', message: 'Transaction not found or already deleted' });
    }

    res.json({ status: 'success', message: 'Transaction deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: 'error', message: 'Internal server error' });
  }
};
