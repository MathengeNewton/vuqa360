const { PrismaClient } = require('@prisma/client');
const { DateTime } = require('luxon');
const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');

const prisma = new PrismaClient();

// --- Helper Functions ---
function formatDate(isoDate) {
    if (!isoDate) return 'N/A';
    return DateTime.fromJSDate(isoDate).toFormat('dd/MM/yyyy');
}

function formatNumber(num) {
    const number = num || 0;
    return number.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

function formatCurrency(num) {
    return `Ksh ${formatNumber(num)}`;
}


/**
 * Generates an aggregated PDF invoice from an HTML template.
 * @param {string} invoiceId - The ID of the invoice to generate.
 * @returns {Promise<Buffer>} - A buffer containing the generated PDF file.
 */
async function generateInvoicePDF(invoiceId) {
    // 1. Fetch all data related to this invoice
    const invoice = await prisma.invoice.findUnique({
        where: { id: invoiceId },
        include: {
            agency: true,
            trips: {
                orderBy: { route_id: 'asc' },
                include: {
                    route: true,
                    dispatch: {
                        select: {
                            total_trip_cost: true
                        }
                    }
                }
            }
        }
    });

    if (!invoice) {
        throw new Error('Invoice not found');
    }

    // 2. Aggregate costs by route (as requested)
    const routeTotals = new Map();
    for (const trip of invoice.trips) {
        const routeName = `${trip.route.route_code}: ${trip.route.start_point} - ${trip.route.end_point}`;
        const tripTotal = trip.dispatch.reduce((sum, d) => sum + (d.total_trip_cost || 0), 0);
        
        const currentTotal = routeTotals.get(routeName) || 0;
        routeTotals.set(routeName, currentTotal + tripTotal);
    }

    // 3. Generate HTML table rows from aggregated data
    let itemRows = '';
    for (const [routeName, total] of routeTotals.entries()) {
        itemRows += `
            <tr>
                <td class="description">${routeName}</td>
                <td></td>
                <td></td>
                <td class="amount">${formatNumber(total)}</td>
            </tr>
        `;
    }

    // 4. Load logo and HTML template
    let logoSrc = '';
    try {
        // ASSUMPTION: You have a logo at 'src/assets/logo.jpg'
        // You can change this path if needed.
        const logoPath = path.join(__dirname, '../assets/logo.jpg');
        const logoBuffer = fs.readFileSync(logoPath);
        logoSrc = `data:image/jpeg;base64,${logoBuffer.toString('base64')}`;
    } catch (err) {
        console.warn("[PDF Service] Could not load logo file. Using placeholder.");
    }
    
    // Get the HTML template (pasted from your prompt)
    const htmlTemplate = getHtmlTemplate();

    // 5. Inject data into the HTML template
    const populatedHtml = htmlTemplate
        // Header
        .replace("{{logoSrc}}", logoSrc)
        .replace("{{invoiceNumber}}", invoice.invoiceNumber || 'N/A')
        .replace("{{taxDate}}", formatDate(invoice.issuedAt))
        // Bill To
        .replace("{{agencyName}}", invoice.agency?.name || 'N/A')
        // Main Content (the aggregated rows)
        .replace("{{mainDescription}}", `STAFF TRANSPORT FOR THE MONTH OF ${DateTime.fromJSDate(invoice.periodStart).toFormat('MMMM yyyy').toUpperCase()}`)
        .replace("{{itemRows}}", itemRows)
        // Totals
        .replace("{{subtotal}}", formatCurrency(invoice.amount))
        .replace("{{totalAmount}}", formatCurrency(invoice.amount));
        // Note: The template has hardcoded VAT/Tax as 0.00, so we leave it.

    // 6. Generate PDF with Puppeteer
    let pdfBuffer;
    let browser;
    try {
        browser = await puppeteer.launch({
            headless: true,
            args: ['--no-sandbox', '--disable-setuid-sandbox'] // Required for running in Linux/Docker
        });
        const page = await browser.newPage();
        
        // Set content and emulate a screen
        await page.setContent(populatedHtml, { waitUntil: 'networkidle0' });
        
        // Generate PDF
        pdfBuffer = await page.pdf({
            format: 'A4',
            printBackground: true,
            margin: {
                top: '12mm',
                right: '12mm',
                bottom: '12mm',
                left: '12mm',
            }
        });

    } catch (error) {
        console.error("Error generating PDF with Puppeteer:", error);
        throw new Error('Puppeteer failed to generate PDF.');
    } finally {
        if (browser) {
            await browser.close();
        }
    }

    return pdfBuffer;
}

function getHtmlTemplate() {
    return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta http-equiv="Content-Type" content="text/html; charset=UTF-8">
        <meta name="viewport" content="width=210mm,initial-scale=1">
        <title>Invoice</title>
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&display=swap" rel="stylesheet">
        <style>
          @page {
            size: A4 portrait;
            margin: 12mm;
          }
          html, body {
            height: 100%; margin: 0; padding: 0; background: #fff; -webkit-print-color-adjust: exact;
          }
          body {
            font-family: "Inter", Arial, Helvetica, sans-serif; -webkit-font-smoothing: antialiased;
          }
          .paper {
            width: 210mm; min-height: 273mm; margin: 0 auto; background: #fff;
            box-sizing: border-box; padding: 14mm; color: #111; position: relative;
          }
          .header {
            display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; margin-bottom: 10px;
          }
          .brand {
            display: flex; flex-direction: column; gap: 12px; align-items: flex-start;
          }
          .logo {
            width: 140px; height: 60px; display: flex; align-items: center; justify-content: center;
            padding: 6px; box-sizing: border-box;
          }
          .logo img {
            max-width: 100%; max-height: 100%; display: block; object-fit: contain;
          }
          .company h1 { margin: 0; font-size: 18px; font-weight: 600; }
          .company .addr { margin-top: 6px; font-size: 12px; color: #444; }
          .meta { width: 360px; border-collapse: collapse; font-size: 12px; }
          .meta th, .meta td { border: 1px solid #bdbdbd; padding: 6px 8px; text-align: center; }
          .meta thead th { background: #f7f7f7; font-weight: 700; }
          .top-section { display: flex; justify-content: space-between; align-items: flex-start; gap: 18px; margin-top: 12px; margin-bottom: 8px; }
          .bill-to { border: 1px solid #cfcfcf; padding: 12px; font-size: 12px; background: #fff; width: 48%; }
          .bill-to .label { font-weight: 700; padding: 4px 8px; border-bottom: 1px solid #cfcfcf; margin-bottom: 12px; color: #333; }
          .bill-to .party { font-weight: 700; font-size: 13px; margin-top: 6px; padding: 0 8px; }
          .ref-section { display: flex; justify-content: flex-end; margin-bottom: 8px; }
          .ref-right { width: 48%; }
          .ref-table { width: 100%; border-collapse: collapse; }
          .ref-table th, .ref-table td { border: 1px solid #bfbfbf; padding: 8px 10px; font-size: 12px; background: #fff; }
          .ref-table th { background: #f6f6f6; font-weight: 700; text-align: left; }
          .items { width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 12px; }
          .items thead th { border: 1px solid #bdbdbd; padding: 8px 10px; background: #f7f7f7; font-weight: 700; text-align: left; }
          .items tbody td { border-left: 1px solid #e8e8e8; border-right: 1px solid #e8e8e8; padding: 8px 10px; }
          .items tbody tr + tr td { border-top: 1px solid #eee; }
          .items td.description { width: 58%; }
          .items td.qty { width: 60px; text-align: center; }
          .items td.rate { width: 110px; text-align: right; }
          .items td.amount { width: 110px; text-align: right; font-weight: 600; }
          .totals { display: flex; justify-content: flex-end; margin-top: 12px; }
          .totals-box { width: 300px; border: 1px solid #cfcfcf; background: #fafafa; padding: 12px; box-sizing: border-box; font-size: 13px; }
          .totals-box .row { display: flex; justify-content: space-between; padding: 6px 0; border-bottom: 1px dashed #e0e0e0; }
          .totals-box .row.total { font-size: 15px; font-weight: 800; border-top: 2px solid #e0e0e0; margin-top: 8px; padding-top: 10px; }
          .footer { position: absolute; left: 14mm; right: 14mm; bottom: 14mm; display: flex; justify-content: space-between; align-items: center; font-size: 11px; color: #444; }
        </style>
    </head>
    <body>
        <div class="paper">
            <div class="header">
                <div class="brand">
                    <div class="logo">
                        <img alt="Logo" src="http://dev.sideways.ujuzi.co.de/img/SidewaysLogo.jpg">
                    </div>
                    <div class="company">
                        <h1>Sideways Tours &amp; Car Hire</h1>
                        <div class="addr">423629<br>Nairobi, Nairobi 00100</div>
                    </div>
                </div>
                <table class="meta">
                    <thead>
                        <tr>
                            <th>Cust VAT Reg.</th>
                            <th>Company VAT Reg</th>
                            <th>Tax Date</th>
                            <th>Invoice No.</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td>P051114193W</td>
                            <td>—</td>
                            <td>{{taxDate}}</td>
                            <td>{{invoiceNumber}}</td>
                        </tr>
                    </tbody>
                </table>
            </div>

            <div class="top-section">
                <div class="bill-to">
                    <div class="label">Invoice To</div>
                    <div class="party">{{agencyName}}</div>
                </div>
                <div class="stamp-space"></div>
            </div>

            <div class="ref-section">
                <div class="ref-right">
                    <table class="ref-table">
                        <thead>
                            <tr>
                                <th>Reference</th>
                                <th>P.O. No.</th>
                                <th>Terms</th>
                                <th>Project</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td></td><td></td><td></td><td></td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>

            <table class="items">
                <thead>
                    <tr>
                        <th>Description</th>
                        <th class="qty">Qty</th>
                        <th class="rate">Rate</th>
                        <th class="amount">Amount</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td class="description">
                            <strong>{{mainDescription}}</strong>
                        </td>
                        <td></td>
                        <td></td>
                        <td class="amount"></td>
                    </tr>
                    
                    <!-- DYNAMIC ROWS WILL BE INJECTED HERE -->
                    {{itemRows}}

                </tbody>
            </table>

            <div classm="totals">
                <div class="totals-box">
                    <div class="row">
                        <div>Sub Total</div>
                        <div>{{subtotal}}</div>
                    </div>
                    <div class="row">
                        <div>VAT</div>
                        <div>Ksh0.00</div>
                    </div>
                    <div class="row">
                        <div>Withholding Tax</div>
                        <div>Ksh0.00</div>
                    </div>
                    <div class="row total">
                        <div>Balance Due</div>
                        <div>{{totalAmount}}</div>
                    </div>
                </div>
            </div>

            <div class="footer">
                <div>Tel: 0709 346 000 · P.O. Box 423629 · Nairobi</div>
            </div>
        </div>
    </body>
    </html>
    `;
}

module.exports = { generateInvoicePDF };

