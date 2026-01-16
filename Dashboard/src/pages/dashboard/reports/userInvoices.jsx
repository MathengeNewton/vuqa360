import React from "react";
import { ReusableTableComponent } from "@/widgets/components/reusableComponents/tables/reusableTableComponent";
import { fetchAllInvoicesFunc } from "@/apis/invoices";
import { Spinner } from "@material-tailwind/react";

// Define headers and columns for ReusableTableComponent
const headers = [
  "Status",
  "Invoice Number",
  "Period Start",
  "Period End",
  "Organization",
  "Amount",
  "Bookings Count",
  "Date Created",
];
const columns = [
  "status",
  "invoiceNumber",
  "periodStart",
  "periodEnd",
  "organization",
  "amount",
  "bookingsCount",
  "dateCreated",
];

function StatusPill({ status }) {
  const color =
    status === "Paid"
      ? "bg-lime-300 text-gray-800"
      : status === "Unpaid"
      ? "bg-cyan-400 text-white"
      : "bg-gray-300 text-gray-700";
  return (
    <span className={`px-4 py-1 rounded-full text-xs font-semibold ${color}`}>
      {status}
    </span>
  );
}

export function UserDispatchInvoiceReports() {
  const [invoices, setInvoices] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState(null);
  const token = localStorage.getItem("token");

  React.useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError(null);
      try {
        const invoicesRes = await fetchAllInvoicesFunc(token);
        setInvoices(invoicesRes || []);
      } catch (e) {
        setError("Failed to fetch invoices.");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Map data to include JSX for status pill
  const tableData = invoices.map((inv) => ({
    ...inv,
    status:
      typeof inv?.status === "string" ? (
        <StatusPill status={inv?.status} />
      ) : (
        inv?.status
      ),
  }));

  console.log(tableData);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[300px]">
        <Spinner color="blue" />
        <span className="ml-2 text-gray-500 text-lg">Loading invoices...</span>
      </div>
    );
  }
  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[300px]">
        <span className="text-red-500 text-lg">{error}</span>
      </div>
    );
  }

  return (
    <div className="p-8">
      <ReusableTableComponent
        headers={headers}
        columns={columns}
        data={tableData}
        sortableColumns={[2, 3, 4, 6, 8, 9]}
        searchEnabled={true}
        titleClickable={true}
        titleClickableUrl="/dashboard/invoices/:id"
        settingsColumn={false}
      />
    </div>
  );
}

export default UserDispatchInvoiceReports;