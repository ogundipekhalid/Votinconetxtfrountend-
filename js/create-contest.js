// Create Contest Handler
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

    // Setup payment type checkboxes
    setupPaymentTypeToggles();

    const createForm = document.getElementById('createContestForm');
    const createBtn = document.getElementById('createBtn');

    createForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        // Get form values
        const title = document.getElementById('title').value.trim();
        const description = document.getElementById('description').value.trim();
        const startDate = document.getElementById('startDate').value;
        const endDate = document.getElementById('endDate').value;
        const maxVotesPerIP = parseInt(document.getElementById('maxVotesPerIP').value);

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

        // Build payment options
        // Enum mapping for VotePaymentType: Single=1, Basic=2, Premium=3
        const VotePaymentTypeEnum = {
            Single: 1,
            Basic: 2,
            Premium: 3
        };
        const paymentOptions = [];

        // Single Vote
        if (document.getElementById('enableSingle').checked) {
            const price = parseFloat(document.getElementById('singleVotePrice').value);
            if (!price || price <= 0) {
                Utils.showAlert('Single Vote price must be greater than 0', 'error', 'alertContainer');
                return;
            }
            paymentOptions.push({
                type: VotePaymentTypeEnum.Single,
                price: price
            });
        }

        // Basic Package
        if (document.getElementById('enableBasic').checked) {
            const price = parseFloat(document.getElementById('basicVotePrice').value);
            const multiplier = parseInt(document.getElementById('basicVoteMultiplier').value);
            if (!price || price <= 0) {
                Utils.showAlert('Basic Vote price must be greater than 0', 'error', 'alertContainer');
                return;
            }
            if (!multiplier || multiplier < 2) {
                Utils.showAlert('Basic Vote multiplier must be at least 2', 'error', 'alertContainer');
                return;
            }
            paymentOptions.push({
                type: VotePaymentTypeEnum.Basic,
                price: price,
                voteMultiplier: multiplier
            });
        }

        // Premium Package
        if (document.getElementById('enablePremium').checked) {
            const price = parseFloat(document.getElementById('premiumVotePrice').value);
            const multiplier = parseInt(document.getElementById('premiumVoteMultiplier').value);
            if (!price || price <= 0) {
                Utils.showAlert('Premium Vote price must be greater than 0', 'error', 'alertContainer');
                return;
            }
            if (!multiplier || multiplier < 2) {
                Utils.showAlert('Premium Vote multiplier must be at least 2', 'error', 'alertContainer');
                return;
            }
            paymentOptions.push({
                type: VotePaymentTypeEnum.Premium,
                price: price,
                voteMultiplier: multiplier
            });
        }

        // Validate at least one payment option
        if (paymentOptions.length === 0) {
            Utils.showAlert('Please select at least one payment option', 'error', 'alertContainer');
            return;
        }

        // Prepare contest data
        const contestData = {
            title: title,
            description: description,
            startDate: start.toISOString(),
            endDate: end.toISOString(),
            paymentOptions: paymentOptions,
            maxVotesPerIP: maxVotesPerIP
        };

        try {
            Utils.showLoading('loading');
            createBtn.disabled = true;

            // Call API
            const response = await ContestAPI.createContest(contestData);
            console.log('Create contest response:', response);

            if (response.success || response.id) {
                Utils.showAlert('Contest created successfully! Redirecting...', 'success', 'alertContainer');

                // Redirect to contests page
                setTimeout(() => {
                    window.location.href = 'contests.html';
                }, 2000);
            } else {
                Utils.showAlert(response.message || 'Failed to create contest', 'error', 'alertContainer');
                createBtn.disabled = false;
            }

        } catch (error) {
            console.error('Create contest error:', error);
            Utils.showAlert(error.message || 'Error creating contest', 'error', 'alertContainer');
            createBtn.disabled = false;
        } finally {
            Utils.hideLoading('loading');
        }
    });
});

function setupPaymentTypeToggles() {
    // Single Vote
    document.getElementById('enableSingle').addEventListener('change', function() {
        document.getElementById('singleFields').style.display = this.checked ? 'block' : 'none';
    });

    // Basic Package
    document.getElementById('enableBasic').addEventListener('change', function() {
        document.getElementById('basicFields').style.display = this.checked ? 'block' : 'none';
    });

    // Premium Package
    document.getElementById('enablePremium').addEventListener('change', function() {
        document.getElementById('premiumFields').style.display = this.checked ? 'block' : 'none';
    });
}
