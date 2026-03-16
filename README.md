# Contest Voting System - Frontend

A complete, modern frontend application for the Contest Voting System built with vanilla JavaScript, HTML5, and CSS3.

## 🎯 Overview

This frontend application provides a full-featured user interface for managing voting contests with real-time PayStack payment integration.

## ✨ Features

### User Management
- ✅ User Registration
- ✅ User Login (JWT Authentication)
- ✅ Profile Management
- ✅ Logout

### Contest Management
- ✅ Create Contests
- ✅ View All Contests
- ✅ Update Contests
- ✅ Delete Contests
- ✅ Dashboard with Statistics

### Contestant Management
- ✅ Add Contestants
- ✅ Manage Contestants
- ✅ Generate Unique Voting Links
- ✅ Copy Voting Links

### Voting System
- ✅ Public Voting Page
- ✅ Single Vote Payment (1 vote)
- ✅ Premium Payment (10 votes)
- ✅ PayStack Payment Integration
- ✅ Real-time Vote Counting
- ✅ Payment Verification

## 📁 Project Structure

```
ContestVotingFrontend/
├── index.html                  # Landing page
├── css/
│   └── styles.css              # Main stylesheet
├── js/
│   ├── api.js                  # API configuration & fetch wrappers
│   ├── register.js             # Registration logic
│   ├── login.js                # Login logic
│   ├── dashboard.js            # Dashboard logic
│   ├── contests.js             # Contests list logic
│   ├── create-contest.js       # Create contest logic
│   ├── contestants.js          # Contestants management logic
│   ├── vote.js                 # Voting page logic
│   └── profile.js              # Profile management logic
└── pages/
    ├── register.html           # Registration page
    ├── login.html              # Login page
    ├── dashboard.html          # Dashboard
    ├── contests.html           # Contests list
    ├── create-contest.html     # Create contest form
    ├── contestants.html        # Manage contestants
    ├── vote.html               # Public voting page
    └── profile.html            # User profile
```

## 🚀 Quick Start

### 1. Prerequisites
- A web server (Live Server, Apache, Nginx, etc.)
- The Contest Voting System backend API running

### 2. Configuration

Edit `js/api.js` and update the API base URL:

```javascript
const API_CONFIG = {
    BASE_URL: 'https://localhost:5001/api', // Change to your API URL
    // ... rest of config
};
```

### 3. Run the Application

**Using VS Code Live Server:**
1. Install Live Server extension
2. Right-click `index.html`
3. Select "Open with Live Server"

**Using Python:**
```bash
# Python 3
python -m http.server 8000

# Navigate to http://localhost:8000
```

**Using Node.js:**
```bash
npx http-server -p 8000
```

## 📖 User Guide

### For Contest Creators

#### 1. Register & Login
- Navigate to the registration page
- Fill in your details (first name, last name, email, password)
- You'll receive a welcome email
- Login with your credentials

#### 2. Create a Contest
- Click "Create New Contest" from dashboard
- Enter contest details:
  - Title
  - Description
  - Start & End dates
  - Single vote price
  - Premium vote price (10 votes)
  - Max votes per IP (0 = unlimited)
- Submit the form

#### 3. Add Contestants
- Open your contest
- Click "Manage Contestants"
- Click "Add Contestant"
- Enter contestant details:
  - Name
  - Description
  - Image URL (optional)
- Each contestant gets a unique voting link

#### 4. Share Voting Links
- Copy the unique voting link for each contestant
- Share via social media, email, WhatsApp, etc.
- Voters don't need to register!

#### 5. Monitor Results
- View dashboard for overall statistics
- Check contest reports for detailed analytics
- Track payments and votes in real-time

### For Voters

#### 1. Access Voting Page
- Click on the contestant's unique voting link
- No registration required!

#### 2. Choose Vote Package
- **Single Vote**: Pay once, cast 1 vote
- **Premium Package**: Pay once, cast 10 votes

#### 3. Complete Payment
- Click "Cast Your Vote"
- You'll be redirected to PayStack
- Complete payment securely
- You'll be redirected back automatically

#### 4. Vote Confirmation
- Your vote is counted immediately after payment
- See updated vote count on the page

## 🎨 Key Pages

### Landing Page (`index.html`)
- Overview of the system
- Features showcase
- Call-to-action buttons
- Navigation to register/login

