// All Contestants Page Handler
let allContestants = [];
let filteredContestants = [];

document.addEventListener('DOMContentLoaded', function() {
    // Load all contestants
    loadAllContestants();

    // Setup search functionality
    const searchInput = document.getElementById('searchInput');
    searchInput.addEventListener('input', function() {
        filterContestants(this.value);
    });
});

/**
 * Load all contestants from the API
 */
async function loadAllContestants() {
    try {
        showLoading(true);
        Utils.showAlert('Loading contestants...', 'info', 'alertContainer');

        // Fetch all contestants
        const response = await ContestantAPI.getAllContestants();

        if (response.success && response.data) {
            allContestants = response.data.filter(c => c.isActive !== false);
            filteredContestants = [...allContestants];
            
            displayContestants(filteredContestants);
            updateContestantsCount(filteredContestants.length);
            
            // Clear alert after success
            document.getElementById('alertContainer').innerHTML = '';
        } else {
            Utils.showAlert(response.message || 'Failed to load contestants', 'error', 'alertContainer');
        }

    } catch (error) {
        console.error('Load all contestants error:', error);
        const errorMsg = error.message || 'Error loading contestants. Please try again.';
        Utils.showAlert(errorMsg, 'error', 'alertContainer');
        
        // Show empty state
        showEmptyState('Failed to Load Contestants', 'We encountered an error while loading contestants. Please refresh the page.');
    } finally {
        showLoading(false);
    }
}

/**
 * Filter contestants based on search query
 */
function filterContestants(query) {
    if (!query.trim()) {
        filteredContestants = [...allContestants];
    } else {
        const lowerQuery = query.toLowerCase();
        filteredContestants = allContestants.filter(contestant => 
            contestant.name.toLowerCase().includes(lowerQuery) ||
            contestant.description.toLowerCase().includes(lowerQuery) ||
            contestant.contestTitle.toLowerCase().includes(lowerQuery)
        );
    }

    displayContestants(filteredContestants);
    updateContestantsCount(filteredContestants.length);
}

/**
 * Display contestants in grid layout
 */
function displayContestants(contestants) {
    const grid = document.getElementById('contestantsGrid');

    if (!contestants || contestants.length === 0) {
        showEmptyState('No Contestants Found', 'Try adjusting your search or check back later for new contestants.');
        return;
    }

    grid.innerHTML = '';

    contestants.forEach(contestant => {
        const card = createContestantCard(contestant);
        grid.appendChild(card);
    });
}

/**
 * Create a contestant card element
 */
function createContestantCard(contestant) {
    const card = document.createElement('div');
    card.className = 'contestant-card';

    // Resolve image URL
    const imageUrl = contestant.imageUrl 
        ? resolveImageUrl(contestant.imageUrl)
        : '../images/placeholder.jpg';

    // Build the voting URL - use relative path from pages folder
    const votingLink = contestant.uniqueVotingLink;

    // Format vote count for display
    const votesDisplay = contestant.totalVotes.toLocaleString();

    card.innerHTML = `
        <div class="contestant-image-wrapper">
            <img src="${imageUrl}" alt="${contestant.name}" class="contestant-image" onerror="this.src='data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22300%22 height=%22250%22%3E%3Crect fill=%22%23e8d5c4%22 width=%22300%22 height=%22250%22/%3E%3C/svg%3E'">
            <div class="contestant-image-overlay"></div>
            <div class="vote-count-badge">${votesDisplay}</div>
        </div>

        <div class="contestant-content">
            <span class="contest-category">${sanitizeHtml(contestant.contestTitle)}</span>
            
            <h3 class="contestant-name">${sanitizeHtml(contestant.name)}</h3>
            
            <p class="contestant-description">${sanitizeHtml(contestant.description)}</p>

            <div class="contestant-stats">
                <div class="stat">
                    <span class="stat-value">${votesDisplay}</span>
                    <span class="stat-label">Votes</span>
                </div>
                <div class="stat">
                    <span class="stat-value">${contestant.email ? '📧' : '—'}</span>
                    <span class="stat-label">Status</span>
                </div>
            </div>

            <button class="vote-now-btn" data-voting-link="${votingLink}">
                Vote Now ✓
            </button>
        </div>
    `;

    // Add event listener to button
    const button = card.querySelector('.vote-now-btn');
    button.addEventListener('click', function() {
        const link = this.getAttribute('data-voting-link');
        goToVote(link);
    });

    return card;
}

/**
 * Navigate to voting page
 */
function goToVote(votingLink) {
    // Validate voting link
    if (!votingLink || votingLink.trim() === '') {
        Utils.showAlert('Voting link is not available', 'error', 'alertContainer');
        return;
    }

    // Build the complete voting URL
    // From pages/all-contestants.html to pages/vote.html with query parameter
    const votePageUrl = `vote.html?link=${encodeURIComponent(votingLink)}`;
    
    console.log('Navigating to:', votePageUrl);
    
    // Redirect to voting page
    window.location.href = votePageUrl;
}

/**
 * Resolve image URL from API response
 */
function resolveImageUrl(url) {
    if (!url) return '';
    if (url.startsWith('http') || url.startsWith('//') || url.startsWith('data:')) {
        return url;
    }
    const host = API_CONFIG && API_CONFIG.BASE_URL ? API_CONFIG.BASE_URL.replace(/\/api$/i, '') : '';
    if (!host) return url;
    return host + (url.startsWith('/') ? '' : '/') + url;
}

/**
 * Sanitize HTML to prevent XSS
 */
function sanitizeHtml(html) {
    const div = document.createElement('div');
    div.textContent = html;
    return div.innerHTML;
}

/**
 * Show loading indicator
 */
function showLoading(show) {
    const container = document.getElementById('loadingContainer');
    if (show) {
        container.classList.add('active');
    } else {
        container.classList.remove('active');
    }
}

/**
 * Show empty state message
 */
function showEmptyState(title, message) {
    const grid = document.getElementById('contestantsGrid');
    grid.innerHTML = `
        <div class="empty-state">
            <div class="empty-state-icon">🏆</div>
            <h2 class="empty-state-title">${sanitizeHtml(title)}</h2>
            <p class="empty-state-text">${sanitizeHtml(message)}</p>
            <button class="empty-state-btn" onclick="location.reload()">Refresh Page</button>
        </div>
    `;
}
// const searchInput = document.getElementById('searchInput');
// searchInput.addEventListener('input');
/**
 * Update contestants count display
 */
function updateContestantsCount(count) {
    const countElement = document.getElementById('contestantsCount');
    const totalElement = document.getElementById('searchInput');
    
    if (count === 0) {
        countElement.textContent = `No contestants found`;
    } else if (count === 1) {
        countElement.textContent = `${count} contestant`;
    } else {
        const totalCount = allContestants.length;
        if (count === totalCount) {
            countElement.textContent = `${count} contestant${count !== 1 ? 's' : ''}`;
        } else {
            countElement.textContent = `${count} of ${totalCount} contestant${totalCount !== 1 ? 's' : ''}`;
        }
    }
}