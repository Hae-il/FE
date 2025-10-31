import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Login from "@/pages/Login";
import Dashboard from "@/pages/Dashboard";
import ConsultationReservationList from "@/pages/ConsultationReservationList";
import ConsultationReservationDetail from "@/pages/ConsultationReservationDetail";
import ConsultationList from "@/pages/ConsultationList";
import ConsultationDetail from "@/pages/ConsultationDetail";
import EngagementList from "@/pages/EngagementList";
import SettlementList from "@/pages/SettlementList";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Login} />
      <Route path="/dashboard" component={Dashboard} />
      <Route path="/consultation-reservations" component={ConsultationReservationList} />
      <Route path="/consultation-reservations/:id" component={ConsultationReservationDetail} />
      <Route path="/consultations" component={ConsultationList} />
      <Route path="/consultations/:id" component={ConsultationDetail} />
      <Route path="/engagements" component={EngagementList} />
      <Route path="/settlements" component={SettlementList} />
      <Route component={NotFound} />
    </Switch>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Router />
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}
