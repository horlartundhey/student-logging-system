import React from 'react';

const LogsTable = ({ 
  logs, 
  selectedStudent, 
  setSelectedStudent, 
  selectedMonth, 
  setSelectedMonth, 
  students 
}) => {
  
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const clearFilters = () => {
    setSelectedStudent('');
    setSelectedMonth('');
  };

  return (
    <div className="logs-section">
      <h2>Class Logs</h2>
      
      <div className="filters">
        <div className="filter-group">
          <label htmlFor="studentFilter">Filter by Student:</label>
          <select
            id="studentFilter"
            value={selectedStudent}
            onChange={(e) => setSelectedStudent(e.target.value)}
          >
            <option value="">All Students</option>
            {students.map(student => (
              <option key={student} value={student}>{student}</option>
            ))}
          </select>
        </div>
        
        <div className="filter-group">
          <label htmlFor="monthFilter">Filter by Month:</label>
          <input
            type="month"
            id="monthFilter"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
          />
        </div>
        
        {(selectedStudent || selectedMonth) && (
          <div className="filter-group">
            <label>&nbsp;</label>
            <button
              type="button"
              onClick={clearFilters}
              className="btn"
              style={{
                backgroundColor: '#e53e3e',
                color: 'white',
                padding: '8px 16px',
                fontSize: '14px'
              }}
            >
              Clear Filters
            </button>
          </div>
        )}
      </div>

      {logs.length === 0 ? (
        <div className="no-logs">
          {selectedStudent || selectedMonth 
            ? 'No classes found matching the current filters.'
            : 'No classes logged yet. Start by logging your first class above!'
          }
        </div>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table className="logs-table">
            <thead>
              <tr>
                <th>Student Name</th>
                <th>Date of Class</th>
                <th>Day of Week</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log, index) => (
                <tr key={`${log.studentName}-${log.date}-${index}`}>
                  <td>{log.studentName}</td>
                  <td>{formatDate(log.date)}</td>
                  <td>
                    {new Date(log.date).toLocaleDateString('en-US', { 
                      weekday: 'long' 
                    })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      
      {logs.length > 0 && (
        <div style={{ 
          marginTop: '15px', 
          padding: '10px', 
          backgroundColor: '#f7fafc', 
          borderRadius: '6px',
          fontSize: '14px',
          color: '#666'
        }}>
          Showing {logs.length} class{logs.length !== 1 ? 'es' : ''}
          {selectedStudent && ` for ${selectedStudent}`}
          {selectedMonth && ` in ${new Date(selectedMonth + '-01').toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}`}
        </div>
      )}
    </div>
  );
};

export default LogsTable;
