import { auth } from './firebase-config.js';
import { registerUser, loginUser, loginWithGoogle, logoutUser, subscribeToAuthChanges } from './auth-service.js';
import { addTransaction, getUserTransactions } from './firestore-service.js';

document.addEventListener('DOMContentLoaded', () => {
    console.log('App Initialized with Firebase');

    // UI Helpers
    const showNotification = (message, type = 'success') => {
        const notif = document.createElement('div');
        notif.textContent = message;
        notif.style.position = 'fixed';
        notif.style.top = '20px';
        notif.style.right = '20px';
        notif.style.padding = '15px 25px';
        notif.style.borderRadius = '10px';
        notif.style.background = type === 'success' ? 'var(--success)' : 'var(--danger)';
        notif.style.color = 'white';
        notif.style.boxShadow = '0 5px 15px rgba(0,0,0,0.3)';
        notif.style.zIndex = '1000';
        notif.style.animation = 'slideIn 0.5s ease-out';
        document.body.appendChild(notif);

        setTimeout(() => {
            notif.remove();
        }, 3000);
    };

    // Global Auth State Listener
    subscribeToAuthChanges(async (user) => {
        if (user) {
            console.log('User is signed in:', user.email);
            // If on login/register page, redirect to dashboard
            if (window.location.pathname.includes('index.html') || window.location.pathname.includes('register.html') || window.location.pathname === '/' || window.location.pathname.endsWith('/')) {
                window.location.href = 'dashboard.html';
            }

            // If on dashboard, load user data
            if (window.location.pathname.includes('dashboard.html')) {
                updateDashboardUI(user);
                loadTransactions(user.uid);
            }
        } else {
            console.log('User is signed out');
            // If on dashboard, redirect to login
            if (window.location.pathname.includes('dashboard.html')) {
                window.location.href = 'index.html';
            }
        }
    });

    // Login Form
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            const btn = loginForm.querySelector('button');
            const originalText = btn.innerText;

            try {
                btn.innerText = 'Verificando...';
                btn.disabled = true;
                await loginUser(email, password);
                // Auth listener will handle redirect
            } catch (error) {
                console.error(error);
                showNotification('Error: ' + error.message, 'error');
                btn.innerText = originalText;
                btn.disabled = false;
            }
        });

        // Google Login
        const googleBtn = document.querySelector('.fa-google').closest('button');
        if (googleBtn) {
            googleBtn.addEventListener('click', async () => {
                try {
                    await loginWithGoogle();
                } catch (error) {
                    showNotification('Error con Google: ' + error.message, 'error');
                }
            });
        }
    }

    // Register Form
    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        registerForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const name = document.getElementById('reg-name').value;
            const email = document.getElementById('reg-email').value;
            const password = document.getElementById('reg-password').value;
            const confirmPassword = document.getElementById('reg-confirm-password').value;

            if (password !== confirmPassword) {
                showNotification('Las contraseñas no coinciden', 'error');
                return;
            }

            try {
                await registerUser(email, password, name);
                showNotification('Cuenta creada correctamente', 'success');
            } catch (error) {
                showNotification('Error al registrar: ' + error.message, 'error');
            }
        });
    }

    // Dashboard Interactions
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', async () => {
            if (confirm('¿Cerrar sesión?')) {
                try {
                    await logoutUser();
                } catch (error) {
                    console.error(error);
                }
            }
        });
    }

    const addTransactionBtn = document.getElementById('addTransactionBtn');
    const transactionModal = document.getElementById('transactionModal');
    const closeModal = document.getElementById('closeModal');
    const transactionForm = document.getElementById('transactionForm');

    if (addTransactionBtn && transactionModal && closeModal) {
        addTransactionBtn.addEventListener('click', () => {
            transactionModal.style.display = 'flex';
        });

        const closeId = () => { transactionModal.style.display = 'none'; };
        closeModal.addEventListener('click', closeId);

        // Close on outside click
        transactionModal.addEventListener('click', (e) => {
            if (e.target === transactionModal) closeId();
        });
    }

    if (transactionForm) {
        transactionForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const user = auth.currentUser;
            if (!user) return;

            const desc = document.getElementById('desc').value;
            const amount = parseFloat(document.getElementById('amount').value);
            const type = document.getElementById('type').value;
            const btn = transactionForm.querySelector('button');
            const originalText = btn.innerText;

            if (desc && amount) {
                try {
                    btn.innerText = 'Guardando...';
                    btn.disabled = true;

                    await addTransaction(user.uid, {
                        description: desc,
                        amount: amount,
                        type: type
                    });

                    showNotification('Transacción añadida', 'success');
                    transactionModal.style.display = 'none';
                    transactionForm.reset();

                    // Refresh list
                    loadTransactions(user.uid);

                } catch (error) {
                    showNotification('Error: ' + error.message, 'error');
                } finally {
                    btn.innerText = originalText;
                    btn.disabled = false;
                }
            }
        });
    }

    // Dashboard UI Helpers
    const updateDashboardUI = (user) => {
        const greeting = document.querySelector('h2');
        if (greeting) greeting.innerText = `Hola, ${user.displayName || user.email.split('@')[0]} 👋`;

        const avatar = document.querySelector('.avatar');
        if (avatar) avatar.innerText = (user.displayName || user.email).charAt(0).toUpperCase();
    };

    const loadTransactions = async (userId) => {
        const list = document.querySelector('.transaction-list');
        if (!list) return;

        try {
            const transactions = await getUserTransactions(userId);
            list.innerHTML = ''; // Clear current

            transactions.forEach(t => {
                const isExpense = t.type === 'expense';
                const icon = isExpense ? 'fa-shopping-basket' : 'fa-briefcase';
                const color = isExpense ? '#ff9a9e' : 'var(--success)';
                const sign = isExpense ? '-' : '+';
                const amountColor = isExpense ? 'var(--text-primary)' : 'var(--success)';

                const item = `
                    <div class="transaction-item">
                        <div style="display: flex; align-items: center; gap: 15px;">
                            <div style="width: 40px; height: 40px; border-radius: 50%; background: rgba(255,255,255,0.1); display: flex; align-items: center; justify-content: center;">
                                <i class="fas ${icon}" style="color: ${color};"></i>
                            </div>
                            <div>
                                <div style="font-weight: 600;">${t.description}</div>
                                <div style="font-size: 0.8rem; color: var(--text-secondary);">${new Date(t.date).toLocaleDateString()}</div>
                            </div>
                        </div>
                        <div style="font-weight: 600; color: ${amountColor};">${sign}$${t.amount}</div>
                    </div>
                `;
                list.innerHTML += item;
            });

            if (transactions.length === 0) {
                list.innerHTML = '<div style="padding: 20px; text-align: center; color: var(--text-secondary);">No hay transacciones aún.</div>';
            }

        } catch (error) {
            console.error("Error loading transactions", error);
        }
    };

    // Dashboard Sidebar Toggle
    const sidebarToggle = document.getElementById('sidebarToggle');
    const sidebar = document.querySelector('.sidebar');

    if (sidebarToggle && sidebar) {
        sidebarToggle.addEventListener('click', () => {
            if (sidebar.style.display === 'flex') {
                sidebar.style.display = 'none';
            } else {
                sidebar.style.display = 'flex';
                sidebar.style.position = 'absolute';
                sidebar.style.top = '0';
                sidebar.style.left = '0';
                sidebar.style.height = '100%';
                sidebar.style.zIndex = '1000';
                sidebar.style.width = '250px';
            }
        });

        document.addEventListener('click', (e) => {
            if (window.innerWidth <= 768 &&
                sidebar.style.display === 'flex' &&
                !sidebar.contains(e.target) &&
                e.target !== sidebarToggle &&
                !sidebarToggle.contains(e.target)) {
                sidebar.style.display = 'none';
            }
        });
    }
});
