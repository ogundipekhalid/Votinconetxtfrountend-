# Dashboard Display Issues - Debug Guide

## Problem Summary
The dashboard is not displaying:
1. Total Contests, Active Contests, Contestants, Votes, and Revenue
2. Monthly Revenue Chart data
3. Recent Votes list

## Frontend Changes Made
✅ Fixed dashboard.js with the following improvements:

1. **User Name Display** - Now properly sets `topUserName` element text
2. **Data Logging** - Added console.log statements to track data flow:
   - Logs complete dashboard data object
   - Logs individual stat values
   - Logs recent votes array
3. **Error Handling** - Improved null/undefined checks for recent votes display
4. **Sample Data** - Shows "No recent votes yet" if empty array
5. **Payment Status Helper** - Added helper functions in payments.js to handle both numeric and string status values

## What You Need to Check on Backend

### 1. GetDashboardStatsAsync Service
**Location**: Your ReportService
**Expected Response Format**:
```json
{
  "totalContests": 5,
  "activeContests": 3,
  "totalContestants": 25,
  "totalVotes": 150,
  "totalRevenue": 25000.00,
  "recentVotes": [
    {
      "contestantName": "John Doe",
      "contestTitle": "February Pageant",
      "voteType": 1,
      "voteCount": 1,
      "votedAt": "2026-02-22T10:30:00"
    }
  ]
}
```

**Issues to Check**:
- [ ] Is `GetDashboardStatsAsync(creatorId)` being called correctly?
- [ ] Is the backend returning ALL 6 properties (totalContests, activeContests, totalContestants, totalVotes, totalRevenue, recentVotes)?
- [ ] Are PaymentStatus values being serialized correctly? (should be numeric: 0=Success, 1=Pending, 2=Failed, 3=Cancelled)
- [ ] Is `recentVotes` returning an array of RecentVoteDto objects?
- [ ] Check if votedAt dates are properly formatted in ISO 8601 format

### 2. GetContestMonthlyRevenueAsync Service
**Location**: Your ReportService
**Expected Response Format**:
```json
[
  {
    "month": "2026-01",
    "revenue": 5000.00
  },
  {
    "month": "2026-02",
    "revenue": 20000.00
  }
]
```

**Issues to Check**:
- [ ] Is the monthly revenue endpoint being called with correct contestId?
- [ ] Verify months parameter is working (should return last 6 months)
- [ ] Check database for completed payments with Status = Success

### 3. Database Data Verification
**Run these queries in your database**:

```sql
-- Check PaymentHistories with successful status
SELECT TOP 10 
    ph.Id,
    ph.Amount,
    ph.Status,
    ph.CompletedAt,
    c.Title as ContestTitle,
    cont.Name as ContestantName
FROM public."PaymentHistories" ph
INNER JOIN public."Contests" c ON ph.ContestId = c.Id
INNER JOIN public."Contestants" cont ON ph.ContestantId = cont.Id
WHERE ph.Status = 0  -- Success
ORDER BY ph.CompletedAt DESC;

-- Check total revenue by contest
SELECT 
    c.Title,
    COUNT(ph.Id) as PaymentCount,
    SUM(ph.Amount) as TotalRevenue
FROM public."PaymentHistories" ph
INNER JOIN public."Contests" c ON ph.ContestId = c.Id
WHERE ph.Status = 0  -- Success
GROUP BY c.Id, c.Title;
```

## Browser Console Check
When you load the dashboard:

1. Open **Developer Tools (F12)**
2. Go to **Console tab**
3. Look for these logs: 
   - "Dashboard data received:" - shows API response
   - "Values - Contests:" - shows the stat values being displayed
   - "Monthly Revenue Data:" - shows chart data
   - "Recent votes:" - shows votes array

## Common Issues & Solutions

### Issue: `totalContestants` shows 0
**Cause**: Backend might be returning `null` or not calculating correctly
**Frontend Fix**: ✅ Already handled with `data?.totalContestants || 0`
**Backend Check**: Verify contestants are linked to contests

### Issue: Chart not displaying
**Cause**: Either no data or missing contests
**Backend Check**: Run the database query above to verify revenue data exists

### Issue: Recent votes empty but payments exist
**Cause**: Votes table might not be linked to PaymentHistories
**Database Check**: 
```sql
SELECT v.Id, v.PaymentHistoryId, ph.Id 
FROM public."Votes" v
LEFT JOIN public."PaymentHistories" ph ON v.PaymentHistoryId = ph.Id
LIMIT 10;
```

## Next Steps
1. Open browser console and check the logged data when loading dashboard
2. Run the SQL queries above to verify data in database
3. Check backend logs for any errors in GetDashboardStatsAsync
4. Verify the API response format matches expected JSON above
5. If data is in database but not showing, the issue is in service logic
6. If API response is wrong, check DTO mapping in controller

