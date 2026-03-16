// Payments History Handler
let currentContestId = null;
let paymentsData = [];

// Helper function to get status number from either numeric or string format
function getStatusNumber(status) {
    // If it's already a number, return it
    if (typeof status === 'number') return status;
    
    // If it's a string, map it to the correct number
    if (typeof status === 'string') {
        const statusMap = {
            'Success': 0,
            'Pending': 1,
            'Failed': 2,
            'Cancelled': 3
        };
        return statusMap[status] !== undefined ? statusMap[status] : 3;
    }
    
    return 3; // Default to Cancelled
}

// Helper function to get status text
function getStatusText(status) {
    const statusNum = getStatusNumber(status);
    return statusNum === 0 ? 'Success' :
           statusNum === 1 ? 'Pending' :
           statusNum === 2 ? 'Failed' :
           'Cancelled';
}

document.addEventListener('DOMContentLoaded', function() {
    // Check authentication
    if (!Utils.isLoggedIn()) {
        window.location.href = 'login.html';
        return;
    }

    // Logout handler
    document.getElementById('logoutBtn').addEventListener('click', (e) => {
        e.preventDefault();
        if (confirm('Are you sure you want to logout?')) {
            Utils.logout();
        }
    });

    // Load contests for dropdown
    loadContestsForDropdown();

    // Contest selection change
    document.getElementById('contestSelect').addEventListener('change', handleContestChange);

    // Export button
    document.getElementById('exportBtn').addEventListener('click', exportToCSV);
});

async function loadContestsForDropdown() {
    try {
        // Fetch user's contests
        const response = await ContestAPI.getMyContests();

        if (response.success && response.data && response.data.length > 0) {
            const select = document.getElementById('contestSelect');
            
            response.data.forEach(contest => {
                const option = document.createElement('option');
                option.value = contest.id;
                option.textContent = contest.title;
                select.appendChild(option);
            });
        } else {
            Utils.showAlert('No contests found. Create a contest first.', 'warning', 'alertContainer');
        }

    } catch (error) {
        console.error('Load contests error:', error);
        Utils.showAlert('Error loading contests: ' + error.message, 'error', 'alertContainer');
    }
}

async function handleContestChange(e) {
    currentContestId = e.target.value;

    if (!currentContestId) {
        document.getElementById('paymentsContainer').innerHTML = '<p class="text-center">Select a contest to view payment history</p>';
        document.getElementById('summaryCard').style.display = 'none';
        document.getElementById('exportBtn').style.display = 'none';
        document.getElementById('contestTitle').textContent = 'Contest: --';
        return;
    }

    // Update contest title
    const selectedOption = document.getElementById('contestSelect').options[document.getElementById('contestSelect').selectedIndex];
    document.getElementById('contestTitle').textContent = 'Contest: ' + selectedOption.textContent;

    // Load payment history
    await loadPaymentHistory();
}

async function loadPaymentHistory() {
    try {
        Utils.showLoading('loading');

        // Fetch payment history
        const response = await ReportAPI.getPaymentHistory(currentContestId);
          console.log(response);

        if (response.success && response.data) {
            paymentsData = response.data;
            displayPayments(paymentsData);
            displaySummary(paymentsData);
            document.getElementById('exportBtn').style.display = 'inline-block';
            document.getElementById('summaryCard').style.display = 'block';
        } else if (Array.isArray(response.data)) {
            // Some backends may not wrap data
            paymentsData = response.data;
            displayPayments(paymentsData);
            displaySummary(paymentsData);
            document.getElementById('exportBtn').style.display = 'inline-block';
            document.getElementById('summaryCard').style.display = 'block';
        } else {
            document.getElementById('paymentsContainer').innerHTML = '<p class="text-center">No payments found for this contest</p>';
            document.getElementById('summaryCard').style.display = 'nonRevenue';
        }

    } catch (error) {
        console.error('Load payments error:', error);
        Utils.showAlert('Error loading payment history: ' + error.message, 'error', 'alertContainer');
        document.getElementById('paymentsContainer').innerHTML = '<p class="text-center text-danger">Failed to load payments</p>';
    } finally {
        Utils.hideLoading('loading');
    }
}

