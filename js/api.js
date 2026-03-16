// API Configuration
const API_CONFIG = {
    BASE_URL: 'https://contestvotingsystem.onrender.com/api',
    // BASE_URL: 'https://localhost:57481/api', // Change this to your API URL
    ENDPOINTS: {
        // User Endpoints https://localhost:57481/api/User/register
        REGISTER: '/User/register',
        LOGIN: '/User/login',
        UPDATE_PROFILE: '/User/{userId}/profile',
        GET_USER: '/User/{userId}',
        
        // Contest Endpoints
        CREATE_CONTEST: '/Contest',
        UPDATE_CONTEST: '/Contest/{contestId}',
        GET_CONTEST: '/Contest/{contestId}',
        GET_MY_CONTESTS: '/Contest/my-contests',
        DELETE_CONTEST: '/Contest/{contestId}',
        
        // Contestant Endpoints
        CREATE_CONTESTANT: '/Contestant',
        UPDATE_CONTESTANT: '/Contestant/{contestantId}',
        GET_CONTESTANT: '/Contestant/{contestantId}',
        GET_CONTESTANTS_BY_CONTEST: '/Contestant/contest/{contestId}',
        GET_CONTESTANT_FOR_VOTING: '/Contestant/vote/{votingLink}',
        DELETE_CONTESTANT: '/Contestant/{contestantId}',
        All_CONTESTANT: '/Contestant/AllContestants',

        
        // Vote Endpoints
        //Vote/api/Vote/verify  
        // GET /api/vote/verify?reference=... 
        INITIATE_VOTE: '/Vote/initiate',
        VERIFY_PAYMENT: '/Vote/verify',
        GET_VOTE_HISTORY: '/Vote/history',
        
        // Report Endpoints
        //'https://localhost:57481/api/Report/dashboard' 
        // GET
        // /api/Report/contest/{contestId}/revenue/monthly
        GET_CONTEST_REPORT: '/Report/contest/{contestId}',
        GET_DASHBOARD: '/Report/dashboard',
        GET_PAYMENT_HISTORY: '/Report/payments/{contestId}',
        GET_PAYMENT_HISTORY_MONTHLY: '/Report/contest/{contestId}/revenue/monthly'
    }
};

// Local Storage Keys
const STORAGE_KEYS = {
    TOKEN: 'authToken',
    USER: 'currentUser'
};

// Utility Functions
const Utils = {
    // Get auth token from localStorage
    getToken() {
        return localStorage.getItem(STORAGE_KEYS.TOKEN);
    },

    // Set auth token in localStorage
    setToken(token) {
        localStorage.setItem(STORAGE_KEYS.TOKEN, token);
    },

    // Remove auth token
    removeToken() {
        localStorage.removeItem(STORAGE_KEYS.TOKEN);
    },

    // Get current user from localStorage
    getCurrentUser() {
        const user = localStorage.getItem(STORAGE_KEYS.USER);
        return user ? JSON.parse(user) : null;
    },

    // Set current user in localStorage
    setCurrentUser(user) {
        localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
    },

    // Remove current user
    removeCurrentUser() {
        localStorage.removeItem(STORAGE_KEYS.USER);
    },

    // Check if user is logged in
    isLoggedIn() {
        return !!this.getToken() && !!this.getCurrentUser();
    },

    // Validate token with backend (returns true if token is still valid)
    async validateToken() {
        try {
            const user = this.getCurrentUser();
            if (!user || !user.id) {
                return false;
            }
            
            // Try to fetch user data to validate token
            const response = await UserAPI.getUser(user.id);
            return response && response.success;
        } catch (error) {
            return false;
        }
    },

    // Logout user
    logout() {
        this.removeToken();
        this.removeCurrentUser();
        // Redirect to login page
        const currentPath = window.location.pathname;
        if (currentPath.includes('/pages/')) {
            window.location.href = 'login.html';
        } else {
            window.location.href = '../pages/login.html';
        }
    },

    // Format date
    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    },

    // Format currency
    formatCurrency(amount, currency = 'NGN') {
        if (currency === 'NGN') {
            return `₦${parseFloat(amount).toLocaleString('en-NG', { minimumFractionDigits: 2 })}`;
        }
        return `${currency} ${parseFloat(amount).toLocaleString()}`;
    },

    // Show loading
    showLoading(elementId = 'loading') {
        const loader = document.getElementById(elementId);
        if (loader) loader.classList.add('active');
    },

    // Hide loading
    hideLoading(elementId = 'loading') {
        const loader = document.getElementById(elementId);
        if (loader) loader.classList.remove('active');
    },

    // Show alert message
    showAlert(message, type = 'info', elementId = 'alertContainer') {
        const container = document.getElementById(elementId);
        if (!container) return;

        const alertHtml = `
            <div class="alert alert-${type}">
                ${message}
            </div>
        `;
        container.innerHTML = alertHtml;

        // Auto hide after 5 seconds
        setTimeout(() => {
            container.innerHTML = '';
        }, 5000);
    },

    // Validate email
    isValidEmail(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    },

    // Get URL parameter
    getUrlParameter(name) {
        const urlParams = new URLSearchParams(window.location.search);
        return urlParams.get(name);
    }
};

