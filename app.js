// Initialize Lucide icons
lucide.createIcons();

// --- Configuration ---
const ZONES = [
    { id: 'classroom', name: 'Classroom', class: 'classroom', icon: 'book-open' },
    { id: 'canteen', name: 'Canteen', class: 'canteen', icon: 'coffee' },
    { id: 'library', name: 'Library', class: 'library', icon: 'library' },
    { id: 'hostel', name: 'Hostel', class: 'hostel', icon: 'home' },
    { id: 'sports', name: 'Sports Ground', class: 'sports', icon: 'activity' }
];

const SUBJECTS = ['Mathematics', 'Physics', 'Computer Science', 'Electronics', 'Mechanical Engg.'];

// --- State ---
let students = [];
let alerts = [];

// --- Initialization ---
function initApp() {
    generateMockData();
    renderMap();
    updateDashboard();
    
    // Start simulation
    setInterval(simulateMovement, 5000);
}

// --- Mock Data Generation ---
function generateMockData() {
    const firstNames = ['Rahul', 'Priya', 'Amit', 'Neha', 'Rohan', 'Sneha', 'Vikram', 'Pooja', 'Aditya', 'Kavita', 'Sanjay', 'Anjali', 'Karan', 'Riya', 'Mohit'];
    
    students = firstNames.map((name, i) => {
        // Initially place most students in classroom, some bunking
        const isBunking = Math.random() > 0.7;
        const randomZone = ZONES[Math.floor(Math.random() * (ZONES.length - 1)) + 1].id; // exclude classroom
        
        return {
            id: `JIET/2026/${(i + 1).toString().padStart(3, '0')}`,
            name: name,
            scheduledClass: `${SUBJECTS[Math.floor(Math.random() * SUBJECTS.length)]} (Room ${100 + Math.floor(Math.random() * 200)})`,
            currentZone: isBunking ? randomZone : 'classroom',
            isBunking: isBunking
        };
    });
}

// --- Core Logic ---
function simulateMovement() {
    let movementOccurred = false;
    
    students.forEach(student => {
        // 20% chance for a student to move
        if (Math.random() < 0.2) {
            const oldZone = student.currentZone;
            const newZone = ZONES[Math.floor(Math.random() * ZONES.length)].id;
            
            if (oldZone !== newZone) {
                student.currentZone = newZone;
                student.isBunking = (newZone !== 'classroom');
                movementOccurred = true;
                
                // If they moved out of classroom, trigger an alert
                if (student.isBunking && oldZone === 'classroom') {
                    createAlert(student);
                }
            }
        }
    });

    if (movementOccurred) {
        updateDashboard();
        renderMap();
    }
}

function createAlert(student) {
    const zoneName = ZONES.find(z => z.id === student.currentZone).name;
    const newAlert = {
        id: Date.now(),
        studentId: student.id,
        message: `<strong>${student.name}</strong> is in the ${zoneName} during ${student.scheduledClass}`,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
    };
    
    alerts.unshift(newAlert);
    if (alerts.length > 20) alerts.pop(); // Keep only recent alerts
    
    renderAlerts();
    updateDashboard(); // Updates badge
    showToast(`Bunk Alert: ${student.name}`);
}

// --- DOM Rendering ---
function updateDashboard() {
    const total = students.length;
    const inClass = students.filter(s => !s.isBunking).length;
    const bunking = students.filter(s => s.isBunking).length;
    
    document.getElementById('total-students').innerText = total;
    document.getElementById('in-class-students').innerText = inClass;
    document.getElementById('bunking-students').innerText = bunking;
    document.getElementById('alert-badge').innerText = alerts.length > 0 ? alerts.length : '';
    document.getElementById('alert-badge').style.display = alerts.length > 0 ? 'inline-block' : 'none';
}

function renderMap() {
    const mapContainer = document.getElementById('campus-map');
    mapContainer.innerHTML = '';
    
    ZONES.forEach(zone => {
        const zoneStudents = students.filter(s => s.currentZone === zone.id);
        
        const zoneDiv = document.createElement('div');
        zoneDiv.className = `zone ${zone.class}`;
        
        // Header
        const header = document.createElement('div');
        header.className = 'zone-header';
        header.innerHTML = `<i data-lucide="${zone.icon}"></i> ${zone.name} (${zoneStudents.length})`;
        
        // Dots container
        const dotsContainer = document.createElement('div');
        dotsContainer.className = 'student-dots';
        
        zoneStudents.forEach(student => {
            const dot = document.createElement('div');
            dot.className = `dot ${student.isBunking ? 'bunking' : ''}`;
            dot.title = student.name;
            dot.onclick = () => openModal(student);
            dotsContainer.appendChild(dot);
        });
        
        zoneDiv.appendChild(header);
        zoneDiv.appendChild(dotsContainer);
        mapContainer.appendChild(zoneDiv);
    });
    
    lucide.createIcons();
}

function renderAlerts() {
    const feedContainer = document.getElementById('alert-feed');
    feedContainer.innerHTML = '';
    
    if (alerts.length === 0) {
        feedContainer.innerHTML = '<p style="color: var(--text-muted); text-align: center; padding: 2rem;">No alerts yet.</p>';
        return;
    }
    
    alerts.forEach(alert => {
        const alertDiv = document.createElement('div');
        alertDiv.className = 'alert-item';
        alertDiv.innerHTML = `
            <div class="alert-icon">
                <i data-lucide="alert-triangle"></i>
            </div>
            <div class="alert-content">
                <p>${alert.message}</p>
                <div class="alert-time">${alert.time}</div>
            </div>
        `;
        feedContainer.appendChild(alertDiv);
    });
    
    lucide.createIcons();
}

// --- Modal & Toasts ---
const modal = document.getElementById('student-modal');

function openModal(student) {
    const zoneName = ZONES.find(z => z.id === student.currentZone).name;
    
    document.getElementById('modal-avatar').innerText = student.name.charAt(0);
    document.getElementById('modal-name').innerText = student.name;
    document.getElementById('modal-id').innerText = student.id;
    document.getElementById('modal-class').innerText = student.scheduledClass;
    
    const locationEl = document.getElementById('modal-location');
    locationEl.innerText = zoneName;
    if (student.isBunking) {
        locationEl.classList.add('highlight-location');
    } else {
        locationEl.classList.remove('highlight-location');
    }
    
    const statusEl = document.getElementById('modal-status');
    statusEl.innerText = student.isBunking ? 'Bunking' : 'In Class';
    statusEl.className = `status-badge ${student.isBunking ? 'bunking' : 'in-class'}`;
    
    modal.classList.add('active');
}

document.getElementById('close-modal').onclick = () => {
    modal.classList.remove('active');
};

document.getElementById('btn-send-alert').onclick = () => {
    const name = document.getElementById('modal-name').innerText;
    showToast(`Warning sent to ${name}'s device.`);
    modal.classList.remove('active');
};

function showToast(message) {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `<i data-lucide="check-circle"></i> <span>${message}</span>`;
    
    container.appendChild(toast);
    lucide.createIcons();
    
    setTimeout(() => {
        if(toast.parentElement) {
            toast.remove();
        }
    }, 3300);
}

// Start app
window.onload = initApp;
