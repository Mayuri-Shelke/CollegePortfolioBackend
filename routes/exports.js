const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const adminOnly = require('../middleware/admin');
const createCsvWriter = require('csv-writer').createObjectCsvStringifier;
const User = require('../models/User');

// export department-wise CSV (academic details)
router.get('/department/:dept', auth, adminOnly, async (req, res) => {
  try {
    const department = req.params.dept;
    const users = await User.find({ department, role: 'student' }).select('-password');

    const csvStringifier = createCsvWriter({
      header: [
        { id: 'name', title: 'Name' },
        { id: 'email', title: 'Email' },
        { id: 'rollNo', title: 'Roll No' },
        { id: 'degree', title: 'Degree' },
        { id: 'batch', title: 'Batch' },
        { id: 'points', title: 'Points' },
        { id: 'badge', title: 'Badge' },
        { id: '10th', title: '10th (Institution|Year|CGPA)' },
        { id: '12th', title: '12th (Institution|Year|CGPA)' },
        { id: 'college', title: 'College (Institution|Year|CGPA)' }
      ]
    });

    const records = users.map(u => {
      const eduMap = { '10th':'', '12th':'', 'college':'' };
      (u.education || []).forEach(e => {
        const key = (e.level||'').toLowerCase();
        if (key.includes('10')) eduMap['10th'] = `${e.institution || ''}|${e.year || ''}|${e.cgpa || ''}`;
        else if (key.includes('12')) eduMap['12th'] = `${e.institution || ''}|${e.year || ''}|${e.cgpa || ''}`;
        else eduMap['college'] = `${e.institution || ''}|${e.year || ''}|${e.cgpa || ''}`;
      });
      return {
        name: u.name,
        email: u.email,
        rollNo: u.rollNo || '',
        degree: u.degree || '',
        batch: u.batch || '',
        points: u.points || 0,
        badge: u.badge || 'None',
        '10th': eduMap['10th'],
        '12th': eduMap['12th'],
        'college': eduMap['college']
      };
    });

    const header = csvStringifier.getHeaderString();
    const body = csvStringifier.stringifyRecords(records);
    const csv = header + body;

    res.setHeader('Content-Disposition', `attachment; filename=${department}_students.csv`);
    res.set('Content-Type', 'text/csv');
    res.send(csv);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;