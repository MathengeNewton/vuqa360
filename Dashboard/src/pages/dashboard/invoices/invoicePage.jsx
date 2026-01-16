import React from "react";
import { useParams, Link } from "react-router-dom";
import {
  Card,
  Typography,
  Spinner,
  Button,
  Chip,
} from "@material-tailwind/react";
import { fetchInvoiceDetails, generateInvoicesFunc } from "@/apis/invoices";
import {
  ArrowDownTrayIcon,
  ArrowLeftIcon,
  CubeIcon,
  ArrowPathRoundedSquareIcon,
} from "@heroicons/react/24/solid";
import { jsPDF } from "jspdf";
import html2canvas from "html2canvas";

// --- HELPERS ---
const formatDate = (dateString) => {
  if (!dateString) return "N/A";
  return new Date(dateString).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

const formatCurrency = (amount) => {
  const num = typeof amount === "number" ? amount : 0;
  return `KES ${num.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",")}`;
};

const statusConfig = {
  NEW: { color: "blue", text: "New" },
  PENDING: { color: "yellow", text: "Pending" },
  PAID: { color: "green", text: "Paid" },
  FAILED: { color: "red", text: "Failed" },
};

// --- MAIN PAGE COMPONENT ---
export function InvoiceDetailsPage() {
  const { id } = useParams();
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState(null);
  const [invoiceData, setInvoiceData] = React.useState(null);
  const [template, setTemplate] = React.useState(null);
  const [simpleTemplate, setSimpleTemplate] = React.useState(null);
  const [isGeneratingPDF, setIsGeneratingPDF] = React.useState(false);
  const token = localStorage.getItem("token");
  const componentRef = React.useRef(null);

  // Fetch the HTML templates
  React.useEffect(() => {
    // Fetch full template (for first page)
    fetch("/invoices/template.html")
      .then((response) => {
        if (!response.ok) throw new Error("Failed to load full template");
        return response.text();
      })
      .then((data) => setTemplate(data))
      .catch((err) => console.error("Failed to load full template:", err));

    // Fetch simple template (for subsequent pages)
    fetch("/invoices/simple-template.html")
      .then((response) => {
        if (!response.ok) throw new Error("Failed to load simple template");
        return response.text();
      })
      .then((data) => setSimpleTemplate(data))
      .catch((err) => {
        console.error(
          "Failed to load simple template, falling back to full template:",
          err
        );
        setSimpleTemplate(null); // Explicitly set to null to trigger fallback
      });
  }, []);

  // Populate template with invoice data
  const populateTemplate = (data, tripsSubset = null, isFirstPage = false) => {
    // Fallback to full template if simpleTemplate is not available
    const selectedTemplate =
      isFirstPage || !simpleTemplate ? template : simpleTemplate;
    if (!selectedTemplate || !data) return "";

    const {
      invoiceNumber,
      amount,
      status,
      issuedAt,
      periodStart,
      periodEnd,
      agency,
      trips = [],
      totalDispatchCount,
      totalBookingCount,
      id: invoiceId,
    } = data;

    // Use tripsSubset if provided, otherwise use all trips
    const tripsToRender = tripsSubset || trips;

    // Generate trip rows
    const tripRows = tripsToRender
      .map((trip) => {
        const tripTotalCost = (trip.dispatch || []).reduce(
          (sum, d) => sum + (d.total_trip_cost || 0),
          0
        );
        const totalBookingsForTrip = (trip.dispatch || []).reduce(
          (sum, d) => sum + (d.bookingCount.bookings || 0),
          0
        );
        return `
          <tr>
            <td>${trip.trip_code}</td>
            <td>${trip.route?.start_point || "N/A"} → ${
              trip.route?.end_point || "N/A"
            }</td>
            <td>${formatDate(trip.trip_date)}</td>
            <td>${(trip.dispatch || []).length}</td>
            <td>${totalBookingsForTrip}</td>
            <td>${formatCurrency(tripTotalCost)}</td>
          </tr>
        `;
      })
      .join("");

    // Populate template
    let populated = selectedTemplate
      .replace("{{tripRows}}", tripRows)
      // Only include totalDue for last page (handled programmatically)
      .replace("{{totalDue}}", "");

    // Only replace header/stats/footer placeholders for first page
    if (isFirstPage) {
      populated = populated
        .replace("{{invoiceNumber}}", invoiceNumber || "N/A")
        .replace("{{agencyName}}", agency?.name || "N/A")
        .replace("{{issuedAt}}", formatDate(issuedAt))
        .replace("{{periodStart}}", formatDate(periodStart))
        .replace("{{periodEnd}}", formatDate(periodEnd))
        .replace("{{status}}", status || "N/A")
        .replace("{{invoiceId}}", invoiceId || "N/A")
        .replace("{{totalTrips}}", trips.length)
        .replace("{{totalDispatchCount}}", totalDispatchCount || 0)
        .replace("{{totalBookingCount}}", totalBookingCount || 0);
    }

    return populated;
  };

  const handleDownloadPDF = async () => {
    if (!componentRef.current || !template || !invoiceData) {
      console.error("Missing component ref, full template, or invoice data");
      alert("Failed to generate PDF. Please try again.");
      return;
    }

    setIsGeneratingPDF(true);

    try {
      console.log("Starting PDF generation...");

      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      });

      const pageWidth = 210;
      const pageHeight = 297;
      const margin = 10;
      const contentWidth = pageWidth - 2 * margin;
      const firstPageRows = 17;
      const subsequentPageRows = 28;
      const canvasScale = 1;

      // Split trips into chunks
      const trips = invoiceData.trips || [];
      const tripGroups = [];
      let remainingTrips = trips;
      let isFirst = true;

      while (remainingTrips.length > 0) {
        const rows = isFirst ? firstPageRows : subsequentPageRows;
        tripGroups.push(remainingTrips.slice(0, rows));
        remainingTrips = remainingTrips.slice(rows);
        isFirst = false;
      }

      for (let i = 0; i < tripGroups.length; i++) {
        const tripsSubset = tripGroups[i];
        const isFirstPage = i === 0;
        const isLastPage = i === tripGroups.length - 1;

        // Populate template
        const populatedHtml = populateTemplate(
          invoiceData,
          tripsSubset,
          isFirstPage
        );
        componentRef.current.innerHTML = populatedHtml;

        componentRef.current.style.display = "block";
        componentRef.current.style.width = "900px";

        const canvas = await html2canvas(componentRef.current, {
          scale: canvasScale,
          useCORS: true,
          backgroundColor: "#ffffff",
          logging: true,
          windowWidth: 1280,
        });

        const imgData = canvas.toDataURL("image/jpeg", 0.7);
        const imgHeight = (canvas.height * contentWidth) / canvas.width;

        if (i > 0) {
          pdf.addPage();
        }

        let adjustedHeight = imgHeight;
        if (isLastPage) {
          adjustedHeight += 20;
        }

        pdf.addImage(
          imgData,
          "JPEG",
          margin,
          margin,
          contentWidth,
          Math.min(adjustedHeight, pageHeight - 2 * margin),
          undefined,
          "FAST"
        );

        // Add total due on last page
        if (isLastPage) {
          pdf.setFont("Helvetica", "bold");
          pdf.setFontSize(14);
          pdf.setTextColor(26, 73, 113);
          pdf.text(
            `Total Due: ${formatCurrency(invoiceData.amount)}`,
            pageWidth - margin - 10,
            Math.min(imgHeight, pageHeight - 2 * margin) + 10,
            { align: "right" }
          );
        }
      }

      console.log("Saving PDF...");
      pdf.save(`Invoice-${invoiceData?.invoiceNumber || "details"}.pdf`);
    } catch (error) {
      console.error("PDF generation failed:", error);
      alert("Failed to generate PDF. Please try again.");
    } finally {
      setIsGeneratingPDF(false);
      if (componentRef.current) {
        componentRef.current.style.display = "none";
      }
    }
  };

  const handleRegenerateInvoice = async () => {
    setLoading(true);
    setError(null);
    try {
        await generateInvoicesFunc(token, { invoice_id: id });
        const fetchData = await fetchInvoiceDetails(token, id);
        setInvoiceData(fetchData?.data || null);

    } catch (e) {
        console.error("Failed to regenerate or fetch invoice:", e);
        const errorMessage = e.response?.data?.message || e.message || "Failed to sync or refresh invoice details.";
        setError(errorMessage);
    } finally {
        setLoading(false);
    }
}

  React.useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await fetchInvoiceDetails(token, id);
        setInvoiceData(response?.data || null);
      } catch (e) {
        setError("Failed to fetch invoice details.");
      } finally {
        setLoading(false);
      }
    };
    if (id && token) fetchData();
  }, [id, token]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Spinner color="blue" className="h-12 w-12" />
      </div>
    );
  }

  if (error || !invoiceData) {
    return (
      <div className="text-center py-10">
        <Typography color="red">{error || "Invoice not found."}</Typography>
      </div>
    );
  }

  const currentStatus = statusConfig[invoiceData.status] || {
    color: "gray",
    text: invoiceData.status,
  };

  return (
    <div className="p-4 md:p-8 bg-gray-50 min-h-screen">
      {isGeneratingPDF && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg flex items-center gap-4">
            <Spinner color="blue" className="h-8 w-8" />
            <Typography color="blue-gray" className="font-semibold">
              Generating Invoice...
            </Typography>
          </div>
        </div>
      )}
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <Typography variant="h4" color="blue-gray" className="font-bold">
            Invoice Details
          </Typography>
          <div className="flex gap-2">
            <Link to="/dashboard/invoices">
              <Button variant="text" className="flex items-center gap-2">
                <ArrowLeftIcon className="h-5 w-5" /> Back
              </Button>
            </Link>
            <Button
              className="flex items-center gap-2"
              onClick={handleRegenerateInvoice}
            >
              <ArrowPathRoundedSquareIcon className="h-5 w-5" /> Sync New trips
            </Button>
            <Button
              className="flex items-center gap-2"
              onClick={handleDownloadPDF}
              disabled={isGeneratingPDF}
            >
              <ArrowDownTrayIcon className="h-5 w-5" /> Export PDF
            </Button>
          </div>
        </div>

        <Card className="p-6 shadow-lg border border-gray-100 mb-8">
          <div className="flex flex-col md:flex-row justify-between items-start mb-4">
            <div>
              <Typography variant="h5" color="blue-gray" className="font-bold">
                {invoiceData.invoiceNumber}
              </Typography>
              <Typography color="gray">
                Billed to:{" "}
                <span className="font-semibold text-gray-800">
                  {invoiceData.agency?.name}
                </span>
              </Typography>
            </div>
            <div className="mt-4 md:mt-0 md:text-right">
              <Chip
                value={currentStatus.text}
                color={currentStatus.color}
                size="lg"
              />
              <Typography variant="small" color="gray" className="mt-2">
                Issued: {formatDate(invoiceData.issuedAt)}
              </Typography>
            </div>
          </div>
          <div className="my-4 border-t border-gray-200" />
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6 text-center md:text-left">
            <div>
              <Typography color="gray">Billing Period</Typography>
              <Typography color="blue-gray" className="font-semibold">
                {formatDate(invoiceData.periodStart)} -{" "}
                {formatDate(invoiceData.periodEnd)}
              </Typography>
            </div>
            <div>
              <Typography color="gray">Total Trips</Typography>
              <Typography color="blue-gray" className="font-semibold">
                {invoiceData.trips?.length || 0}
              </Typography>
            </div>
            <div>
              <Typography color="gray">Total Dispatches</Typography>
              <Typography color="blue-gray" className="font-semibold">
                {invoiceData.totalDispatchCount}
              </Typography>
            </div>
            <div>
              <Typography color="gray">Total Bookings</Typography>
              <Typography color="blue-gray" className="font-semibold">
                {invoiceData.totalBookingCount}
              </Typography>
            </div>
            <div className="col-span-2 md:col-span-1 border-l-4 border-blue-500 pl-4">
              <Typography color="gray">Total Amount</Typography>
              <Typography variant="h5" className="font-bold text-blue-600">
                {formatCurrency(invoiceData.amount)}
              </Typography>
            </div>
          </div>
        </Card>

        <div>
          <Typography variant="h5" color="blue-gray" className="mb-4 font-bold">
            Included Trips
          </Typography>
          <Card className="w-full shadow-lg border border-gray-100">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] table-auto text-left">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="p-4">
                      <Typography
                        variant="small"
                        className="font-semibold text-gray-600"
                      >
                        Trip Details
                      </Typography>
                    </th>
                    <th className="p-4">
                      <Typography
                        variant="small"
                        className="font-semibold text-gray-600"
                      >
                        Trip Date
                      </Typography>
                    </th>
                    <th className="p-4 text-right">
                      <Typography
                        variant="small"
                        className="font-semibold text-gray-600"
                      >
                        Dispatches
                      </Typography>
                    </th>
                    <th className="p-4 text-right">
                      <Typography
                        variant="small"
                        className="font-semibold text-gray-600"
                      >
                        Bookings
                      </Typography>
                    </th>
                    <th className="p-4 text-right">
                      <Typography
                        variant="small"
                        className="font-semibold text-gray-600"
                      >
                        Trip Cost
                      </Typography>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {(invoiceData.trips || []).map((trip, index) => {
                    const isLast = index === invoiceData.trips.length - 1;
                    const tripTotalCost = (trip.dispatch || []).reduce(
                      (sum, d) => sum + (d.total_trip_cost || 0),
                      0
                    );
                    const totalBookingsForTrip = (trip.dispatch || []).reduce(
                      (sum, d) => sum + (d.bookingCount.bookings || 0),
                      0
                    );
                    return (
                      <tr
                        key={trip.id}
                        className={`hover:bg-gray-50 ${
                          !isLast ? "border-b border-gray-100" : ""
                        }`}
                      >
                        <td className="p-4">
                          <div className="flex items-center gap-3">
                            <CubeIcon className="h-8 w-8 text-blue-gray-300" />
                            <div>
                              <Typography
                                color="blue-gray"
                                className="font-semibold"
                              >
                                Trip #{trip.trip_code}
                              </Typography>
                              <Typography variant="small" color="gray">
                                {trip.route.start_point} to{" "}
                                {trip.route.end_point}
                              </Typography>
                            </div>
                          </div>
                        </td>
                        <td className="p-4">
                          <Typography variant="small" color="gray">
                            {formatDate(trip.trip_date)}
                          </Typography>
                        </td>
                        <td className="p-4 text-right">
                          <Typography color="blue-gray" className="font-medium">
                            {(trip.dispatch || []).length}
                          </Typography>
                        </td>
                        <td className="p-4 text-right">
                          <Typography color="blue-gray" className="font-medium">
                            {totalBookingsForTrip}
                          </Typography>
                        </td>
                        <td className="p-4 text-right">
                          <Typography color="blue-gray" className="font-bold">
                            {formatCurrency(tripTotalCost)}
                          </Typography>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            {invoiceData.trips?.length === 0 && (
              <div className="p-8 text-center text-gray-500">
                No trips found for this invoice.
              </div>
            )}
          </Card>
        </div>
      </div>

      <div
        ref={componentRef}
        style={{ position: "absolute", left: "-9999px", top: "-9999px" }}
      />
    </div>
  );
}
