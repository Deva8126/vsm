const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'supersecretvmskey12345!';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin123';
const RECEPTIONIST_PASSWORD = process.env.RECEPTIONIST_PASSWORD || 'receptionist123';

async function login(req, res) {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ message: 'Username and password are required' });
  }

  const normalizedUsername = username.toLowerCase().trim();

  let role = '';
  let isValid = false;

  if (normalizedUsername === 'admin') {
    isValid = (password === ADMIN_PASSWORD);
    role = 'admin';
  } else if (normalizedUsername === 'receptionist') {
    isValid = (password === RECEPTIONIST_PASSWORD);
    role = 'receptionist';
  }

  if (!isValid) {
    return res.status(401).json({ message: 'Invalid username or password' });
  }

  // Generate Token
  const token = jwt.sign(
    { username: normalizedUsername, role },
    JWT_SECRET,
    { expiresIn: '12h' }
  );

  return res.json({
    token,
    user: {
      username: normalizedUsername,
      role
    }
  });
}

module.exports = {
  login
};
