const db = require('../config/db');

exports.getSummary = async (req, res) => {
  const { month } = req.query; // YYYY-MM
  const userId = req.userId;

  try {
    let query = `
      SELECT 
        SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END) as totalIncome,
        SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) as totalExpense
      FROM transactions 
      WHERE user_id = ?
    `;
    let params = [userId];

    if (month) {
      query += ' AND DATE_FORMAT(date, "%Y-%m") = ?';
      params.push(month);
    }

    const [result] = await db.query(query, params);
    const totalIncome = Number(result[0].totalIncome) || 0;
    const totalExpense = Number(result[0].totalExpense) || 0;
    const totalBalance = totalIncome - totalExpense;

    res.json({
      status: 'success',
      data: { totalBalance, totalIncome, totalExpense }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: 'error', message: 'Internal server error' });
  }
};

exports.getCategoryStats = async (req, res) => {
  const { month } = req.query;
  const userId = req.userId;

  try {
    let query = `
      SELECT category as name, SUM(amount) as value 
      FROM transactions 
      WHERE user_id = ? AND type = 'expense'
    `;
    let params = [userId];

    if (month) {
      query += ' AND DATE_FORMAT(date, "%Y-%m") = ?';
      params.push(month);
    }

    query += ' GROUP BY category ORDER BY value DESC';

    const [rows] = await db.query(query, params);
    
    // Convert string values from SUM to numbers
    const mapped = rows.map(r => ({
      name: r.name,
      value: Number(r.value)
    }));

    res.json({ status: 'success', data: mapped });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: 'error', message: 'Internal server error' });
  }
};

exports.getWeeklyStats = async (req, res) => {
  const userId = req.userId;
  
  try {
    // Get stats for the last 7 days
    const query = `
      SELECT DATE_FORMAT(date, '%a') as day, SUM(amount) as amount, date
      FROM transactions
      WHERE user_id = ? AND type = 'expense' AND date >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)
      GROUP BY date, day
      ORDER BY date ASC
    `;

    const [rows] = await db.query(query, [userId]);
    
    // Map to simple shape and convert string to number
    const mapped = rows.map(r => ({
      day: r.day,
      amount: Number(r.amount)
    }));

    res.json({ status: 'success', data: mapped });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: 'error', message: 'Internal server error' });
  }
};
