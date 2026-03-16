// Dashboard Handler
document.addEventListener('DOMContentLoaded', function() {
    // Check authentication
    if (!Utils.isLoggedIn()) {
        window.location.href = 'login.html';
        return;
    }

    const user = Utils.getCurrentUser();
    if (user && document.getElementById('topUserName')) {
        document.getElementById('topUserName').textContent = user.firstName || 'User';
    }

    // Logout handler
    document.getElementById('logoutBtn').addEventListener('click', (e) => {
        e.preventDefault();
        if (confirm('Are you sure you want to logout?')) {
            Utils.logout();
        }
    });

    // Load dashboard data
    loadDashboardData();
});

let monthlyRevenueChart = null;

async function loadDashboardData() {
    try {
        Utils.showLoading('loading');

        // Fetch dashboard stats
        const response = await ReportAPI.getDashboard();

        console.log(response);

        if (response.success && response.data) {
            displayDashboardStats(response.data);
            document.getElementById('dashboardContent').classList.remove('hidden');
        } else if (response.data) {
            // Show data even if success is false
            displayDashboardStats(response.data);
            document.getElementById('dashboardContent').classList.remove('hidden');
            Utils.showAlert(response.message || 'Dashboard loaded with warnings', 'info', 'alertContainer');
        } else {
            Utils.showAlert(response.message || 'Failed to load dashboard data', 'error', 'alertContainer');
        }

        // Load monthly revenue chart for first contest (or you can let user select)
        loadMonthlyRevenueChart();

    } catch (error) {
        console.error('Dashboard error:', error);
        console.error('Error details:', error.message);
        Utils.showAlert('Error: ' + error.message + '. Ensure backend is running and you have a valid token.', 'error', 'alertContainer');
    } finally {
        Utils.hideLoading('loading');                           
    }
}

function displayDashboardStats(data) {
    // Update stat cards with safe defaults
    console.log('Dashboard data received:', data);
    
    const totalContests = data?.totalContests || 0;
    const activeContests = data?.activeContests || 0;
    const totalContestants = data?.totalContestants || 0;
    const totalVotes = data?.totalVotes || 0;
    const totalRevenue = data?.totalRevenue || 0;
    
    console.log('Values - Contests:', totalContests, 'Active:', activeContests, 'Contestants:', totalContestants, 'Votes:', totalVotes, 'Revenue:', totalRevenue);
    
    document.getElementById('totalContests').textContent = totalContests;
    document.getElementById('activeContests').textContent = activeContests;
    document.getElementById('totalContestants').textContent = totalContestants;
    document.getElementById('totalVotes').textContent = totalVotes.toLocaleString();
    document.getElementById('totalRevenue').textContent = Utils.formatCurrency(totalRevenue);

    // Display recent votes
    console.log('Recent votes:', data?.recentVotes);
    if (data?.recentVotes && Array.isArray(data.recentVotes) && data.recentVotes.length > 0) {
        const container = document.getElementById('recentVotesContainer');
        container.innerHTML = '';

        const table = document.createElement('table');
        table.className = 'table';
        table.innerHTML = `
            <thead>
                <tr>
                    <th>Contestant</th>
                    <th>Contest</th>
                    <th>Vote Type</th>
                    <th>Votes</th>
                    <th>Date</th>
                </tr>
            </thead>
            <tbody id="recentVotesBody"></tbody>
        `;
        container.appendChild(table);

        const tbody = document.getElementById('recentVotesBody');
        
        data.recentVotes.forEach(vote => {
            const row = document.createElement('tr');
            const voteTypeDisplay = vote.voteType === 1 ? 'Single' : vote.voteType === 2 ? 'Premium' : vote.voteType;
            row.innerHTML = `
                <td>${vote.contestantName || 'N/A'}</td>
                <td>${vote.contestTitle || 'N/A'}</td>
                <td>${voteTypeDisplay}</td>
                <td>${vote.voteCount || 0}</td>
                <td>${Utils.formatDate(vote.votedAt)}</td>
            `;
            tbody.appendChild(row);
        });
    } else {
        console.log('No recent votes to display');
        const container = document.getElementById('recentVotesContainer');
        container.innerHTML = '<p class="text-center">No recent votes yet</p>';
    }
}



