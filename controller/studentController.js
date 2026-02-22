const StudentModel = require('../model/studentModel');

const studentController = {
  getAll: (req, res) => {
    const { search } = req.query;

    const handler = (err, students) => {
      if (err) return res.status(500).json({ message: 'Internal server error' });
      res.json({ students, count: students.length });
    };

    if (search) {
      StudentModel.search(search, handler);
    } else {
      StudentModel.getAll(handler);
    }
  },
  getById: (req, res) => {
    StudentModel.getById(req.params.id, (err, student) => {
      if (err) return res.status(500).json({ message: 'Internal server error' });
      if (!student) return res.status(404).json({ message: 'Student not found' });
      res.json({ student });
    });
  },
  create: (req, res) => {
    const { name, email, age, course, gpa } = req.body;
    if (!name || !email || !age || !course) {
      return res.status(400).json({ message: 'Name, email, age, and course are required' });
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ message: 'Invalid email format' });
    }
    if (age < 16 || age > 100) {
      return res.status(400).json({ message: 'Age must be between 16 and 100' });
    }
    if (gpa !== undefined && (gpa < 0 || gpa > 4)) {
      return res.status(400).json({ message: 'GPA must be between 0.0 and 4.0' });
    }
    StudentModel.getByEmail(email, (err, existing) => {
      if (err) return res.status(500).json({ message: 'Internal server error' });
      if (existing) return res.status(409).json({ message: 'Student with this email already exists' });

      StudentModel.create(name, email, age, course, gpa || 0.0, (err, result) => {
        if (err) return res.status(500).json({ message: 'Internal server error' });

        StudentModel.getById(result.lastInsertRowid, (err, newStudent) => {
          if (err) return res.status(500).json({ message: 'Internal server error' });
          res.status(201).json({ message: 'Student created successfully', student: newStudent });
        });
      });
    });
  },
  update: (req, res) => {
    const { name, email, age, course, gpa } = req.body;
    if (!name || !email || !age || !course) {
      return res.status(400).json({ message: 'Name, email, age, and course are required' });
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ message: 'Invalid email format' });
    }
    StudentModel.getById(req.params.id, (err, student) => {
      if (err) return res.status(500).json({ message: 'Internal server error' });
      if (!student) return res.status(404).json({ message: 'Student not found' });
      StudentModel.getByEmail(email, (err, existingByEmail) => {
        if (err) return res.status(500).json({ message: 'Internal server error' });
        if (existingByEmail && existingByEmail.id !== parseInt(req.params.id)) {
          return res.status(409).json({ message: 'Another student with this email already exists' });
        }

        StudentModel.update(req.params.id, name, email, age, course, gpa || student.gpa, (err) => {
          if (err) return res.status(500).json({ message: 'Internal server error' });

          StudentModel.getById(req.params.id, (err, updatedStudent) => {
            if (err) return res.status(500).json({ message: 'Internal server error' });
            res.json({ message: 'Student updated successfully', student: updatedStudent });
          });
        });
      });
    });
  },
  delete: (req, res) => {
    StudentModel.getById(req.params.id, (err, student) => {
      if (err) return res.status(500).json({ message: 'Internal server error' });
      if (!student) return res.status(404).json({ message: 'Student not found' });

      StudentModel.delete(req.params.id, (err) => {
        if (err) return res.status(500).json({ message: 'Internal server error' });
        res.json({ message: 'Student deleted successfully', deletedStudent: student });
      });
    });
  },
};

module.exports = studentController;