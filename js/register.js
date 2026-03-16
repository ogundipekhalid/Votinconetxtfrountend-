// Register Form Handler
document.addEventListener('DOMContentLoaded', function() {
    const registerForm = document.getElementById('registerForm');
    const registerBtn = document.getElementById('registerBtn');

    registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        // Get form values
        const firstName = document.getElementById('firstName').value.trim();
        const lastName = document.getElementById('lastName').value.trim();
        const email = document.getElementById('email').value.trim();
        const phoneNumber = document.getElementById('phoneNumber').value.trim();
        const password = document.getElementById('password').value;
        const confirmPassword = document.getElementById('confirmPassword').value;

        // Validation
        if (!firstName || !lastName || !email || !password) {
            Utils.showAlert('Please fill in all required fields', 'error', 'alertContainer');
            return;
        }

        if (!Utils.isValidEmail(email)) {
            Utils.showAlert('Please enter a valid email address', 'error', 'alertContainer');
            return;
        }

        if (password.length < 6) {
            Utils.showAlert('Password must be at least 6 characters long', 'error', 'alertContainer');
            return;
        }

        if (password !== confirmPassword) {
            Utils.showAlert('Passwords do not match', 'error', 'alertContainer');
            return;
        }

        // Prepare data
        const userData = {
            firstName: firstName,
            lastName: lastName,
            email: email,
            phoneNumber: phoneNumber,
            password: password
        };

        try {
            // Show loading
            Utils.showLoading('loading');
            registerBtn.disabled = true;

            // Call API
            const response = await UserAPI.register(userData);

            // Handle success
            if (response.success) {
                Utils.showAlert('Registration successful! Redirecting to login...', 'success', 'alertContainer');
                
                // Redirect to login after 2 seconds
                setTimeout(() => {
                    window.location.href = 'login.html';
                }, 2000);
            } else {
                Utils.showAlert(response.message || 'Registration failed', 'error', 'alertContainer');
                registerBtn.disabled = false;
            }

        } catch (error) {
            console.error('Registration error:', error);
            Utils.showAlert(error.message || 'An error occurred during registration', 'error', 'alertContainer');
            registerBtn.disabled = false;
        } finally {
            Utils.hideLoading('loading');
        }
    });I
});