### Dashboard (`pages/dashboard.html`)
- Statistics overview
- Total contests, votes, revenue
- Recent votes
- Quick actions

### Contests (`pages/contests.html`)
- List of all your contests
- Contest status (Active/Inactive)
- Quick actions (View, Manage, Delete)

### Voting Page (`pages/vote.html`)
- Public-facing page for voters
- Contestant information
- Vote count display
- Payment options
- PayStack integration

## 🔌 API Integration

### Authentication
```javascript
// Register
const response = await UserAPI.register({
    firstName: "John",
    lastName: "Doe",
    email: "john@example.com",
    password: "password123",
    phoneNumber: "+2348012345678"
});

// Login
const response = await UserAPI.login({
    email: "john@example.com",
    password: "password123"
});
```

### Contest Management
```javascript
// Create Contest
const response = await ContestAPI.createContest({
    title: "Best Dancer 2024",
    description: "Vote for your favorite dancer",
    startDate: "2024-02-01T00:00:00Z",
    endDate: "2024-02-28T23:59:59Z",
    singleVotePrice: 100.00,
    premiumVotePrice: 900.00,
    maxVotesPerIP: 50
});

// Get My Contests
const response = await ContestAPI.getMyContests();
```

### Voting
```javascript
// Initiate Vote
const response = await VoteAPI.initiateVote({
    contestantId: "contestant-guid",
    voteType: 1, // 1 = Single, 10 = Premium
    callbackUrl: "http://yoursite.com/vote.html?link=abc123"
});

// Verify Payment
const response = await VoteAPI.verifyPayment("VOTE_abc123");
```

## 💳 PayStack Integration

### Payment Flow
1. User selects vote option
2. Frontend calls `/vote/initiate` API
3. Backend creates payment record
4. Backend initializes PayStack payment
5. Frontend redirects to PayStack
6. User completes payment
7. PayStack redirects back to callback URL
8. Frontend calls `/vote/verify/{reference}`
9. Backend verifies payment with PayStack
10. Vote is recorded if payment successful

### Test Payment
For testing, use PayStack test cards:
- **Card Number**: 4084084084084081
- **CVV**: Any 3 digits
- **Expiry**: Any future date
- **PIN**: 0000
- **OTP**: 123456

## 🎨 Styling

The application uses a modern, responsive design with:
- CSS Grid & Flexbox layouts
- CSS Variables for theming
- Mobile-first responsive design
- Smooth transitions and animations

### Color Scheme
```css
--primary-color: #667eea;
--secondary-color: #764ba2;
--success-color: #10b981;
--danger-color: #ef4444;
--warning-color: #f59e0b;
```

### Responsive Breakpoints
- Mobile: < 768px
- Tablet: 768px - 1024px
- Desktop: > 1024px

## 🔒 Security Features

### Client-Side
- Input validation
- Email format validation
- Password strength requirements
- XSS prevention (text escaping)
- CSRF token handling (if implemented)

### Authentication
- JWT token storage in localStorage
- Auto-logout on token expiration
- Protected routes (redirect to login)

## 📱 Mobile Optimization

- Fully responsive design
- Touch-friendly buttons
- Mobile-optimized forms
- Adaptive navigation
- Optimized images

## 🚀 Deployment

### Static Hosting (Netlify, Vercel, GitHub Pages)

1. **Update API URL** in `js/api.js`
2. **Deploy files** to hosting platform
3. **Configure** custom domain (optional)

### With Backend

1. Ensure backend API is deployed and accessible
2. Update `API_CONFIG.BASE_URL` in `js/api.js`
3. Configure CORS on backend to allow frontend domain
4. Deploy frontend files
5. Test all functionality

## 🧪 Testing

### Manual Testing Checklist

**User Authentication:**
- [ ] Registration works
- [ ] Login works
- [ ] Logout works
- [ ] Profile update works

**Contest Management:**
- [ ] Create contest
- [ ] View contests
- [ ] Update contest
- [ ] Delete contest

**Contestant Management:**
- [ ] Add contestant
- [ ] View contestants
- [ ] Copy voting link
- [ ] Delete contestant

**Voting:**
- [ ] Access voting page
- [ ] Select vote type
- [ ] Payment initiation
- [ ] Payment completion
- [ ] Vote verification

## 🐛 Troubleshooting

