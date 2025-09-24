const express = require('express');
const mysql = require('mysql');
const cors = require('cors');

const app = express();
const PORT = 8080;


app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));


const db = mysql.createConnection({
    connectionLimit: 10,
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'gym_database'
});

db.connect(err => {
    if (err) {
        console.error('Database connection failed:', err);
        return;
    }
    console.log('Connected to MySQL Database');
});


app.post('/register', (req, res) => {
    const { username, password, email } = req.body;

    if (!username || !password || !email) {
        return res.status(400).json({ success: false, message: 'Missing fields' });
    }

    const checkEmailSql = 'SELECT * FROM users WHERE email = ?';
    db.query(checkEmailSql, [email], (err, results) => {
        if (err) {
            console.error('Email check error:', err);
            return res.status(500).json({ success: false, message: 'Server error' });
        }

        if (results.length > 0) {
            return res.status(409).json({ success: false, message: 'Email already registered' });
        }
        const insertSql = 'INSERT INTO users (username, password, email) VALUES (?, ?, ?)';
        db.query(insertSql, [username, password, email], (err, result) => {
            if (err) {
                console.error('Registration error:', err);
                return res.status(500).json({ success: false, message: 'Registration failed' });
            }
            res.json({ success: true, message: 'User registered successfully' });
        });
    });
});

app.post('/login', (req, res) => {
    const { username, password } = req.body;

    if (username === 'admin' && password === 'admin') {
        res.json({ success: true });
    } else {
        res.json({ success: false, message: 'Invalid username or password' });
    }
});

app.post('/ulogin', (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({ success: false, message: 'Missing fields' });
    }

    const sql = 'SELECT * FROM users WHERE username = ? AND password = ?';
    db.query(sql, [username, password], (err, results) => {
        if (err) {
            console.error('Login error:', err);
            return res.status(500).json({ success: false, message: 'Login failed' });
        }
        if (results.length > 0) {
            res.json({ success: true, message: 'Login successful' });
        } else {
            res.json({ success: false, message: 'Invalid username or password' });
        }
    });
});


app.get('/api/members', (req, res) => {
    db.query('SELECT * FROM users', (err, results) => {
        if (err) {
            console.error('Fetching members error:', err);
            return res.status(500).json({ success: false });
        }
        res.json(results);
    });
});



app.post('/api/classes', (req, res) => {
    const { class_name, schedule_time, instructor, duration } = req.body;

    if (!class_name || !schedule_time || !instructor || !duration) {
        return res.status(400).json({ success: false, message: 'Missing fields' });
    }

    const sql = 'INSERT INTO classes (class_name, schedule_time, instructor, duration) VALUES (?, ?, ?, ?)';
    db.query(sql, [class_name, schedule_time, instructor, duration], (err) => {
        if (err) {
            console.error('Error adding class:', err);
            return res.status(500).json({ success: false, message: 'Failed to add class' });
        }
        res.json({ success: true, message: 'Class added successfully' });
    });
});


app.get('/api/classes', (req, res) => {
    db.query('SELECT * FROM classes', (err, results) => {
        if (err) {
            console.error('Error fetching classes:', err);
            return res.status(500).json({ success: false });
        }
        res.json(results);
    });
});



app.delete('/api/classes/:id', (req, res) => {
    const classId = req.params.id;
    const sql = 'DELETE FROM classes WHERE id = ?';
    db.query(sql, [classId], (err, result) => {
        if (err) {
            console.error('Error deleting class:', err);
            res.status(500).json({ success: false, message: 'Failed to delete class' });
        } else {
            res.json({ success: true });
        }
    });
});



app.delete('/api/members/:id', (req, res) => {
    const id = req.params.id;
    const sql = 'DELETE FROM users WHERE id = ?';
    db.query(sql, [id], (err, result) => {
        if (err) {
            console.error('Error deleting member:', err);
            res.status(500).json({ success: false, message: 'Database error' });
        } else {
            res.json({ success: true });
        }
    });
});


app.post('/api/attendance', (req, res) => {
  const { user_id, date, status } = req.body;

  if (!user_id || !date || !status) {
    return res.status(400).json({ message: 'All fields required' });
  }

  const sql = `INSERT INTO attendance (user_id, date, status)
               VALUES (?, ?, ?)
               ON DUPLICATE KEY UPDATE status = VALUES(status)`;

  db.query(sql, [user_id, date, status], (err) => {
    if (err) {
      console.error('Database error:', err);
      return res.status(500).json({ message: 'Error marking attendance' });
    }
    res.json({ message: 'Attendance marked successfully.' });
  });
});



app.post('/api/generate-bill', (req, res) => {
  const { user_id } = req.body;

  if (!user_id) {
    return res.status(400).json({ message: 'User ID is required' });
  }

  const daily_rate = 200; // Fixed daily rate ₹200

  const query = `
    SELECT COUNT(*) AS present_days 
    FROM attendance 
    WHERE user_id = ? AND status = 'Present'
  `;

  db.query(query, [user_id], (err, results) => {
    if (err) {
      console.error('Error fetching attendance:', err);
      return res.status(500).json({ message: 'Error fetching attendance', error: err });
    }

    const present_days = results[0].present_days;
    const total_bill = present_days * daily_rate;

    const insertQuery = `
      INSERT INTO bills (user_id, present_days, total_bill)
      VALUES (?, ?, ?)
    `;

    db.query(insertQuery, [user_id, present_days, total_bill], (err) => {
      if (err) {
        console.error('Error inserting bill:', err);
        return res.status(500).json({ message: 'Error inserting bill', error: err });
      }

      res.json({
        message: 'Bill generated successfully',
        present_days,
        total_bill
      });
    });
  });
});


app.post('/api/contact', (req, res) => {
    const { name, email, subject, message } = req.body;

    if (!name || !email || !subject || !message) {
        return res.status(400).json({ success: false, message: 'All fields are required' });
    }

    const sql = 'INSERT INTO contact_messages (name, email, subject, message) VALUES (?, ?, ?, ?)';
    db.query(sql, [name, email, subject, message], (err) => {
        if (err) {
            console.error('Error saving contact message:', err);
            return res.status(500).json({ success: false, message: 'Failed to save message' });
        }
        res.json({ success: true, message: 'Message sent successfully' });
    });
});




app.get('/api/contact-messages', (req, res) => {
    const sql = 'SELECT * FROM contact_messages ORDER BY id DESC';
    db.query(sql, (err, results) => {
        if (err) {
            console.error('Error fetching contact messages:', err);
            return res.status(500).json({ success: false, message: 'Failed to retrieve messages' });
        }
        console.log('Contact messages fetched:', results); // Add this line to log results
        res.json({ success: true, messages: results });
    });
});



app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});

