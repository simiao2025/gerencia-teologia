import { Switch, Route, Redirect } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/theme-provider";
import { AuthProvider, useAuth } from "@/lib/auth";

import NotFound from "@/pages/not-found";
import Home from "@/pages/home";
import About from "@/pages/about";
import Enrollment from "@/pages/enrollment";
import Login from "@/pages/login";

import { PortalLayout } from "@/pages/portal/layout";
import StudentDashboard from "@/pages/portal/dashboard";
import StudentProfile from "@/pages/portal/profile";
import StudentCourses from "@/pages/portal/courses";
import StudentOrders from "@/pages/portal/orders";
import OrderDetail from "@/pages/portal/order-detail";

import { AdminLayout } from "@/pages/admin/layout";
import AdminDashboard from "@/pages/admin/dashboard";
import AdminStudents from "@/pages/admin/students";
import AdminCourses from "@/pages/admin/courses";
import AdminOrders from "@/pages/admin/orders";
import AdminSubnucleos from "@/pages/admin/subnucleos";
import AdminMonitors from "@/pages/admin/monitors";
import AdminDirectors from "@/pages/admin/directors";

function ProtectedRoute({ children, allowedRoles }: { children: React.ReactNode; allowedRoles?: string[] }) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    return <Redirect to="/login" />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Redirect to={user.role === "STUDENT" ? "/portal" : "/admin"} />;
  }

  return <>{children}</>;
}

function PublicRouter() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/sobre" component={About} />
      <Route path="/matricula" component={Enrollment} />
      <Route path="/login" component={Login} />
      <Route component={NotFound} />
    </Switch>
  );
}

function PortalRouter() {
  return (
    <ProtectedRoute allowedRoles={["STUDENT"]}>
      <PortalLayout>
        <Switch>
          <Route path="/portal" component={StudentDashboard} />
          <Route path="/portal/perfil" component={StudentProfile} />
          <Route path="/portal/disciplinas" component={StudentCourses} />
          <Route path="/portal/pedidos" component={StudentOrders} />
          <Route path="/portal/pedidos/:id" component={OrderDetail} />
          <Route component={NotFound} />
        </Switch>
      </PortalLayout>
    </ProtectedRoute>
  );
}

function AdminRouter() {
  return (
    <ProtectedRoute allowedRoles={["ADMIN", "MONITOR"]}>
      <AdminLayout>
        <Switch>
          <Route path="/admin" component={AdminDashboard} />
          <Route path="/admin/alunos" component={AdminStudents} />
          <Route path="/admin/disciplinas" component={AdminCourses} />
          <Route path="/admin/pedidos" component={AdminOrders} />
          <Route path="/admin/subnucleos" component={AdminSubnucleos} />
          <Route path="/admin/monitores" component={AdminMonitors} />
          <Route path="/admin/diretoria" component={AdminDirectors} />
          <Route component={NotFound} />
        </Switch>
      </AdminLayout>
    </ProtectedRoute>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/portal/:rest*" component={PortalRouter} />
      <Route path="/admin/:rest*" component={AdminRouter} />
      <Route component={PublicRouter} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AuthProvider>
          <TooltipProvider>
            <Toaster />
            <Router />
          </TooltipProvider>
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
