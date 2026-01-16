import { Routes, Route } from "react-router-dom";
import { Sidenav, DashboardNavbar, Footer } from "@/widgets/layout";
import routes from "@/routes";
import { useMaterialTailwindController } from "@/context";
import { useAuth } from "@/context/auth";

// Define or import the renderRoutes function
const renderRoutes = (pages) => {
  return pages.map(({ path, element, users, children }) => {
    if (children?.length) {
      return (
        <Route key={path} path={path} element={element}>
          {renderRoutes(children)}
        </Route>
      );
    } else {
      return <Route key={path} path={path} element={element} />;
    }
  });
};

export function Dashboard() {
  const [controller] = useMaterialTailwindController();
  const { sidenavType } = controller;
  const { isAuthenticated, isLoading, userDetails } = useAuth(); // Use AuthContext

  // Early return if loading or not authenticated
  if (isLoading || !isAuthenticated) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-blue-gray-50/50">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const userRole = userDetails?.roles;

  let filteredRoutes;
  if (userRole === "CAPADMIN") {
    // CAPADMIN: Only the CAPADMIN section (1 menu)
    filteredRoutes = routes.filter((r) => r.title === "CAPADMIN");
  } else {
    // Non-CAPADMIN (e.g., super-admin): Combine General + settings into one "Dashboard" section (1 menu)
    const general = routes.find((r) => r.title === "General");
    const settings = routes.find((r) => r.title === "settings");
    const combinedPages = [
      ...(general?.pages || []),
      ...(settings?.pages || []),
    ].filter(
      (page) =>
        page.users === "ALL" ||
        page.users === "ADMINS" ||
        userRole === page.users
    );
    filteredRoutes = [
      {
        title: "Dashboard",
        layout: "dashboard",
        pages: combinedPages,
      },
    ];
  }

  return (
    <div className="flex flex-col min-h-screen bg-blue-gray-50/50">
      <Sidenav
        routes={filteredRoutes || []}
        brandImg={
          sidenavType === "dark"
            ? "https://sidewaystoursandcarhire.com/images/logo.png"
            : "https://sidewaystoursandcarhire.com/images/logo.png"
        }
        userRole={userRole} // Pass userRole explicitly to Sidenav
      />
      <div className="flex flex-col flex-grow p-4 xl:ml-80">
        <DashboardNavbar />
        <div className="flex-grow">
          <Routes>
            {routes.map(
              ({ layout, pages }) =>
                (layout === "dashboard" || layout === "services") &&
                renderRoutes(pages)
            )}
          </Routes>
        </div>
        <Footer />
      </div>
    </div>
  );
}

Dashboard.displayName = "/src/layout/dashboard.jsx";

export default Dashboard;
