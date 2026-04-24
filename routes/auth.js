const express = require('express');
const storage = require('../storage');
const { requireAuth } = require('../middleware');

const router = express.Router();

router.get('/login', (req, res) => {
  if (req.session && req.session.userId) {
    return res.redirect('/');
  }
  res.sendFile('login.html', { root: __dirname + '/../views' });
});

router.post('/login', (req, res) => {
  const { username, password } = req.body;
  
  if (!username || !password) {
    return res.status(400).send('اسم المستخدم وكلمة المرور مطلوبان');
  }
  
  const data = storage.loadData();
  const user = data.users.find(u => u.username === username);
  
  if (!user) {
    return res.status(401).send('اسم المستخدم أو كلمة المرور غير صحيحة');
  }
  
  if (user.status !== 'ACTIVE') {
    return res.status(403).send('الحساب معطل');
  }
  
  if (user.password !== password) {
    return res.status(401).send('اسم المستخدم أو كلمة المرور غير صحيحة');
  }
  
  req.session.userId = user.id;
  req.session.username = user.username;
  req.session.role = user.role;
  
  res.redirect('/');
});

router.post('/logout', requireAuth, (req, res) => {
  req.session = null;
  res.redirect('/login');
});

module.exports = router;

