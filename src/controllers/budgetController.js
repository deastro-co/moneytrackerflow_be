const db = require('../config/db');

exports.getBudgets = async (req, res) => {
  const { month } = req.query; // format: YYYY-MM
  const userId = req.userId;

  if (!month) {
    return res.status(400).json({ status: 'error', message: 'Month filter is required (YYYY-MM)' });
  }

  try {
    const [rows] = await db.query(
      'SELECT * FROM budgets WHERE user_id = ? AND month = ?',
      [userId, month]
    );
    res.json({ status: 'success', data: rows });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: 'error', message: 'Internal server error' });
  }
};

exports.upsertBudget = async (req, res) => {
  const { label, budget, spent, icon_name, month } = req.body;
  const userId = req.userId;

  if (!label || !month) {
    return res.status(400).json({ status: 'error', message: 'Label and month are required' });
  }

  try {
    const [result] = await db.query(
      `INSERT INTO budgets (user_id, label, budget, spent, icon_name, month) 
       VALUES (?, ?, ?, ?, ?, ?) 
       ON DUPLICATE KEY UPDATE 
       budget = VALUES(budget), spent = VALUES(spent), icon_name = VALUES(icon_name)`,
      [userId, label, budget || 0, spent || 0, icon_name || null, month]
    );

    res.json({ status: 'success', message: 'Budget saved successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: 'error', message: 'Internal server error' });
  }
};

exports.updateBudgetCategory = async (req, res) => {
  const { id } = req.params;
  const { budget, spent } = req.body;
  const userId = req.userId;

  try {
    let query = 'UPDATE budgets SET ';
    let params = [];
    
    if (budget !== undefined) {
      query += 'budget = ?, ';
      params.push(budget);
    }
    if (spent !== undefined) {
      query += 'spent = ?, ';
      params.push(spent);
    }

    if (params.length === 0) {
      return res.status(400).json({ status: 'error', message: 'Nothing to update' });
    }

    query = query.slice(0, -2); // remove last comma and space
    query += ' WHERE id = ? AND user_id = ?';
    params.push(id, userId);

    const [result] = await db.query(query, params);
    if (result.affectedRows === 0) {
      return res.status(404).json({ status: 'error', message: 'Budget not found' });
    }

    res.json({ status: 'success', message: 'Budget updated successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: 'error', message: 'Internal server error' });
  }
};

exports.deleteBudget = async (req, res) => {
  const { id } = req.params;
  const userId = req.userId;

  try {
    const [result] = await db.query('DELETE FROM budgets WHERE id = ? AND user_id = ?', [id, userId]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ status: 'error', message: 'Budget not found' });
    }

    res.json({ status: 'success', message: 'Budget deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: 'error', message: 'Internal server error' });
  }
};
