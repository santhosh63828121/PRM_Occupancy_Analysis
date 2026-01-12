import * as XLSX from 'xlsx';
import { BookingData, RouteData } from '@/types/booking';

export function parseExcelFile(file: File): Promise<BookingData> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        
        // Convert to JSON with header
        const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 }) as any[][];
        
        if (jsonData.length < 2) {
          throw new Error('Excel file is empty or has no data rows');
        }
        
        const headerRow = jsonData[0];
        const dates: string[] = [];
        
        // Extract dates from header (starting from column index after route info)
        // Typically: Schedule Name is first column, followed by dates
        for (let i = 1; i < headerRow.length; i++) {
          const cellValue = headerRow[i];
          if (cellValue) {
            // Try to parse as date
            const dateStr = parseDateFromHeader(cellValue);
            if (dateStr) {
              dates.push(dateStr);
            }
          }
        }
        
        const routes: RouteData[] = [];
        let totalSeatsBooked = 0;
        let zeroOccupancyCount = 0;
        let lowOccupancyCount = 0;
        let highOccupancyCount = 0;
        let totalOccupancyPercent = 0;
        let validEntries = 0;
        
        // Process each row (skip header)
        for (let rowIdx = 1; rowIdx < jsonData.length; rowIdx++) {
          const row = jsonData[rowIdx];
          if (!row || !row[0]) continue;
          
          const scheduleInfo = parseScheduleName(String(row[0]));
          const bookings: { [date: string]: number } = {};
          
          for (let i = 0; i < dates.length; i++) {
            const bookingValue = parseInt(row[i + 1]) || 0;
            bookings[dates[i]] = bookingValue;
            totalSeatsBooked += bookingValue;
            
            const occupancyPercent = scheduleInfo.seatCapacity > 0 
              ? (bookingValue / scheduleInfo.seatCapacity) * 100 
              : 0;
            
            if (bookingValue === 0) {
              zeroOccupancyCount++;
            } else if (bookingValue < 10) {
              lowOccupancyCount++;
            } else {
              highOccupancyCount++;
            }
            
            totalOccupancyPercent += occupancyPercent;
            validEntries++;
          }
          
          routes.push({
            id: `route-${rowIdx}`,
            scheduleName: scheduleInfo.name,
            routeDirection: scheduleInfo.direction,
            busType: scheduleInfo.busType,
            seatCapacity: scheduleInfo.seatCapacity,
            bookings
          });
        }
        
        const averageOccupancy = validEntries > 0 
          ? totalOccupancyPercent / validEntries 
          : 0;
        
        resolve({
          routes,
          dates,
          summary: {
            totalRoutes: routes.length,
            totalDates: dates.length,
            totalSeatsBooked,
            averageOccupancy,
            zeroOccupancyCount,
            lowOccupancyCount,
            highOccupancyCount
          }
        });
      } catch (error) {
        reject(error);
      }
    };
    
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsArrayBuffer(file);
  });
}

function parseDateFromHeader(value: any): string | null {
  if (!value) return null;
  
  // If it's already a string like "08 Jan - Thu"
  if (typeof value === 'string') {
    // Try to extract date from format like "08 Jan - Thu" or "08 Jan -"
    const match = value.match(/(\d{1,2})\s*([A-Za-z]{3})/);
    if (match) {
      const day = match[1].padStart(2, '0');
      const month = match[2];
      // Assume current year or next year based on month
      const year = new Date().getFullYear();
      return `${day} ${month} ${year}`;
    }
    return value;
  }
  
  // If it's an Excel serial date number
  if (typeof value === 'number') {
    const date = XLSX.SSF.parse_date_code(value);
    if (date) {
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      return `${String(date.d).padStart(2, '0')} ${months[date.m - 1]} ${date.y}`;
    }
  }
  
  return null;
}

function parseScheduleName(name: string): { 
  name: string; 
  direction: string; 
  busType: string; 
  seatCapacity: number 
} {
  // Parse format like "Chennai To Ooty - PRM026, 30 seats"
  // or "Ooty to Chennai - PRM025, 30 seats"
  
  const parts = name.split(',');
  const seatMatch = parts[parts.length - 1]?.match(/(\d+)\s*seats?/i);
  const seatCapacity = seatMatch ? parseInt(seatMatch[1]) : 34;
  
  const routePart = parts.slice(0, -1).join(',').trim();
  
  // Determine direction
  let direction = 'Unknown';
  const lowerName = name.toLowerCase();
  if (lowerName.includes('chennai to') || lowerName.includes('chennai→')) {
    direction = 'Chennai → South';
  } else if (lowerName.includes('to chennai') || lowerName.includes('→chennai')) {
    direction = 'South → Chennai';
  }
  
  // Determine bus type
  let busType = 'Standard';
  if (lowerName.includes('sleeper')) {
    busType = 'Sleeper';
  } else if (lowerName.includes('semi sleeper') || lowerName.includes('semi-sleeper')) {
    busType = 'Semi Sleeper';
  } else if (lowerName.includes('seater')) {
    busType = 'Seater';
  } else if (lowerName.includes('ac')) {
    busType = 'AC';
  }
  
  return {
    name: routePart || name,
    direction,
    busType,
    seatCapacity
  };
}

export function exportToExcel(data: any[], filename: string) {
  const ws = XLSX.utils.json_to_sheet(data);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Report');
  XLSX.writeFile(wb, `${filename}.xlsx`);
}
