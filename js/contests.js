// Contests List Handler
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

    // Load contests
    loadContests();
});

async function loadContests() {
    try {
        Utils.showLoading('loading');

        // Fetch contests
        const response = await ContestAPI.getMyContests();

        if (response.success) {
            displayContests(response.data);
        } else {
            Utils.showAlert(response.message || 'Failed to load contests', 'error', 'alertContainer');
        }

    } catch (error) {
        console.error('Contests error:', error);
        Utils.showAlert('Error loading contests', 'error', 'alertContainer');
    } finally {
        Utils.hideLoading('loading');
    }
}

function displayContests(contests) {
    const container = document.getElementById('contestsContainer');
    
    if (!contests || contests.length === 0) {
        container.innerHTML = `
            <div class="card">
                <div class="card-body text-center">
                    <p>No contests found. Create your first contest!</p>
                    <a href="create-contest.html" class="btn btn-primary mt-3">Create Contest</a>
                </div>
            </div>
        `;
        return;
    }

    container.innerHTML = '';

    contests.forEach(contest => {
        const card = document.createElement('div');
        card.className = 'card';
        
        const statusBadge = contest.isActive 
            ? '<span style="color: var(--success-color);">● Active</span>'
            : '<span style="color: var(--danger-color);">● Inactive</span>';

        card.innerHTML = `
            <div class="card-header">
                <div style="display: flex; justify-content: space-between; align-items: center;">
                    <h3>${contest.title}</h3>
                    ${statusBadge}
                </div>
            </div>
            <div class="card-body">
                <p>${contest.description}</p>
                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 1rem; margin: 1rem 0;">
                    <div>
                        <strong>Contestants:</strong> ${contest.totalContestants}
                    </div>
                    <div>
                        <strong>Total Votes:</strong> ${contest.totalVotes}
                    </div>
                    <div>
                        <strong>Single Vote:</strong> ${Utils.formatCurrency(contest.singleVotePrice)}
                    </div>
                    <div>
                        <strong>Premium Vote:</strong> ${Utils.formatCurrency(contest.premiumVotePrice)}
                    </div>
                </div>
                <div style="margin-top: 1rem;">
                    <strong>Duration:</strong> ${Utils.formatDate(contest.startDate)} - ${Utils.formatDate(contest.endDate)}
                </div>
            </div>
            <div class="card-footer">
                <a href="contestants.html?contestId=${contest.id}" class="btn btn-primary">Manage Contestants & Voting Links</a>
                <a href="edit-contest.html?id=${contest.id}" class="btn btn-secondary">Edit</a>
                <a href="payments.html?contestId=${contest.id}" class="btn btn-info">View Payments</a>
                <button onclick="deleteContest('${contest.id}')" class="btn btn-danger">Delete</button>
            </div>
        `;

        container.appendChild(card);
    });
}

// Copy voting link to clipboard
function copyVotingLink(url) {
    navigator.clipboard.writeText(url).then(() => {
        Utils.showAlert('Voting link copied to clipboard!', 'success', 'alertContainer');
    }).catch(err => {
        console.error('Copy failed:', err);
        Utils.showAlert('Failed to copy link', 'error', 'alertContainer');
    });
}

async function deleteContest(contestId) {
    if (!confirm('Are you sure you want to delete this contest? This action cannot be undone.')) {
        return;
    }

    try {
        Utils.showLoading('loading');

        const response = await ContestAPI.deleteContest(contestId);

        if (response.success) {
            Utils.showAlert('Contest deleted successfully', 'success', 'alertContainer');
            // Reload contests
            setTimeout(() => loadContests(), 1500);
        } else {
            Utils.showAlert(response.message || 'Failed to delete contest', 'error', 'alertContainer');
        }

    } catch (error) {
        console.error('Delete error:', error);
        Utils.showAlert('Error deleting contest', 'error', 'alertContainer');
    } finally {
        Utils.hideLoading('loading');
    }
}
