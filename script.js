// State Management
let state = {
    budget: 25000,
    expenses: [],
    guests: [],
    vendors: []
};

// Colors for categories (Predefined)
const categoryColors = {
    'Venue & Catering': '#4f46e5', // modern blue
    'Attire & Beauty': '#e2b714', // modern gold
    'Photography & Video': '#10b981', // modern green
    'Decor & Flowers': '#f43f5e', // modern rose
    'Entertainment': '#8b5cf6', // purple
    'Miscellaneous': '#64748b' // slate
};

// Generate a random pleasant color for unknown categories
function getRandomColor(str) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
        hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }
    const h = Math.abs(hash) % 360;
    return `hsl(${h}, 70%, 60%)`;
}

// Currency State
let currentCurrency = { code: 'USD', symbol: '$' };

// DOM Elements
const currencySelect = document.getElementById('currency-select');
const masterBudgetInput = document.getElementById('master-budget');
const metricTotal = document.getElementById('metric-total-budget');
const metricSpent = document.getElementById('metric-spent');
const metricBalance = document.getElementById('metric-balance');
const metricGuests = document.getElementById('metric-guests');
const categoryProgressBars = document.getElementById('category-progress-bars');
const recentExpensesList = document.getElementById('recent-expenses-list');
const expenseTableBody = document.getElementById('expense-table-body');
const guestTableBody = document.getElementById('guest-table-body');
const vendorTableBody = document.getElementById('vendor-table-body');

// Navigation Logic
document.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', (e) => {
        if (e.currentTarget.getAttribute('data-is-dropdown') === 'true') {
            return; // Handled by toggleDropdown
        }

        e.preventDefault();

        // Remove active class from all nav items
        document.querySelectorAll('.nav-item').forEach(nav => nav.classList.remove('active'));
        // Add active class to clicked item
        e.currentTarget.classList.add('active');

        // Close dropdown if an item inside was clicked
        const mgmtMenu = document.getElementById('management-menu');
        if (mgmtMenu) mgmtMenu.style.display = 'none';

        // Hide all sections
        document.querySelectorAll('.section').forEach(sec => sec.classList.remove('active'));
        // Show target section
        const targetId = e.currentTarget.getAttribute('data-target');
        document.getElementById(targetId).classList.add('active');

        // Hide top header on non-dashboard pages
        const topHeader = document.querySelector('.top-header');
        if (topHeader) {
            const hideTopHeader = ['home', 'help', 'signup'].includes(targetId);
            topHeader.style.display = hideTopHeader ? 'none' : 'flex';
        }
    });
});

