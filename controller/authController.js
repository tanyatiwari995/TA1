const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const UserModel = require('../model/userModel');

const JWT_SECRET = process.env.JWT_SECRET || 'your_jwt_secret_key';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '24h';
const SALT_ROUNDS = 12;

const authController = {

  signup: async (req, res) => {
    try {
      const { username, email, password } = req.body;

  
      if (!username || !email || !password) {
        return res.status(400).json({ message: 'All fields are required' });
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        return res.status(400).json({ message: 'Invalid email format' });
      }

      if (password.length < 6) {
        return res.status(400).json({ message: 'Password must be at least 6 characters' });
      }

      UserModel.findByEmail(email, async (err, existingEmail) => {
        if (err) return res.status(500).json({ message: 'Internal server error' });
        if (existingEmail) return res.status(409).json({ message: 'Email already in use' });

        UserModel.findByUsername(username, async (err, existingUsername) => {
          if (err) return res.status(500).json({ message: 'Internal server error' });
          if (existingUsername) return res.status(409).json({ message: 'Username already taken' });

          const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);
          UserModel.create(username, email, hashedPassword, (err, result) => {
            if (err) return res.status(500).json({ message: 'Internal server error' });
            const token = jwt.sign(
              { userId: result.lastInsertRowid, username },
              JWT_SECRET,
              { expiresIn: JWT_EXPIRES_IN }
            );

            res.status(201).json({
              message: 'User created successfully',
              token,
              user: { id: result.lastInsertRowid, username, email },
            });
          });
        });
      });
    } catch (error) {
      console.error('Signup error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  },
  login: async (req, res) => {
    try {
      const { email, password } = req.body;
      if (!email || !password) {
        return res.status(400).json({ message: 'Email and password are required' });
      }
      UserModel.findByEmail(email, async (err, user) => {
        if (err) return res.status(500).json({ message: 'Internal server error' });
        if (!user) return res.status(401).json({ message: 'Invalid credentials' });
        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) {
          return res.status(401).json({ message: 'Invalid credentials' });
        }
        const token = jwt.sign(
          { userId: user.id, username: user.username },
          JWT_SECRET,
          { expiresIn: JWT_EXPIRES_IN }
        );

        res.json({
          message: 'Login successful',
          token,
          user: { id: user.id, username: user.username, email: user.email },
        });
      });
    } catch (error) {
      console.error('Login error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  },

  getProfile: (req, res) => {
    UserModel.findById(req.user.userId, (err, user) => {
      if (err) return res.status(500).json({ message: 'Internal server error' });
      if (!user) return res.status(404).json({ message: 'User not found' });
      res.json({ user });
    });
  },
};

module.exports = authController;