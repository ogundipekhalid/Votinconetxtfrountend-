// Edit Contestant Handler
let currentContestantId = null;
let currentContestId = null;

document.addEventListener('DOMContentLoaded', function() {
    // Check authentication
    if (!Utils.isLoggedIn()) {
        window.location.href = 'login.html';
        return;
    }

    // Get contestant ID from URL
    currentContestantId = Utils.getUrlParameter('id');
    currentContestId = Utils.getUrlParameter('contestId');

    if (!currentContestantId || !currentContestId) {
        Utils.showAlert('No contestant selected', 'error', 'alertContainer');
        setTimeout(() => {
            window.location.href = 'contestants.html?contestId=' + (currentContestId || '');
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

    // Load contestant data
    loadContestantData();

    // Form submission
    document.getElementById('editContestantForm').addEventListener('submit', handleUpdateContestant);
});

async function loadContestantData() {
    try {
        Utils.showLoading('loading');

        // Fetch contestant details - use the public endpoint for now
        const response = await ContestantAPI.getContestant(currentContestantId);

        if (response.success && response.data) {
            populateForm(response.data);
        } else {
            Utils.showAlert(response.message || 'Failed to load contestant', 'error', 'alertContainer');
        }

    } catch (error) {
        console.error('Load contestant error:', error);
        Utils.showAlert('Error loading contestant: ' + error.message, 'error', 'alertContainer');
    } finally {
        Utils.hideLoading('loading');
    }
}

function populateForm(contestant) {
    document.getElementById('name').value = contestant.name || '';
    document.getElementById('description').value = contestant.description || '';
    document.getElementById('imageUrl').value = contestant.imageUrl || '';
}

async function handleUpdateContestant(e) {
    e.preventDefault();

    const name = document.getElementById('name').value.trim();
    const description = document.getElementById('description').value.trim();
    const imageUrl = document.getElementById('imageUrl').value.trim();

    // Validation
    if (!name || !description) {
        Utils.showAlert('Please fill in all required fields', 'error', 'alertContainer');
        return;
    }

    // Prepare contestant data
    const contestantData = {
        name: name,
        description: description,
        imageUrl: imageUrl,
        contestId: currentContestId
    };

    try {
        Utils.showLoading('loading');
        document.getElementById('submitBtn').disabled = true;

        // Call API
        const response = await ContestantAPI.updateContestant(currentContestantId, contestantData);

        if (response.success) {
            Utils.showAlert('Contestant updated successfully! Redirecting...', 'success', 'alertContainer');
            
            // Redirect back to contestants
            setTimeout(() => {
                window.location.href = 'contestants.html?contestId=' + currentContestId;
            }, 2000);
        } else {
            Utils.showAlert(response.message || 'Failed to update contestant', 'error', 'alertContainer');
            document.getElementById('submitBtn').disabled = false;
        }

    } catch (error) {
        console.error('Update contestant error:', error);
        Utils.showAlert(error.message || 'Error updating contestant', 'error', 'alertContainer');
        document.getElementById('submitBtn').disabled = false;
    } finally {
        Utils.hideLoading('loading');
    }
}
