const mysql = require('mysql2');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');

dotenv.config();

const connection = mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME
});

async function run() {
    const hash = await bcrypt.hash('password123', 10);
    
    connection.query('INSERT IGNORE INTO mk_post (PostID, PostName) VALUES (1, "HR Manager")', (err) => {
        if (err) throw err;
        
        connection.query(
            'INSERT IGNORE INTO mk_employees (EmployeeID, FirstName, LastName, PostID) VALUES (1, "System", "Admin", 1)',
            (err) => {
                if (err) throw err;
                
                connection.query(
                    'INSERT IGNORE INTO mk_user (EmployeeID, UserName, Password) VALUES (1, "admin", ?)',
                    [hash],
                    (err) => {
                        if (err) throw err;
                        console.log('Done');
                        process.exit();
                    }
                );
            }
        );
    });
}

run();

