const db = require('../config/database');

const StudentModel = {
  getAll: (callback) => {
    db.all('SELECT * FROM students ORDER BY created_at DESC', [], callback);
  },
  getById: (id, callback) => {
    db.get('SELECT * FROM students WHERE id = ?', [id], callback);
  },
  getByEmail: (email, callback) => {
    db.get('SELECT * FROM students WHERE email = ?', [email], callback);
  },
  create: (name, email, age, course, gpa, callback) => {
    const sql = 'INSERT INTO students (name, email, age, course, gpa) VALUES (?, ?, ?, ?, ?)';
    db.run(sql, [name, email, age, course, gpa], function (err) {
      callback(err, { lastInsertRowid: this?.lastID });
    });
  },
  update: (id, name, email, age, course, gpa, callback) => {
    const sql = `
      UPDATE students
      SET name = ?, email = ?, age = ?, course = ?, gpa = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `;
    db.run(sql, [name, email, age, course, gpa, id], function (err) {
      callback(err, { changes: this?.changes });
    });
  },
  delete: (id, callback) => {
    db.run('DELETE FROM students WHERE id = ?', [id], function (err) {
      callback(err, { changes: this?.changes });
    });
  },
  search: (query, callback) => {
    const sql = 'SELECT * FROM students WHERE name LIKE ? OR course LIKE ? ORDER BY name';
    db.all(sql, [`%${query}%`, `%${query}%`], callback);
  },
};

module.exports = StudentModel;