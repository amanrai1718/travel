import { db } from './firebase-config.js';
import { collection, query, getDocs } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js';

let map;
let markers = [];
let allIssues = [];
let infoWindow;

const categoryColors = {
    'roads': '#FF6B6B',
    'water': '#4ECDC4',
    'electricity': '#FFD93D',
    'garbage': '#95E1D3',
    'safety': '#F38181',
    'parks': '#6BCB77',
    'other': '#A8A8A8'
};

window.initMap = async function() {
    const defaultCenter = { lat: 40.7128, lng: -74.0060 };
    
    map = new google.maps.Map(document.getElementById('map'), {
        zoom: 12,
        center: defaultCenter,
        styles: getMapStyles()
    });
    
    infoWindow = new google.maps.InfoWindow();
    
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const pos = {
                    lat: position.coords.latitude,
                    lng: position.coords.longitude
                };
                map.setCenter(pos);
            },
            () => {
                console.log('Using default location');
            }
        );
    }
    
    await loadIssues();
    setupFilters();
    updateLegend();
};

async function loadIssues() {
    try {
        const q = query(collection(db, 'issues'));
        const snapshot = await getDocs(q);
        
        allIssues = [];
        snapshot.forEach((doc) => {
            allIssues.push({ id: doc.id, ...doc.data() });
        });
        
        displayMarkers(allIssues);
        updateStats();
    } catch (error) {
        console.error('Error loading issues:', error);
    }
}

function displayMarkers(issues) {
    markers.forEach(marker => marker.setMap(null));
    markers = [];
    
    issues.forEach(issue => {
        if (issue.latitude && issue.longitude) {
            const marker = new google.maps.Marker({
                position: { lat: issue.latitude, lng: issue.longitude },
                map: map,
                title: issue.title,
                icon: {
                    path: google.maps.SymbolPath.CIRCLE,
                    fillColor: categoryColors[issue.category] || '#A8A8A8',
                    fillOpacity: 0.8,
                    strokeColor: '#ffffff',
                    strokeWeight: 2,
                    scale: 10
                }
            });
            
            marker.addListener('click', () => {
                showIssueInfo(issue, marker);
            });
            
            markers.push(marker);
        }
    });
}

function showIssueInfo(issue, marker) {
    const content = `
        <div class="info-window">
            <div class="info-window-header">
                <div class="info-window-title">${issue.title}</div>
                <div class="info-window-meta">
                    <span class="status-badge status-${issue.status}">
                        ${getStatusIcon(issue.status)} ${formatStatus(issue.status)}
                    </span>
                    <span class="report-category">
                        ${getCategoryIcon(issue.category)} ${formatCategory(issue.category)}
                    </span>
                </div>
            </div>
            <div class="info-window-body">
                <div class="info-window-description">${truncateText(issue.description, 150)}</div>
                ${issue.photoURL ? `<img src="${issue.photoURL}" alt="Issue photo" style="width: 100%; border-radius: 0.5rem; margin-top: 0.5rem;">` : ''}
                <div class="info-window-location">📍 ${issue.location || 'Location not specified'}</div>
            </div>
            <div class="info-window-footer">
                <button class="info-window-btn" onclick="openIssueModal('${issue.id}')">
                    View Full Details →
                </button>
            </div>
        </div>
    `;
    
    infoWindow.setContent(content);
    infoWindow.open(map, marker);
}

window.openIssueModal = function(issueId) {
    const issue = allIssues.find(i => i.id === issueId);
    if (!issue) return;
    
    const modal = document.getElementById('issueModal');
    const modalBody = document.getElementById('modalBody');
    
    modalBody.innerHTML = `
        <div class="issue-detail">
            <h4>Title</h4>
            <p>${issue.title}</p>
        </div>
        <div class="issue-detail">
            <h4>Description</h4>
            <p>${issue.description}</p>
        </div>
        <div class="issue-detail">
            <h4>Category</h4>
            <p>${getCategoryIcon(issue.category)} ${formatCategory(issue.category)}</p>
        </div>
        <div class="issue-detail">
            <h4>Status</h4>
            <p><span class="status-badge status-${issue.status}">${getStatusIcon(issue.status)} ${formatStatus(issue.status)}</span></p>
        </div>
        <div class="issue-detail">
            <h4>Priority</h4>
            <p>${formatPriority(issue.priority)}</p>
        </div>
        <div class="issue-detail">
            <h4>Location</h4>
            <p>📍 ${issue.location || 'Not specified'}</p>
        </div>
        ${issue.aiSummary ? `
        <div class="issue-detail">
            <h4>AI Summary</h4>
            <p>${issue.aiSummary}</p>
        </div>
        ` : ''}
        ${issue.photoURL ? `
        <div class="issue-detail">
            <h4>Photo</h4>
            <img src="${issue.photoURL}" alt="Issue photo" class="issue-image">
        </div>
        ` : ''}
        <div class="issue-detail">
            <h4>Submitted</h4>
            <p>${formatDate(issue.createdAt)}</p>
        </div>
        ${issue.adminRemarks ? `
        <div class="issue-detail">
            <h4>Admin Remarks</h4>
            <p>${issue.adminRemarks}</p>
        </div>
        ` : ''}
    `;
    
    modal.classList.add('active');
};

window.closeIssueModal = function() {
    document.getElementById('issueModal').classList.remove('active');
};

