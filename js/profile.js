// Profile Page Handler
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

    // Load user profile
    loadProfile();

    // Profile form handler
    document.getElementById('profileForm').addEventListener('submit', handleUpdateProfile);
});

function loadProfile() {
    const user = Utils.getCurrentUser();
    
    if (user) {
        document.getElementById('firstName').value = user.firstName || '';
        document.getElementById('lastName').value = user.lastName || '';
        document.getElementById('email').value = user.email || '';
        document.getElementById('phoneNumber').value = user.phoneNumber || '';
    }
}

async function handleUpdateProfile(e) {
    e.preventDefault();

    const user = Utils.getCurrentUser();
    if (!user) {
        Utils.showAlert('User not found. Please login again.', 'error', 'alertContainer');
        return;
    }

    const firstName = document.getElementById('firstName').value.trim();
    const lastName = document.getElementById('lastName').value.trim();
    const phoneNumber = document.getElementById('phoneNumber').value.trim();

    if (!firstName || !lastName) {
        Utils.showAlert('First name and last name are required', 'error', 'alertContainer');
        return;
    }

    const profileData = {
        firstName: firstName,
        lastName: lastName,
        phoneNumber: phoneNumber
    };

    try {
        Utils.showLoading('loading');
        document.getElementById('updateBtn').disabled = true;

        // Call API
        const response = await UserAPI.updateProfile(user.id, profileData);

        if (response.success) {
            // Update stored user data
            Utils.setCurrentUser(response.data);
            
            Utils.showAlert('Profile updated successfully! You will receive an email confirmation.', 'success', 'alertContainer');
        } else {
            Utils.showAlert(response.message || 'Failed to update profile', 'error', 'alertContainer');
        }

    } catch (error) {
        console.error('Update profile error:', error);
        Utils.showAlert(error.message || 'Error updating profile', 'error', 'alertContainer');
    } finally {
        Utils.hideLoading('loading');
        document.getElementById('updateBtn').disabled = false;
    }
}
