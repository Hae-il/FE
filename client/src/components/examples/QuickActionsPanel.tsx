import QuickActionsPanel from '../QuickActionsPanel';

export default function QuickActionsPanelExample() {
  return (
    <div className="p-8 max-w-2xl">
      <QuickActionsPanel 
        onNewCase={() => console.log('New case')}
        onSearchCases={() => console.log('Search cases')}
        onUploadDocument={() => console.log('Upload document')}
        onClientPortal={() => console.log('Client portal')}
        onGenerateReport={() => console.log('Generate report')}
        onTeamDirectory={() => console.log('Team directory')}
      />
    </div>
  );
}