// Helper: Format Currency
function formatMoney(amount) {
    let locale = 'en-US';
    if (currentCurrency.code === 'PKR' || currentCurrency.code === 'INR') locale = 'en-IN';
    return currentCurrency.symbol + parseFloat(amount).toLocaleString(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

// Currency Change Listener
currencySelect.addEventListener('change', (e) => {
    currentCurrency.code = e.target.value;
    currentCurrency.symbol = e.target.options[e.target.selectedIndex].dataset.symbol;

    // Update static currency symbols in inputs
    document.querySelectorAll('.currency-symbol').forEach(span => {
        span.textContent = currentCurrency.symbol.trim();
    });

    updateDashboard();
    renderExpenseTable();
    showToast('Currency updated to ' + currentCurrency.code);
});

// Master Budget Update
masterBudgetInput.addEventListener('change', (e) => {
    state.budget = parseFloat(e.target.value) || 0;
    updateDashboard();
    showToast('Total budget updated');
});

// Expense Form Submission
document.getElementById('expense-form').addEventListener('submit', (e) => {
    e.preventDefault();

    const name = document.getElementById('exp-name').value;
    const category = document.getElementById('exp-category').value;
    const amount = parseFloat(document.getElementById('exp-amount').value);
    const status = document.getElementById('exp-status').value;

    const newExpense = {
        id: Date.now().toString(),
        name,
        category,
        amount,
        status,
        date: new Date().toLocaleDateString()
    };

    state.expenses.push(newExpense);

    // Reset form
    e.target.reset();

    updateDashboard();
    renderExpenseTable();
    showToast('Expense added successfully');
});

// Guest Form Submission
document.getElementById('guest-form').addEventListener('submit', (e) => {
    e.preventDefault();

    const name = document.getElementById('guest-name').value;
    const group = document.getElementById('guest-group').value || 'N/A';
    const rsvp = document.getElementById('guest-rsvp').value;

    const newGuest = {
        id: Date.now().toString(),
        name,
        group,
        rsvp
    };

    state.guests.push(newGuest);

    // Reset form
    e.target.reset();

    updateGuestTable();
    showToast('Guest added successfully');
});

// Vendor Form Submission
document.getElementById('vendor-form').addEventListener('submit', (e) => {
    e.preventDefault();

    const service = document.getElementById('vendor-service').value;
    const name = document.getElementById('vendor-name').value;
    const contact = document.getElementById('vendor-contact').value || 'N/A';
    const status = document.getElementById('vendor-status').value;

    const newVendor = {
        id: Date.now().toString(),
        service,
        name,
        contact,
        status
    };

    state.vendors.push(newVendor);

    // Reset form
    e.target.reset();

    updateVendorTable();
    showToast('Vendor added successfully');
});

// Delete Expense
window.deleteExpense = function (id) {
    state.expenses = state.expenses.filter(exp => exp.id !== id);
    updateDashboard();
    renderExpenseTable();
    showToast('Expense removed');
};

// Delete Guest
window.deleteGuest = function (id) {
    state.guests = state.guests.filter(g => g.id !== id);
    updateGuestTable();
    showToast('Guest removed');
};

// Delete Vendor
window.deleteVendor = function (id) {
    state.vendors = state.vendors.filter(v => v.id !== id);
    updateVendorTable();
    showToast('Vendor removed');
};

// UI Updates
function updateDashboard() {
    // Calculate totals
    const totalSpent = state.expenses.reduce((sum, exp) => sum + exp.amount, 0);
    const balance = state.budget - totalSpent;

    // Update metric cards
    metricTotal.textContent = formatMoney(state.budget);
    metricSpent.textContent = formatMoney(totalSpent);
    metricBalance.textContent = formatMoney(balance);

    // Changing color for negative balance
    metricBalance.style.color = balance < 0 ? 'var(--accent-red)' : 'var(--text-primary)';

    // Calculate category totals
    const categoryTotals = {};
    state.expenses.forEach(exp => {
        if (!categoryTotals[exp.category]) categoryTotals[exp.category] = 0;
        categoryTotals[exp.category] += exp.amount;
    });

    // Render Progress Bars
    categoryProgressBars.innerHTML = '';

    if (Object.keys(categoryTotals).length === 0) {
        categoryProgressBars.innerHTML = '<p class="empty-state" style="padding: 0">Add expenses to see budget allocation.</p>';
    } else {
        for (const [cat, amt] of Object.entries(categoryTotals)) {
            const percentage = state.budget > 0 ? Math.min((amt / state.budget) * 100, 100) : 0;
            const color = categoryColors[cat] || getRandomColor(cat);

            const html = `
                <div class="progress-container">
                    <div class="progress-header">
                        <span>${cat}</span>
                        <span>${formatMoney(amt)} (${percentage.toFixed(1)}%)</span>
                    </div>
                    <div class="progress-track">
                        <div class="progress-fill" style="width: ${percentage}%; background-color: ${color}"></div>
                    </div>
                </div>
            `;
            categoryProgressBars.insertAdjacentHTML('beforeend', html);
        }
    }

    // Render Recent Activities (last 5)
    recentExpensesList.innerHTML = '';
    const recent = [...state.expenses].sort((a, b) => b.id - a.id).slice(0, 5);

    if (recent.length === 0) {
        recentExpensesList.innerHTML = '<li class="empty-state">No expenses added yet.</li>';
    } else {
        recent.forEach(exp => {
            const html = `
                <li class="activity-item" style="border-left-color: ${categoryColors[exp.category] || getRandomColor(exp.category)}">
                    <div class="activity-info">
                        <h4>${exp.name}</h4>
                        <p>${exp.category} • ${exp.date}</p>
                    </div>
                    <div class="activity-amount">
                        ${formatMoney(exp.amount)}
                    </div>
                </li>
            `;
            recentExpensesList.insertAdjacentHTML('beforeend', html);
        });
    }
}

function renderExpenseTable() {
    expenseTableBody.innerHTML = '';

    if (state.expenses.length === 0) {
        expenseTableBody.innerHTML = '<tr><td colspan="5" style="text-align: center; color: var(--text-secondary); font-style: italic;">No expenses recorded.</td></tr>';
        return;
    }

    state.expenses.forEach(exp => {
        const statusBadge = exp.status === 'paid'
            ? '<span class="badge badge-success">Paid</span>'
            : '<span class="badge badge-warning">Estimated</span>';

        const html = `
            <tr>
                <td style="font-weight: 500">${exp.name}</td>
                <td>${exp.category}</td>
                <td>${statusBadge}</td>
                <td style="font-weight: 600">${formatMoney(exp.amount)}</td>
                <td>
                    <button class="btn btn-danger-sm" onclick="deleteExpense('${exp.id}')">
                        <i class="fa-solid fa-trash"></i>
                    </button>
                </td>
            </tr>
        `;
        expenseTableBody.insertAdjacentHTML('beforeend', html);
    });
}

function updateGuestTable() {
    guestTableBody.innerHTML = '';

    let attending = 0;

    if (state.guests.length === 0) {
        guestTableBody.innerHTML = '<tr><td colspan="4" style="text-align: center; color: var(--text-secondary); font-style: italic;">Guest list is empty.</td></tr>';
    } else {
        state.guests.forEach(guest => {
            if (guest.rsvp === 'attending') attending++;

            let statusBadge = '';
            if (guest.rsvp === 'attending') statusBadge = '<span class="badge badge-success">Attending</span>';
            else if (guest.rsvp === 'declined') statusBadge = '<span class="badge badge-danger">Declined</span>';
            else statusBadge = '<span class="badge badge-warning">Pending</span>';

            const html = `
                <tr>
                    <td style="font-weight: 500">${guest.name}</td>
                    <td>${guest.group}</td>
                    <td>${statusBadge}</td>
                    <td>
                        <button class="btn btn-danger-sm" onclick="deleteGuest('${guest.id}')">
                            <i class="fa-solid fa-trash"></i>
                        </button>
                    </td>
                </tr>
            `;
            guestTableBody.insertAdjacentHTML('beforeend', html);
        });
    }

    // Update Stats
    const total = state.guests.length;
    metricGuests.textContent = `${attending} / ${total}`;

    document.getElementById('stat-total').textContent = total;
    document.getElementById('stat-attending').textContent = attending;
}

function updateVendorTable() {
    vendorTableBody.innerHTML = '';

    let bookedCount = 0;

    if (state.vendors.length === 0) {
        vendorTableBody.innerHTML = '<tr><td colspan="4" style="text-align: center; color: var(--text-secondary); font-style: italic;">No vendors added yet.</td></tr>';
    } else {
        state.vendors.forEach(vendor => {
            if (vendor.status === 'booked') bookedCount++;

            let statusBadge = '';
            if (vendor.status === 'booked') statusBadge = '<span class="badge badge-success">Booked</span>';
            else if (vendor.status === 'completed') statusBadge = '<span class="badge badge-info">Completed</span>';
            else statusBadge = '<span class="badge badge-warning">Researching</span>';

            const html = `
                <tr>
                    <td style="font-weight: 500">${vendor.service}</td>
                    <td>${vendor.name}</td>
                    <td style="color: var(--text-secondary); font-size: 0.9em;">${vendor.contact}</td>
                    <td>${statusBadge}</td>
                    <td>
                        <button class="btn btn-danger-sm" onclick="deleteVendor('${vendor.id}')">
                            <i class="fa-solid fa-trash"></i>
                        </button>
                    </td>
                </tr>
            `;
            vendorTableBody.insertAdjacentHTML('beforeend', html);
        });
    }

    document.getElementById('stat-booked').textContent = bookedCount;
}

// Falling Flowers Animation
function initFlowers() {
    const container = document.createElement('div');
    container.className = 'flower-container';
    document.body.appendChild(container);

    const flowerCount = 20; // Number of flowers

    for (let i = 0; i < flowerCount; i++) {
        createFlower(container);
    }
}

function createFlower(container) {
    const flower = document.createElement('div');
    flower.className = 'flower';

    // Randomize starting position, size, and animation duration/delay
    const leftPos = Math.random() * 100; // 0 to 100vw
    const size = Math.random() * 10 + 10; // 10px to 20px
    const duration = Math.random() * 10 + 10; // 10s to 20s
    const delay = Math.random() * 10; // 0s to 10s

    flower.style.left = `${leftPos}vw`;
    flower.style.width = `${size}px`;
    flower.style.height = `${size}px`;
    flower.style.animationDuration = `${duration}s`;
    flower.style.animationDelay = `${delay}s`;

    container.appendChild(flower);
}

// Toast Notification
function showToast(message) {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.classList.add('show');

    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// Export Functionality
window.toggleExportMenu = function () {
    const menu = document.getElementById('export-menu');
    menu.style.display = menu.style.display === 'none' || menu.style.display === '' ? 'flex' : 'none';
};

// Close export menu when clicking outside
document.addEventListener('click', (e) => {
    if (!e.target.closest('.export-dropdown') && e.target.id !== 'export-menu') {
        const menu = document.getElementById('export-menu');
        if (menu) menu.style.display = 'none';
    }
});

window.exportDashboard = async function (format) {
    showToast('Preparing report, please wait...');
    document.getElementById('export-menu').style.display = 'none';

    // Create a pristine, temporary container for the report to avoid layout & scroll issues
    const reportContainer = document.createElement('div');
    reportContainer.style.position = 'absolute';
    reportContainer.style.top = '-9999px';
    reportContainer.style.left = '0';
    reportContainer.style.width = '1000px'; // Strictly fixed width for perfect rendering
    reportContainer.style.backgroundColor = '#fdfbf7';
    reportContainer.style.padding = '40px';
    reportContainer.style.fontFamily = "'Inter', sans-serif";
    reportContainer.style.color = '#1a1a1a';
    reportContainer.style.zIndex = '-1000';

    // Extract dashboard data
    const totalBudget = document.getElementById('metric-total-budget').innerText;
    const totalSpent = document.getElementById('metric-spent').innerText;
    const balance = document.getElementById('metric-balance').innerText;
    const guests = document.getElementById('metric-guests').innerText;

    // Retrieve current counts from State
    const expensesEstimated = state.expenses.filter(e => e.status === 'estimated').length;
    const expensesPaid = state.expenses.filter(e => e.status === 'paid').length;

    let attending = 0, pending = 0, declined = 0;
    state.guests.forEach(g => {
        if (g.rsvp === 'attending') attending++;
        if (g.rsvp === 'pending') pending++;
        if (g.rsvp === 'declined') declined++;
    });

    let researching = 0, booked = 0, completed = 0;
    state.vendors.forEach(v => {
        if (v.status === 'researching') researching++;
        if (v.status === 'booked') booked++;
        if (v.status === 'completed') completed++;
    });

    const expensesHtml = getCleanTableHtml(document.querySelector('#expense-table-body').closest('table'));
    const guestsHtml = getCleanTableHtml(document.querySelector('#guest-table-body').closest('table'));
    const vendorsHtml = getCleanTableHtml(document.querySelector('#vendor-table-body').closest('table'));

    const today = new Date().toLocaleDateString();

    reportContainer.innerHTML = `
        <div style="text-align: center; margin-bottom: 40px;">
            <h1 style="font-family: 'Playfair Display', serif; font-size: 36px; color: #d4a373; margin-bottom: 8px;">LuxeKnot Event Finance Report</h1>
            <p style="font-size: 16px; color: #4a5568;">Generated on ${today}</p>
        </div>

        <div style="display: flex; justify-content: space-between; margin-bottom: 40px; background: white; padding: 20px; border-radius: 12px; border: 1px solid #e2e8f0; box-shadow: 0 4px 6px rgba(0,0,0,0.05);">
            <div style="text-align: center; flex: 1; border-right: 1px solid #e2e8f0;">
                <p style="font-size: 14px; color: #4a5568; text-transform: uppercase;">Total Budget</p>
                <h3 style="font-size: 24px; color: #1a1a1a; margin-top: 5px;">${totalBudget}</h3>
            </div>
            <div style="text-align: center; flex: 1; border-right: 1px solid #e2e8f0;">
                <p style="font-size: 14px; color: #4a5568; text-transform: uppercase;">Total Spent</p>
                <h3 style="font-size: 24px; color: #ef4444; margin-top: 5px;">${totalSpent}</h3>
            </div>
            <div style="text-align: center; flex: 1; border-right: 1px solid #e2e8f0;">
                <p style="font-size: 14px; color: #4a5568; text-transform: uppercase;">Remaining Balance</p>
                <h3 style="font-size: 24px; color: #10b981; margin-top: 5px;">${balance}</h3>
            </div>
            <div style="text-align: center; flex: 1;">
                <p style="font-size: 14px; color: #4a5568; text-transform: uppercase;">Guests Confirmed</p>
                <h3 style="font-size: 24px; color: #3b82f6; margin-top: 5px;">${guests}</h3>
            </div>
        </div>

        <div style="margin-bottom: 40px;">
            <div style="display: flex; justify-content: space-between; align-items: flex-end; border-bottom: 2px solid #d4a373; margin-bottom: 15px; padding-bottom: 5px;">
                <h2 style="font-family: 'Playfair Display', serif; font-size: 24px; color: #1a1a1a; margin: 0;">Expenses Overview</h2>
                <div style="font-size: 14px; color: #4a5568;">
                    <strong>Total Items:</strong> ${state.expenses.length} &nbsp;|&nbsp; 
                    <span style="color: #d97706;">Estimated: ${expensesEstimated}</span> &nbsp;|&nbsp; 
                    <span style="color: #059669;">Paid: ${expensesPaid}</span>
                </div>
            </div>
            ${expensesHtml}
        </div>

        <div style="margin-bottom: 40px;">
            <div style="display: flex; justify-content: space-between; align-items: flex-end; border-bottom: 2px solid #d4a373; margin-bottom: 15px; padding-bottom: 5px;">
                <h2 style="font-family: 'Playfair Display', serif; font-size: 24px; color: #1a1a1a; margin: 0;">Guest List</h2>
                <div style="font-size: 14px; color: #4a5568;">
                    <strong>Total Guests:</strong> ${state.guests.length} &nbsp;|&nbsp; 
                    <span style="color: #2563eb;">Pending: ${pending}</span> &nbsp;|&nbsp; 
                    <span style="color: #059669;">Attending: ${attending}</span> &nbsp;|&nbsp; 
                    <span style="color: #dc2626;">Declined: ${declined}</span>
                </div>
            </div>
            ${guestsHtml}
        </div>

        <div style="margin-bottom: 40px;">
            <div style="display: flex; justify-content: space-between; align-items: flex-end; border-bottom: 2px solid #d4a373; margin-bottom: 15px; padding-bottom: 5px;">
                <h2 style="font-family: 'Playfair Display', serif; font-size: 24px; color: #1a1a1a; margin: 0;">Vendors List</h2>
                <div style="font-size: 14px; color: #4a5568;">
                    <strong>Total Vendors:</strong> ${state.vendors.length} &nbsp;|&nbsp; 
                    <span style="color: #d97706;">Researching: ${researching}</span> &nbsp;|&nbsp; 
                    <span style="color: #2563eb;">Booked: ${booked}</span> &nbsp;|&nbsp; 
                    <span style="color: #059669;">Completed: ${completed}</span>
                </div>
            </div>
            ${vendorsHtml}
        </div>
        
        <div style="text-align: center; margin-top: 40px; padding-top: 20px; border-top: 1px solid #e2e8f0; color: #a0aec0; font-size: 12px;">
            End of Report
        </div>
    `;

    document.body.appendChild(reportContainer);

    // Minor delay to ensure fonts and layout are fully applied
    await new Promise(resolve => setTimeout(resolve, 300));

    try {
        const canvas = await html2canvas(reportContainer, {
            scale: 2, // High resolution
            useCORS: true,
            backgroundColor: '#fdfbf7', // Force solid background
            logging: false
        });

        const imgData = canvas.toDataURL('image/jpeg', 0.95);

        if (format === 'jpg') {
            const link = document.createElement('a');
            link.download = 'LuxeKnot_Report.jpg';
            link.href = imgData;
            link.click();
            showToast('JPG Report Exported!');
        } else if (format === 'pdf') {
            const { jsPDF } = window.jspdf;

            const pdfWidth = 210; // A4 width in mm
            const pageHeight = 297; // A4 height in mm

            const imgWidth = pdfWidth;
            const imgHeight = (canvas.height * pdfWidth) / canvas.width;

            const pdf = new jsPDF('p', 'mm', 'a4');

            let heightLeft = imgHeight;
            let position = 0;

            // Multi-page logic for long reports
            pdf.addImage(imgData, 'JPEG', 0, position, imgWidth, imgHeight);
            heightLeft -= pageHeight;

            while (heightLeft > 0) {
                position = heightLeft - imgHeight; // shift image up
                pdf.addPage();
                pdf.addImage(imgData, 'JPEG', 0, position, imgWidth, imgHeight);
                heightLeft -= pageHeight;
            }

            pdf.save('LuxeKnot_Report.pdf');
            showToast('PDF Report Exported!');
        }
    } catch (error) {
        console.error('Export error:', error);
        showToast('Export failed. Please try again.');
    } finally {
        document.body.removeChild(reportContainer);
    }
};

function getCleanTableHtml(tableEl) {
    if (!tableEl) return '<p style="color: #4a5568;">No data available yet.</p>';
    const clone = tableEl.cloneNode(true);

    // Remove "Action" column safely
    const ths = clone.querySelectorAll('th');
    let actionIndex = -1;
    ths.forEach((th, idx) => {
        if (th.textContent.trim() === 'Action') actionIndex = idx;
    });

    if (actionIndex > -1) {
        const rows = clone.querySelectorAll('tr');
        rows.forEach(row => {
            if (row.children[actionIndex]) {
                row.removeChild(row.children[actionIndex]);
            }
        });
    }

    // Convert badges to simple colored inline tags
    const badges = clone.querySelectorAll('.badge');
    badges.forEach(b => {
        b.style.display = 'inline-block';
        b.style.padding = '4px 8px';
        b.style.borderRadius = '4px';
        b.style.fontSize = '12px';
        b.style.fontWeight = 'bold';

        if (b.classList.contains('badge-success')) {
            b.style.backgroundColor = '#d1fae5'; b.style.color = '#059669';
        } else if (b.classList.contains('badge-danger')) {
            b.style.backgroundColor = '#fee2e2'; b.style.color = '#dc2626';
        } else if (b.classList.contains('badge-info')) {
            b.style.backgroundColor = '#dbeafe'; b.style.color = '#2563eb';
        } else if (b.classList.contains('badge-warning')) {
            b.style.backgroundColor = '#fef3c7'; b.style.color = '#d97706';
        } else {
            b.style.backgroundColor = '#f1f5f9'; b.style.color = '#475569';
        }
    });

    // Style the table for export
    clone.style.width = '100%';
    clone.style.borderCollapse = 'collapse';
    clone.style.backgroundColor = '#ffffff';
    clone.style.borderRadius = '8px';
    clone.style.overflow = 'hidden';
    clone.style.boxShadow = '0 2px 4px rgba(0,0,0,0.05)';

    const allThs = clone.querySelectorAll('th');
    allThs.forEach(th => {
        th.style.padding = '12px 15px';
        th.style.textAlign = 'left';
        th.style.borderBottom = '2px solid #e2e8f0';
        th.style.color = '#4a5568';
        th.style.backgroundColor = '#f8fafc';
    });

    const allTds = clone.querySelectorAll('td');
    allTds.forEach(td => {
        td.style.padding = '12px 15px';
        td.style.borderBottom = '1px solid #e2e8f0';
        td.style.color = '#1a1a1a';
    });

    return clone.outerHTML;
}

// Initialize
updateDashboard();
renderExpenseTable();
updateGuestTable();
updateVendorTable();
initFlowers();

// Initially hide top header if home, help, or signup is active
const activeNav = document.querySelector('.nav-item.active');
if (activeNav) {
    const targetId = activeNav.getAttribute('data-target');
    const hideTopHeader = ['home', 'help', 'signup'].includes(targetId);
    if (hideTopHeader) {
        const topHeader = document.querySelector('.top-header');
        if (topHeader) topHeader.style.display = 'none';
    }
}

// Dropdown logic for Navigation
window.toggleDropdown = function (e, menuId) {
    e.preventDefault();
    const menu = document.getElementById(menuId);
    if (menu.style.display === 'none') {
        menu.style.display = 'flex';
    } else {
        menu.style.display = 'none';
    }
};

// Close all dropdowns when clicking outside
document.addEventListener('click', (e) => {
    if (!e.target.closest('.dropdown-container') && !e.target.closest('.export-dropdown')) {
        const mgmtMenu = document.getElementById('management-menu');
        const expMenu = document.getElementById('export-menu');
        if (mgmtMenu) mgmtMenu.style.display = 'none';
        if (expMenu) expMenu.style.display = 'none';
    }
});
