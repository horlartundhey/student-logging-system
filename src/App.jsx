import { useState, useEffect } from 'react'
import './App.css'

function App() {
  const [logs, setLogs] = useState({})
  const [studentName, setStudentName] = useState('')
  const [classDate, setClassDate] = useState('')
  const [selectedStudent, setSelectedStudent] = useState('')
  const [selectedMonth, setSelectedMonth] = useState('')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [summaryStudent, setSummaryStudent] = useState('')
  const [summaryMonth, setSummaryMonth] = useState('')

  // Initialize date to today
  useEffect(() => {
    const today = new Date()
    setClassDate(today.toISOString().split('T')[0])
    setSummaryMonth(`${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`)
  }, [])

  // Load data from localStorage
  useEffect(() => {
    const savedLogs = localStorage.getItem('studentClassLogs')
    if (savedLogs) {
      try {
        const parsedLogs = JSON.parse(savedLogs)
        setLogs(parsedLogs)
      } catch (error) {
        console.error('Error parsing saved logs:', error)
      }
    }
  }, [])

  // Save data to localStorage
  useEffect(() => {
    localStorage.setItem('studentClassLogs', JSON.stringify(logs))
  }, [logs])

  const handleSubmit = (e) => {
    e.preventDefault()
    
    if (!studentName.trim() || !classDate) {
      alert('Please fill in all fields.')
      return
    }

    const updatedLogs = { ...logs }
    
    if (!updatedLogs[studentName.trim()]) {
      updatedLogs[studentName.trim()] = []
    }
    
    if (!updatedLogs[studentName.trim()].includes(classDate)) {
      updatedLogs[studentName.trim()] = [...updatedLogs[studentName.trim()], classDate].sort()
    }
    
    setLogs(updatedLogs)
    setStudentName('')
    
    // Show success feedback
    const button = e.target.querySelector('button[type="submit"]')
    const originalText = button.textContent
    button.textContent = 'Class Logged!'
    button.style.backgroundColor = '#48bb78'
    
    setTimeout(() => {
      button.textContent = originalText
      button.style.backgroundColor = ''
    }, 1500)
  }

  const getAllLogs = () => {
    const allLogs = []
    Object.keys(logs).forEach(student => {
      logs[student].forEach(date => {
        allLogs.push({ student, date })
      })
    })
    return allLogs.sort((a, b) => new Date(b.date) - new Date(a.date))
  }

  const getFilteredLogs = () => {
    let filtered = getAllLogs()

    // Filter by student
    if (selectedStudent && selectedStudent !== 'all') {
      filtered = filtered.filter(log => log.student === selectedStudent)
    }

    // Filter by month
    if (selectedMonth) {
      filtered = filtered.filter(log => {
        const logDate = new Date(log.date)
        const filterDate = new Date(selectedMonth)
        return logDate.getFullYear() === filterDate.getFullYear() &&
               logDate.getMonth() === filterDate.getMonth()
      })
    }

    return filtered
  }

  const getStudentList = () => {
    return Object.keys(logs).sort()
  }

  const generateMonthlySummary = () => {
    if (!summaryMonth) {
      alert('Please select a month for the summary.')
      return
    }
    setIsModalOpen(true)
  }

  const getSummaryData = () => {
    const students = summaryStudent ? [summaryStudent] : getStudentList()
    const summaryData = {}

    students.forEach(student => {
      if (logs[student]) {
        const monthlyDates = logs[student].filter(date => {
          const logDate = new Date(date)
          const summaryDate = new Date(summaryMonth)
          return logDate.getFullYear() === summaryDate.getFullYear() &&
                 logDate.getMonth() === summaryDate.getMonth()
        })
        if (monthlyDates.length > 0) {
          summaryData[student] = monthlyDates
        }
      }
    })

    return summaryData
  }

  const copyToClipboard = () => {
    const summaryData = getSummaryData()
    let text = `Class Attendance Summary - ${new Date(summaryMonth).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}\n\n`
    
    Object.keys(summaryData).forEach(student => {
      text += `${student}:\n`
      summaryData[student].forEach(date => {
        text += `  - ${new Date(date).toLocaleDateString()}\n`
      })
      text += `  Total Classes: ${summaryData[student].length}\n\n`
    })

    navigator.clipboard.writeText(text).then(() => {
      alert('Summary copied to clipboard!')
    }).catch(() => {
      alert('Failed to copy to clipboard')
    })
  }

  return (
    <div className="app">
      <header className="header">
        <h1>Student Class Logging System</h1>
        <p>Track student attendance and generate monthly reports</p>
      </header>

      {/* Class Logging Form */}
      <div className="logging-form">
        <h2>Log a Class</h2>
        <form onSubmit={handleSubmit} className="form-group">
          <div className="input-group">
            <label htmlFor="student">Student Name:</label>
            <input
              type="text"
              id="student"
              value={studentName}
              onChange={(e) => setStudentName(e.target.value)}
              placeholder="Enter student name"
              required
            />
          </div>
          <div className="input-group">
            <label htmlFor="date">Date of Class:</label>
            <input
              type="date"
              id="date"
              value={classDate}
              onChange={(e) => setClassDate(e.target.value)}
              required
            />
          </div>
          <button type="submit" className="btn btn-primary">
            Log Class
          </button>
        </form>
      </div>

      {/* Logs Table */}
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
              <option value="all">All Students</option>
              {getStudentList().map(student => (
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
        </div>

        {getFilteredLogs().length === 0 ? (
          <div className="no-logs">
            <p>No classes logged yet.</p>
          </div>
        ) : (
          <table className="logs-table">
            <thead>
              <tr>
                <th>Student Name</th>
                <th>Date of Class</th>
              </tr>
            </thead>
            <tbody>
              {getFilteredLogs().map((log, index) => (
                <tr key={index}>
                  <td>{log.student}</td>
                  <td>{new Date(log.date).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Monthly Summary */}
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

      {/* Modal */}
      {isModalOpen && (
        <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Monthly Summary - {new Date(summaryMonth).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</h3>
              <button className="close-btn" onClick={() => setIsModalOpen(false)}>×</button>
            </div>
            <div className="summary-content">
              {Object.keys(getSummaryData()).length === 0 ? (
                <p>No classes found for the selected criteria.</p>
              ) : (
                Object.keys(getSummaryData()).map(student => (
                  <div key={student} style={{ marginBottom: '20px' }}>
                    <strong>{student}:</strong>
                    <ul style={{ marginTop: '5px', marginBottom: '10px' }}>
                      {getSummaryData()[student].map(date => (
                        <li key={date}>{new Date(date).toLocaleDateString()}</li>
                      ))}
                    </ul>
                    <em>Total Classes: {getSummaryData()[student].length}</em>
                  </div>
                ))
              )}
            </div>
            <div className="modal-actions">
              <button className="btn btn-secondary" onClick={copyToClipboard}>
                Copy to Clipboard
              </button>
              <button className="btn btn-primary" onClick={() => setIsModalOpen(false)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Stats */}
      <div style={{ marginTop: '20px', textAlign: 'center', color: '#666' }}>
        <p>Total Students: {getStudentList().length} | Total Classes: {getAllLogs().length}</p>
      </div>
    </div>
  )
}

export default App
