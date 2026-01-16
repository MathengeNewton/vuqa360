import React, { useState } from "react";
import PropTypes from "prop-types";
import {
  Card,
  CardHeader,
  CardBody,
  CardFooter,
  Typography,
  Button,
  Input,
  Select,
  Option,
} from "@material-tailwind/react";
import AggregatedTableComponent from "./aggregateTableComponent";
import {
  ChevronUpDownIcon,
  MagnifyingGlassIcon,
  PlusCircleIcon,
  UserPlusIcon,
  ArrowUpTrayIcon,
  ArrowDownTrayIcon,
  EyeIcon,
  Cog8ToothIcon,
} from "@heroicons/react/24/outline";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx";
import { useNavigate } from "react-router-dom";

const formatDate = (dateString) => {
  const options = {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  };

  const date = new Date(dateString);
  if (isNaN(date)) return dateString;

  return date.toLocaleString("en-GB", options).replace(",", "");
};

export const ReusableTableComponent = ({
  headers,
  columns,
  data,
  hideCreateButton,
  titleClickable,
  titleClickableUrl,
  handleSettingsEditLink,
  handleSettingsDeleteLink,
  handleSettingsViewLink,
  handleAddNewLink,
  handleImportLink,
  handleRowClick,
  enableImport,
  enableAddNew,
  title,
  isLoading = false,
  onPageChange,
  paginationData,
  createEntityLink,
  exportHeaders,
  exportColumns,
}) => {
  const handleExport = () => {
    const currentDate = new Date().toISOString().split("T")[0];
    const filename = `${title || "table"}_${currentDate}.xlsx`;

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Sheet1");
    XLSX.writeFile(wb, filename);
  };
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortConfig, setSortConfig] = useState({ key: null, direction: "asc" });

  const handlePageChange = (newPage) => {
    setPage(newPage);
    if (onPageChange) {
      onPageChange(newPage);
    }
  };

  // Handle sorting
  const handleSort = (column) => {
    let direction = "asc";
    if (sortConfig.key === column && sortConfig.direction === "asc") {
      direction = "desc";
    }
    setSortConfig({ key: column, direction });
  };

  // Filter and sort data
  const processedData = data
    .filter((item) => {
      if (!searchQuery) return true;
      return columns.some((col) => {
        const value = item[col];
        return (
          value &&
          value.toString().toLowerCase().includes(searchQuery.toLowerCase())
        );
      });
    })
    .sort((a, b) => {
      if (!sortConfig.key) return 0;

      const aValue = a[sortConfig.key];
      const bValue = b[sortConfig.key];

      if (aValue === bValue) return 0;

      const comparison = aValue > bValue ? 1 : -1;
      return sortConfig.direction === "desc" ? comparison * -1 : comparison;
    });

  const exportToPDF = () => {
    const doc = new jsPDF();
    doc.text(title || "Exported Data", 14, 10);

    const tableData = processedData.map((item) =>
      columns.map((col) => {
        let value = item[col];
        if (typeof value === "object" && value !== null) {
          return JSON.stringify(value);
        }
        return value;
      })
    );

    autoTable(doc, {
      head: [headers],
      body: tableData,
      startY: 20,
    });

    doc.save(`${title || "exported-data"}.pdf`);
  };

  const formatDate = (dateString) => {
    if (!dateString) return "";
    try {
      // Handle ISO date strings (e.g., 2025-04-11T00:00:00.000Z)
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return dateString;

      // Convert to local timezone
      const localDate = new Date(
        date.getTime() - date.getTimezoneOffset() * 60000
      );
      const month = String(localDate.getMonth() + 1).padStart(2, "0");
      const day = String(localDate.getDate()).padStart(2, "0");
      const year = localDate.getFullYear();
      const hours = String(localDate.getHours()).padStart(2, "0");
      const minutes = String(localDate.getMinutes()).padStart(2, "0");

      return `${day}/${month}/${year} ${hours}:${minutes}`;
    } catch (error) {
      console.error("Error formatting date:", error);
      return dateString;
    }
  };

  const exportToExcel = () => {
    const now = new Date();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    const year = now.getFullYear();
    const currentDate = `${year}-${month}-${day}`;

    const pathname = window.location.pathname;
    const pageName = pathname.split("/").filter(Boolean).pop() || "table";
    const exportTitle = title || pageName;
    const cleanTitle = exportTitle
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, "")
      .replace(/\s+/g, "_")
      .trim();

    const filename = `${cleanTitle}_${currentDate}.xlsx`;

    const finalColumns = exportColumns || columns;
    const finalHeaders = exportHeaders || headers;

    // Format data using finalColumns
    const formattedData = processedData.map((row) => {
      const newRow = {};
      finalColumns.forEach((col) => {
        const value = row[col];
        if (
          typeof value === "string" &&
          (value.includes("T") || /^\d{4}-\d{2}-\d{2}/.test(value))
        ) {
          newRow[col] = formatDate(value);
        } else {
          newRow[col] = value;
        }
      });
      return newRow;
    });

    // Create worksheet with data only
    const worksheet = XLSX.utils.aoa_to_sheet([
      finalHeaders, // Row 1: Headers
      ...formattedData.map((row) => finalColumns.map((col) => row[col])),
    ]);

    // Set column widths
    worksheet["!cols"] = finalColumns.map((col, idx) => {
      const maxLength = Math.max(
        String(finalHeaders[idx] || "").length,
        ...formattedData.map((row) => String(row[col] || "").length)
      );
      return { wch: Math.max(maxLength * 1.2, 12) };
    });

    // Column widths
    const columnWidths = finalColumns.reduce((acc, col) => {
      const maxLength = Math.max(
        String(finalHeaders[finalColumns.indexOf(col)] || "").length,
        ...formattedData.map((row) => String(row[col] || "").length)
      );
      acc[col] = { wch: Math.max(maxLength * 1.2, 12) };
      return acc;
    }, {});
    worksheet["!cols"] = Object.values(columnWidths);

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, cleanTitle || "Sheet1");
    XLSX.writeFile(workbook, filename);
  };

  const onRowClick = (item) => {
    if (handleRowClick) {
      handleRowClick(item);
    } else if (titleClickable && titleClickableUrl) {
      const url = titleClickableUrl.replace(":id", item.id);
      navigate(url);
    }
  };

  const handleCreateNew = () => {
    if (createEntityLink) {
      navigate(createEntityLink);
    }
  };

  return (
    <div className="w-full h-full overflow-x-auto">
      <Card className="w-full h-full flex flex-col">
        <CardHeader floated={false} shadow={false} className="rounded-none p-2">
          <div className="flex flex-col items-center justify-between gap-2 md:flex-row md:gap-4">
            <div className="flex flex-col gap-2 w-full md:w-auto">
              <div className="w-full md:w-72">
                <Input
                  type="search"
                  label="Search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="!border-blue-gray-200 focus:!border-blue-500"
                  labelProps={{
                    className: "!text-blue-gray-400",
                  }}
                  icon={
                    <MagnifyingGlassIcon className="h-5 w-5 text-blue-gray-300" />
                  }
                />
              </div>
            </div>
            <div className="flex flex-wrap gap-2 items-center justify-center md:justify-end w-full md:w-auto">
              <div className="flex gap-2 flex-wrap justify-center md:justify-end w-full md:w-auto mt-2 md:mt-0">
                <Button
                  variant="outlined"
                  size="sm"
                  className="flex items-center gap-2 text-sm md:text-base h-9 md:h-10"
                  onClick={exportToExcel}
                >
                  <ArrowDownTrayIcon strokeWidth={2} className="h-4 w-4" />{" "}
                  Export
                </Button>

                {enableAddNew && handleAddNewLink && (
                  <Button
                    className="flex items-center gap-2 text-sm md:text-base h-9 md:h-10"
                    onClick={handleAddNewLink}
                    size="sm"
                  >
                    <UserPlusIcon strokeWidth={2} className="h-4 w-4" /> Add New
                  </Button>
                )}
                {!hideCreateButton && createEntityLink && (
                  <Button
                    className="flex items-center gap-2 text-sm md:text-base h-9 md:h-10"
                    onClick={handleCreateNew}
                    size="sm"
                  >
                    <PlusCircleIcon strokeWidth={2} className="h-4 w-4" />{" "}
                    Create
                  </Button>
                )}
                {enableImport && handleImportLink && (
                  <Button
                    className="flex items-center gap-2 text-sm md:text-base h-9 md:h-10"
                    onClick={handleImportLink}
                    size="sm"
                    variant="outlined"
                  >
                    <ArrowUpTrayIcon strokeWidth={2} className="h-4 w-4" />{" "}
                    Import
                  </Button>
                )}
              </div>
            </div>
          </div>
        </CardHeader>
        <CardBody className="p-0 flex-grow overflow-auto h-96">
          {isLoading ? (
            <div className="flex justify-center items-center h-full w-full">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
            </div>
          ) : processedData.length === 0 ? (
            <Typography
              variant="small"
              color="blue-gray"
              className="p-4 text-center w-full"
            >
              No data available
            </Typography>
          ) : (
            <table className="w-full text-small text-left text-gray-500 dark:text-gray-400">
              <thead className="text-xs text-gray-100 uppercase bg-gray-600 dark:bg-gray-800 dark:text-gray-300 sticky top-0 z-10">
                <tr>
                  {headers.map((header, index) => (
                    <th
                      key={index}
                      scope="col"
                      className="px-6 py-3 font-medium text-xs md:text-sm cursor-pointer hover:bg-gray-700 transition-colors"
                      onClick={() => handleSort(columns[index])}
                    >
                      <div className="flex items-center justify-between gap-1 w-full">
                        <span>{header}</span>
                        <div className="flex flex-col">
                          <ChevronUpDownIcon
                            className={`h-4 w-4 ${
                              sortConfig.key === columns[index]
                                ? "text-blue-500"
                                : "text-gray-400"
                            }`}
                          />
                        </div>
                      </div>
                    </th>
                  ))}
                  <th
                    scope="col"
                    className="px-6 py-3 font-medium text-xs md:text-sm"
                  >
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="w-full overflow-y-auto overflow-x-hidden">
                {processedData.map((item, rowIndex) => (
                  <tr
                    key={rowIndex}
                    className="bg-white border-b dark:bg-gray-800 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 w-full"
                  >
                    {columns.map((column, colIndex) => (
                      <td
                        key={colIndex}
                        className={`px-6 py-4 text-xs md:text-sm text-gray-900 dark:text-white`}
                      >
                        {item[column] === true
                          ? "Yes"
                          : item[column] === false
                          ? "No"
                          : typeof item[column] === "string" &&
                            (item[column].includes("T") ||
                              /^\d{4}-\d{2}-\d{2}/.test(item[column]))
                          ? formatDate(item[column])
                          : item[column]}
                      </td>
                    ))}
                    <td className="px-6 py-4 text-gray-900 dark:text-white w-16">
                      <div className="flex items-center gap-2 w-full justify-end">
                        {handleSettingsEditLink && (
                          <button
                            className="font-medium text-blue-600 dark:text-blue-500 hover:underline"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleSettingsEditLink(item);
                            }}
                          >
                            Edit
                          </button>
                        )}
                        {handleSettingsDeleteLink && (
                          <button
                            className="font-medium text-red-600 dark:text-red-500 hover:underline"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleSettingsDeleteLink(item);
                            }}
                          >
                            Delete
                          </button>
                        )}
                        {(titleClickableUrl || handleSettingsViewLink) && (
                          <button
                            className="font-medium text-green-600 dark:text-green-500 hover:underline p-1 rounded-full hover:bg-green-100 dark:hover:bg-green-900"
                            onClick={(e) => {
                              e.stopPropagation();
                              if (handleSettingsViewLink) {
                                handleSettingsViewLink(item);
                              } else {
                                const url = titleClickableUrl.replace(
                                  ":id",
                                  item.id
                                );
                                navigate(url);
                              }
                            }}
                          >
                            <EyeIcon className="h-5 w-5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardBody>
        <CardFooter className="flex items-center justify-between border-t border-blue-gray-50 p-4">
          <div className="flex flex-col items-center gap-2 md:flex-row md:gap-4 w-full justify-between">
            <Typography
              variant="small"
              color="blue-gray"
              className="font-normal text-xs md:text-sm w-full md:w-auto text-center md:text-left"
            >
              {data.length > 0 ? (
                paginationData ? (
                  <>
                    Showing{" "}
                    <strong>
                      {(paginationData.currentPage - 1) *
                        paginationData.itemsPerPage +
                        1}
                    </strong>{" "}
                    to{" "}
                    <strong>
                      {Math.min(
                        paginationData.totalItems,
                        paginationData.currentPage * paginationData.itemsPerPage
                      )}
                    </strong>{" "}
                    of <strong>{paginationData.totalItems}</strong> results
                  </>
                ) : (
                  <>
                    Showing <strong>1</strong> to <strong>{data.length}</strong>{" "}
                    of <strong>{data.length}</strong> results
                  </>
                )
              ) : (
                "No results found"
              )}
            </Typography>
            {paginationData && (
              <div className="flex gap-1 md:gap-2 w-full md:w-auto justify-center md:justify-end">
                <Button
                  variant="outlined"
                  size="sm"
                  className="h-8 md:h-9 text-xs md:text-sm"
                  onClick={() => onPageChange(1)}
                  disabled={paginationData.currentPage === 1}
                >
                  First
                </Button>
                <Button
                  variant="outlined"
                  size="sm"
                  className="h-8 md:h-9 text-xs md:text-sm"
                  onClick={() => onPageChange(paginationData.currentPage - 1)}
                  disabled={paginationData.currentPage === 1}
                >
                  Previous
                </Button>
                <Button
                  variant="outlined"
                  size="sm"
                  className="h-8 md:h-9 text-xs md:text-sm"
                  onClick={() => onPageChange(paginationData.currentPage + 1)}
                  disabled={
                    paginationData.currentPage === paginationData.totalPages
                  }
                >
                  Next
                </Button>
                <Button
                  variant="outlined"
                  size="sm"
                  className="h-8 md:h-9 text-xs md:text-sm"
                  onClick={() => onPageChange(paginationData.totalPages)}
                  disabled={
                    paginationData.currentPage === paginationData.totalPages
                  }
                >
                  Last
                </Button>
              </div>
            )}
          </div>
        </CardFooter>
      </Card>
    </div>
  );
};

ReusableTableComponent.propTypes = {
  headers: PropTypes.arrayOf(PropTypes.string).isRequired,
  columns: PropTypes.arrayOf(PropTypes.string).isRequired,
  data: PropTypes.arrayOf(PropTypes.object).isRequired,
  statistics: PropTypes.arrayOf(
    PropTypes.shape({
      label: PropTypes.string,
      value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    })
  ),
  sortableColumns: PropTypes.arrayOf(PropTypes.string),
  searchEnabled: PropTypes.bool,
  titleClickable: PropTypes.bool,
  titleClickableUrl: PropTypes.string,
  titleColumnIndex: PropTypes.number,
  settingsColumn: PropTypes.bool,
  handleSettingsEditLink: PropTypes.func,
  handleSettingsDeleteLink: PropTypes.func,
  handleSettingsViewLink: PropTypes.func,
  handleAddNewLink: PropTypes.func,
  handleImportLink: PropTypes.func,
  handleRowClick: PropTypes.func,
  enableExport: PropTypes.bool,
  enableImport: PropTypes.bool,
  enableAddNew: PropTypes.bool,
  title: PropTypes.string,
  isLoading: PropTypes.bool,
  onPageChange: PropTypes.func,
  paginationData: PropTypes.shape({
    currentPage: PropTypes.number.isRequired,
    itemsPerPage: PropTypes.number.isRequired,
    totalItems: PropTypes.number.isRequired,
    totalPages: PropTypes.number.isRequired,
  }),
  createEntityLink: PropTypes.string,
  exportHeaders: PropTypes.arrayOf(PropTypes.string),
  exportColumns: PropTypes.arrayOf(PropTypes.string),
};

ReusableTableComponent.defaultProps = {
  statistics: [],
  sortableColumns: [],
  searchEnabled: true,
  titleClickable: false,
  titleClickableUrl: "",
  titleColumnIndex: 0,
  settingsColumn: false,
  handleSettingsEditLink: null,
  handleSettingsDeleteLink: null,
  handleSettingsViewLink: null,
  handleAddNewLink: null,
  handleImportLink: null,
  handleRowClick: null,
  enableExport: true, // Export is enabled by default
  enableImport: false,
  enableAddNew: false,
  title: "",
  isLoading: false,
  onPageChange: null,
  paginationData: null,
  createEntityLink: "",
  exportHeaders: null,
  exportColumns: null,
};