### Common Issues

**API Connection Failed**
- Check API URL in `js/api.js`
- Verify backend is running
- Check CORS configuration

**Login Not Working**
- Clear browser cache
- Check browser console for errors
- Verify API credentials

**Payment Not Processing**
- Verify PayStack keys in backend
- Check network tab for API calls
- Use test cards for testing

**Votes Not Counting**
- Check payment verification
- Verify webhook configuration
- Check backend logs

## 📚 Code Examples

### Adding Custom Styling
```css
/* Add to css/styles.css */
.custom-button {
    background: linear-gradient(135deg, #667eea, #764ba2);
    color: white;
    padding: 1rem 2rem;
    border-radius: 8px;
}
```

### Custom API Call
```javascript
// Add to js/api.js
const CustomAPI = {
    async myCustomEndpoint(data) {
        return API.post('/custom/endpoint', data);
    }
};
```

## 🎯 Future Enhancements

- [ ] Dark mode toggle
- [ ] Multi-language support
- [ ] Progressive Web App (PWA)
- [ ] Push notifications
- [ ] Social media sharing
- [ ] Email sharing
- [ ] QR code generation for voting links
- [ ] Vote analytics charts
- [ ] Export reports
- [ ] Real-time updates (WebSockets)

## 📄 License

MIT License - feel free to use and modify!

## 🆘 Support

For issues or questions:
1. Check the troubleshooting section
2. Review API documentation
3. Check browser console for errors
4. Verify backend is running

## 🎉 You're Ready!

Your frontend is now set up and ready to connect to the Contest Voting System backend. Just update the API URL and start creating contests!

Happy voting! 🗳️

<!-- 
// vote.js - CORRECTED VERSION
// This works with your existing ContestantVotingPageDto

let selectedVoteType = null;
let contestantData = null;
let votingLink = null;

document.addEventListener('DOMContentLoaded', function() {
    votingLink = Utils.getUrlParameter('link');

    if (!votingLink) {
        Utils.showAlert('Invalid voting link', 'error', 'alertContainer');
        return;
    }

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

        const response = await ContestantAPI.getContestantForVoting(votingLink);

        console.log('=== CONTESTANT API RESPONSE ===');
        console.log('Full response:', JSON.stringify(response, null, 2));

        if (!response.success) {
            Utils.showAlert(response.message || 'Failed to load contestant', 'error', 'alertContainer');
            return;
        }

        contestantData = response.data;
        
        // CRITICAL: Log the contestant ID to verify it's a full GUID
        console.log('=== CONTESTANT DATA ===');
        console.log('Contestant ID:', contestantData.id);
        console.log('ID Type:', typeof contestantData.id);
        console.log('ID Length:', contestantData.id ? contestantData.id.length : 'undefined');
        console.log('Full contestant data:', contestantData);
        
        // Validate GUID format
        const guidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
        if (!contestantData.id || !guidRegex.test(contestantData.id)) {
            console.error('❌ ERROR: Contestant ID is not a valid GUID!');
            console.error('Received ID:', contestantData.id);
            Utils.showAlert('Invalid contestant ID format. Please contact support.', 'error', 'alertContainer');
            return;
        }
        
        console.log('✅ Contestant ID is valid GUID');
        
        displayContestant(contestantData);
        renderVotingOptions(contestantData);

        if (!contestantData.canVote) {
            Utils.showAlert(contestantData.message, 'warning', 'alertContainer');
            document.getElementById('votingSection').style.display = 'none';
        }

    } catch (error) {
        console.error('Load contestant error:', error);
        Utils.showAlert('Error loading contestant: ' + error.message, 'error', 'alertContainer');
    } finally {
        Utils.hideLoading('loading');
    }
}

function displayContestant(data) {
    document.getElementById('contestTitle').textContent = data.contestTitle || 'Contest';
    document.getElementById('contestantName').textContent = data.name || 'Contestant';
    document.getElementById('contestantDescription').textContent = data.description || '';
    document.getElementById('totalVotes').textContent = (data.totalVotes || 0).toLocaleString();

    if (data.imageUrl) {
        document.getElementById('contestantImage').src = data.imageUrl;
        document.getElementById('contestantImage').alt = data.name;
    }
}

