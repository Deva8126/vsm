const { getAllVisitors, addVisitor, updateVisitorExit } = require('../services/googleSheetsService');
const { uploadVisitorPhoto } = require('../services/googleDriveService');

/**
 * Register a new visitor check-in
 */
async function registerVisitor(req, res) {
  try {
    const { visitorName, address, mobile, purpose, hostName, idType, idNumber, photo } = req.body;

    // Backend Validation
    if (!visitorName || !address || !mobile || !purpose || !hostName || !idType || !idNumber || !photo) {
      return res.status(400).json({ message: 'All registration fields and photo are required' });
    }

    // Generate token number
    const visitors = await getAllVisitors();
    const tokenNum = visitors.length + 1;
    const tokenNo = 'T' + String(tokenNum).padStart(3, '0');

    // Upload visitor photo
    let photoUrl = '';
    try {
      photoUrl = await uploadVisitorPhoto(photo, tokenNo);
    } catch (uploadError) {
      console.error('Photo upload failed:', uploadError.message);
      return res.status(500).json({ message: 'Failed to upload/store visitor photo' });
    }

    // Save record to sheets/db
    const visitorRecord = {
      tokenNo,
      visitorName,
      address,
      mobile,
      purpose,
      hostName,
      idType,
      idNumber,
      photoUrl
    };

    const savedVisitor = await addVisitor(visitorRecord);

    // Audit Logging
    console.log(`[AUDIT] Visitor check-in successful. Token: ${tokenNo}, Name: ${visitorName}, Host: ${hostName}, Registered By: ${req.user.username}`);

    return res.status(201).json({
      message: 'Visitor checked in successfully',
      visitor: savedVisitor
    });
  } catch (error) {
    console.error('Error in registerVisitor:', error.message);
    return res.status(500).json({ message: 'Server error during visitor registration' });
  }
}

/**
 * Checkout a visitor by token number
 */
async function checkoutVisitor(req, res) {
  try {
    const { tokenNo } = req.body;

    if (!tokenNo) {
      return res.status(400).json({ message: 'Token number is required for exit checkout' });
    }

    const exitTime = new Date().toISOString();
    const success = await updateVisitorExit(tokenNo, exitTime);

    if (!success) {
      return res.status(404).json({ message: `Visitor record with token ${tokenNo} not found` });
    }

    // Audit Logging
    console.log(`[AUDIT] Visitor checkout successful. Token: ${tokenNo}, Exited At: ${exitTime}, Action By: ${req.user.username}`);

    return res.json({
      message: 'Visitor exited successfully',
      tokenNo,
      exitTime
    });
  } catch (error) {
    console.error('Error in checkoutVisitor:', error.message);
    return res.status(500).json({ message: 'Server error during visitor exit checkout' });
  }
}

/**
 * Fetch visitor history list
 */
async function getHistory(req, res) {
  try {
    const visitors = await getAllVisitors();
    return res.json(visitors);
  } catch (error) {
    console.error('Error fetching visitor history:', error.message);
    return res.status(500).json({ message: 'Failed to retrieve visitor history' });
  }
}

/**
 * Fetch and calculate dashboard statistics
 */
async function getDashboardStats(req, res) {
  try {
    const visitors = await getAllVisitors();

    const todayStr = new Date().toISOString().split('T')[0];

    let todayCount = 0;
    let insideCount = 0;
    let exitedCount = 0;
    const hostVisitsMap = {};
    const trendsMap = {};

    visitors.forEach(v => {
      // Check entry date
      const entryDate = v.timestamp ? v.timestamp.split('T')[0] : '';
      if (entryDate === todayStr) {
        todayCount++;
      }

      // Count statuses
      if (v.status.toLowerCase() === 'inside') {
        insideCount++;
      } else if (v.status.toLowerCase() === 'exited') {
        exitedCount++;
      }

      // Track most visited hosts
      if (v.hostName) {
        hostVisitsMap[v.hostName] = (hostVisitsMap[v.hostName] || 0) + 1;
      }

      // Track daily trends
      if (entryDate) {
        // Format date string for readability e.g. "Jun 16"
        const d = new Date(entryDate);
        const label = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        
        if (!trendsMap[label]) {
          trendsMap[label] = { date: label, count: 0 };
        }
        trendsMap[label].count++;
      }
    });

    // Format host rankings (top 5)
    const mostVisitedHosts = Object.entries(hostVisitsMap)
      .map(([name, visits]) => ({ name, visits }))
      .sort((a, b) => b.visits - a.visits)
      .slice(0, 5);

    // Format trends chronologically (last 7 entry days)
    const dailyTrends = Object.values(trendsMap)
      .slice(-7); // Keep the last 7 recorded dates

    return res.json({
      summary: {
        todayVisitors: todayCount,
        currentInside: insideCount,
        exitedVisitors: exitedCount,
        totalLogCount: visitors.length
      },
      mostVisitedHosts,
      dailyTrends
    });
  } catch (error) {
    console.error('Error loading dashboard stats:', error.message);
    return res.status(500).json({ message: 'Failed to load dashboard statistics' });
  }
}

module.exports = {
  registerVisitor,
  checkoutVisitor,
  getHistory,
  getDashboardStats
};
