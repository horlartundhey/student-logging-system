import React, { useState, useEffect } from 'react';
import ClassLoggingForm from './components/ClassLoggingForm';
import LogsTable from './components/LogsTable';
import MonthlySummaryModal from './components/MonthlySummaryModal';

const App = () => {
  const [logs, setLogs] = useState({});
  const [filteredLogs, setFilteredLogs] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState('');
  const [selectedMonth, setSelectedMonth] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [summaryStudent, setSummaryStudent] = useState('');
  const [summaryMonth, setSummaryMonth] = useState('');

  // Load data from localStorage on component mount
  useEffect(() => {
    const savedLogs = localStorage.getItem('studentClassLogs');
    if (savedLogs) {
      try {
        const parsedLogs = JSON.parse(savedLogs);
        setLogs(parsedLogs);
      } catch (error) {
        console.error('Error parsing saved logs:', error);
      }
    }
  }, []);

  // Save data to localStorage whenever logs change
  useEffect(() => {
    localStorage.setItem('studentClassLogs', JSON.stringify(logs));
    updateFilteredLogs();
  }, [logs, selectedStudent, selectedMonth]);

  // Update filtered logs based on current filters
  const updateFilteredLogs = () => {
    const allLogs = [];
    
    Object.keys(logs).forEach(studentName => {
      logs[studentName].forEach(date => {
        allLogs.push({ studentName, date });
      });
    });

    let filtered = allLogs;

    // Filter by student
    if (selectedStudent && selectedStudent !== 'all') {
      filtered = filtered.filter(log => log.studentName === selectedStudent);
    }

    // Filter by month
    if (selectedMonth) {
      filtered = filtered.filter(log => {
        const logDate = new Date(log.date);
        const filterDate = new Date(selectedMonth);
        return logDate.getFullYear() === filterDate.getFullYear() &&
               logDate.getMonth() === filterDate.getMonth();
      });
    }

    // Sort by date (newest first)
    filtered.sort((a, b) => new Date(b.date) - new Date(a.date));

    setFilteredLogs(filtered);
  };

  // Add a new class log
  const addLog = (studentName, date) => {
    setLogs(prevLogs => {
      const updatedLogs = { ...prevLogs };
      
      if (!updatedLogs[studentName]) {
        updatedLogs[studentName] = [];
      }
      
      // Check if this date already exists for this student
      if (!updatedLogs[studentName].includes(date)) {
        updatedLogs[studentName] = [...updatedLogs[studentName], date].sort();
      }
      
      return updatedLogs;
    });
  };

  // Get list of all students
  const getStudentList = () => {
    return Object.keys(logs).sort();
  };

  // Generate monthly summary
  const generateMonthlySummary = () => {
    if (!summaryMonth) {
      alert('Please select a month for the summary.');
      return;
    }

    setIsModalOpen(true);
  };

  // Get current month in YYYY-MM format
  const getCurrentMonth = () => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  };

  // Initialize summary month to current month
  useEffect(() => {
    setSummaryMonth(getCurrentMonth());
  }, []);

  return (
    <div className="app">
      <header className="header">
        <h1>Student Class Logging System</h1>
        <p>Track student attendance and generate monthly reports</p>
      </header>

      <ClassLoggingForm 
        onAddLog={addLog} 
        existingStudents={getStudentList()} 
      />

      <LogsTable 
        logs={filteredLogs}
        selectedStudent={selectedStudent}
        setSelectedStudent={setSelectedStudent}
        selectedMonth={selectedMonth}
        setSelectedMonth={setSelectedMonth}
        students={getStudentList()}
      />

      <div className="monthly-summary-section">
        <h2>Monthly Summary</h2>
        <div className="summary-controls">
          <div className="input-group">
            <label htmlFor="summaryStudent">Student:</label>
            <select
              id="summaryStudent"
              value={summaryStudent}
              onChange={(e) => setSummaryStudent(e.target.value)}
            >
              <option value="">All Students</option>
              {getStudentList().map(student => (
                <option key={student} value={student}>{student}</option>
              ))}
            </select>
          </div>
          <div className="input-group">
            <label htmlFor="summaryMonth">Month:</label>
            <input
              type="month"
              id="summaryMonth"
              value={summaryMonth}
              onChange={(e) => setSummaryMonth(e.target.value)}
            />
          </div>
          <button
            className="btn btn-secondary"
            onClick={generateMonthlySummary}
          >
            Generate Monthly Log
          </button>
        </div>
      </div>

      {isModalOpen && (
        <MonthlySummaryModal
          logs={logs}
          selectedStudent={summaryStudent}
          selectedMonth={summaryMonth}
          onClose={() => setIsModalOpen(false)}
        />
      )}
    </div>
  );
};

export default App;