function displayPayments(payments) {
    const container = document.getElementById('paymentsContainer');
    console.log(payments);
    if (!payments || payments.length === 0) {
        container.innerHTML = '<p class="text-center">No payments found for this contest</p>';
        return;
    }

    container.innerHTML = '';

    const table = document.createElement('table');
    table.className = 'table';
    table.innerHTML = `
        <thead>
            <tr>
                <th>Transaction Ref</th>
                <th>Contestant</th>
                <th>Amount</th>
                <th>Currency</th>
                <th>Status</th>
                <th>Voter IP</th>
                <th>Initiated</th>
                <th>Completed</th>
            </tr>
        </thead>
        <tbody id="paymentsBody"></tbody>
    `;
    container.appendChild(table);

    const tbody = document.getElementById('paymentsBody');

    payments.forEach(payment => {
        const row = document.createElement('tr');
        
        // Get consistent status number (handles both numeric and string formats)
        const statusNum = getStatusNumber(payment.status);
        const statusText = getStatusText(payment.status);
        
        // Status badge
        const statusColor = statusNum === 0 ? 'var(--success-color)' : 
                          statusNum === 1 ? 'var(--warning-color)' : 
                          'var(--danger-color)';

        row.innerHTML = `
            <td><code>${payment.paystackReference || 'N/A'}</code></td>
            <td>${payment.contestantName || 'N/A'}</td>
            <td>${Utils.formatCurrency(payment.amount || 0)}</td>
            <td>${payment.currency || 'NGN'}</td>
            <td><span style="color: ${statusColor}; font-weight: 600;">● ${statusText}</span></td>
            <td><code>${payment.voterIPAddress || 'N/A'}</code></td>
            <td>${Utils.formatDate(payment.initiatedAt)}</td>
            <td>${payment.completedAt ? Utils.formatDate(payment.completedAt) : '--'}</td>
        `;
        tbody.appendChild(row);
    });
}

function displaySummary(payments) {
    if (!payments || payments.length === 0) {
        document.getElementById('summaryCard').style.display = 'none';
        return;
    }

    const totalTransactions = payments.length;
    console.log('Total transactions:', totalTransactions);
    const successfulPayments = payments.filter(p => getStatusNumber(p.status) === 0).length;
    console.log('Successful payments:', successfulPayments);
    const failedPayments = payments.filter(p => getStatusNumber(p.status) === 2).length;
    console.log('Failed payments:', failedPayments);
    const totalRevenue = payments
        .filter(p => getStatusNumber(p.status) === 0) // Only successful payments count as revenue
        .reduce((sum, p) => sum + (p.amount || 0), 0);

    document.getElementById('totalTransactions').textContent = totalTransactions;
    document.getElementById('successfulPayments').textContent = successfulPayments;
    document.getElementById('failedPayments').textContent = failedPayments;
    document.getElementById('totalRevenue').textContent = Utils.formatCurrency(totalRevenue);
}

function exportToCSV() {
    if (!paymentsData || paymentsData.length === 0) {
        Utils.showAlert('No data to export', 'warning', 'alertContainer');
        return;
    }

    // Prepare CSV header
    const headers = ['Transaction Ref', 'Contestant', 'Amount', 'Currency', 'Status', 'Voter IP', 'Initiated', 'Completed'];
    
    // Prepare CSV rows
    const rows = paymentsData.map(payment => {
        const statusText = getStatusText(payment.status);

        return [
            payment.paystackReference || 'N/A',
            payment.contestantName || 'N/A',
            payment.amount || 0,
            payment.currency || 'NGN',
            statusText,
            payment.voterIPAddress || 'N/A',
            new Date(payment.initiatedAt).toLocaleString(),
            payment.completedAt ? new Date(payment.completedAt).toLocaleString() : '--'
        ];
    });

    // Create CSV content
    let csv = headers.join(',') + '\n';
    rows.forEach(row => {
        csv += row.map(cell => `"${cell}"`).join(',') + '\n';
    });

    // Create blob and download
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);

    link.setAttribute('href', url);
    link.setAttribute('download', `payment-history-${currentContestId}.csv`);
    link.style.visibility = 'hidden';

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    Utils.showAlert('Payments exported to CSV successfully!', 'success', 'alertContainer');
}
