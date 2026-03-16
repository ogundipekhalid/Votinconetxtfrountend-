// Edit Contest Handler
let currentContestId = null;

document.addEventListener('DOMContentLoaded', function() {
    // Check authentication
    if (!Utils.isLoggedIn()) {
        window.location.href = 'login.html';
        return;
    }

    // Get contest ID from URL
    currentContestId = Utils.getUrlParameter('id');
    if (!currentContestId) {
        Utils.showAlert('No contest selected', 'error', 'alertContainer');
        setTimeout(() => {
            window.location.href = 'contests.html';
        }, 2000);
        return;
    }

    // Logout handler
    document.getElementById('logoutBtn').addEventListener('click', (e) => {
        e.preventDefault();
        if (confirm('Are you sure you want to logout?')) {
            Utils.logout();
        }
    });

    // Load contest data
    loadContestData();

    // Form submission
    document.getElementById('editContestForm').addEventListener('submit', handleUpdateContest);
});

async function loadContestData() {
    try {
        Utils.showLoading('loading');

        // Fetch contest details
        const response = await ContestAPI.getContest(currentContestId);

        if (response.success && response.data) {
            populateForm(response.data);
        } else {
            Utils.showAlert(response.message || 'Failed to load contest', 'error', 'alertContainer');
        }

    } catch (error) {
        console.error('Load contest error:', error);
        Utils.showAlert('Error loading contest: ' + error.message, 'error', 'alertContainer');
    } finally {
        Utils.hideLoading('loading');
    }
}

function populateForm(contest) {
    document.getElementById('title').value = contest.title || '';
    document.getElementById('description').value = contest.description || '';
    document.getElementById('maxVotesPerIP').value = contest.maxVotesPerIP || 0;
    document.getElementById('isActive').checked = contest.isActive || false;

    // Format dates to datetime-local input format (YYYY-MM-DDTHH:mm)
    if (contest.startDate) {
        document.getElementById('startDate').value = formatToDatetimeLocal(contest.startDate);
    }
    if (contest.endDate) {
        document.getElementById('endDate').value = formatToDatetimeLocal(contest.endDate);
    }

    // Populate payment options display
    const enabledTypes = contest.enabledPaymentTypes || [];

    // Single Vote
    if (enabledTypes.includes('Single') && contest.singleVotePrice != null) {
        document.getElementById('hasSingle').checked = true;
        document.getElementById('singleFieldsDisplay').style.display = 'block';
        document.getElementById('singlePriceDisplay').textContent = Utils.formatCurrency(contest.singleVotePrice);
    } else {
        document.getElementById('singleFieldsDisplay').style.display = 'none';
    }

    // Basic Package
    if (enabledTypes.includes('Basic') && contest.basicVotePrice != null) {
        document.getElementById('hasBasic').checked = true;
        document.getElementById('basicFieldsDisplay').style.display = 'block';
        document.getElementById('basicPriceDisplay').textContent = Utils.formatCurrency(contest.basicVotePrice);
        document.getElementById('basicMultiplierDisplay').textContent = contest.basicVoteMultiplier || 5;
    } else {
        document.getElementById('basicFieldsDisplay').style.display = 'none';
    }

    // Premium Package
    if (enabledTypes.includes('Premium') && contest.premiumVotePrice != null) {
        document.getElementById('hasPremium').checked = true;
        document.getElementById('premiumFieldsDisplay').style.display = 'block';
        document.getElementById('premiumPriceDisplay').textContent = Utils.formatCurrency(contest.premiumVotePrice);
        document.getElementById('premiumMultiplierDisplay').textContent = contest.premiumVoteMultiplier || 10;
    } else {
        document.getElementById('premiumFieldsDisplay').style.display = 'none';
    }
}

function formatToDatetimeLocal(dateString) {
    const date = new Date(dateString);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${year}-${month}-${day}T${hours}:${minutes}`;
}

async function handleUpdateContest(e) {
    e.preventDefault();

    const title = document.getElementById('title').value.trim();
    const description = document.getElementById('description').value.trim();
    const startDate = document.getElementById('startDate').value;
    const endDate = document.getElementById('endDate').value;
    const maxVotesPerIP = parseInt(document.getElementById('maxVotesPerIP').value);
    const isActive = document.getElementById('isActive').checked;

    // Validation
    if (!title || !description || !startDate || !endDate) {
        Utils.showAlert('Please fill in all required fields', 'error', 'alertContainer');
        return;
    }

    const start = new Date(startDate);
    const end = new Date(endDate);

    if (end <= start) {
        Utils.showAlert('End date must be after start date', 'error', 'alertContainer');
        return;
    }

    if (maxVotesPerIP < 0) {
        Utils.showAlert('Max votes per IP must be 0 or greater', 'error', 'alertContainer');
        return;
    }

    // Prepare contest data (payment options are read-only)
    const contestData = {
        title: title,
        description: description,
        startDate: start.toISOString(),
        endDate: end.toISOString(),
        maxVotesPerIP: maxVotesPerIP,
        isActive: isActive
    };

    try {
        Utils.showLoading('loading');
        document.getElementById('submitBtn').disabled = true;

        // Call API
        const response = await ContestAPI.updateContest(currentContestId, contestData);

        if (response.success || response.id) {
            Utils.showAlert('Contest updated successfully! Redirecting...', 'success', 'alertContainer');

            // Redirect to contests
            setTimeout(() => {
                window.location.href = 'contests.html';
            }, 2000);
        } else {
            Utils.showAlert(response.message || 'Failed to update contest', 'error', 'alertContainer');
            document.getElementById('submitBtn').disabled = false;
        }

    } catch (error) {
        console.error('Update contest error:', error);
        Utils.showAlert(error.message || 'Error updating contest', 'error', 'alertContainer');
        document.getElementById('submitBtn').disabled = false;
    } finally {
        Utils.hideLoading('loading');
    }
}
