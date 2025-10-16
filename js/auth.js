// LogiConnect - Authentication Module
// Handles login, registration, and session management

// Initialize demo users
function initializeDemoUsers() {
    const users = localStorage.getItem('users');
    if (!users) {
        const demoUsers = [
            {
                id: 'user-1',
                email: 'shipper@demo.com',
                password: 'password123',
                firstName: 'John',
                lastName: 'Doe',
                phone: '(555) 123-4567',
                role: 'shipper',
                createdAt: new Date().toISOString(),
                rating: 4.8
            },
            {
                id: 'user-2',
                email: 'driver@demo.com',
                password: 'password123',
                firstName: 'Mike',
                lastName: 'Smith',
                phone: '(555) 987-6543',
                role: 'driver',
                createdAt: new Date().toISOString(),
                rating: 4.9
            },
            {
                id: 'user-3',
                email: 'admin@demo.com',
                password: 'password123',
                firstName: 'Admin',
                lastName: 'User',
                phone: '(555) 555-5555',
                role: 'admin',
                createdAt: new Date().toISOString(),
                rating: 5.0
            }
        ];
        localStorage.setItem('users', JSON.stringify(demoUsers));
    }
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    initializeDemoUsers();
    
    // Handle Login Form
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
    
    // Handle Register Form
    const registerForm = document.getElementById('register-form');
    if (registerForm) {
        // Pre-select role if specified in URL
        const urlParams = new URLSearchParams(window.location.search);
        const roleParam = urlParams.get('role');
        if (roleParam) {
            const roleInput = document.getElementById(`role-${roleParam}`);
            if (roleInput) {
                roleInput.checked = true;
            }
        }
        
        registerForm.addEventListener('submit', handleRegister);
    }
});

// Handle Login
function handleLogin(e) {
    e.preventDefault();
    
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    const remember = document.getElementById('remember').checked;
    
    // Validate inputs
    if (!email || !password) {
        showError('Please fill in all fields');
        return;
    }
    
    // Get users from localStorage
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    
    // Find user
    const user = users.find(u => u.email === email && u.password === password);
    
    if (user) {
        // Store current user (remove password for security)
        const userData = { ...user };
        delete userData.password;
        
        if (remember) {
            localStorage.setItem('rememberMe', 'true');
        }
        
        localStorage.setItem('currentUser', JSON.stringify(userData));
        
        // Show success message
        if (typeof showToast === 'function') {
            showToast('Login successful! Redirecting...', 'success');
        }
        
        // Redirect based on role
        setTimeout(() => {
            switch (user.role) {
                case 'shipper':
                    window.location.href = 'shipper.html';
                    break;
                case 'driver':
                    window.location.href = 'driver.html';
                    break;
                case 'admin':
                    window.location.href = 'admin.html';
                    break;
                default:
                    window.location.href = '../index.html';
            }
        }, 1000);
    } else {
        showError('Invalid email or password');
    }
}

// Handle Registration
function handleRegister(e) {
    e.preventDefault();
    
    const formData = {
        role: document.querySelector('input[name="role"]:checked')?.value,
        firstName: document.getElementById('first-name').value.trim(),
        lastName: document.getElementById('last-name').value.trim(),
        email: document.getElementById('email').value.trim(),
        phone: document.getElementById('phone').value.trim(),
        password: document.getElementById('password').value,
        confirmPassword: document.getElementById('confirm-password').value,
        terms: document.getElementById('terms').checked
    };
    
    // Validate all fields
    if (!formData.role) {
        showError('Please select a role (Shipper or Driver)');
        return;
    }
    
    if (!formData.firstName || !formData.lastName || !formData.email || !formData.phone || !formData.password) {
        showError('Please fill in all required fields');
        return;
    }
    
    if (formData.password.length < 8) {
        showError('Password must be at least 8 characters long');
        return;
    }
    
    if (formData.password !== formData.confirmPassword) {
        showError('Passwords do not match');
        return;
    }
    
    if (!formData.terms) {
        showError('Please agree to the Terms of Service');
        return;
    }
    
    // Check if email already exists
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const emailExists = users.some(u => u.email === formData.email);
    
    if (emailExists) {
        showError('An account with this email already exists');
        return;
    }
    
    // Create new user
    const newUser = {
        id: `user-${Date.now()}`,
        email: formData.email,
        password: formData.password,
        firstName: formData.firstName,
        lastName: formData.lastName,
        phone: formData.phone,
        role: formData.role,
        createdAt: new Date().toISOString(),
        rating: 5.0
    };
    
    // Save user
    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));
    
    // Auto-login the user
    const userData = { ...newUser };
    delete userData.password;
    localStorage.setItem('currentUser', JSON.stringify(userData));
    
    // Show success message
    if (typeof showToast === 'function') {
        showToast('Registration successful! Redirecting...', 'success');
    }
    
    // Redirect based on role
    setTimeout(() => {
        switch (formData.role) {
            case 'shipper':
                window.location.href = 'shipper.html';
                break;
            case 'driver':
                window.location.href = 'driver.html';
                break;
            default:
                window.location.href = '../index.html';
        }
    }, 1500);
}

// Show Error Message
function showError(message) {
    const errorElement = document.getElementById('error-message');
    if (errorElement) {
        errorElement.classList.remove('hidden');
        errorElement.querySelector('span').textContent = message;
        
        // Auto-hide after 5 seconds
        setTimeout(() => {
            errorElement.classList.add('hidden');
        }, 5000);
    } else if (typeof showToast === 'function') {
        showToast(message, 'error');
    } else {
        alert(message);
    }
}

// Logout Function
function logout() {
    if (confirm('Are you sure you want to logout?')) {
        localStorage.removeItem('currentUser');
        if (typeof showToast === 'function') {
            showToast('Logged out successfully', 'success');
        }
        setTimeout(() => {
            window.location.href = '../index.html';
        }, 1000);
    }
}

// Check if user is already logged in (for login/register pages)
function checkAlreadyLoggedIn() {
    const currentUser = localStorage.getItem('currentUser');
    if (currentUser) {
        const user = JSON.parse(currentUser);
        // Redirect to appropriate dashboard
        switch (user.role) {
            case 'shipper':
                window.location.href = 'shipper.html';
                break;
            case 'driver':
                window.location.href = 'driver.html';
                break;
            case 'admin':
                window.location.href = 'admin.html';
                break;
        }
    }
}

// Check on login and register pages
if (window.location.pathname.includes('login.html') || window.location.pathname.includes('register.html')) {
    checkAlreadyLoggedIn();
}