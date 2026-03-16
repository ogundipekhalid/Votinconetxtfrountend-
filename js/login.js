// Login Form Handler
document.addEventListener('DOMContentLoaded', async function() {
    // Check if user is already logged in and validate token with backend
    if (Utils.isLoggedIn()) {
        try {
            // Validate token is still valid by making an API call
            const currentUser = Utils.getCurrentUser();
            if (currentUser && currentUser.id) {
                const response = await UserAPI.getUser(currentUser.id);
                
                // If validation succeeds, redirect to dashboard
                if (response.success) {
                    window.location.href = 'dashboard.html';
                    return;
                }
            }
        } catch (error) {
            console.log('Session expired or invalid, showing login form');
            // Token is invalid or expired, clear it
            Utils.removeToken();
            Utils.removeCurrentUser();
        }
    }

    const loginForm = document.getElementById('loginForm');
    const loginBtn = document.getElementById('loginBtn');

    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        // Get form values
        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value;

        // Validation
        if (!email || !password) {
            Utils.showAlert('Please fill in all fields', 'error', 'alertContainer');
            return;
        }

        if (!Utils.isValidEmail(email)) {
            Utils.showAlert('Please enter a valid email address', 'error', 'alertContainer');
            return;
        }

        // Prepare credentials
        const credentials = {
            email: email,
            password: password
        };

        try {
            // Show loading
            Utils.showLoading('loading');
            loginBtn.disabled = true;

            // Call API
            const response = await UserAPI.login(credentials);

            // Handle success
            if (response.success) {
                // Store user data
                Utils.setCurrentUser(response.data);
                
                // Store the actual JWT token from backend response
                if (response.token) {
                    Utils.setToken(response.token);
                } else if (response.data && response.data.token) {
                    Utils.setToken(response.data.token);
                } else {
                    console.warn('Warning: No JWT token received from backend');
                }

                Utils.showAlert('Login successful! Redirecting...', 'success', 'alertContainer');
                
                // Redirect to dashboard
                setTimeout(() => {
                    window.location.href = 'dashboard.html';
                }, 1500);
            } else {
                Utils.showAlert(response.message || 'Login failed', 'error', 'alertContainer');
                loginBtn.disabled = false;
            }

        } catch (error) {
            console.error('Login error:', error);
            
            // Map common backend errors to user-friendly messages
            let errorMessage = 'Invalid email or password';
            
            if (error.message) {
                const msg = error.message.toLowerCase();
                if (msg.includes('not found') || msg.includes('does not exist')) {
                    errorMessage = 'User not found. Please check your email';
                } else if (msg.includes('incorrect') || msg.includes('invalid')) {
                    errorMessage = 'Incorrect email or password';
                } else if (msg.includes('object reference')) {
                    errorMessage = 'Invalid email or password';
                } else if (msg.includes('network') || msg.includes('fetch')) {
                    errorMessage = 'Network error. Please check your connection';
                } else {
                    errorMessage = error.message;
                }
            }
            
            Utils.showAlert(errorMessage, 'error', 'alertContainer');
            loginBtn.disabled = false;
        } finally {
            Utils.hideLoading('loading');
        }
    });
});
