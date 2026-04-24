const express = require('express');
const storage = require('../storage');
const { requireAuth, requireAdmin } = require('../middleware');

const router = express.Router();

router.get('/admin/users', requireAuth, requireAdmin, (req, res) => {
  res.sendFile('admin-users.html', { root: __dirname + '/../views' });
});

router.get('/admin/tickets', requireAuth, requireAdmin, (req, res) => {
  res.sendFile('admin-tickets.html', { root: __dirname + '/../views' });
});

router.get('/admin/api/tickets', requireAuth, requireAdmin, (req, res) => {
  // Force renumbering before loading tickets to ensure no gaps
  storage.forceRenumberTickets();
  const data = storage.loadData();
  const tickets = data.tickets.map(ticket => {
    const user = data.users.find(u => u.id === ticket.createdById);
    return {
      ...ticket,
      createdByUsername: user ? user.username : 'غير معروف'
    };
  });
  res.json(tickets);
});

router.post('/admin/api/tickets/:id/status', requireAuth, requireAdmin, (req, res) => {
  const { id } = req.params;
  const { status, adminNote, rejectionReason } = req.body;
  
  // Force renumbering before accessing tickets to ensure correct IDs
  storage.forceRenumberTickets();
  const data = storage.loadData();
  const ticket = data.tickets.find(t => t.id === parseInt(id));
  
  if (!ticket) {
    return res.status(404).json({ error: 'التذكرة غير موجودة' });
  }
  
  if (status === 'CANCELED' && (!rejectionReason || rejectionReason.trim().length < 3)) {
    return res.status(400).json({ error: 'سبب الرفض مطلوب (الحد الأدنى 3 أحرف)' });
  }
  
  ticket.status = status;
  ticket.updatedAt = new Date().toISOString();
  
  if (status === 'RESOLVED' && adminNote) {
    ticket.adminNote = adminNote.trim();
  }
  
  if (status === 'CANCELED') {
    ticket.rejectionReason = rejectionReason.trim();
  }
  
  storage.saveData(data);
  res.json(ticket);
});

router.get('/admin/api/users', requireAuth, requireAdmin, (req, res) => {
  const data = storage.loadData();
  const users = data.users.map(({ password, ...user }) => user);
  res.json(users);
});

router.post('/admin/api/users', requireAuth, requireAdmin, (req, res) => {
  const { username, password, role } = req.body;
  
  if (!username || username.trim().length === 0) {
    return res.status(400).json({ error: 'اسم المستخدم مطلوب' });
  }
  
  if (!password || password.length < 6) {
    return res.status(400).json({ error: 'يجب أن تكون كلمة المرور 6 أحرف على الأقل' });
  }
  
  if (!role || !['USER', 'ADMIN'].includes(role)) {
    return res.status(400).json({ error: 'يجب أن يكون الدور مستخدم أو مدير' });
  }
  
  const data = storage.loadData();
  
  if (data.users.some(u => u.username === username.trim())) {
    return res.status(400).json({ error: 'اسم المستخدم موجود بالفعل' });
  }
  
  const user = {
    id: storage.getNextId('user'),
    username: username.trim(),
    password: password,
    role: role,
    status: 'ACTIVE'
  };
  
  data.users.push(user);
  storage.saveData(data);
  
  const { password: _, ...userResponse } = user;
  res.json(userResponse);
});

router.put('/admin/api/users/:id', requireAuth, requireAdmin, (req, res) => {
  const { id } = req.params;
  const { username, password, role, status } = req.body;
  
  const data = storage.loadData();
  const user = data.users.find(u => u.id === parseInt(id));
  
  if (!user) {
    return res.status(404).json({ error: 'المستخدم غير موجود' });
  }
  
  if (username !== undefined) {
    if (!username || username.trim().length === 0) {
      return res.status(400).json({ error: 'اسم المستخدم لا يمكن أن يكون فارغاً' });
    }
    const trimmedUsername = username.trim();
    if (data.users.some(u => u.id !== parseInt(id) && u.username === trimmedUsername)) {
      return res.status(400).json({ error: 'اسم المستخدم موجود بالفعل' });
    }
    user.username = trimmedUsername;
  }
  
  if (password !== undefined) {
    if (password.length < 6) {
      return res.status(400).json({ error: 'يجب أن تكون كلمة المرور 6 أحرف على الأقل' });
    }
    user.password = password;
  }
  
  if (role !== undefined) {
    if (!['USER', 'ADMIN'].includes(role)) {
      return res.status(400).json({ error: 'يجب أن يكون الدور مستخدم أو مدير' });
    }
    user.role = role;
  }
  
  if (status !== undefined) {
    if (!['ACTIVE', 'DISABLED'].includes(status)) {
      return res.status(400).json({ error: 'يجب أن تكون الحالة نشط أو معطل' });
    }
    user.status = status;
  }
  
  storage.saveData(data);
  const { password: _, ...userResponse } = user;
  res.json(userResponse);
});

router.delete('/admin/api/users/:id', requireAuth, requireAdmin, (req, res) => {
  const { id } = req.params;
  
  if (parseInt(id) === req.session.userId) {
    return res.status(400).json({ error: 'لا يمكنك حذف حسابك الخاص' });
  }
  
  const data = storage.loadData();
  const userIndex = data.users.findIndex(u => u.id === parseInt(id));
  
  if (userIndex === -1) {
    return res.status(404).json({ error: 'المستخدم غير موجود' });
  }
  
  data.users.splice(userIndex, 1);
  storage.saveData(data);
  
  res.json({ success: true });
});

router.delete('/admin/api/tickets/:id', requireAuth, requireAdmin, (req, res) => {
  const { id } = req.params;
  
  const data = storage.loadData();
  const ticketIndex = data.tickets.findIndex(t => t.id === parseInt(id));
  
  if (ticketIndex === -1) {
    return res.status(404).json({ error: 'التذكرة غير موجودة' });
  }
  
  // Delete the ticket
  data.tickets.splice(ticketIndex, 1);
  
  // Renumber all remaining tickets sequentially starting from 1
  data.tickets.forEach((ticket, index) => {
    ticket.id = index + 1;
  });
  
  // Update nextIds.ticket to be the correct next number
  data.nextIds.ticket = data.tickets.length + 1;
  
  storage.saveData(data);
  
  res.json({ success: true });
});

module.exports = router;