async function loadMonthlyRevenueChart() {
    try {
        // Get list of contests first
        const contestsResponse = await ContestAPI.getMyContests();
        
        if (!contestsResponse.data || contestsResponse.data.length === 0) {
            document.getElementById('monthlyRevenueChartContainer').innerHTML = 
                '<p class="text-center">No contests available to display revenue chart.</p>';
            return;
        }

        // Get the first contest ID
        const contestId = contestsResponse.data[0].id;

        // Show loading indicator
        const loadingEl = document.getElementById('chartLoading');
        const canvasEl = document.getElementById('monthlyRevenueChart');
        if (loadingEl) loadingEl.style.display = 'block';
        if (canvasEl) canvasEl.style.display = 'none';

        // Fetch monthly revenue data
        const response = await ReportAPI.getPaymentHistoryMonthly(contestId, 6);

        console.log('Monthly Revenue Response:', response);

        // Unwrap server payload: support { success, data } and raw array
        const payload = response && response.data
            ? (Array.isArray(response.data) ? response.data : response.data.data)
            : null;

        console.log('Monthly Revenue Data (unwrapped):', payload);

        if (payload && Array.isArray(payload) && payload.length > 0) {
            // Small delay to ensure DOM is fully ready and Chart.js is loaded
            setTimeout(() => {
                displayMonthlyRevenueChart(payload);
            }, 100);
        } else {
            document.getElementById('monthlyRevenueChartContainer').innerHTML = 
                '<p class="text-center">No revenue data available for the selected period.</p>';
        }

    } catch (error) {
        console.error('Error loading monthly revenue chart:', error);
        document.getElementById('monthlyRevenueChartContainer').innerHTML = 
            '<p class="text-center text-danger">Failed to load revenue chart. Make sure you have contests created.</p>';
    } finally {
        const loadingEl = document.getElementById('chartLoading');
        if (loadingEl) loadingEl.style.display = 'none';
    }
}


function displayMonthlyRevenueChart(data) {
    try {
        if (typeof Chart === 'undefined') {
            throw new Error('Chart.js library not loaded');
        }

        const canvas = document.getElementById('monthlyRevenueChart');
        if (!canvas) {
            throw new Error('Monthly revenue canvas element not found');
        }

        const months = data.map(item => item.month);
        const revenues = data.map(item => {
            const v = item.revenue;
            return Number.isFinite(v) ? v : parseFloat(v || 0) || 0;
        });

        console.log('Chart Data - Months:', months);
        console.log('Chart Data - Revenues:', revenues);

        // Properly destroy existing chart
        if (window.monthlyRevenueChart && typeof window.monthlyRevenueChart.destroy === 'function') {
            window.monthlyRevenueChart.destroy();
            window.monthlyRevenueChart = null;
        }

        canvas.style.display = 'block';
        const ctx = canvas.getContext('2d');
        
        window.monthlyRevenueChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: months,
                datasets: [{
                    label: 'Monthly Revenue (₦)',
                    data: revenues,
                    borderColor: '#007bff',
                    backgroundColor: 'rgba(0, 123, 255, 0.1)',
                    borderWidth: 2,
                    fill: true,
                    tension: 0.4,
                    pointBackgroundColor: '#007bff',
                    pointBorderColor: '#fff',
                    pointBorderWidth: 2,
                    pointRadius: 5,
                    pointHoverRadius: 7
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: true, position: 'top' },
                    title: {
                        display: true,
                        text: 'Monthly Revenue Trend (Last 6 Months)',
                        font: { size: 16, weight: 'bold' }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            callback: function(value) {
                                return '₦' + value.toLocaleString();
                            }
                        },
                        title: { display: true, text: 'Revenue (₦)' }
                    },
                    x: { 
                        title: { display: true, text: 'Month' } 
                    }
                }
            }
        });

        console.log('✅ Chart rendered successfully');

    } catch (error) {
        console.error('❌ Error displaying chart:', error);
        document.getElementById('monthlyRevenueChartContainer').innerHTML = 
            `<p class="text-center text-danger">Error: ${error.message}</p>`;
    }
}

