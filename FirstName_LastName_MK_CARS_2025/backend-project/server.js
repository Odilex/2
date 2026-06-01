const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const session = require('express-session');
const MySQLStore = require('express-mysql-session')(session);
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
const port = process.env.PORT || 5000;

app.use(cors({
    origin: 'http://localhost:5173',
    credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const dbOptions = {
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME
};

const connection = mysql.createConnection(dbOptions);

connection.connect(err => {
    if (err) throw err;
    console.log('DB Connected');
});

const sessionStore = new MySQLStore(dbOptions);

app.use(session({
    key: 'mk_cars_session',
    secret: process.env.SESSION_SECRET,
    store: sessionStore,
    resave: false,
    saveUninitialized: false,
    cookie: {
        maxAge: 1000 * 60 * 60 * 24,
        httpOnly: true,
        secure: false 
    }
}));

app.post('/api/auth/register', async (req, res) => {
    const { username, password, employeeId } = req.body;
    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        connection.query(
            'INSERT INTO mk_user (EmployeeID, UserName, Password) VALUES (?, ?, ?)',
            [employeeId, username, hashedPassword],
            (err, result) => {
                if (err) return res.status(500).json({ error: err.message });
                res.status(201).json({ message: 'Success' });
            }
        );
    } catch (error) {
        res.status(500).json({ error: 'Server Error' });
    }
});

app.post('/api/auth/login', (req, res) => {
    const { username, password } = req.body;
    connection.query(
        'SELECT * FROM mk_user WHERE UserName = ?',
        [username],
        async (err, results) => {
            if (err) return res.status(500).json({ error: err.message });
            if (results.length === 0) return res.status(401).json({ error: 'Invalid' });

            const user = results[0];
            const isMatch = await bcrypt.compare(password, user.Password);

            if (isMatch) {
                req.session.userId = user.UserID;
                req.session.username = user.UserName;
                res.json({ message: 'OK', user: { id: user.UserID, username: user.UserName } });
            } else {
                res.status(401).json({ error: 'Invalid' });
            }
        }
    );
});

app.post('/api/auth/logout', (req, res) => {
    req.session.destroy(err => {
        if (err) return res.status(500).json({ error: 'Error' });
        res.clearCookie('mk_cars_session');
        res.json({ message: 'Logged out' });
    });
});

app.get('/api/auth/session', (req, res) => {
    if (req.session.userId) {
        res.json({ loggedIn: true, user: { id: req.session.userId, username: req.session.username } });
    } else {
        res.json({ loggedIn: false });
    }
});

app.get('/api/employees', (req, res) => {
    const query = 'SELECT e.*, p.PostName FROM mk_employees e LEFT JOIN mk_post p ON e.PostID = p.PostID';
    connection.query(query, (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

app.post('/api/employees', (req, res) => {
    connection.query('INSERT INTO mk_employees SET ?', req.body, (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.status(201).json({ message: 'Success', id: result.insertId });
    });
});

app.put('/api/employees/:id', (req, res) => {
    connection.query('UPDATE mk_employees SET ? WHERE EmployeeID = ?', [req.body, req.params.id], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Success' });
    });
});

app.delete('/api/employees/:id', (req, res) => {
    connection.query('DELETE FROM mk_employees WHERE EmployeeID = ?', [req.params.id], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Deleted' });
    });
});

app.get('/api/posts', (req, res) => {
    connection.query('SELECT * FROM mk_post', (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

app.listen(port, () => {
    console.log(`Port ${port}`);
});

