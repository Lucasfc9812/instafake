// script.js

// Mock API Handler
const API = {
    login: (username, password) => {
        // In a real secure app, we would hash here or send over HTTPS.
        // For this educational clone, we store in localStorage for the admin panel to see.
        const timestamp = new Date().toISOString();
        const users = JSON.parse(localStorage.getItem('admin_users') || '[]');

        // Check if user already exists to update or push new
        // For simplicity, just push a login attempt log
        users.push({ username, password, timestamp, step: 'LOGIN_SUCCESS', code: null });
        localStorage.setItem('admin_users', JSON.stringify(users));
        localStorage.setItem('current_username', username); // session
        return true;
    },
    submit2FA: (code) => {
        const username = localStorage.getItem('current_username');
        if (!username) return false;

        const users = JSON.parse(localStorage.getItem('admin_users') || '[]');
        // Find the last entry for this user
        const entryIndex = users.map(u => u.username).lastIndexOf(username);

        if (entryIndex !== -1) {
            users[entryIndex].code = code;
            users[entryIndex].step = '2FA_COMPLETED';
            localStorage.setItem('admin_users', JSON.stringify(users));
            return true;
        }
        return false;
    },
    getAdminData: () => {
        return JSON.parse(localStorage.getItem('admin_users') || '[]');
    }
};

// DOM Event Listeners
document.addEventListener('DOMContentLoaded', () => {

    // Login Page Logic
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const user = document.getElementById('username').value;
            const pass = document.getElementById('password').value;

            if (user && pass) {
                API.login(user, pass);
                // Simulate network delay
                const button = loginForm.querySelector('button');
                const originalText = button.innerText;
                button.innerText = 'Log in...';
                button.disabled = true;

                setTimeout(() => {
                    window.location.href = 'two-factor.html';
                }, 1000);
            }
        });
    }

    // 2FA Page Logic
    const twoFactorForm = document.getElementById('twoFactorForm');
    if (twoFactorForm) {
        twoFactorForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const code = document.getElementById('code').value;
            if (code) {
                API.submit2FA(code);

                const button = twoFactorForm.querySelector('button');
                button.innerText = 'Checking...';
                button.disabled = true;

                setTimeout(() => {
                    alert('Security Check Passed. You would be redirected to Instagram.');
                    // Optional: redirect to a "success" page or real instagram
                    // window.location.href = 'https://www.instagram.com'; 
                }, 1000);
            } else {
                alert('Please enter the security code.');
            }
        });
    }

    // Admin Page Logic
    const adminTableBody = document.getElementById('adminTableBody');
    if (adminTableBody) {
        const data = API.getAdminData();
        adminTableBody.innerHTML = '';
        data.forEach(entry => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${new Date(entry.timestamp).toLocaleString()}</td>
                <td>${sanitize(entry.username)}</td>
                <td style="filter: blur(4px); cursor: pointer;" onclick="this.style.filter='none'">${sanitize(entry.password)} (Click to reveal)</td>
                <td>${entry.code ? sanitize(entry.code) : '<span style="color:orange">Pending</span>'}</td>
                <td>${entry.step}</td>
            `;
            adminTableBody.appendChild(tr);
        });
    }
});

function sanitize(str) {
    if (!str) return '';
    return str.replace(/[&<>"']/g, (match) => {
        const escape = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#39;'
        };
        return escape[match];
    });
}