// function displayMonthlyRevenueChart(data) {
//      console.log('=== CHART DEBUG ===');
//        console.log('Chart object exists:', typeof Chart !== 'undefined');
//     console.log('Chart object:', Chart);
//     console.log('Canvas element:', document.getElementById('monthlyRevenueChart'));
  
//     try {
//         // Check if Chart.js is loaded
//         if (typeof Chart === 'undefined') {
//             throw new Error('Chart.js library not loaded');
//         }

//         // Ensure Chart.js and canvas exist
//         const canvas = document.getElementById('monthlyRevenueChart');
//         if (!canvas) {
//             throw new Error('Monthly revenue canvas element not found');
//         }

//         // Prepare data for Chart.js
//         const months = data.map(item => item.month);
//         const revenues = data.map(item => {
//             const v = item.revenue;
//             // handle strings or numbers, fallback 0
//             return Number.isFinite(v) ? v : parseFloat(v || 0) || 0;
//         });

//         console.log('Months:', months);
//         console.log('Revenues:', revenues);

//         // Destroy existing chart if it exists
//         if (window.monthlyRevenueChart) {
//             window.monthlyRevenueChart.destroy();
//         }

//         // Show the canvas and set dimensions
//         canvas.style.display = 'block';
//         const container = document.getElementById('monthlyRevenueChartContainer');
//         canvas.width = container.offsetWidth;
//         canvas.height = container.offsetHeight;

//         // Create new chart
//         const ctx = canvas.getContext('2d');
//         if (!ctx) throw new Error('Canvas 2D context not available');

//         window.monthlyRevenueChart = new Chart(ctx, {
//             type: 'line',
//             data: {
//                 labels: months,
//                 datasets: [{
//                     label: 'Monthly Revenue',
//                     data: revenues,
//                     borderColor: '#007bff',
//                     backgroundColor: 'rgba(0, 123, 255, 0.1)',
//                     borderWidth: 2,
//                     fill: true,
//                     tension: 0.4,
//                     pointBackgroundColor: '#007bff',
//                     pointBorderColor: '#fff',
//                     pointBorderWidth: 2,
//                     pointRadius: 5,
//                     pointHoverRadius: 7
//                 }]
//             },
//             options: {
//                 responsive: true,
//                 maintainAspectRatio: false,
//                 plugins: {
//                     legend: { display: true, position: 'top' },
//                     title: {
//                         display: true,
//                         text: 'Monthly Revenue Trend (Last 6 Months)',
//                         font: { size: 16, weight: 'bold' }
//                     }
//                 },
//                 scales: {
//                     y: {
//                         beginAtZero: true,
//                         ticks: {
//                             callback: function(value) {
//                                 return '₦' + value.toLocaleString('en-NG', { minimumFractionDigits: 2 });
//                             }
//                         },
//                         title: { display: true, text: 'Revenue (₦)' }
//                     },
//                     x: { title: { display: true, text: 'Month' } }
//                 }
//             }
//         });

//         console.log('Chart rendered successfully');

//     } catch (error) {
//         console.error('Error displaying chart:', error);
//         console.error('Error stack:', error.stack);
//         document.getElementById('monthlyRevenueChartContainer').innerHTML = 
//             '<p class="text-center text-danger">Error rendering chart: ' + error.message + '</p>';
//     }
// }

