// LogiConnect - Data Manager
// Handles all localStorage operations for trucks, loads, bookings, etc.

// Initialize Data Structure
function initializeData() {
    // Initialize trucks if not exists
    if (!localStorage.getItem('trucks')) {
        localStorage.setItem('trucks', JSON.stringify([]));
    }
    
    // Initialize loads if not exists
    if (!localStorage.getItem('loads')) {
        localStorage.setItem('loads', JSON.stringify([]));
    }
    
    // Initialize bookings if not exists
    if (!localStorage.getItem('bookings')) {
        localStorage.setItem('bookings', JSON.stringify([]));
    }
    
    // Initialize reviews if not exists
    if (!localStorage.getItem('reviews')) {
        localStorage.setItem('reviews', JSON.stringify([]));
    }
}

// Initialize on load
initializeData();

// ===== TRUCK MANAGEMENT =====

// Get all trucks
function getAllTrucks() {
    return JSON.parse(localStorage.getItem('trucks') || '[]');
}

// Get trucks by driver ID
function getTrucksByDriver(driverId) {
    const trucks = getAllTrucks();
    return trucks.filter(truck => truck.driverId === driverId);
}

// Get truck by ID
function getTruckById(truckId) {
    const trucks = getAllTrucks();
    return trucks.find(truck => truck.id === truckId);
}

// Add new truck
function addTruck(truckData) {
    const trucks = getAllTrucks();
    const newTruck = {
        id: `truck-${Date.now()}`,
        ...truckData,
        createdAt: new Date().toISOString(),
        status: 'active'
    };
    trucks.push(newTruck);
    localStorage.setItem('trucks', JSON.stringify(trucks));
    return newTruck;
}

// Update truck
function updateTruck(truckId, updates) {
    const trucks = getAllTrucks();
    const index = trucks.findIndex(truck => truck.id === truckId);
    if (index !== -1) {
        trucks[index] = { ...trucks[index], ...updates, updatedAt: new Date().toISOString() };
        localStorage.setItem('trucks', JSON.stringify(trucks));
        return trucks[index];
    }
    return null;
}

// Delete truck
function deleteTruck(truckId) {
    const trucks = getAllTrucks();
    const filtered = trucks.filter(truck => truck.id !== truckId);
    localStorage.setItem('trucks', JSON.stringify(filtered));
    return filtered.length < trucks.length;
}

// ===== LOAD MANAGEMENT =====

// Get all loads
function getAllLoads() {
    return JSON.parse(localStorage.getItem('loads') || '[]');
}

// Get loads by shipper ID
function getLoadsByShipper(shipperId) {
    const loads = getAllLoads();
    return loads.filter(load => load.shipperId === shipperId);
}

// Get load by ID
function getLoadById(loadId) {
    const loads = getAllLoads();
    return loads.find(load => load.id === loadId);
}

// Add new load
function addLoad(loadData) {
    const loads = getAllLoads();
    const newLoad = {
        id: `load-${Date.now()}`,
        ...loadData,
        createdAt: new Date().toISOString(),
        status: 'pending'
    };
    loads.push(newLoad);
    localStorage.setItem('loads', JSON.stringify(loads));
    return newLoad;
}

// Update load
function updateLoad(loadId, updates) {
    const loads = getAllLoads();
    const index = loads.findIndex(load => load.id === loadId);
    if (index !== -1) {
        loads[index] = { ...loads[index], ...updates, updatedAt: new Date().toISOString() };
        localStorage.setItem('loads', JSON.stringify(loads));
        return loads[index];
    }
    return null;
}

// Delete load
function deleteLoad(loadId) {
    const loads = getAllLoads();
    const filtered = loads.filter(load => load.id !== loadId);
    localStorage.setItem('loads', JSON.stringify(filtered));
    return filtered.length < loads.length;
}

// ===== BOOKING MANAGEMENT =====

// Get all bookings
function getAllBookings() {
    return JSON.parse(localStorage.getItem('bookings') || '[]');
}

// Get bookings by user ID (shipper or driver)
function getBookingsByUser(userId) {
    const bookings = getAllBookings();
    return bookings.filter(booking => 
        booking.shipperId === userId || booking.driverId === userId
    );
}

// Get booking by ID
function getBookingById(bookingId) {
    const bookings = getAllBookings();
    return bookings.find(booking => booking.id === bookingId);
}

// Create booking
function createBooking(bookingData) {
    const bookings = getAllBookings();
    const newBooking = {
        id: `booking-${Date.now()}`,
        ...bookingData,
        createdAt: new Date().toISOString(),
        status: 'pending'
    };
    bookings.push(newBooking);
    localStorage.setItem('bookings', JSON.stringify(bookings));
    return newBooking;
}

// Update booking
function updateBooking(bookingId, updates) {
    const bookings = getAllBookings();
    const index = bookings.findIndex(booking => booking.id === bookingId);
    if (index !== -1) {
        bookings[index] = { ...bookings[index], ...updates, updatedAt: new Date().toISOString() };
        localStorage.setItem('bookings', JSON.stringify(bookings));
        return bookings[index];
    }
    return null;
}

// Accept booking
function acceptBooking(bookingId) {
    return updateBooking(bookingId, { status: 'confirmed' });
}

// Decline booking
function declineBooking(bookingId) {
    return updateBooking(bookingId, { status: 'declined' });
}

// Complete booking
function completeBooking(bookingId) {
    return updateBooking(bookingId, { status: 'completed', completedAt: new Date().toISOString() });
}

// ===== REVIEW MANAGEMENT =====

// Get all reviews
function getAllReviews() {
    return JSON.parse(localStorage.getItem('reviews') || '[]');
}

