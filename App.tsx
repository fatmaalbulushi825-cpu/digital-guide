
import React, { useState, useEffect, useCallback } from 'react';
import { Student } from './types';

// Constants
const GOOGLE_SHEET_URL = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vRqb38Oec1sDIMY1wXS4AhJNecIDzctRIuAia4oD4W1HBzKthlBwAxv6BoVHX4KGSbglCPVokOSa_IR/pub?output=csv';
const CIVIL_ID_COLUMN_NAME = 'الرقم المدني';

// Helper function to parse CSV text into an array of Student objects
const parseCSV = (csvText: string): Student[] => {
  const lines = csvText.trim().split('\n');
  if (lines.length < 2) return [];

  const headers = lines[0].split(',').map(header => header.trim());
  const data: Student[] = [];

  for (let i = 1; i < lines.length; i++) {
    const values = lines[i].split(',').map(value => value.trim());
    const row: Student = {};
    headers.forEach((header, index) => {
      row[header] = values[index] || '';
    });
    data.push(row);
  }
  return data;
};

// Main App Component
const App: React.FC = () => {
  const [sheetData, setSheetData] = useState<Student[]>([]);
  const [civilId, setCivilId] = useState<string>('');
  const [foundStudent, setFoundStudent] = useState<Student | null>(null);
  const [error, setError] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSearching, setIsSearching] = useState<boolean>(false);

  const loadSheetData = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const response = await fetch(GOOGLE_SHEET_URL);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const csvText = await response.text();
      const parsedData = parseCSV(csvText);
      setSheetData(parsedData);
    } catch (err) {
      console.error("Failed to load Google Sheet data:", err);
      setError('عذراً، حدث خطأ أثناء جلب البيانات. يرجى المحاولة لاحقاً.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSheetData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleFetchStudentData = () => {
    setError('');
    setFoundStudent(null);
    setIsSearching(true);

    if (!civilId.trim()) {
      setError('الرجاء إدخال الرقم المدني.');
      setIsSearching(false);
      return;
    }

    if (sheetData.length === 0 && !isLoading) {
        setError('لم يتم تحميل بيانات الطلاب بعد، يرجى المحاولة مرة أخرى.');
        setIsSearching(false);
        return;
    }

    const student = sheetData.find(row => row[CIVIL_ID_COLUMN_NAME] === civilId.trim());

    setTimeout(() => { // Simulate a small delay for better UX
        if (student) {
            setFoundStudent(student);
        } else {
            setError('لم يتم العثور على بيانات لهذا الرقم المدني.');
        }
        setIsSearching(false);
    }, 300);
  };

  const handleKeyPress = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      handleFetchStudentData();
    }
  };

  return (
    <div className="bg-[#f0fafa] min-h-screen flex flex-col items-center text-[#333]">
      <header className="bg-[#40e0d0] text-white py-4 w-full shadow-lg text-center">
        <h1 className="text-2xl md:text-4xl font-bold">مدرسة حليمة السعدية للبنات</h1>
      </header>

      <main className="container w-full max-w-3xl mx-auto my-5 p-5 bg-white rounded-xl shadow-2xl text-center">
        <h2 className="text-[#20b2aa] text-2xl md:text-3xl font-bold mb-6">المرشد الرقمي</h2>
        
        <div className="flex flex-col items-center gap-4 mb-6">
          <label htmlFor="civilId" className="text-lg font-bold">الرقم المدني:</label>
          <input
            type="text"
            id="civilId"
            value={civilId}
            onChange={(e) => setCivilId(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="أدخل الرقم المدني هنا"
            className="w-4/5 max-w-xs p-3 border-2 border-[#a7e4de] rounded-lg text-center transition-all duration-300 focus:outline-none focus:border-[#20b2aa] focus:ring-2 focus:ring-[#20b2aa]/50"
            disabled={isLoading}
          />
          <button
            onClick={handleFetchStudentData}
            className="bg-[#20b2aa] text-white py-3 px-8 rounded-lg text-lg font-bold cursor-pointer transition-all duration-300 hover:bg-[#1a9c94] hover:-translate-y-0.5 disabled:bg-gray-400 disabled:cursor-not-allowed disabled:transform-none"
            disabled={isLoading || isSearching}
          >
            {isSearching ? 'جار البحث...' : 'عرض البيانات'}
          </button>
        </div>
        
        {isLoading && <p className="text-[#20b2aa] font-bold mt-4">جار تحميل البيانات...</p>}
        {error && <p className="text-red-600 mt-4 font-bold">{error}</p>}
        
        <div 
          id="student-data"
          className={`mt-8 text-right border-t border-[#a7e4de] pt-5 transition-all duration-500 ease-out overflow-hidden ${foundStudent ? 'max-h-[1000px] opacity-100' : 'max-h-0 opacity-0'}`}
        >
          {foundStudent && Object.entries(foundStudent).map(([key, value]) => (
            key !== CIVIL_ID_COLUMN_NAME && (
              <div key={key} className="bg-[#f0fafa] p-3 rounded-lg mb-3 border-r-4 border-[#40e0d0] flex flex-col sm:flex-row justify-between sm:items-center">
                <strong className="text-[#20b2aa] min-w-[120px] mb-1 sm:mb-0">{key}:</strong>
                <span>{value}</span>
              </div>
            )
          ))}
        </div>
      </main>
    </div>
  );
};

export default App;
