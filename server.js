const express = require('express');
const app = express();
const PORT = 3000;

// Middleware to parse form data and serve static assets
app.use(express.urlencoded({ extended: true }));

// Mock database for Stored XSS
let tickets = [
    { id: 1, event: "Rock Concert", notes: "Row A seats" },
    { id: 2, event: "Tech Conference", notes: "Bring your laptop" }
];

// Main Dashboard HTML
app.get('/', (req, res) => {
    // 1. REFLECTED XSS: Directly reflecting the 'search' parameter without sanitization
    const search = req.query.search || '';
    
    // 2. STORED XSS: Rendering user notes directly without escaping HTML tags
    let ticketRows = '';
    tickets.forEach(t => {
        ticketRows += `
            <tr>
                <td>${t.id}</td>
                <td>${t.event}</td>
                <td>${t.notes}</td> 
            </tr>
        `;
    });

    res.send(`
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <title>GlobeTicket - XSS Lab</title>
            <style>
                body { font-family: Arial, sans-serif; margin: 40px; background: #f4f4f9; color: #333; }
                .container { max-width: 800px; background: white; padding: 20px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
                h1, h2 { color: #0284c7; }
                input[type="text"], textarea { width: 100%; padding: 8px; margin: 8px 0; box-sizing: border-box; }
                button { background: #0284c7; color: white; padding: 10px 15px; border: none; border-radius: 4px; cursor: pointer; }
                table { width: 100%; border-collapse: collapse; margin-top: 15px; }
                th, td { border: 1px solid #ddd; padding: 10px; text-align: left; }
                th { background-color: #f2f2f2; }
                .box { border: 1px solid #e2e8f0; padding: 15px; border-radius: 4px; margin-bottom: 20px; background: #f8fafc; }
            </style>
        </head>
        <body>
            <div class="container">
                <h1>🎟️ GlobeTicket Admin Dashboard</h1>
                <p>Welcome to the ticketing panel. Use this environment to test your XSS payloads.</p>

                <!-- Reflected XSS Section -->
                <div class="box">
                    <h2>1. Reflected XSS</h2>
                    <form action="/" method="GET">
                        <label>Search Ticket Database:</label>
                        <input type="text" name="search" placeholder="Type event name...">
                        <button type="submit">Search</button>
                    </form>
                    ${search ? `<p>Search results for: <strong>${search}</strong> (0 matches found)</p>` : ''}
                </div>

                <!-- Stored XSS Section -->
                <div class="box">
                    <h2>2. Stored XSS</h2>
                    <form action="/add-ticket" method="POST">
                        <label>Event Name:</label>
                        <input type="text" name="event" required>
                        <label>Admin Internal Notes (Vulnerable Field):</label>
                        <textarea name="notes" rows="3" required></textarea>
                        <button type="submit">Save Ticket</button>
                    </form>
                    
                    <h3>Current Tickets</h3>
                    <table>
                        <tr><th>ID</th><th>Event</th><th>Notes</th></tr>
                        ${ticketRows}
                    </table>
                </div>

                <!-- DOM-based XSS Section -->
                <div class="box">
                    <h2>3. DOM-based XSS</h2>
                    <p>Enter your promo voucher configuration below:</p>
                    <input type="text" id="voucherInput" placeholder="e.g., PROMO2026">
                    <button onclick="applyVoucher()">Activate Voucher</button>
                    <p id="voucherDisplay"></p>
                </div>
            </div>

            <!-- DOM XSS Script -->
            <script>
                function applyVoucher() {
                    const input = document.getElementById('voucherInput').value;
                    // DOM VULNERABILITY: Writing raw user input straight into innerHTML
                    document.getElementById('voucherDisplay').innerHTML = "Active Voucher: " + input;
                }
            </script>
        </body>
        </html>
    `);
});

// Post route to handle ticket generation (Stores the XSS)
app.post('/add-ticket', (req, res) => {
    const newId = tickets.length + 1;
    tickets.push({
        id: newId,
        event: req.body.event,
        notes: req.body.notes
    });
    res.redirect('/');
});

app.listen(PORT, () => {
    console.log(`🚀 GlobeTicket Lab running at http://localhost:${PORT}`);
});
