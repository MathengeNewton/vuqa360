import React, { useState, useEffect } from "react";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import {
  Card,
  Typography,
  Input,
  Select,
  Option,
  Button,
  Dialog,
  DialogHeader,
  DialogBody,
  DialogFooter,
  Tooltip,
  Spinner,
  Chip,
  Switch,
} from "@material-tailwind/react";
import {
  DocumentTextIcon,
  BanknotesIcon,
  CalendarDaysIcon,
  PencilSquareIcon,
  DocumentIcon,
  ArrowDownCircleIcon,
  TrashIcon,
} from "@heroicons/react/24/outline";
import {
  fetchAllStatementsFunc,
  generateStatementFunc,
  deleteStatementFunc,
  updateStatementStatusFunc,
} from "@/apis/statements";
import { fetchOrganisations } from "@/apis/clients";
import { generateInvoicesFunc } from "@/apis/invoices";

const StatementsPage = () => {
  const [allStatements, setAllStatements] = useState([]);
  const [displayStatements, setDisplayStatements] = useState([]);
  const [filteredStatements, setFilteredStatements] = useState([]);
  const [clients, setClients] = useState([]);
  const [uniqueOrgs, setUniqueOrgs] = useState([]);
  const [myOrgName, setMyOrgName] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // UI filters
  const [searchTerm, setSearchTerm] = useState("");
  const [orgFilter, setOrgFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [routeTypeFilter, setRouteTypeFilter] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  // Modals
  const [showGenerateModal, setShowGenerateModal] = useState(false);
  const [modalType, setModalType] = useState("statement");
  const [selectedStatementId, setSelectedStatementId] = useState(null);
  const [emails, setEmails] = useState([]);
  const [tempEmail, setTempEmail] = useState("");
  const [generateLoading, setGenerateLoading] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newInvoice, setNewInvoice] = useState({
    client: "",
    periodStart: "",
    periodEnd: "",
    routeType: "",
  });
  const [createLoading, setCreateLoading] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [deleteId, setDeleteId] = useState(null);

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  /* ---------- AUTH & ROLE ---------- */
  const token = localStorage.getItem("token");
  const userData = JSON.parse(localStorage.getItem("userDetails") || "{}");
  const isCapAdmin = userData?.roles === "CAPADMIN";

  /* ---------- HELPERS ---------- */
  const validateEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const formatDate = (dateStr) =>
    new Date(dateStr).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });

  const formatAmount = (amount) =>
    amount.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  /* ---------- FETCH DATA ---------- */
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        // 1. fetch statements
        const statementsRes = await fetchAllStatementsFunc(token);
        const rawStatements = statementsRes?.data || statementsRes || [];

        // 2. fetch organisations (needed for org name lookup & admin org filter)
        const orgsRes = await fetchOrganisations(token);
        const orgList = Array.isArray(orgsRes?.data) ? orgsRes.data : [];

        // ---------- CAPADMIN: find own org ----------
        let myOrg = null;
        if (isCapAdmin) {
          myOrg = orgList.find((o) => o.id === userData.agencyId);
          if (!myOrg) {
            setError("Your agency could not be found.");
            setLoading(false);
            return;
          }
          setMyOrgName(myOrg.name);
        }

        // ---------- FILTER STATEMENTS ----------
        let statementsForUI = rawStatements;

        if (isCapAdmin && myOrg) {
          // ONLY statements that belong to the CAPADMIN agency
          statementsForUI = rawStatements.filter(
            (s) => s.organization === myOrg.name
          );
          // For CAPADMIN, show only FINAL status
          statementsForUI = statementsForUI.filter((s) => s.status === "FINAL");
        }

        setAllStatements(rawStatements);
        setDisplayStatements(statementsForUI);
        setFilteredStatements(statementsForUI);

        // ---------- ORG FILTER OPTIONS ----------
        if (isCapAdmin) {
          setUniqueOrgs([myOrg.name]);
        } else {
          const names = [
            ...new Set(orgList.map((o) => o.name).filter(Boolean)),
          ];
          setUniqueOrgs(names);
        }

        setClients(orgList);
      } catch (err) {
        console.error(err);
        setError("Failed to load data");
      } finally {
        setLoading(false);
      }
    };

    if (token) fetchData();
    else {
      setError("Authentication token missing");
      setLoading(false);
    }
  }, [token, isCapAdmin, userData.agencyId]);

  useEffect(() => {
    let list = [...displayStatements];

    // Search
    if (searchTerm) {
      list = list.filter((s) =>
        s.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Org filter – only for non-CAPADMIN
    if (!isCapAdmin && orgFilter) {
      list = list.filter((s) => s.organization === orgFilter);
    }

    // Status
    if (statusFilter) {
      list = list.filter((s) => s.status === statusFilter);
    }

    // Route type
    if (routeTypeFilter) {
      list = list.filter((s) => s.routeType === routeTypeFilter);
    }

    // Dates
    if (dateFrom) {
      list = list.filter((s) => new Date(s.periodStart) >= new Date(dateFrom));
    }
    if (dateTo) {
      list = list.filter((s) => new Date(s.periodEnd) <= new Date(dateTo));
    }

    setFilteredStatements(list);
    setCurrentPage(1);
  }, [
    displayStatements,
    searchTerm,
    orgFilter,
    statusFilter,
    routeTypeFilter,
    dateFrom,
    dateTo,
    isCapAdmin,
  ]);

  /* ---------- METRICS (based on displayStatements) ---------- */
  const totalStatements = displayStatements.length;
  const newStatements = displayStatements.filter(
    (s) => s.status === "NEW"
  ).length;
  const totalAmount = displayStatements.reduce((sum, s) => sum + s.amount, 0);
  const totalBookings = displayStatements.reduce(
    (sum, s) => sum + s.bookingsCount,
    0
  );

  /* ---------- PAGINATION ---------- */
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredStatements.slice(
    indexOfFirstItem,
    indexOfLastItem
  );
  const totalPages = Math.ceil(filteredStatements.length / itemsPerPage);

  /* ---------- ACTION HANDLERS ---------- */
  const refreshStatements = async () => {
    const data = await fetchAllStatementsFunc(token);
    const raw = data?.data || data || [];

    let processed = raw;
    if (isCapAdmin && myOrgName) {
      processed = raw.filter((s) => s.organization === myOrgName);
      // For CAPADMIN, show only FINAL status
      processed = processed.filter((s) => s.status === "FINAL");
    }
    setDisplayStatements(processed);
    setFilteredStatements(processed);
  };

  const toggleStatus = async (id) => {
    if (isCapAdmin) return;
    const stmt = displayStatements.find((s) => s.id === id);
    const newStatus = stmt.status === "NEW" ? "FINAL" : "NEW";

    const res = await updateStatementStatusFunc(token, id, newStatus);
    if (res?.response) {
      toast.success(`Status → ${newStatus}`);
      refreshStatements();
    } else {
      toast.error(res?.message || "Failed to update status");
    }
  };

  const openGenerateModal = (type, id) => {
    setModalType(type);
    setSelectedStatementId(id);
    setEmails([]);
    setTempEmail("");
    setShowGenerateModal(true);
  };

  const addEmail = () => {
    const trimmed = tempEmail.trim();
    if (!trimmed) return;

    const list = trimmed.split(/[,; ]+/).filter(Boolean);
    const valid = [];
    const invalid = [];

    list.forEach((e) => {
      const t = e.trim();
      if (t && validateEmail(t) && !emails.includes(t)) valid.push(t);
      else if (t && !validateEmail(t)) invalid.push(t);
      else if (emails.includes(t)) toast.error(`Duplicate: ${t}`);
    });

    if (valid.length) setEmails([...emails, ...valid]);
    if (invalid.length) toast.error(`Invalid emails: ${invalid.join(", ")}`);

    setTempEmail("");
  };

  const handleGenerateSubmit = async () => {
    if (!emails.length) return toast.error("Add at least one email");

    setGenerateLoading(true);
    const payload = {
      email: emails.join(","),
      statementId: selectedStatementId,
      type: modalType,
    };

    try {
      const res = await generateStatementFunc(token, payload);
      if (res?.response || res?.status === 204) {
        toast.success(
          modalType === "statement"
            ? "Statement generated"
            : "Invoice generated"
        );
        refreshStatements();
      } else {
        toast.error(res?.message || `Failed to generate ${modalType}`);
      }
    } catch {
      toast.error(`Failed to generate ${modalType}`);
    } finally {
      setGenerateLoading(false);
      setShowGenerateModal(false);
    }
  };

  const handleCreateInvoice = async () => {
    if (isCapAdmin) return;
    const { client, periodStart, periodEnd, routeType } = newInvoice;
    if (!client || !periodStart || !periodEnd || !routeType)
      return toast.error("All fields required");
    if (new Date(periodStart) > new Date(periodEnd))
      return toast.error("Start cannot be after end");

    setCreateLoading(true);
    try {
      const res = await generateInvoicesFunc(token, {
        agency_id: client,
        from: periodStart,
        to: periodEnd,
        routeType,
      });

      if (res?.status === 204) {
        toast.info("No trips to invoice");
      } else if (res?.response) {
        toast.success("Invoice created");
        refreshStatements();
        setShowCreateModal(false);
      } else {
        toast.error(res?.message || "Failed to create invoice");
      }
    } catch {
      toast.error("Failed to create invoice");
    } finally {
      setCreateLoading(false);
    }
  };

  const confirmDiscard = async () => {
    if (isCapAdmin) return;
    setShowDeleteDialog(false);
    const res = await deleteStatementFunc(token, deleteId);
    if (res?.status === 204 || res?.success) {
      toast.success("Statement discarded");
      refreshStatements();
    } else {
      toast.error("Failed to discard");
    }
  };

  /* ---------- RENDER ---------- */
  if (loading)
    return (
      <div className="flex justify-center items-center h-screen">
        <Spinner color="blue" className="h-8 w-8" />
      </div>
    );

  if (error)
    return (
      <Typography color="red" className="text-center">
        {error}
      </Typography>
    );

  return (
    <div className="mx-auto p-6">
      {/* ---------- METRIC CARDS ---------- */}
      <div
        className={`grid grid-cols-1 sm:grid-cols-2 lg:${
          isCapAdmin ? "grid-cols-3" : "grid-cols-4"
        } gap-6 mb-8`}
      >
        <Card className="p-6">
          <div className="flex items-center gap-4">
            <DocumentTextIcon className="h-8 w-8 text-blue-900" />
            <div>
              <Typography variant="small" color="gray">
                Total Statements
              </Typography>
              <Typography variant="h5" color="blue-gray">
                {totalStatements}
              </Typography>
            </div>
          </div>
        </Card>

        {!isCapAdmin && (
          <Card className="p-6">
            <div className="flex items-center gap-4">
              <PencilSquareIcon className="h-8 w-8 text-blue-900" />
              <div>
                <Typography variant="small" color="gray">
                  New Statements
                </Typography>
                <Typography variant="h5" color="blue-gray">
                  {newStatements}
                </Typography>
              </div>
            </div>
          </Card>
        )}

        <Card className="p-6">
          <div className="flex items-center gap-4">
            <BanknotesIcon className="h-8 w-8 text-blue-900" />
            <div className="min-w-0">
              {/* Important: allows truncate to work inside flex */}
              <Typography variant="small" color="gray">
                Total Amount
              </Typography>
              <Tooltip content={`${formatAmount(totalAmount)} KES`}>
                <Typography
                  variant="h5"
                  color="blue-gray"
                  className="truncate block max-w-full"
                >
                  {formatAmount(totalAmount)} KES
                </Typography>
              </Tooltip>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center gap-4">
            <CalendarDaysIcon className="h-8 w-8 text-blue-900" />
            <div>
              <Typography variant="small" color="gray">
                Total Bookings
              </Typography>
              <Typography variant="h5" color="blue-gray">
                {totalBookings}
              </Typography>
            </div>
          </div>
        </Card>
      </div>

      {/* Org filter – hidden for CAPADMIN */}
      {!isCapAdmin && (
        // FILTERS
        <div className="flex flex-col md:flex-row md:flex-wrap 2xl:flex-nowrap gap-4 mb-6 md:items-end 2xl:justify-end">
          <div className="w-full md:w-[250px]">
            <Input
              label="Search by Invoice Number"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="w-full md:w-[250px]">
            <Select
              label="Organization"
              value={orgFilter}
              onChange={(v) => setOrgFilter(v)}
            >
              <Option value="">All Organizations</Option>
              {uniqueOrgs.map((o) => (
                <Option key={o} value={o}>
                  {o}
                </Option>
              ))}
            </Select>
          </div>

          <div className="w-full md:w-[200px]">
            <Select
              label="Status"
              value={statusFilter}
              onChange={(v) => setStatusFilter(v)}
            >
              <Option value="">All Statuses</Option>
              <Option value="NEW">NEW</Option>
              <Option value="FINAL">FINAL</Option>
            </Select>
          </div>

          <div className="w-full md:w-[200px]">
            <Select
              label="Route Type"
              value={routeTypeFilter}
              onChange={(v) => setRouteTypeFilter(v)}
            >
              <Option value="">All Route Types</Option>
              <Option value="REGULAR">Regular</Option>
              <Option value="SECURITY">Security</Option>
            </Select>
          </div>

          <div className="w-full md:w-[200px]">
            <Input
              type="date"
              label="Period From"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
            />
          </div>

          <div className="w-full md:w-[200px]">
            <Input
              type="date"
              label="Period To"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
            />
          </div>

          <div className="flex justify-end md:justify-start w-full md:w-auto">
            <Button
              color="blue"
              onClick={() => setShowCreateModal(true)}
              className="shrink-0 px-6 h-[44px]"
            >
              Create Invoice
            </Button>
          </div>
        </div>
      )}

      {/* ---------- DESKTOP TABLE ---------- */}
      <div className="hidden md:block overflow-x-auto">
        <table className="min-w-full bg-white border divide-y divide-gray-200">
          <thead className="bg-gray-100">
            <tr>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900 max-w-[200px]">
                Invoice Number
              </th>
              {!isCapAdmin && (
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                  Status
                </th>
              )}
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                Period Start
              </th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                Period End
              </th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                Organization
              </th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                Route Type
              </th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                Amount
              </th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                Bookings Count
              </th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                Date Created
              </th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {currentItems.map((s) => (
              <tr key={s.id}>
                <td className="px-6 py-4 text-sm max-w-[200px]">
                  {s.invoiceNumber}
                </td>
                {!isCapAdmin && (
                  <td className="px-6 py-4 text-sm">{s.status}</td>
                )}
                <td className="px-6 py-4 text-sm">
                  {formatDate(s.periodStart)}
                </td>
                <td className="px-6 py-4 text-sm">{formatDate(s.periodEnd)}</td>
                <td className="px-6 py-4 text-sm">{s.organization}</td>
                <td className="px-6 py-4 text-sm">{s.routeType || "-"}</td>
                <td className="px-6 py-4 text-sm">
                  {formatAmount(s.amount)} KES
                </td>
                <td className="px-6 py-4 text-sm">{s.bookingsCount}</td>
                <td className="px-6 py-4 text-sm">
                  {formatDate(s.dateCreated)}
                </td>
                <td className="px-6 py-4 text-sm">
                  <div className="flex items-center gap-2">
                    {/* Toggle & Delete – hidden for CAPADMIN */}
                    {!isCapAdmin && (
                      <>
                        <Tooltip content="Toggle Status">
                          <Switch
                            checked={s.status === "FINAL"}
                            onChange={() => toggleStatus(s.id)}
                          />
                        </Tooltip>
                        <Tooltip content="Discard">
                          <Button
                            variant="text"
                            className="p-0"
                            onClick={() => {
                              setDeleteId(s.id);
                              setShowDeleteDialog(true);
                            }}
                          >
                            <TrashIcon className="h-5 w-5 text-red-700" />
                          </Button>
                        </Tooltip>
                      </>
                    )}
                    <Tooltip content="Generate Statement">
                      <Button
                        variant="text"
                        className="p-0"
                        onClick={() => openGenerateModal("statement", s.id)}
                      >
                        <DocumentIcon className="h-5 w-5 text-blue-900" />
                      </Button>
                    </Tooltip>
                    <Tooltip content="Generate Invoice">
                      <Button
                        variant="text"
                        className="p-0"
                        onClick={() => openGenerateModal("invoice", s.id)}
                      >
                        <ArrowDownCircleIcon className="h-5 w-5 text-green-700" />
                      </Button>
                    </Tooltip>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* ---------- MOBILE CARDS ---------- */}
      <div className="md:hidden">
        {currentItems.map((s) => (
          <Card key={s.id} className="mb-4 p-4">
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <strong>Invoice:</strong> {s.invoiceNumber}
              </div>
              <div className="flex justify-between">
                <strong>Status:</strong> {s.status}
              </div>
              <div className="flex justify-between">
                <strong>Period:</strong> {formatDate(s.periodStart)} -{" "}
                {formatDate(s.periodEnd)}
              </div>
              <div className="flex justify-between">
                <strong>Org:</strong> {s.organization}
              </div>
              <div className="flex justify-between">
                <strong>Type:</strong> {s.routeType || "-"}
              </div>
              <div className="flex justify-between">
                <strong>Amount:</strong> {formatAmount(s.amount)} KES
              </div>
              <div className="flex justify-between">
                <strong>Bookings:</strong> {s.bookingsCount}
              </div>
              <div className="flex justify-between">
                <strong>Created:</strong> {formatDate(s.dateCreated)}
              </div>
            </div>
            <div className="mt-4 flex items-center justify-end gap-3">
              {!isCapAdmin && (
                <>
                  <Tooltip content="Toggle Status">
                    <Switch
                      checked={s.status === "FINAL"}
                      onChange={() => toggleStatus(s.id)}
                    />
                  </Tooltip>
                  <Tooltip content="Discard">
                    <Button
                      variant="text"
                      size="sm"
                      onClick={() => {
                        setDeleteId(s.id);
                        setShowDeleteDialog(true);
                      }}
                    >
                      <TrashIcon className="h-5 w-5 text-red-700" />
                    </Button>
                  </Tooltip>
                </>
              )}
              <Tooltip content="Generate Statement">
                <Button
                  variant="text"
                  size="sm"
                  onClick={() => openGenerateModal("statement", s.id)}
                >
                  <DocumentIcon className="h-5 w-5 text-blue-900" />
                </Button>
              </Tooltip>
              <Tooltip content="Generate Invoice">
                <Button
                  variant="text"
                  size="sm"
                  onClick={() => openGenerateModal("invoice", s.id)}
                >
                  <ArrowDownCircleIcon className="h-5 w-5 text-green-700" />
                </Button>
              </Tooltip>
            </div>
          </Card>
        ))}
      </div>

      {/* ---------- PAGINATION ---------- */}
      <div className="flex justify-between items-center mt-6">
        <Button
          onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
          disabled={currentPage === 1}
          color="blue"
          variant="outlined"
        >
          Previous
        </Button>
        <Typography>
          Page {currentPage} of {totalPages}
        </Typography>
        <Button
          onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
          disabled={currentPage === totalPages}
          color="blue"
          variant="outlined"
        >
          Next
        </Button>
      </div>

      {/* ---------- GENERATE MODAL ---------- */}
      <Dialog open={showGenerateModal} handler={setShowGenerateModal}>
        <DialogHeader>
          Generate {modalType === "statement" ? "Statement" : "Invoice"}
        </DialogHeader>
        <DialogBody>
          <div className="mb-4">
            <Typography className="mb-2">Recipient Emails:</Typography>
            <div className="flex flex-wrap gap-2 mb-2">
              {emails.map((e) => (
                <Chip
                  key={e}
                  value={e}
                  onClose={() => setEmails(emails.filter((x) => x !== e))}
                />
              ))}
            </div>
            <div className="flex gap-2">
              <Input
                type="text"
                label="Add Email(s) – comma/space"
                value={tempEmail}
                onChange={(e) => setTempEmail(e.target.value)}
                onKeyDown={(e) =>
                  e.key === "Enter" && (e.preventDefault(), addEmail())
                }
                className="flex-1"
              />
              <Button
                color="blue"
                size="sm"
                onClick={addEmail}
                disabled={!tempEmail.trim()}
              >
                Add
              </Button>
            </div>
          </div>
        </DialogBody>
        <DialogFooter>
          <Button
            variant="text"
            color="red"
            onClick={() => setShowGenerateModal(false)}
          >
            Cancel
          </Button>
          <Button
            color="blue"
            onClick={handleGenerateSubmit}
            disabled={generateLoading || !emails.length}
          >
            {generateLoading ? "Generating..." : "Generate"}
          </Button>
        </DialogFooter>
      </Dialog>

      {/* ---------- CREATE INVOICE MODAL ---------- */}
      <Dialog open={showCreateModal} handler={setShowCreateModal}>
        <DialogHeader>Create Invoice</DialogHeader>
        <DialogBody className="space-y-4">
          <Select
            label="Client"
            value={newInvoice.client}
            onChange={(v) => setNewInvoice({ ...newInvoice, client: v })}
          >
            {clients.map((c) => (
              <Option key={c.id} value={c.id}>
                {c.name}
              </Option>
            ))}
          </Select>
          <Input
            type="date"
            label="Period Start"
            value={newInvoice.periodStart}
            onChange={(e) =>
              setNewInvoice({ ...newInvoice, periodStart: e.target.value })
            }
          />
          <Input
            type="date"
            label="Period End"
            value={newInvoice.periodEnd}
            onChange={(e) =>
              setNewInvoice({ ...newInvoice, periodEnd: e.target.value })
            }
          />
          <Select
            label="Route Type"
            value={newInvoice.routeType}
            onChange={(v) => setNewInvoice({ ...newInvoice, routeType: v })}
          >
            <Option value="REGULAR">Regular</Option>
            <Option value="SECURITY">Security</Option>
          </Select>
        </DialogBody>
        <DialogFooter>
          <Button
            variant="text"
            color="red"
            onClick={() => setShowCreateModal(false)}
          >
            Cancel
          </Button>
          <Button
            color="blue"
            onClick={handleCreateInvoice}
            disabled={createLoading}
          >
            {createLoading ? "Creating..." : "Create"}
          </Button>
        </DialogFooter>
      </Dialog>

      {/* ---------- DELETE CONFIRM ---------- */}
      <Dialog open={showDeleteDialog} handler={setShowDeleteDialog}>
        <DialogHeader>Confirm Discard</DialogHeader>
        <DialogBody>
          Are you sure you want to discard this statement?
        </DialogBody>
        <DialogFooter>
          <Button
            variant="text"
            color="red"
            onClick={() => setShowDeleteDialog(false)}
          >
            Cancel
          </Button>
          <Button color="blue" onClick={confirmDiscard}>
            Confirm
          </Button>
        </DialogFooter>
      </Dialog>

      <ToastContainer position="top-right" />
    </div>
  );
};

export default StatementsPage;
