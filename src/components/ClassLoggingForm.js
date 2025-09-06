import React, { useState } from 'react';

const ClassLoggingForm = ({ onAddLog, existingStudents }) => {
  const [studentName, setStudentName] = useState('');
  const [classDate, setClassDate] = useState(getTodayDate());
  const [isNewStudent, setIsNewStudent] = useState(false);

  function getTodayDate() {
    const today = new Date();
    return today.toISOString().split('T')[0];
  }

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!studentName.trim()) {
      alert('Please enter a student name.');
      return;
    }

    if (!classDate) {
      alert('Please select a class date.');
      return;
    }

    onAddLog(studentName.trim(), classDate);
    
    // Reset form
    setStudentName('');
    setClassDate(getTodayDate());
    setIsNewStudent(false);
    
    // Show success message briefly
    const button = e.target.querySelector('button[type="submit"]');
    const originalText = button.textContent;
    button.textContent = 'Class Logged!';
    button.style.backgroundColor = '#48bb78';
    
    setTimeout(() => {
      button.textContent = originalText;
      button.style.backgroundColor = '';
    }, 1500);
  };

  const handleStudentChange = (e) => {
    const value = e.target.value;
    if (value === 'new') {
      setIsNewStudent(true);
      setStudentName('');
    } else {
      setIsNewStudent(false);
      setStudentName(value);
    }
  };

  return (
    <div className="logging-form">
      <h2>Log a Class</h2>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <div className="input-group">
            <label htmlFor="student">Student Name:</label>
            {existingStudents.length > 0 && !isNewStudent ? (
              <select
                id="student"
                value={studentName}
                onChange={handleStudentChange}
                required
              >
                <option value="">Select a student...</option>
                {existingStudents.map(student => (
                  <option key={student} value={student}>{student}</option>
                ))}
                <option value="new">+ Add New Student</option>
              </select>
            ) : (
              <div>
                <input
                  type="text"
                  id="student"
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  placeholder="Enter student name"
                  required
                />
                {existingStudents.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsNewStudent(false);
                      setStudentName('');
                    }}
                    style={{
                      marginTop: '5px',
                      padding: '5px 10px',
                      fontSize: '12px',
                      background: 'none',
                      border: '1px solid #ddd',
                      borderRadius: '4px',
                      cursor: 'pointer',
                      color: '#666'
                    }}
                  >
                    Choose from existing students
                  </button>
                )}
              </div>
            )}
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
        </div>
      </form>
    </div>
  );
};

export default ClassLoggingForm;
