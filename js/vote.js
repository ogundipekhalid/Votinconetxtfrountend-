// Voting Page Handler
let selectedVoteType = null;
let contestantData = null;
let votingLink = null;

document.addEventListener('DOMContentLoaded', function() {
    // Get voting link from URL
    votingLink = Utils.getUrlParameter('link');

    if (!votingLink) {
        Utils.showAlert('Invalid voting link', 'error', 'alertContainer');
        return;
    }

    // Check if returning from payment
    const paymentReference = Utils.getUrlParameter('reference');
    if (paymentReference) {
        verifyPayment(paymentReference);
    } else {
        loadContestant();
    }
});

async function loadContestant() {
    try {
        Utils.showLoading('loading');

        // Fetch contestant data
        const response = await ContestantAPI.getContestantForVoting(votingLink);

        if (!response.success) {
            Utils.showAlert(response.message || 'Failed to load contestant', 'error', 'alertContainer');
            return;
        }

        contestantData = response.data;
        displayContestant(contestantData);
        renderVotingOptions(contestantData);

        if (!contestantData.canVote) {
            Utils.showAlert(contestantData.message, 'warning', 'alertContainer');
            document.getElementById('votingSection').style.display = 'none';
        }

    } catch (error) {
        // console.error('Load contestant error:', error);
        Utils.showAlert('Error loading contestant: ' + error.message, 'error', 'alertContainer');
    } finally {
        Utils.hideLoading('loading');
    }
}

function displayContestant(data) {
    document.getElementById('contestTitle').textContent = data.contestTitle;
    document.getElementById('contestantName').textContent = data.name;
    document.getElementById('contestantDescription').textContent = data.description;
    document.getElementById('totalVotes').textContent = data.totalVotes.toLocaleString();

    const imgEl = document.getElementById('contestantImage');
    if (data.imageUrl) {
        imgEl.src = resolveImageUrl(data.imageUrl);
        imgEl.alt = data.name;
        imgEl.style.display = 'block';
    } else {
        imgEl.style.display = 'none';
    }
}

// Ensure image URLs returned from API are usable in the browser
function resolveImageUrl(url) {
    if (!url) return '';
    if (url.startsWith('http') || url.startsWith('//') || url.startsWith('data:')) return url;
    // Remove trailing '/api' from BASE_URL to get host
    const host = API_CONFIG && API_CONFIG.BASE_URL ? API_CONFIG.BASE_URL.replace(/\/api$/i, '') : '';
    if (!host) return url;
    return host + (url.startsWith('/') ? '' : '/') + url;
}

function renderVotingOptions(data) {
    const votingOptions = document.getElementById('votingOptions');
    votingOptions.innerHTML = '';

    // Check if there are any enabled payment types
    if (!data.enabledPaymentTypes || data.enabledPaymentTypes.length === 0) {
        votingOptions.innerHTML = '<p style="color: var(--gray-color);">No payment options available</p>';
        return;
    }

    // Map payment types to their details
    const paymentTypeMap = {
        'Single': {
            label: 'Single Vote',
            price: data.singleVotePrice,
            multiplier: 1
        },
        'Basic': {
            label: 'Basic Package',
            price: data.basicVotePrice,
            multiplier: data.basicVoteMultiplier || 5
        },
        'Premium': {
            label: 'Premium Package',
            price: data.premiumVotePrice,
            multiplier: data.premiumVoteMultiplier || 10
        }
    };

    // Render each enabled payment type
    data.enabledPaymentTypes.forEach(paymentType => {
        const details = paymentTypeMap[paymentType];
        if (details && details.price != null) {
            const optionHtml = `
                <div class="vote-option" data-type="${paymentType}" onclick="selectVoteType('${paymentType}')">
                    <h3>${details.label}</h3>
                    <p class="price">${Utils.formatCurrency(details.price)}</p>
                    <p class="votes-count">${details.multiplier} ${details.multiplier === 1 ? 'vote' : 'votes'}</p>
                </div>
            `;
            votingOptions.innerHTML += optionHtml;
        }
    });
}

function selectVoteType(type) {
    selectedVoteType = type;

    // Remove selected class from all options
    document.querySelectorAll('.vote-option').forEach(el => {
        el.classList.remove('selected');
    });

    // Add selected class to chosen option
    document.querySelector(`[data-type="${type}"]`)?.classList.add('selected');
}

async function initiateVote() {
    if (!selectedVoteType) {
        Utils.showAlert('Please select a voting option', 'error', 'alertContainer');
        // console.log('Selected vote type:', selectedVoteType);
        return;
    }

    if (!contestantData || !contestantData.canVote) {
        Utils.showAlert('Voting is not allowed at this time', 'error', 'alertContainer');
        return;
    }

    try {
        Utils.showLoading('loading');

        // Prepare vote data
        // Send the vote type as the string the backend expects (e.g. "Single", "Basic", "Premium")
        const voteData = {
            contestantId: contestantData.id,
            voteType: selectedVoteType,
            callbackUrl: `${window.location.origin}/pages/vote.html?link=${votingLink}`
        };

        // Initiate vote/payment
        const response = await VoteAPI.initiateVote(voteData);

        if (!response || !response.success) {
            Utils.showAlert((response && response.message) || 'Failed to initiate vote', 'error', 'alertContainer');
            return;
        }

        // Redirect to PayStack payment page
        // The API.post already returns parsed JSON data, so response IS the data object
        const paymentUrl = response && (response.paymentAuthorizationUrl || response.data?.paymentAuthorizationUrl || response.PaymentAuthorizationUrl);
        
        // console.log('Payment response:', response);
        // console.log('Payment URL:', paymentUrl);
        
        if (paymentUrl) {
            window.location.href = paymentUrl;
        } else {
            Utils.showAlert('Payment URL not received', 'error', 'alertContainer');
            console.error('Response structure:', JSON.stringify(response, null, 2));
        }

    } catch (error) {
        // console.error('Initiate vote error:', error);
        Utils.showAlert('Error initiating vote: ' + error.message, 'error', 'alertContainer');
    } finally {
        Utils.hideLoading('loading');
    }
}

async function verifyPayment(reference) {
    try {
        // console.log('Verifying payment with reference:', reference);
        Utils.showLoading('loading');
        Utils.showAlert('Verifying your payment...', 'info', 'alertContainer');

        // Verify payment
        const response = await VoteAPI.verifyPayment(reference);
        // console.log('Payment verification response:', response);

        if (response.success) {
            Utils.showAlert(
                `Success! Your vote has been recorded. Thank you for voting!`,
                'success',
                'alertContainer'
            );

            // Reload contestant data to show updated vote count
            setTimeout(() => {
                window.location.href = `vote.html?link=${votingLink}`;
            }, 3000);
        } else {
            Utils.showAlert(response.message || 'Payment verification failed', 'error', 'alertContainer');

            // Reload page without reference parameter
            setTimeout(() => {
                window.location.href = `vote.html?link=${votingLink}`;
            }, 3000);
        }

    } catch (error) {
        // console.error('Verify payment error:', error);
        Utils.showAlert('Error verifying payment: ' + error.message, 'error', 'alertContainer');

        // Reload page
        setTimeout(() => {
            window.location.href = `vote.html?link=${votingLink}`;
        }, 3000);
    }
}
