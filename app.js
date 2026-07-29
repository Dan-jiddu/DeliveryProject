
// --- SIMULATED IN-MEMORY DATABASE ---
let state = {
    pricing: { base: 500, perKm: 100, commission: 0.20 },
    orders: [],
    riderWallet: 0,
    platformRevenue: 0
};

// --- INTERFACE NAVIGATION ---
function switchRole(role) {
    document.querySelectorAll('.view-panel').forEach(el => el.classList.remove('active'));
    document.querySelectorAll('.nav-btn').forEach(el => el.classList.remove('active'));
    
    document.getElementById(`${role}-view`).classList.add('active');
    event.target.classList.add('active');
    
    renderAllViews();
}

// --- CALCULATE PRICE ---
function calculateFee() {
    const dist = parseFloat(document.getElementById('distance').value) || 0;
    const fee = state.pricing.base + (dist * state.pricing.perKm);
    document.getElementById('estimatedFee').innerText = `₦${fee.toLocaleString('en-US', {minimumFractionDigits: 2})}`;
    return fee;
}

// --- CUSTOMER: CREATE ORDER ---
function createOrder(e) {
    e.preventDefault();
    const fee = calculateFee();
    const pin = Math.floor(1000 + Math.random() * 9000).toString(); // 4-digit confirmation PIN

    const newOrder = {
        id: 'ORD-' + Math.floor(1000 + Math.random() * 9000),
        pickup: document.getElementById('pickup').value,
        dropoff: document.getElementById('dropoff').value,
        details: document.getElementById('details').value || 'Standard Package',
        fee: fee,
        riderPayout: fee * (1 - state.pricing.commission),
        commission: fee * state.pricing.commission,
        pin: pin,
        status: 'pending',
        riderId: null
    };

    state.orders.unshift(newOrder);
    document.getElementById('orderForm').reset();
    calculateFee();
    renderAllViews();
    alert(`Order Placed! Your confirmation code is: ${pin}`);
}

// --- RIDER: ACCEPT ORDER ---
function acceptJob(orderId) {
    const order = state.orders.find(o => o.id === orderId);
    if (order) {
        order.status = 'accepted';
        order.riderId = 'Rider #101';
        renderAllViews();
    }
}

// --- RIDER: COMPLETE ORDER WITH 4-DIGIT PIN ---
function completeJob(orderId) {
    const order = state.orders.find(o => o.id === orderId);
    const inputPin = prompt(`Ask customer for their 4-digit PIN to confirm delivery:`);

    if (inputPin === order.pin) {
        order.status = 'delivered';
        state.riderWallet += order.riderPayout;
        state.platformRevenue += order.commission;
        alert("Success! PIN verified. Funds added to wallet.");
        renderAllViews();
    } else {
        alert("Incorrect PIN! Delivery cannot be confirmed.");
    }
}

// --- RENDER ALL THREE INTERFACES DYNAMICALLY ---
function renderAllViews() {
    // 1. Render Customer View
    const custContainer = document.getElementById('customerOrderTracker');
    custContainer.innerHTML = state.orders.length === 0 ? '<p class="muted">No orders placed yet.</p>' : '';
    state.orders.forEach(o => {
        custContainer.innerHTML += `
            <div class="card">
                <div style="display:flex; justify-content:space-between;">
                    <strong>${o.id}</strong>
                    <span class="badge ${o.status}">${o.status}</span>
                </div>
                <p style="margin:5px 0; font-size:0.9rem;">📍 <b>From:</b> ${o.pickup} | 🏁 <b>To:</b> ${o.dropoff}</p>
                <div style="display:flex; justify-content:space-between; align-items:center; margin-top:8px;">
                    <small>Fee: ₦${o.fee.toLocaleString()}</small>
                    <span style="background:#f1f5f9; padding:2px 6px; border-radius:4px; font-size:0.8rem;">PIN: <b>${o.pin}</b></span>
                </div>
            </div>
        `;
    });

    // 2. Render Rider View
    document.getElementById('riderEarnings').innerText = `₦${state.riderWallet.toLocaleString('en-US', {minimumFractionDigits:2})}`;
    
    const feedContainer = document.getElementById('riderJobFeed');
    const availableJobs = state.orders.filter(o => o.status === 'pending');
    feedContainer.innerHTML = availableJobs.length === 0 ? '<p class="muted">No new jobs nearby.</p>' : '';
    
    availableJobs.forEach(o => {
        feedContainer.innerHTML += `
            <div class="card">
                <strong>${o.pickup} &rarr; ${o.dropoff}</strong>
                <p style="margin:5px 0;">Item: ${o.details}</p>
                <div style="display:flex; justify-content:space-between; align-items:center; margin-top:8px;">
                    <strong style="color:var(--success)">Payout: ₦${o.riderPayout.toLocaleString()}</strong>
                    <button class="btn primary" style="width:auto; padding:6px 12px;" onclick="acceptJob('${o.id}')">Accept Job</button>
                </div>
            </div>
        `;
    });

    const activeJobContainer = document.getElementById('activeRiderJob');
    const myJob = state.orders.find(o => o.status === 'accepted');
    if (myJob) {
        activeJobContainer.innerHTML = `
            <div class="card" style="border-left: 4px solid var(--primary);">
                <strong>Active: ${myJob.id}</strong>
                <p style="margin:5px 0;">📍 <b>Pickup:</b> ${myJob.pickup}</p>
                <p style="margin:5px 0;">🏁 <b>Drop-off:</b> ${myJob.dropoff}</p>
                <button class="btn success" style="margin-top:10px;" onclick="completeJob('${myJob.id}')">Arrived & Confirm PIN</button>
            </div>
        `;
    } else {
        activeJobContainer.innerHTML = `<p class="muted">No active order currently accepted.</p>`;
    }

    // 3. Render Admin View
    document.getElementById('adminTotalOrders').innerText = state.orders.length;
    document.getElementById('adminRevenue').innerText = `₦${state.platformRevenue.toLocaleString('en-US', {minimumFractionDigits:2})}`;
    
    const adminContainer = document.getElementById('adminOrderTable');
    adminContainer.innerHTML = state.orders.length === 0 ? '<p class="muted">No platform activity yet.</p>' : '';
    state.orders.forEach(o => {
        adminContainer.innerHTML += `
            <div class="card" style="font-size:0.85rem;">
                <b>${o.id}</b> | Status: <span class="badge ${o.status}">${o.status}</span><br>
                Total: ₦${o.fee.toLocaleString()} (Commission: ₦${o.commission.toLocaleString()} | Rider: ₦${o.riderPayout.toLocaleString()})
            </div>
        `;
    });
}

// Initial Call
calculateFee();