// API Service
const API = {
    // Generic fetch wrapper
    async request(endpoint, options = {}) {
        const url = `${API_CONFIG.BASE_URL}${endpoint}`;
        
        const defaultHeaders = {
            'Content-Type': 'application/json'
        };

        // If the request body is a FormData instance, let the browser
        // set the Content-Type (including boundary). Forcing
        // 'application/json' breaks multipart/form-data requests and
        // causes server-side 400 Bad Request responses.
        if (options && options.body instanceof FormData) {
            delete defaultHeaders['Content-Type'];
        }

        // Add auth token if available
        const token = Utils.getToken();
        if (token) {
            defaultHeaders['Authorization'] = `Bearer ${token}`;
        }

        const config = {
            ...options,
            headers: {
                ...defaultHeaders,
                ...options.headers
            }
        };

        try {
            const response = await fetch(url, config);
            console.log(response);
            const data = await response.json();

            if (!response.ok) {
                // Extract proper error message from response
                const errorMessage = data?.message || data?.error || 'Request failed';
                const error = new Error(errorMessage);
                error.status = response.status;
                error.data = data;
                throw error;
            }

            return data;
        } catch (error) {
            console.error('API Error:', error);
            // Don't throw null reference errors - provide user-friendly message
            if (error.message && error.message.includes('Object reference')) {
                error.message = 'Invalid email or password';
            }
            throw error;
        }
    },

    // GET request
    async get(endpoint) {
        return this.request(endpoint, { method: 'GET' });
    },

    // POST request
    async post(endpoint, body) {
        return this.request(endpoint, {
            method: 'POST',
            body: JSON.stringify(body)
        });
    },

    // PUT request
    async put(endpoint, body) {
        return this.request(endpoint, {
            method: 'PUT',
            body: JSON.stringify(body)
        });
    },

    // DELETE request
    async delete(endpoint) {
        return this.request(endpoint, { method: 'DELETE' });
    },

    // Replace path parameters
    buildPath(endpoint, params) {
        let path = endpoint;
        for (const [key, value] of Object.entries(params)) {
            path = path.replace(`{${key}}`, value);
        }
        return path;
    }
};

// User API Methods
const UserAPI = {
    async register(userData) {
        return API.post(API_CONFIG.ENDPOINTS.REGISTER, userData);
    },

    async login(credentials) {
        return API.post(API_CONFIG.ENDPOINTS.LOGIN, credentials);
    },

    async updateProfile(userId, profileData) {
        const endpoint = API.buildPath(API_CONFIG.ENDPOINTS.UPDATE_PROFILE, { userId });
        return API.put(endpoint, profileData);
    },

    async getUser(userId) {
        const endpoint = API.buildPath(API_CONFIG.ENDPOINTS.GET_USER, { userId });
        return API.get(endpoint);
    }
};

