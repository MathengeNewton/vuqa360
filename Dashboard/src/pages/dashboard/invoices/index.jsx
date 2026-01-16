import React from "react";
import { ReusableTableComponent } from "@/widgets/components/reusableComponents/tables/reusableTableComponent";
import { fetchAllInvoicesFunc, generateInvoicesFunc } from "@/apis/invoices";
import { fetchOrganisations } from "@/apis/clients";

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

// InvoiceFilters component for dynamic filtering
function InvoiceFilters({ invoices, onApplyFilters }) {
  const [filters, setFilters] = React.useState({
    status: "",
    organisation: "",
    periodStart: "",
    periodEnd: "",
    search: "",
  });

  // Extract unique statuses and organizations from invoices data
  const statusOptions = Array.from(
    new Set(
      invoices
        .map((inv) =>
          inv.status && typeof inv.status === "string"
            ? inv.status
            : inv.status?.props?.children
        )
        .filter(Boolean)
    )
  );
  const orgOptions = Array.from(
    new Set(invoices.map((inv) => inv.organization).filter(Boolean))
  );

  const handleChange = (field, value) => {
    setFilters((prev) => ({ ...prev, [field]: value }));
  };

  const handleApply = () => {
    onApplyFilters(filters);
  };

  const handleClear = () => {
    setFilters({
      status: "",
      organisation: "",
      periodStart: "",
      periodEnd: "",
      search: "",
    });
    onApplyFilters({});
  };

  return (
    <div className="w-full bg-white rounded-xl shadow p-6 mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:flex-wrap">
      <div className="flex flex-col min-w-[180px] flex-1">
        <label className="block text-sm font-semibold mb-2 text-gray-700">
          Status
        </label>
        <select
          className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-200 focus:border-blue-400 transition"
          value={filters.status}
          onChange={(e) => handleChange("status", e.target.value)}
        >
          <option value="">All</option>
          {statusOptions.map((s, i) => (
            <option key={i} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>
      <div className="flex flex-col min-w-[180px] flex-1">
        <label className="block text-sm font-semibold mb-2 text-gray-700">
          Organization
        </label>
        <select
          className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-200 focus:border-blue-400 transition"
          value={filters.organisation}
          onChange={(e) => handleChange("organisation", e.target.value)}
        >
          <option value="">All</option>
          {orgOptions.map((org, i) => (
            <option key={i} value={org}>
              {org}
            </option>
          ))}
        </select>
      </div>
      <div className="flex flex-col min-w-[180px] flex-1">
        <label className="block text-sm font-semibold mb-2 text-gray-700">
          Period Start
        </label>
        <input
          type="date"
          className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-200 focus:border-blue-400 transition"
          value={filters.periodStart}
          onChange={(e) => handleChange("periodStart", e.target.value)}
        />
      </div>
      <div className="flex flex-col min-w-[180px] flex-1">
        <label className="block text-sm font-semibold mb-2 text-gray-700">
          Period End
        </label>
        <input
          type="date"
          className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-200 focus:border-blue-400 transition"
          value={filters.periodEnd}
          onChange={(e) => handleChange("periodEnd", e.target.value)}
        />
      </div>
      <div className="flex gap-2 mt-2 sm:mt-0">
        <button
          className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-5 py-2 rounded-lg shadow-sm transition"
          onClick={handleApply}
        >
          Apply
        </button>
        <button
          className="bg-gray-100 hover:bg-gray-200 text-gray-800 font-semibold px-5 py-2 rounded-lg border border-gray-300 transition"
          onClick={handleClear}
        >
          Clear
        </button>
      </div>
    </div>
  );
}

export function InvoicesPageComponent() {
  const [showModal, setShowModal] = React.useState(false);
  const [newInvoice, setNewInvoice] = React.useState({
    client: "",
    periodStart: "",
    periodEnd: "",
  });
  const [invoices, setInvoices] = React.useState([]);
  const [clients, setClients] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState(null);
  const token = localStorage.getItem("token");

  // Fetch invoices then clients

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const invoicesRes = await fetchAllInvoicesFunc(token);
      const clientsRes = await fetchOrganisations(token);
      if (!invoicesRes) {
        throw new Error("Failed to fetch data.");
      }

      if (!clientsRes) {
        throw new Error("Failed to fetch data.");
      }

      console.log(invoicesRes);
      console.log(clientsRes);

      setInvoices(invoicesRes);
      setClients(clientsRes.data);
      setLoading(false);
    } catch (e) {
      setError("Failed to fetch data.");
      setLoading(false);
    }
  };

  React.useEffect(() => {
    fetchData();
  }, []);

  // Modal handlers
  const openModal = () => setShowModal(true);

  const closeModal = () => {
    setShowModal(false);
    setNewInvoice({ client: "", periodStart: "", periodEnd: "" });
  };

  const handleNewInvoiceChange = (field, value) => {
    setNewInvoice((prev) => ({ ...prev, [field]: value }));
  };

  const handleCreateInvoice = async () => {
    if (!newInvoice.client || !newInvoice.periodStart || !newInvoice.periodEnd)
      return;
    setLoading(true);
    setError("");
    try {
      const response = await generateInvoicesFunc(token, {
        agency_id: newInvoice.client,
        from: newInvoice.periodStart,
        to: newInvoice.periodEnd,
      });
      if (response) {
        // Optionally: fetch updated invoice list here instead of pushing manually
        fetchData();
        closeModal();
      } else {
        setError("Failed to generate invoice.");
      }
    } catch (e) {
      setError("Failed to generate invoice.");
    } finally {
      setLoading(false);
    }
  };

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

  // Map data to include JSX for status pill and actions
  const tableData = invoices.map((inv) => ({
    ...inv,
    status:
      typeof inv?.status === "string" ? (
        inv?.status
      ) : (
        <StatusPill status={inv?.status} />
      ),
  }));

  // Filtering logic
  const [filteredData, setFilteredData] = React.useState(tableData);

  const handleApplyFilters = (filters) => {
    let filtered = [...tableData];
    if (filters.status) {
      filtered = filtered.filter((inv) => {
        const statusValue =
          typeof inv.status === "string"
            ? inv.status
            : inv.status?.props?.children;
        return statusValue === filters.status;
      });
    }
    if (filters.organization) {
      filtered = filtered.filter(
        (inv) => inv.organization === filters.organization
      );
    }
    if (filters.periodStart) {
      filtered = filtered.filter((inv) => {
        if (!inv.periodStart) return false;
        return inv.periodStart >= filters.periodStart;
      });
    }
    if (filters.periodEnd) {
      filtered = filtered.filter((inv) => {
        if (!inv.periodEnd) return false;
        return inv.periodEnd <= filters.periodEnd;
      });
    }
    if (filters.search) {
      const search = filters.search.toLowerCase();
      filtered = filtered.filter(
        (inv) =>
          (inv.number && inv.number.toLowerCase().includes(search)) ||
          (inv.organization && inv.organization.toLowerCase().includes(search))
      );
    }
    setFilteredData(filtered);
  };

  let setFilterData = (data) => {
    setFilteredData(data);
  };

  React.useEffect(() => {
    setFilterData(tableData);
  }, [tableData]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[300px]">
        <span className="text-gray-500 text-lg">Loading invoices...</span>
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
      {/* Create Invoice Button */}
      <div className="mb-4 flex items-center">
        <button
          className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-5 py-2 rounded-lg shadow-sm transition"
          onClick={openModal}
        >
          + Create Invoice
        </button>
      </div>
      {/* Modal Dialog */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40">
          <div className="bg-white rounded-xl shadow-lg p-8 w-full max-w-md relative animate-fade-in">
            <h2 className="text-xl font-bold mb-4">Create Invoice</h2>
            <div className="mb-4">
              <label className="block mb-1 font-semibold text-gray-700">
                Client
              </label>
              <select
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-200 focus:border-blue-400 transition"
                value={newInvoice.client}
                onChange={(e) =>
                  handleNewInvoiceChange("client", e.target.value)
                }
              >
                <option value="">Select client</option>
                {clients?.length === 0 ? (
                  <option disabled value="">
                    No clients available
                  </option>
                ) : (
                  clients?.map((client, i) => (
                    <option key={i} value={client.id}>
                      {client.name}
                    </option>
                  ))
                )}
              </select>
            </div>
            <div className="mb-4 flex gap-2">
              <div className="flex-1">
                <label className="block mb-1 font-semibold text-gray-700">
                  Period Start
                </label>
                <input
                  type="date"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-200 focus:border-blue-400 transition"
                  value={newInvoice.periodStart}
                  onChange={(e) =>
                    handleNewInvoiceChange("periodStart", e.target.value)
                  }
                />
              </div>
              <div className="flex-1">
                <label className="block mb-1 font-semibold text-gray-700">
                  Period End
                </label>
                <input
                  type="date"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-200 focus:border-blue-400 transition"
                  value={newInvoice.periodEnd}
                  onChange={(e) =>
                    handleNewInvoiceChange("periodEnd", e.target.value)
                  }
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-6">
              <button
                className="bg-gray-100 hover:bg-gray-200 text-gray-800 font-semibold px-5 py-2 rounded-lg border border-gray-300 transition"
                onClick={closeModal}
              >
                Cancel
              </button>
              <button
                className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-5 py-2 rounded-lg shadow-sm transition disabled:opacity-50"
                onClick={handleCreateInvoice}
                disabled={
                  !newInvoice.client ||
                  !newInvoice.periodStart ||
                  !newInvoice.periodEnd
                }
              >
                Generate
              </button>
            </div>
          </div>
        </div>
      )}
      <InvoiceFilters
        invoices={tableData}
        onApplyFilters={handleApplyFilters}
      />
      <ReusableTableComponent
        headers={headers}
        columns={columns}
        data={filteredData}
        sortableColumns={[2, 3, 4, 6, 8, 9]}
        searchEnabled={true}
        titleClickable={true}
        titleClickableUrl="/dashboard/invoices/:id"
        settingsColumn={false}
      />
    </div>
  );
}

export default InvoicesPageComponent;
