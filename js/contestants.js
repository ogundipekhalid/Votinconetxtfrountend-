// Contestants Management Handler
let currentContestId = null;

document.addEventListener('DOMContentLoaded', function() {
    // Check authentication
    if (!Utils.isLoggedIn()) {
        window.location.href = 'login.html';
        return;
    }

    // Get contest ID from URL
    currentContestId = Utils.getUrlParameter('contestId');
    if (!currentContestId) {
        Utils.showAlert('Contest ID not found', 'error', 'alertContainer');
        return;
    }

    // Logout handler
    document.getElementById('logoutBtn').addEventListener('click', (e) => {
        e.preventDefault();
        if (confirm('Are you sure you want to logout?')) {
            Utils.logout();
        }
    });

    // Add contestant form handler
    document.getElementById('addContestantForm').addEventListener('submit', handleAddContestant);

    // Load contestants
    loadContestants();
});

async function loadContestants() {
    try {
        Utils.showLoading('loading');

        // Fetch contestants
        const response = await ContestantAPI.getContestantsByContest(currentContestId);

        if (response.success) {
            displayContestants(response.data);
        } else {
            Utils.showAlert(response.message || 'Failed to load contestants', 'error', 'alertContainer');
        }

    } catch (error) {
        console.error('Contestants error:', error);
        Utils.showAlert('Error loading contestants', 'error', 'alertContainer');
    } finally {
        Utils.hideLoading('loading');
    }
}

function displayContestants(contestants) {
    const container = document.getElementById('contestantsContainer');
    
    if (!contestants || contestants.length === 0) {
        container.innerHTML = `
            <div class="card">
                <div class="card-body text-center">
                    <p>No contestants added yet. Add your first contestant!</p>
                    <button class="btn btn-primary mt-3" onclick="openAddContestantModal()">Add Contestant</button>
                </div>
            </div>
        `;
        return;
    }

    // Update title
    if (contestants.length > 0) {
        document.getElementById('contestTitle').textContent = `Manage Contestants - ${contestants[0].contestTitle}`;
    }

    container.innerHTML = '';

    contestants.forEach(contestant => {
        const card = document.createElement('div');
        card.className = 'card';
        
        const votingUrl = `${window.location.origin}/pages/vote.html?link=${contestant.uniqueVotingLink}`;

        const imgHtml = contestant.imageUrl ? `<img src="${resolveImageUrl(contestant.imageUrl)}" alt="${contestant.name}" style="width: 100%; max-height: 300px; object-fit: cover; border-radius: 8px; margin-bottom: 1rem;">` : '';

        card.innerHTML = `
            <div class="card-body">
                ${imgHtml}
                <h3>${contestant.name}</h3>
                <p>${contestant.description}</p>
                <div style="background: var(--light-color); padding: 1rem; border-radius: 8px; margin: 1rem 0;">
                    <strong>Total Votes:</strong> ${contestant.totalVotes.toLocaleString()}
                </div>
                <div style="background: var(--light-color); padding: 1rem; border-radius: 8px; margin: 1rem 0;">
                    <strong>Voting Link:</strong><br>
                    <input type="text" value="${votingUrl}" class="form-control" readonly onclick="this.select()">
                    <button onclick="copyVotingLink('${votingUrl}')" class="btn btn-secondary mt-2">Copy Link</button>
                </div>
            </div>
            <div class="card-footer">
                <button onclick="deleteContestant('${contestant.id}')" class="btn btn-danger">Delete</button>
            </div>
        `;

        container.appendChild(card);
    });
}

function openAddContestantModal() {
    document.getElementById('addContestantModal').classList.add('active');
}

function closeAddContestantModal() {
    document.getElementById('addContestantModal').classList.remove('active');
    document.getElementById('addContestantForm').reset();
}

async function handleAddContestant(e) {
    e.preventDefault();

    const name = document.getElementById('contestantName').value.trim();
    const description = document.getElementById('contestantDescription').value.trim();
    const email = document.getElementById('contestantEmail').value.trim();
    const imageFile = document.getElementById('contestantImage').files[0];

    if (!name || !description || !email) {
        Utils.showAlert('Please fill in all required fields', 'error', 'alertContainer');
        return;
    }

    // Validate email format
    if (!Utils.isValidEmail(email)) {
        Utils.showAlert('Please enter a valid email address', 'error', 'alertContainer');
        return;
    }

    // Prepare form data for multipart/form-data request
    const formData = new FormData();
    formData.append('name', name);
    formData.append('description', description);
    formData.append('email', email);
    formData.append('contestId', currentContestId);
    if (imageFile) {
        formData.append('imageFile', imageFile);
    }

    try {
        Utils.showLoading('modalLoading');
        document.getElementById('addContestantBtn').disabled = true;

        // Create contestant with file upload
        const response = await API.request(API_CONFIG.ENDPOINTS.CREATE_CONTESTANT, {
            method: 'POST',
            body: formData,
            headers: {
                'Authorization': `Bearer ${Utils.getToken()}`
            }
        });

        if (response.success || response.id) {
            Utils.showAlert('Contestant added successfully!', 'success', 'alertContainer');
            closeAddContestantModal();
            loadContestants();
        } else {
            Utils.showAlert(response.message || 'Failed to add contestant', 'error', 'alertContainer');
        }

    } catch (error) {
        console.error('Add contestant error:', error);
        Utils.showAlert(error.message || 'Error adding contestant', 'error', 'alertContainer');
    } finally {
        Utils.hideLoading('modalLoading');
        document.getElementById('addContestantBtn').disabled = false;
    }
}

async function deleteContestant(contestantId) {
    if (!confirm('Are you sure you want to delete this contestant?')) {
        return;
    }

    try {
        Utils.showLoading('loading');

        const response = await ContestantAPI.deleteContestant(contestantId);

        if (response.success) {
            Utils.showAlert('Contestant deleted successfully', 'success', 'alertContainer');
            loadContestants();
        } else {
            Utils.showAlert(response.message || 'Failed to delete contestant', 'error', 'alertContainer');
        }

    } catch (error) {
        console.error('Delete error:', error);
        Utils.showAlert('Error deleting contestant', 'error', 'alertContainer');
    } finally {
        Utils.hideLoading('loading');
    }
}

function copyVotingLink(url) {
    navigator.clipboard.writeText(url).then(() => {
        Utils.showAlert('Voting link copied to clipboard!', 'success', 'alertContainer');
    }).catch(err => {
        console.error('Copy failed:', err);
        Utils.showAlert('Failed to copy link', 'error', 'alertContainer');
    });
}

// Resolve image URL to absolute if backend returns relative path
function resolveImageUrl(url) {
    if (!url) return '';
    if (url.startsWith('http') || url.startsWith('//') || url.startsWith('data:')) return url;
    const host = API_CONFIG && API_CONFIG.BASE_URL ? API_CONFIG.BASE_URL.replace(/\/api$/i, '') : '';
    if (!host) return url;
    return host + (url.startsWith('/') ? '' : '/') + url;
}