// Contest API Methods
const ContestAPI = {
    async createContest(contestData) {
        return API.post(API_CONFIG.ENDPOINTS.CREATE_CONTEST, contestData);
    },

    async updateContest(contestId, contestData) {
        const endpoint = API.buildPath(API_CONFIG.ENDPOINTS.UPDATE_CONTEST, { contestId });
        return API.put(endpoint, contestData);
    },

    async getContest(contestId) {
        const endpoint = API.buildPath(API_CONFIG.ENDPOINTS.GET_CONTEST, { contestId });
        return API.get(endpoint);
    },

    async getMyContests() {
        return API.get(API_CONFIG.ENDPOINTS.GET_MY_CONTESTS);
    },

    async deleteContest(contestId) {
        const endpoint = API.buildPath(API_CONFIG.ENDPOINTS.DELETE_CONTEST, { contestId });
        return API.delete(endpoint);
    }
};

// Contestant API Methods
const ContestantAPI = {
    async createContestant(contestantData) {
        return API.post(API_CONFIG.ENDPOINTS.CREATE_CONTESTANT, contestantData);
    },

    async updateContestant(contestantId, contestantData) {
        const endpoint = API.buildPath(API_CONFIG.ENDPOINTS.UPDATE_CONTESTANT, { contestantId });
        return API.put(endpoint, contestantData);
    },

    async getContestant(contestantId) {
        const endpoint = API.buildPath(API_CONFIG.ENDPOINTS.GET_CONTESTANT, { contestantId });
        return API.get(endpoint);
    },

    async getContestantsByContest(contestId) {
        const endpoint = API.buildPath(API_CONFIG.ENDPOINTS.GET_CONTESTANTS_BY_CONTEST, { contestId });
        return API.get(endpoint);
    },

    async getContestantForVoting(votingLink) {
        const endpoint = API.buildPath(API_CONFIG.ENDPOINTS.GET_CONTESTANT_FOR_VOTING, { votingLink });
        return API.get(endpoint);
    },

    async getAllContestants() {
        return API.get(API_CONFIG.ENDPOINTS.All_CONTESTANT);
    },

    async deleteContestant(contestantId) {
        const endpoint = API.buildPath(API_CONFIG.ENDPOINTS.DELETE_CONTESTANT, { contestantId });
        return API.delete(endpoint);
    }
};

// Vote API Methods
const VoteAPI = {
    async initiateVote(voteData) {
        return API.post(API_CONFIG.ENDPOINTS.INITIATE_VOTE, voteData);
    },

    async verifyPayment(paymentReference) {
        if (!paymentReference) {
            throw new Error('Payment reference is required');
        }

        // The backend expects a GET with a query parameter: /Vote/verify?reference=...
        const endpoint = `${API_CONFIG.ENDPOINTS.VERIFY_PAYMENT}?reference=${encodeURIComponent(paymentReference)}`;
        return API.get(endpoint);
    },

    async getVoteHistory() {
        return API.get(API_CONFIG.ENDPOINTS.GET_VOTE_HISTORY);
    }
};

// Report API Methods
const ReportAPI = {
    async getContestReport(contestId) {
        const endpoint = API.buildPath(API_CONFIG.ENDPOINTS.GET_CONTEST_REPORT, { contestId });
        return API.get(endpoint);
    },

    async getDashboard() {
        return API.get(API_CONFIG.ENDPOINTS.GET_DASHBOARD);
    },

    async getPaymentHistory(contestId) {
        const endpoint = API.buildPath(API_CONFIG.ENDPOINTS.GET_PAYMENT_HISTORY, { contestId });
        return API.get(endpoint);
    },

    async getPaymentHistoryMonthly(contestId, months = 6) {
        const endpoint = API.buildPath(API_CONFIG.ENDPOINTS.GET_PAYMENT_HISTORY_MONTHLY, { contestId });
        return API.get(`${endpoint}?months=${months}`);
    }
};
