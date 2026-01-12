import { useState } from 'react';
import { BookingData, FilterState } from '@/types/booking';
import { parseExcelFile } from '@/utils/excelParser';
import { Header } from '@/components/dashboard/Header';
import { FileUpload } from '@/components/dashboard/FileUpload';
import { KPICards } from '@/components/dashboard/KPICards';
import { FilterPanel } from '@/components/dashboard/FilterPanel';
import { OccupancyTable } from '@/components/dashboard/OccupancyTable';
import { Charts } from '@/components/dashboard/Charts';
import { RouteSummaryTable } from '@/components/dashboard/RouteSummaryTable';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { LayoutDashboard, BarChart3, Table2, FileSpreadsheet } from 'lucide-react';

const initialFilters: FilterState = {
  routeSearch: '',
  routeDirection: '',
  dateRange: { start: null, end: null },
  dayFilter: [],
  occupancyFilter: 'all',
  busType: '',
};

const Index = () => {
  const [bookingData, setBookingData] = useState<BookingData | null>(null);
  const [filters, setFilters] = useState<FilterState>(initialFilters);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileUpload = async (file: File) => {
    setIsLoading(true);
    setError(null);
    
    try {
      const data = await parseExcelFile(file);
      setBookingData(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to parse Excel file');
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setBookingData(null);
    setFilters(initialFilters);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-background">
      <Header hasData={!!bookingData} onReset={handleReset} />
      
      <main className="container py-8">
        {!bookingData ? (
          <div className="max-w-4xl mx-auto py-16">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-foreground mb-4">
                Upload Your Booking Data
              </h2>
              <p className="text-muted-foreground text-lg max-w-xl mx-auto">
                Upload your advance booking Excel file to analyze route occupancy, 
                identify pricing opportunities, and optimize operations.
              </p>
            </div>
            
            <FileUpload 
              onFileUpload={handleFileUpload} 
              isLoading={isLoading}
              error={error}
            />
            
            <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
              <div className="p-6">
                <div className="w-12 h-12 rounded-full bg-success/10 flex items-center justify-center mx-auto mb-4">
                  <BarChart3 className="w-6 h-6 text-success" />
                </div>
                <h3 className="font-semibold text-foreground mb-2">Visual Analytics</h3>
                <p className="text-sm text-muted-foreground">
                  Interactive charts showing occupancy trends and route performance
                </p>
              </div>
              <div className="p-6">
                <div className="w-12 h-12 rounded-full bg-warning/10 flex items-center justify-center mx-auto mb-4">
                  <Table2 className="w-6 h-6 text-warning" />
                </div>
                <h3 className="font-semibold text-foreground mb-2">Smart Classification</h3>
                <p className="text-sm text-muted-foreground">
                  Auto-classify routes by occupancy: Critical, Low, and High performing
                </p>
              </div>
              <div className="p-6">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                  <FileSpreadsheet className="w-6 h-6 text-primary" />
                </div>
                <h3 className="font-semibold text-foreground mb-2">Export Reports</h3>
                <p className="text-sm text-muted-foreground">
                  Download fare recommendations and occupancy alerts as Excel
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-6 animate-fade-in">
            {/* KPI Cards */}
            <KPICards data={bookingData} />
            
            {/* Filter Panel */}
            <FilterPanel 
              filters={filters} 
              onFilterChange={setFilters}
              data={bookingData}
            />
            
            {/* Main Content Tabs */}
            <Tabs defaultValue="overview" className="space-y-6">
              <TabsList className="bg-muted/50 p-1">
                <TabsTrigger value="overview" className="gap-2">
                  <LayoutDashboard className="w-4 h-4" />
                  Overview
                </TabsTrigger>
                <TabsTrigger value="routes" className="gap-2">
                  <Table2 className="w-4 h-4" />
                  Routes
                </TabsTrigger>
                <TabsTrigger value="occupancy" className="gap-2">
                  <BarChart3 className="w-4 h-4" />
                  Occupancy Details
                </TabsTrigger>
              </TabsList>
              
              <TabsContent value="overview" className="space-y-6">
                <Charts data={bookingData} />
              </TabsContent>
              
              <TabsContent value="routes">
                <RouteSummaryTable data={bookingData} filters={filters} />
              </TabsContent>
              
              <TabsContent value="occupancy">
                <OccupancyTable data={bookingData} filters={filters} />
              </TabsContent>
            </Tabs>
          </div>
        )}
      </main>
      
      {/* Footer */}
      <footer className="border-t mt-auto">
        <div className="container py-6">
          <p className="text-center text-sm text-muted-foreground">
            OmniBus Booking Analytics Dashboard • Designed for Revenue Management & Operations Teams
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
