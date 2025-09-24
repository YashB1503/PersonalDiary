// Application state
let currentDate = new Date();
let selectedDate = null;
let diaryEntries = {
    "2025-09-24": "Today was a productive day. I worked on my programming projects and learned about web development.",
    "2025-09-23": "Had a great time with friends. We went to the movies and tried a new restaurant."
};

const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
];

// DOM elements
let loginPage, calendarPage, loginForm, loginError, logoutBtn;
let currentMonthElement, calendarDaysElement, prevMonthBtn, nextMonthBtn;
let diaryModal, modalDate, diaryText, saveEntryBtn, cancelModalBtn, closeModalBtn, clearEntryBtn;
let charCount, successMessage, totalEntriesElement;

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

function initializeApp() {
    // Get DOM elements
    loginPage = document.getElementById('loginPage');
    calendarPage = document.getElementById('calendarPage');
    loginForm = document.getElementById('loginForm');
    loginError = document.getElementById('loginError');
    logoutBtn = document.getElementById('logoutBtn');
    currentMonthElement = document.getElementById('currentMonth');
    calendarDaysElement = document.getElementById('calendarDays');
    prevMonthBtn = document.getElementById('prevMonth');
    nextMonthBtn = document.getElementById('nextMonth');
    diaryModal = document.getElementById('diaryModal');
    modalDate = document.getElementById('modalDate');
    diaryText = document.getElementById('diaryText');
    saveEntryBtn = document.getElementById('saveEntry');
    cancelModalBtn = document.getElementById('cancelModal');
    closeModalBtn = document.getElementById('closeModal');
    clearEntryBtn = document.getElementById('clearEntry');
    charCount = document.getElementById('charCount');
    successMessage = document.getElementById('successMessage');
    totalEntriesElement = document.getElementById('totalEntries');

    // Set current date to today
    const today = new Date();
    currentDate = new Date(today.getFullYear(), today.getMonth(), 1);
    
    // Ensure correct initial state
    loginPage.classList.remove('hidden');
    calendarPage.classList.add('hidden');
    diaryModal.classList.add('hidden');
    
    // Event listeners
    loginForm.addEventListener('submit', handleLogin);
    logoutBtn.addEventListener('click', handleLogout);
    prevMonthBtn.addEventListener('click', () => navigateMonth(-1));
    nextMonthBtn.addEventListener('click', () => navigateMonth(1));
    saveEntryBtn.addEventListener('click', saveDiaryEntry);
    cancelModalBtn.addEventListener('click', closeModal);
    closeModalBtn.addEventListener('click', closeModal);
    clearEntryBtn.addEventListener('click', clearDiaryEntry);
    diaryText.addEventListener('input', updateCharacterCount);
    
    // Close modal when clicking overlay
    diaryModal.addEventListener('click', function(e) {
        if (e.target === diaryModal || e.target.classList.contains('modal-overlay')) {
            closeModal();
        }
    });
    
    // Keyboard shortcuts
    document.addEventListener('keydown', handleKeyboardShortcuts);
    
    console.log('App initialized successfully');
}

function handleLogin(e) {
    e.preventDefault();
    
    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value.trim();
    
    // Clear previous errors
    loginError.classList.add('hidden');
    
    // Basic validation - accept any non-empty credentials
    if (!username || !password) {
        showLoginError('Please enter both username and password');
        return;
    }
    
    // Successful login
    loginPage.classList.add('hidden');
    calendarPage.classList.remove('hidden');
    renderCalendar();
    updateEntryStats();
    
    console.log('Login successful');
}

function showLoginError(message) {
    loginError.textContent = message;
    loginError.classList.remove('hidden');
}

function handleLogout() {
    loginPage.classList.remove('hidden');
    calendarPage.classList.add('hidden');
    closeModal();
    
    // Clear login form
    loginForm.reset();
    loginError.classList.add('hidden');
    
    console.log('Logged out successfully');
}

function navigateMonth(direction) {
    currentDate.setMonth(currentDate.getMonth() + direction);
    renderCalendar();
    console.log('Navigated to:', monthNames[currentDate.getMonth()], currentDate.getFullYear());
}

