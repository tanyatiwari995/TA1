const db = require('../config/database');

const UserModel = {

  create: (username, email, hashedPassword, callback) => {
    const sql = 'INSERT INTO users (username, email, password) VALUES (?, ?, ?)';
    db.run(sql, [username, email, hashedPassword], function (err) {
      callback(err, { lastInsertRowid: this?.lastID });
    });
  },
  findByEmail: (email, callback) => {
    db.get('SELECT * FROM users WHERE email = ?', [email], callback);
  },
  findByUsername: (username, callback) => {
    db.get('SELECT * FROM users WHERE username = ?', [username], callback);
  },

  findById: (id, callback) => {
    db.get(
      'SELECT id, username, email, created_at FROM users WHERE id = ?',
      [id],
      callback
    );
  },
};

module.exports = UserModel;