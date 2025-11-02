import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Login from "@/pages/Login";
import Dashboard from "@/pages/Dashboard";
import CaseList from "@/pages/CaseList";
import CaseDetailUnassigned from "@/pages/CaseDetailUnassigned";
import CaseDetailRequested from "@/pages/CaseDetailRequested";
import CaseDetailInProgress from "@/pages/CaseDetailInProgress";
import CaseDetailCompleted from "@/pages/CaseDetailCompleted";
import ConsultationReservationList from "@/pages/ConsultationReservationList";
import ConsultationReservationDetail from "@/pages/ConsultationReservationDetail";
import ConsultationList from "@/pages/ConsultationList";
import ConsultationDetail from "@/pages/ConsultationDetail";
import EngagementList from "@/pages/EngagementList";
import EngagementContractCreate from "@/pages/EngagementContractCreate";
import EngagementContractView from "@/pages/EngagementContractView";
import SettlementList from "@/pages/SettlementList";
import SettlementDocumentCreate from "@/pages/SettlementDocumentCreate";
import SettlementDocumentView from "@/pages/SettlementDocumentView";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Login} />
      <Route path="/dashboard" component={Dashboard} />
      <Route path="/cases/unassigned/:id" component={CaseDetailUnassigned} />
      <Route path="/cases/requested/:id" component={CaseDetailRequested} />
      <Route path="/cases/in-progress/:id" component={CaseDetailInProgress} />
      <Route path="/cases/completed/:id" component={CaseDetailCompleted} />
      <Route path="/cases/unassigned" component={CaseList} />
      <Route path="/cases/requested" component={CaseList} />
      <Route path="/cases/in-progress" component={CaseList} />
      <Route path="/cases/completed" component={CaseList} />
      <Route path="/consultation-reservations" component={ConsultationReservationList} />
      <Route path="/consultation-reservations/:id" component={ConsultationReservationDetail} />
      <Route path="/consultations" component={ConsultationList} />
      <Route path="/consultations/:id" component={ConsultationDetail} />
      <Route path="/engagements" component={EngagementList} />
      <Route path="/engagements/:id/create-contract" component={EngagementContractCreate} />
      <Route path="/engagements/:id/contract" component={EngagementContractView} />
      <Route path="/settlements" component={SettlementList} />
      <Route path="/settlements/:id/create-document" component={SettlementDocumentCreate} />
      <Route path="/settlements/:id/document" component={SettlementDocumentView} />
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