function renderCalendar() {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    
    // Update month title
    currentMonthElement.textContent = `${monthNames[month]} ${year}`;
    
    // Get first day of month and number of days
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const daysInPrevMonth = new Date(year, month, 0).getDate();
    
    // Clear existing calendar days
    calendarDaysElement.innerHTML = '';
    
    // Get today's date for highlighting
    const today = new Date();
    const isCurrentMonth = year === today.getFullYear() && month === today.getMonth();
    const todayDate = today.getDate();
    
    // Add previous month's trailing days
    for (let i = firstDay - 1; i >= 0; i--) {
        const dayElement = createDayElement(daysInPrevMonth - i, true);
        calendarDaysElement.appendChild(dayElement);
    }
    
    // Add current month's days
    for (let day = 1; day <= daysInMonth; day++) {
        const dayElement = createDayElement(day, false);
        
        // Highlight today
        if (isCurrentMonth && day === todayDate) {
            dayElement.classList.add('today');
        }
        
        // Mark days with diary entries
        const dateKey = formatDateKey(year, month, day);
        if (diaryEntries[dateKey]) {
            dayElement.classList.add('has-entry');
        }
        
        calendarDaysElement.appendChild(dayElement);
    }
    
    // Add next month's leading days to fill the grid
    const totalCells = calendarDaysElement.children.length;
    const remainingCells = 42 - totalCells; // 6 rows × 7 days
    
    for (let day = 1; day <= remainingCells && remainingCells < 7; day++) {
        const dayElement = createDayElement(day, true);
        calendarDaysElement.appendChild(dayElement);
    }
    
    console.log('Calendar rendered for:', monthNames[month], year);
}

function createDayElement(day, isOtherMonth) {
    const dayElement = document.createElement('div');
    dayElement.className = 'calendar-day';
    dayElement.textContent = day;
    
    if (isOtherMonth) {
        dayElement.classList.add('other-month');
    } else {
        dayElement.addEventListener('click', () => openDiaryModal(day));
    }
    
    return dayElement;
}

function openDiaryModal(day) {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    selectedDate = { year, month, day };
    
    const dateKey = formatDateKey(year, month, day);
    const dateString = formatDateDisplay(year, month, day);
    
    modalDate.textContent = `Diary Entry - ${dateString}`;
    diaryText.value = diaryEntries[dateKey] || '';
    
    updateCharacterCount();
    diaryModal.classList.remove('hidden');
    diaryText.focus();
    
    console.log('Opened diary modal for:', dateString);
}

function closeModal() {
    diaryModal.classList.add('hidden');
    selectedDate = null;
    diaryText.value = '';
    console.log('Modal closed');
}

function saveDiaryEntry() {
    if (!selectedDate) {
        console.log('No date selected, cannot save');
        return;
    }
    
    const content = diaryText.value.trim();
    const dateKey = formatDateKey(selectedDate.year, selectedDate.month, selectedDate.day);
    
    if (content) {
        diaryEntries[dateKey] = content;
        console.log('Saved diary entry for:', dateKey);
    } else {
        delete diaryEntries[dateKey];
        console.log('Deleted diary entry for:', dateKey);
    }
    
    closeModal();
    renderCalendar();
    updateEntryStats();
    showSuccessMessage('Diary entry saved successfully!');
}

function clearDiaryEntry() {
    if (confirm('Are you sure you want to clear this diary entry?')) {
        diaryText.value = '';
        updateCharacterCount();
        console.log('Diary entry cleared');
    }
}

function updateCharacterCount() {
    const count = diaryText.value.length;
    charCount.textContent = `${count} character${count !== 1 ? 's' : ''}`;
}

function updateEntryStats() {
    const totalEntries = Object.keys(diaryEntries).length;
    totalEntriesElement.textContent = `${totalEntries} entr${totalEntries !== 1 ? 'ies' : 'y'}`;
}

function showSuccessMessage(message) {
    const successText = successMessage.querySelector('.success-text');
    successText.textContent = message;
    successMessage.classList.remove('hidden');
    
    setTimeout(() => {
        successMessage.classList.add('hidden');
    }, 3000);
    
    console.log('Success message shown:', message);
}

function formatDateKey(year, month, day) {
    return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

function formatDateDisplay(year, month, day) {
    const date = new Date(year, month, day);
    return date.toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}

function handleKeyboardShortcuts(e) {
    // Close modal with Escape key
    if (e.key === 'Escape' && !diaryModal.classList.contains('hidden')) {
        closeModal();
    }
    
    // Save entry with Ctrl+Enter or Cmd+Enter
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && !diaryModal.classList.contains('hidden')) {
        saveDiaryEntry();
    }
}

// Handle textarea Enter key behavior
document.addEventListener('DOMContentLoaded', function() {
    // Wait for textarea to be available
    setTimeout(() => {
        if (diaryText) {
            diaryText.addEventListener('keydown', function(e) {
                if (e.key === 'Enter' && !e.shiftKey && !(e.ctrlKey || e.metaKey)) {
                    // Allow normal Enter behavior for line breaks
                    updateCharacterCount();
                }
            });
        }
    }, 100);
});

// Auto-save functionality
let autoSaveTimeout;
function setupAutoSave() {
    if (diaryText) {
        diaryText.addEventListener('input', function() {
            clearTimeout(autoSaveTimeout);
            autoSaveTimeout = setTimeout(() => {
                updateCharacterCount();
            }, 300);
        });
    }
}

// Initialize auto-save after DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    setTimeout(setupAutoSave, 200);
});