function setupFilters() {
    const filterToggleBtn = document.getElementById('filterToggleBtn');
    const sidebar = document.getElementById('mapSidebar');
    const sidebarClose = document.getElementById('sidebarClose');
    
    if (filterToggleBtn) {
        filterToggleBtn.addEventListener('click', () => {
            sidebar.classList.toggle('active');
        });
    }
    
    if (sidebarClose) {
        sidebarClose.addEventListener('click', () => {
            sidebar.classList.remove('active');
        });
    }
    
    const filterAll = document.getElementById('filterAll');
    if (filterAll) {
        filterAll.addEventListener('change', (e) => {
            const categoryCheckboxes = document.querySelectorAll('input[data-filter="category"]:not(#filterAll)');
            categoryCheckboxes.forEach(cb => {
                cb.checked = e.target.checked;
            });
        });
    }
    
    document.getElementById('applyFilters').addEventListener('click', applyFilters);
    document.getElementById('resetFilters').addEventListener('click', resetFilters);
    
    const distanceRange = document.getElementById('distanceRange');
    const distanceValue = document.getElementById('distanceValue');
    
    distanceRange.addEventListener('input', () => {
        distanceValue.textContent = distanceRange.value;
    });
    
    const legendToggle = document.getElementById('legendToggle');
    const legendContent = document.getElementById('legendContent');
    
    legendToggle.addEventListener('click', () => {
        legendContent.style.display = legendContent.style.display === 'none' ? 'block' : 'none';
    });
}

function applyFilters() {
    const selectedCategories = [];
    const categoryCheckboxes = document.querySelectorAll('input[data-filter="category"]:not(#filterAll):checked');
    categoryCheckboxes.forEach(cb => selectedCategories.push(cb.value));
    
    const selectedStatuses = [];
    const statusCheckboxes = document.querySelectorAll('input[data-filter="status"]:checked');
    statusCheckboxes.forEach(cb => selectedStatuses.push(cb.value));
    
    let filteredIssues = allIssues.filter(issue => {
        const categoryMatch = selectedCategories.length === 0 || selectedCategories.includes(issue.category);
        const statusMatch = selectedStatuses.length === 0 || selectedStatuses.includes(issue.status);
        return categoryMatch && statusMatch;
    });
    
    displayMarkers(filteredIssues);
    updateStats(filteredIssues.length);
    
    if (window.innerWidth <= 1024) {
        document.getElementById('mapSidebar').classList.remove('active');
    }
}

function resetFilters() {
    document.querySelectorAll('input[data-filter="category"]').forEach(cb => {
        if (cb.id === 'filterAll') {
            cb.checked = true;
        } else {
            cb.checked = false;
        }
    });
    
    document.querySelectorAll('input[data-filter="status"]').forEach(cb => {
        cb.checked = true;
    });
    
    document.getElementById('distanceRange').value = 10;
    document.getElementById('distanceValue').textContent = '10';
    
    displayMarkers(allIssues);
    updateStats();
}

function updateStats(visibleCount) {
    const visible = visibleCount !== undefined ? visibleCount : allIssues.length;
    document.getElementById('visibleCount').textContent = visible;
    document.getElementById('viewCount').textContent = visible;
}

function updateLegend() {
    const legendContent = document.getElementById('legendContent');
    legendContent.style.display = 'block';
}

function getMapStyles() {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    
    if (isDark) {
        return [
            { elementType: 'geometry', stylers: [{ color: '#242f3e' }] },
            { elementType: 'labels.text.stroke', stylers: [{ color: '#242f3e' }] },
            { elementType: 'labels.text.fill', stylers: [{ color: '#746855' }] },
            {
                featureType: 'administrative.locality',
                elementType: 'labels.text.fill',
                stylers: [{ color: '#d59563' }]
            },
            {
                featureType: 'poi',
                elementType: 'labels.text.fill',
                stylers: [{ color: '#d59563' }]
            },
            {
                featureType: 'road',
                elementType: 'geometry',
                stylers: [{ color: '#38414e' }]
            },
            {
                featureType: 'road',
                elementType: 'geometry.stroke',
                stylers: [{ color: '#212a37' }]
            },
            {
                featureType: 'road',
                elementType: 'labels.text.fill',
                stylers: [{ color: '#9ca5b3' }]
            },
            {
                featureType: 'water',
                elementType: 'geometry',
                stylers: [{ color: '#17263c' }]
            }
        ];
    }
    
    return [];
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString();
}

function formatStatus(status) {
    const statusMap = {
        'pending': 'Pending',
        'in-progress': 'In Progress',
        'resolved': 'Resolved'
    };
    return statusMap[status] || status;
}

function getStatusIcon(status) {
    const iconMap = {
        'pending': '⏳',
        'in-progress': '🔄',
        'resolved': '✅'
    };
    return iconMap[status] || '📋';
}

function formatCategory(category) {
    const categoryMap = {
        'roads': 'Roads & Infrastructure',
        'water': 'Water Supply',
        'electricity': 'Electricity',
        'garbage': 'Waste Management',
        'safety': 'Public Safety',
        'parks': 'Parks & Recreation',
        'other': 'Other'
    };
    return categoryMap[category] || category;
}

function getCategoryIcon(category) {
    const iconMap = {
        'roads': '🛣️',
        'water': '💧',
        'electricity': '⚡',
        'garbage': '🗑️',
        'safety': '🚨',
        'parks': '🌳',
        'other': '📌'
    };
    return iconMap[category] || '📌';
}

function formatPriority(priority) {
    const priorityMap = {
        'low': '🟢 Low',
        'medium': '🟡 Medium',
        'high': '🟠 High',
        'critical': '🔴 Critical'
    };
    return priorityMap[priority] || priority;
}

function truncateText(text, maxLength) {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
}