// Get reviews for a user
function getReviewsForUser(userId) {
    const reviews = getAllReviews();
    return reviews.filter(review => review.reviewedUserId === userId);
}

// Add review
function addReview(reviewData) {
    const reviews = getAllReviews();
    const newReview = {
        id: `review-${Date.now()}`,
        ...reviewData,
        createdAt: new Date().toISOString()
    };
    reviews.push(newReview);
    localStorage.setItem('reviews', JSON.stringify(reviews));
    
    // Update user rating
    updateUserRating(reviewData.reviewedUserId);
    
    return newReview;
}

// Update user rating based on reviews
function updateUserRating(userId) {
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const reviews = getReviewsForUser(userId);
    
    if (reviews.length > 0) {
        const totalRating = reviews.reduce((sum, review) => sum + review.rating, 0);
        const averageRating = (totalRating / reviews.length).toFixed(1);
        
        const userIndex = users.findIndex(u => u.id === userId);
        if (userIndex !== -1) {
            users[userIndex].rating = parseFloat(averageRating);
            localStorage.setItem('users', JSON.stringify(users));
        }
    }
}

// ===== STATISTICS & ANALYTICS =====

// Get dashboard stats for shipper
function getShipperStats(shipperId) {
    const loads = getLoadsByShipper(shipperId);
    const bookings = getBookingsByUser(shipperId);
    
    const totalLoads = loads.length;
    const activeBookings = bookings.filter(b => b.status === 'confirmed').length;
    const completedBookings = bookings.filter(b => b.status === 'completed').length;
    const totalSpent = bookings
        .filter(b => b.status === 'completed')
        .reduce((sum, b) => sum + (b.price || 0), 0);
    
    return {
        totalLoads,
        activeBookings,
        completedBookings,
        totalSpent
    };
}

// Get dashboard stats for driver
function getDriverStats(driverId) {
    const trucks = getTrucksByDriver(driverId);
    const bookings = getBookingsByUser(driverId);
    
    const activeTrucks = trucks.filter(t => t.status === 'active').length;
    const completedTrips = bookings.filter(b => b.status === 'completed').length;
    const totalEarned = bookings
        .filter(b => b.status === 'completed')
        .reduce((sum, b) => sum + (b.price || 0), 0);
    
    // Calculate utilization (simplified)
    const utilizationRate = trucks.length > 0 ? 
        Math.min(100, (completedTrips / trucks.length) * 10) : 0;
    
    return {
        activeTrucks,
        totalTrucks: trucks.length,
        completedTrips,
        totalEarned,
        utilizationRate: utilizationRate.toFixed(0)
    };
}

// Get admin platform stats
function getAdminStats() {
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const trucks = getAllTrucks();
    const loads = getAllLoads();
    const bookings = getAllBookings();
    
    return {
        totalUsers: users.length,
        shippers: users.filter(u => u.role === 'shipper').length,
        drivers: users.filter(u => u.role === 'driver').length,
        admins: users.filter(u => u.role === 'admin').length,
        totalTrucks: trucks.length,
        activeTrucks: trucks.filter(t => t.status === 'active').length,
        totalLoads: loads.length,
        activeLoads: loads.filter(l => l.status === 'active').length,
        totalBookings: bookings.length,
        confirmedBookings: bookings.filter(b => b.status === 'confirmed').length,
        completedBookings: bookings.filter(b => b.status === 'completed').length
    };
}

// ===== UTILITY FUNCTIONS =====

// Clear all data (for testing)
function clearAllData() {
    if (confirm('Are you sure you want to clear all data? This cannot be undone.')) {
        localStorage.removeItem('trucks');
        localStorage.removeItem('loads');
        localStorage.removeItem('bookings');
        localStorage.removeItem('reviews');
        initializeData();
        return true;
    }
    return false;
}

// Export data as JSON
function exportData() {
    const data = {
        trucks: getAllTrucks(),
        loads: getAllLoads(),
        bookings: getAllBookings(),
        reviews: getAllReviews(),
        exportedAt: new Date().toISOString()
    };
    
    const dataStr = JSON.stringify(data, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = `logiconnect-data-${Date.now()}.json`;
    link.click();
}

// Import data from JSON
function importData(jsonData) {
    try {
        const data = typeof jsonData === 'string' ? JSON.parse(jsonData) : jsonData;
        
        if (data.trucks) localStorage.setItem('trucks', JSON.stringify(data.trucks));
        if (data.loads) localStorage.setItem('loads', JSON.stringify(data.loads));
        if (data.bookings) localStorage.setItem('bookings', JSON.stringify(data.bookings));
        if (data.reviews) localStorage.setItem('reviews', JSON.stringify(data.reviews));
        
        return true;
    } catch (error) {
        console.error('Import failed:', error);
        return false;
    }
}

// Make functions globally available
if (typeof window !== 'undefined') {
    window.dataManager = {
        // Trucks
        getAllTrucks,
        getTrucksByDriver,
        getTruckById,
        addTruck,
        updateTruck,
        deleteTruck,
        
        // Loads
        getAllLoads,
        getLoadsByShipper,
        getLoadById,
        addLoad,
        updateLoad,
        deleteLoad,
        
        // Bookings
        getAllBookings,
        getBookingsByUser,
        getBookingById,
        createBooking,
        updateBooking,
        acceptBooking,
        declineBooking,
        completeBooking,
        
        // Reviews
        getAllReviews,
        getReviewsForUser,
        addReview,
        
        // Stats
        getShipperStats,
        getDriverStats,
        getAdminStats,
        
        // Utilities
        clearAllData,
        exportData,
        importData
    };
}