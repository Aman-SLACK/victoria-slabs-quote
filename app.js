let itemCount = 0;
let quotes = [];

// Set today's date
document.getElementById('quoteDate').valueAsDate = new Date();

// Load saved quotes from localStorage
function loadSavedQuotes() {
    const saved = localStorage.getItem('victoriaSlabsQuotes');
    quotes = saved ? JSON.parse(saved) : [];
    displaySavedQuotes();
}

// Add new item row
function addItem(description = '', quantity = '', unitPrice = '') {
    itemCount++;
    const container = document.getElementById('itemsContainer');
    const itemRow = document.createElement('div');
    itemRow.className = 'item-row';
    itemRow.id = `item-${itemCount}`;
    
    itemRow.innerHTML = `
        <input type="text" placeholder="Description" class="item-description" value="${description}">
        <input type="number" placeholder="Quantity" class="item-quantity" value="${quantity}" step="0.01" onchange="calculateTotals()">
        <input type="number" placeholder="Unit Price" class="item-price" value="${unitPrice}" step="0.01" onchange="calculateTotals()">
        <div class="item-total">$0.00</div>
        <button class="btn-danger" onclick="removeItem(${itemCount})">Remove</button>
    `;
    
    container.appendChild(itemRow);
    calculateTotals();
}

// Add preset item
function addPresetItem(itemType) {
    addItem(itemType, '', '');
    // Focus on quantity field for quick entry
    const items = document.querySelectorAll('.item-row');
    const lastItem = items[items.length - 1];
    lastItem.querySelector('.item-quantity').focus();
}

// Remove item
function removeItem(id) {
    const item = document.getElementById(`item-${id}`);
    if (item) {
        item.remove();
        calculateTotals();
    }
}

// Calculate totals
function calculateTotals() {
    let subtotal = 0;
    const items = document.querySelectorAll('.item-row');
    
    items.forEach(row => {
        const quantity = parseFloat(row.querySelector('.item-quantity').value) || 0;
        const price = parseFloat(row.querySelector('.item-price').value) || 0;
        const total = quantity * price;
        row.querySelector('.item-total').textContent = '$' + total.toFixed(2);
        subtotal += total;
    });
    
    const gst = subtotal * 0.1;
    const total = subtotal + gst;
    
    document.getElementById('subtotal').textContent = '$' + subtotal.toFixed(2);
    document.getElementById('gst').textContent = '$' + gst.toFixed(2);
    document.getElementById('total').textContent = '$' + total.toFixed(2);
}

// Save quote
function saveQuote() {
    const quoteData = {
        id: Date.now(),
        quoteNumber: document.getElementById('quoteNumber').value || 'Q-' + Math.floor(Math.random() * 10000),
        date: document.getElementById('quoteDate').value,
        validUntil: document.getElementById('validUntil').value,
        clientName: document.getElementById('clientName').value,
        clientPhone: document.getElementById('clientPhone').value,
        clientEmail: document.getElementById('clientEmail').value,
        jobAddress: document.getElementById('jobAddress').value,
        jobDescription: document.getElementById('jobDescription').value,
        notes: document.getElementById('notes').value,
        items: [],
        subtotal: parseFloat(document.getElementById('subtotal').textContent.replace('$', '')),
        gst: parseFloat(document.getElementById('gst').textContent.replace('$', '')),
        total: parseFloat(document.getElementById('total').textContent.replace('$', ''))
    };
    
    // Collect items
    document.querySelectorAll('.item-row').forEach(row => {
        quoteData.items.push({
            description: row.querySelector('.item-description').value,
            quantity: row.querySelector('.item-quantity').value,
            unitPrice: row.querySelector('.item-price').value
        });
    });
    
    if (!quoteData.clientName || quoteData.items.length === 0) {
        alert('Please enter client name and at least one item');
        return;
    }
    
    quotes.push(quoteData);
    localStorage.setItem('victoriaSlabsQuotes', JSON.stringify(quotes));
    displaySavedQuotes();
    alert(`Quote ${quoteData.quoteNumber} saved successfully!`);
}

