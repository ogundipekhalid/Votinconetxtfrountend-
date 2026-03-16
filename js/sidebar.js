// Sidebar Navigation Helper
document.addEventListener('DOMContentLoaded', function() {
    setupSidebar();
    setActiveMenuItem();
});

function setupSidebar() {
    const toggleBtn = document.getElementById('toggleSidebar');
    const sidebar = document.querySelector('.sidebar');
    const mainContent = document.querySelector('.main-content');
    const backdrop = document.querySelector('.sidebar-backdrop') || createBackdrop();

    if (toggleBtn) {
        toggleBtn.addEventListener('click', function(e) {
            e.stopPropagation();
            
            if (sidebar) {
                const isCollapsed = sidebar.classList.contains('collapsed');
                
                // Toggle sidebar
                sidebar.classList.toggle('collapsed');
                mainContent?.classList.toggle('sidebar-collapsed');
                
                // Toggle hamburger button icon
                toggleBtn.classList.toggle('active');
                
                // Toggle backdrop
                if (backdrop) {
                    backdrop.classList.toggle('active');
                }

                // Save preference
                localStorage.setItem('sidebarCollapsed', !isCollapsed);
            }
        });
    }

    // Close sidebar when clicking backdrop
    if (backdrop) {
        backdrop.addEventListener('click', function() {
            closeSidebar(toggleBtn, sidebar, mainContent, backdrop);
        });
    }

    // Restore sidebar state
    const isCollapsed = localStorage.getItem('sidebarCollapsed') === 'true';
    if (isCollapsed && sidebar) {
        sidebar.classList.add('collapsed');
        mainContent?.classList.add('sidebar-collapsed');
        if (toggleBtn) toggleBtn.classList.add('active');
    }

    // Close sidebar on mobile when clicking menu item
    const menuItems = document.querySelectorAll('.sidebar-menu-item');
    menuItems.forEach(item => {
        item.addEventListener('click', function() {
            if (window.innerWidth <= 768) {
                closeSidebar(toggleBtn, sidebar, mainContent, backdrop);
            }
        });
    });

    // Close sidebar when clicking outside on mobile
    document.addEventListener('click', function(e) {
        if (window.innerWidth <= 768) {
            const isClickInsideSidebar = sidebar?.contains(e.target);
            const isClickOnToggle = toggleBtn?.contains(e.target);
            
            if (!isClickInsideSidebar && !isClickOnToggle && sidebar && !sidebar.classList.contains('collapsed')) {
                closeSidebar(toggleBtn, sidebar, mainContent, backdrop);
            }
        }
    });
}

function closeSidebar(toggleBtn, sidebar, mainContent, backdrop) {
    if (sidebar) {
        sidebar.classList.add('collapsed');
        mainContent?.classList.add('sidebar-collapsed');
        if (toggleBtn) toggleBtn.classList.remove('active');
        if (backdrop) backdrop.classList.remove('active');
        localStorage.setItem('sidebarCollapsed', true);
    }
}

function createBackdrop() {
    const backdrop = document.createElement('div');
    backdrop.className = 'sidebar-backdrop';
    document.body.appendChild(backdrop);
    return backdrop;
}

function setActiveMenuItem() {
    const currentPage = window.location.pathname;
    const menuItems = document.querySelectorAll('.sidebar-menu-item');

    menuItems.forEach(item => {
        const href = item.getAttribute('href');
        if (href && currentPage.includes(href)) {
            item.classList.add('active');
        } else {
            item.classList.remove('active');
        }
    });
}

// Display current user info
function displayUserInfo() {
    try {
        const currentUser = Utils.getCurrentUser();
        if (currentUser) {
            const nameDisplay = document.getElementById('userNameDisplay');
            const emailDisplay = document.getElementById('userEmailDisplay');

            if (nameDisplay) {
                nameDisplay.textContent = currentUser.firstName || 'User';
            }
            if (emailDisplay) {
                emailDisplay.textContent = currentUser.email || 'user@example.com';
            }
        }
    } catch (error) {
        console.error('Error displaying user info:', error);
    }
}