require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const ExcelJS = require('exceljs');
const db = require('./db');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

function toDateStr(d) {
  if (!d) return '';
  return d instanceof Date ? d.toISOString().split('T')[0] : String(d).split('T')[0];
}

// Get all transactions
app.get('/api/transactions', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM transactions ORDER BY date DESC, id DESC');
    res.json(rows.map(r => ({ ...r, date: toDateStr(r.date) })));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch transactions' });
  }
});

// Add a transaction
app.post('/api/transactions', async (req, res) => {
  const { date, kind, category, description, amount } = req.body;
  if (!date || !kind || !category || !amount) {
    return res.status(400).json({ error: 'date, kind, category, and amount are required' });
  }
  if (!['income', 'expense'].includes(kind)) {
    return res.status(400).json({ error: 'kind must be income or expense' });
  }
  try {
    const [result] = await db.query(
      'INSERT INTO transactions (date, kind, category, description, amount) VALUES (?, ?, ?, ?, ?)',
      [date, kind, category, description || '', amount]
    );
    res.status(201).json({ id: result.insertId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to add transaction' });
  }
});

// Delete a transaction
app.delete('/api/transactions/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM transactions WHERE id = ?', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete transaction' });
  }
});

// Summary: balance, income, expense, friends balance
app.get('/api/summary', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT kind, category, amount, date FROM transactions');
    const today = toDateStr(new Date());
    let income = 0, expense = 0, friendsBalance = 0;

    rows.forEach(t => {
      const d = toDateStr(t.date);
      if (d > today) return; // skip future-dated entries like tomorrow's wifi bill
      if (t.kind === 'income') income += Number(t.amount);
      else expense += Number(t.amount);
      if (t.category === 'friends') friendsBalance -= Number(t.amount);
      if (t.category === 'from_friends') friendsBalance += Number(t.amount);
    });

    res.json({ income, expense, balance: income - expense, friendsBalance });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to compute summary' });
  }
});

// Export all transactions as an Excel file
app.get('/api/export', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM transactions ORDER BY date DESC, id DESC');
    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet('Transactions');

    sheet.columns = [
      { header: 'ID', key: 'id', width: 8 },
      { header: 'Date', key: 'date', width: 14 },
      { header: 'Type', key: 'kind', width: 12 },
      { header: 'Category', key: 'category', width: 16 },
      { header: 'Description', key: 'description', width: 30 },
      { header: 'Amount', key: 'amount', width: 14 }
    ];

    rows.forEach(r => sheet.addRow({ ...r, date: toDateStr(r.date) }));
    sheet.getRow(1).font = { bold: true };

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename=transactions.xlsx');
    await workbook.xlsx.write(res);
    res.end();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to export transactions' });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