// Display saved quotes
function displaySavedQuotes() {
    const container = document.getElementById('savedQuotesContainer');
    
    if (quotes.length === 0) {
        container.innerHTML = '<div class="no-data">No saved quotes yet. Create and save your first quote!</div>';
        return;
    }
    
    container.innerHTML = quotes.map(quote => `
        <div class="quote-item">
            <div>
                <strong>${quote.quoteNumber}</strong> - ${quote.clientName}
                <br>
                <small>Date: ${quote.date} | Total: $${quote.total.toFixed(2)}</small>
            </div>
            <div class="quote-item-actions">
                <button class="btn-secondary" onclick="loadQuote(${quote.id})">Load</button>
                <button class="btn-danger" onclick="deleteQuote(${quote.id})">Delete</button>
            </div>
        </div>
    `).join('');
}

// Load saved quote
function loadQuote(id) {
    const quote = quotes.find(q => q.id === id);
    if (!quote) return;
    
    document.getElementById('quoteNumber').value = quote.quoteNumber;
    document.getElementById('quoteDate').value = quote.date;
    document.getElementById('validUntil').value = quote.validUntil;
    document.getElementById('clientName').value = quote.clientName;
    document.getElementById('clientPhone').value = quote.clientPhone;
    document.getElementById('clientEmail').value = quote.clientEmail;
    document.getElementById('jobAddress').value = quote.jobAddress;
    document.getElementById('jobDescription').value = quote.jobDescription;
    document.getElementById('notes').value = quote.notes;
    
    // Clear and reload items
    document.getElementById('itemsContainer').innerHTML = '';
    itemCount = 0;
    
    quote.items.forEach(item => {
        addItem(item.description, item.quantity, item.unitPrice);
    });
    
    calculateTotals();
    window.scrollTo(0, 0);
}

// Delete quote
function deleteQuote(id) {
    if (confirm('Are you sure you want to delete this quote?')) {
        quotes = quotes.filter(q => q.id !== id);
        localStorage.setItem('victoriaSlabsQuotes', JSON.stringify(quotes));
        displaySavedQuotes();
    }
}

// Print quote
function printQuote() {
    const clientName = document.getElementById('clientName').value;
    if (!clientName) {
        alert('Please enter client name before printing');
        return;
    }
    window.print();
}

// Download as CSV
function downloadCSV() {
    const clientName = document.getElementById('clientName').value;
    if (!clientName) {
        alert('Please enter client name');
        return;
    }
    
    let csv = 'Victoria Slabs - Quote\n';
    csv += `Quote #,${document.getElementById('quoteNumber').value}\n`;
    csv += `Date,${document.getElementById('quoteDate').value}\n`;
    csv += `Client,${clientName}\n`;
    csv += `Phone,${document.getElementById('clientPhone').value}\n`;
    csv += `Address,${document.getElementById('jobAddress').value}\n`;
    csv += '\n\nItems\n';
    csv += 'Description,Quantity,Unit Price,Total\n';
    
    document.querySelectorAll('.item-row').forEach(row => {
        const desc = row.querySelector('.item-description').value;
        const qty = row.querySelector('.item-quantity').value;
        const price = row.querySelector('.item-price').value;
        const total = (qty * price).toFixed(2);
        csv += `"${desc}",${qty},${price},${total}\n`;
    });
    
    csv += '\n\nTotals\n';
    csv += `Subtotal,${document.getElementById('subtotal').textContent}\n`;
    csv += `GST (10%),${document.getElementById('gst').textContent}\n`;
    csv += `TOTAL,${document.getElementById('total').textContent}\n`;
    
    const element = document.createElement('a');
    element.setAttribute('href', 'data:text/csv;charset=utf-8,' + encodeURIComponent(csv));
    element.setAttribute('download', `quote-${document.getElementById('quoteNumber').value}.csv`);
    element.style.display = 'none';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
}

// Clear form
function clearForm() {
    if (confirm('Clear all data? This cannot be undone.')) {
        document.getElementById('quoteNumber').value = '';
        document.getElementById('quoteDate').valueAsDate = new Date();
        document.getElementById('validUntil').value = '';
        document.getElementById('clientName').value = '';
        document.getElementById('clientPhone').value = '';
        document.getElementById('clientEmail').value = '';
        document.getElementById('jobAddress').value = '';
        document.getElementById('jobDescription').value = '';
        document.getElementById('notes').value = '';
        document.getElementById('itemsContainer').innerHTML = '';
        itemCount = 0;
        calculateTotals();
    }
}

// Initialize
loadSavedQuotes();
addItem();
calculateTotals();