function renderVotingOptions(data) {
    const votingOptions = document.getElementById('votingOptions');
    votingOptions.innerHTML = '';

    console.log('=== RENDERING VOTING OPTIONS ===');
    console.log('Enabled Payment Types:', data.enabledPaymentTypes);
    console.log('Single Price:', data.singleVotePrice);
    console.log('Basic Price:', data.basicVotePrice);
    console.log('Premium Price:', data.premiumVotePrice);

    if (!data.enabledPaymentTypes || data.enabledPaymentTypes.length === 0) {
        votingOptions.innerHTML = '<p style="color: var(--gray-color);">No payment options available</p>';
        return;
    }

    // Payment type configuration
    const paymentTypeMap = {
        'Single': {
            label: 'Single Vote',
            price: data.singleVotePrice,
            multiplier: 1,
            enumValue: 'Single'
        },
        'Basic': {
            label: 'Basic Package',
            price: data.basicVotePrice,
            multiplier: data.basicVoteMultiplier || 5,
            enumValue: 'Basic'
        },
        'Premium': {
            label: 'Premium Package',
            price: data.premiumVotePrice,
            multiplier: data.premiumVoteMultiplier || 10,
            enumValue: 'Premium'
        }
    };

    // Render each enabled payment type
    data.enabledPaymentTypes.forEach(paymentType => {
        const details = paymentTypeMap[paymentType];
        if (details && details.price != null && details.price > 0) {
            const optionHtml = `
                <div class="vote-option" data-type="${details.enumValue}" onclick="selectVoteType('${details.enumValue}')">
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
    console.log('✅ Selected vote type:', type);

    document.querySelectorAll('.vote-option').forEach(el => {
        el.classList.remove('selected');
    });

    document.querySelector(`[data-type="${type}"]`)?.classList.add('selected');
}

async function initiateVote() {
    if (!selectedVoteType) {
        Utils.showAlert('Please select a voting option', 'error', 'alertContainer');
        return;
    }

    if (!contestantData || !contestantData.canVote) {
        Utils.showAlert('Voting is not allowed at this time', 'error', 'alertContainer');
        return;
    }

    try {
        Utils.showLoading('loading');

        // CRITICAL: Use the GUID from contestantData
        const contestantId = contestantData.id;

        console.log('=== INITIATING VOTE ===');
        console.log('Contestant ID:', contestantId);
        console.log('Contestant ID type:', typeof contestantId);
        console.log('Contestant ID length:', contestantId.length);
        console.log('Selected vote type:', selectedVoteType);

        // Validate GUID format one more time
        const guidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
        if (!guidRegex.test(contestantId)) {
            console.error('❌ Invalid GUID format:', contestantId);
            Utils.showAlert('Invalid contestant ID. Please refresh the page and try again.', 'error', 'alertContainer');
            return;
        }

        // Build callback URL
        const callbackUrl = `${window.location.origin}/pages/vote.html?link=${votingLink}`;

        // Prepare vote data
        const voteData = {
            contestantId: contestantId,     // Full GUID string
            voteType: selectedVoteType,      // String: "Single", "Basic", or "Premium"
            callbackUrl: callbackUrl
        };

        console.log('=== SENDING VOTE REQUEST ===');
        console.log('Vote data:', JSON.stringify(voteData, null, 2));

        // Initiate vote/payment
        const response = await VoteAPI.initiateVote(voteData);

        console.log('=== VOTE RESPONSE ===');
        console.log('Response:', JSON.stringify(response, null, 2));

        if (!response.success) {
            Utils.showAlert(response.message || 'Failed to initiate vote', 'error', 'alertContainer');
            return;
        }

        // Get payment URL
        const paymentUrl = response.data?.paymentAuthorizationUrl || response.paymentAuthorizationUrl;
        
        if (paymentUrl) {
            console.log('✅ Redirecting to payment:', paymentUrl);
            window.location.href = paymentUrl;
        } else {
            console.error('❌ No payment URL in response:', response);
            Utils.showAlert('Payment URL not received from server', 'error', 'alertContainer');
        }

    } catch (error) {
        console.error('❌ Initiate vote error:', error);
        Utils.showAlert('Error initiating vote: ' + error.message, 'error', 'alertContainer');
    } finally {
        Utils.hideLoading('loading');
    }
}

async function verifyPayment(reference) {
    try {
        Utils.showLoading('loading');
        Utils.showAlert('Verifying your payment...', 'info', 'alertContainer');

        const response = await VoteAPI.verifyPayment(reference);
        console.log('Payment verification response:', response);

        if (response.success) {
            const votesAdded = response.data?.votesAdded || response.votesAdded || 1;
            Utils.showAlert(
                `Success! ${votesAdded} vote(s) have been recorded. Thank you for voting!`,
                'success',
                'alertContainer'
            );

            setTimeout(() => {
                window.location.href = `vote.html?link=${votingLink}`;
            }, 3000);
        } else {
            Utils.showAlert(response.message || 'Payment verification failed', 'error', 'alertContainer');

            setTimeout(() => {
                window.location.href = `vote.html?link=${votingLink}`;
            }, 3000);
        }

    } catch (error) {
        console.error('Verify payment error:', error);
        Utils.showAlert('Error verifying payment: ' + error.message, 'error', 'alertContainer');

        setTimeout(() => {
            window.location.href = `vote.html?link=${votingLink}`;
        }, 3000);
    }
}

 -->


<!-- vote  -->

 <!-- 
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

        console.log('getContestantForVoting response:', response);

        if (!response.success) {
            Utils.showAlert(response.message || 'Failed to load contestant', 'error', 'alertContainer');
            return;
        }

        contestantData = response.data;
        console.log('Contestant loaded:', contestantData);
        
        displayContestant(contestantData);
        renderVotingOptions(contestantData);

        if (!contestantData.canVote) {
            Utils.showAlert(contestantData.message, 'warning', 'alertContainer');
            document.getElementById('votingSection').style.display = 'none';
        }

    } catch (error) {
        console.error('Load contestant error:', error);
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

    if (data.imageUrl) {
        document.getElementById('contestantImage').src = data.imageUrl;
        document.getElementById('contestantImage').alt = data.name;
    }
}

function renderVotingOptions(data) {
    const votingOptions = document.getElementById('votingOptions');
    votingOptions.innerHTML = '';

    console.log('Contest Data:', data);
    console.log('Enabled Payment Types:', data.enabledPaymentTypes);
    console.log('Single Price:', data.singleVotePrice);
    console.log('Basic Price:', data.basicVotePrice);
    console.log('Premium Price:', data.premiumVotePrice);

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
        console.log(`Rendering ${paymentType}:`, details);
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
    console.log('Selected vote type:', type);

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
        return;
    }

    if (!contestantData || !contestantData.canVote) {
        Utils.showAlert('Voting is not allowed at this time', 'error', 'alertContainer');
        return;
    }

    try {
        Utils.showLoading('loading');

        // Prepare vote data - voteType must be the enum STRING name: "Single", "Basic", or "Premium"
        const voteData = {
            contestantId: contestantData.id,
            voteType: selectedVoteType,  // Already a string: "Single", "Basic", or "Premium"
            callbackUrl: `${window.location.origin}/pages/vote.html?link=${votingLink}`
        };

        console.log('Sending voteData:', voteData);

        // Initiate vote/payment
        const response = await VoteAPI.initiateVote(voteData);

        console.log('Initiate vote response:', response);

        if (!response.success) {
            Utils.showAlert(response.message || 'Failed to initiate vote', 'error', 'alertContainer');
            return;
        }

        // Redirect to PayStack payment page
        if (response.paymentAuthorizationUrl) {
            window.location.href = response.paymentAuthorizationUrl;
        } else {
            Utils.showAlert('Payment URL not received', 'error', 'alertContainer');
        }

    } catch (error) {
        console.error('Initiate vote error:', error);
        Utils.showAlert('Error initiating vote: ' + error.message, 'error', 'alertContainer');
    } finally {
        Utils.hideLoading('loading');
    }
}

async function verifyPayment(reference) {
    try {
        Utils.showLoading('loading');
        Utils.showAlert('Verifying your payment...', 'info', 'alertContainer');

        // Verify payment
        const response = await VoteAPI.verifyPayment(reference);
        console.log('Payment verification response:', response);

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
        console.error('Verify payment error:', error);
        Utils.showAlert('Error verifying payment: ' + error.message, 'error', 'alertContainer');

        // Reload page
        setTimeout(() => {
            window.location.href = `vote.html?link=${votingLink}`;
        }, 3000);
    }
}

  -->