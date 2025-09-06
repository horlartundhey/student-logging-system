import React, { useState, useEffect } from 'react';

const MonthlySummaryModal = ({ logs, selectedStudent, selectedMonth, onClose }) => {
  const [summaryText, setSummaryText] = useState('');
  const [copySuccess, setCopySuccess] = useState(false);

  useEffect(() => {
    generateSummaryText();
  }, [logs, selectedStudent, selectedMonth]);

  const generateSummaryText = () => {
    if (!selectedMonth) {
      setSummaryText('Please select a month.');
      return;
    }

    const monthDate = new Date(selectedMonth + '-01');
    const monthName = monthDate.toLocaleDateString('en-US', { 
      month: 'long', 
      year: 'numeric' 
    });

    let summary = `Class Attendance Summary - ${monthName}\n`;
    summary += '='.repeat(50) + '\n\n';

    const studentsToProcess = selectedStudent 
      ? [selectedStudent] 
      : Object.keys(logs).sort();

    if (studentsToProcess.length === 0) {
      summary += 'No students found.\n';
      setSummaryText(summary);
      return;
    }

    let totalClasses = 0;

    studentsToProcess.forEach(studentName => {
      if (!logs[studentName]) return;

      // Filter dates for the selected month
      const monthDates = logs[studentName].filter(date => {
        const logDate = new Date(date);
        return logDate.getFullYear() === monthDate.getFullYear() &&
               logDate.getMonth() === monthDate.getMonth();
      }).sort();

      summary += `${studentName}:\n`;
      
      if (monthDates.length === 0) {
        summary += '  No classes attended this month\n';
      } else {
        monthDates.forEach(date => {
          const formattedDate = new Date(date).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
            weekday: 'short'
          });
          summary += `  • ${formattedDate}\n`;
        });
        summary += `  Total: ${monthDates.length} class${monthDates.length !== 1 ? 'es' : ''}\n`;
        totalClasses += monthDates.length;
      }
      summary += '\n';
    });

    if (studentsToProcess.length > 1) {
      summary += '-'.repeat(30) + '\n';
      summary += `Overall Total: ${totalClasses} classes across ${studentsToProcess.length} students\n`;
    }

    summary += '\nGenerated on: ' + new Date().toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });

    setSummaryText(summary);
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(summaryText);
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
      // Fallback for older browsers
      const textArea = document.createElement('textarea');
      textArea.value = summaryText;
      document.body.appendChild(textArea);
      textArea.select();
      try {
        document.execCommand('copy');
        setCopySuccess(true);
        setTimeout(() => setCopySuccess(false), 2000);
      } catch (fallbackErr) {
        console.error('Fallback copy failed: ', fallbackErr);
        alert('Copy failed. Please select the text and copy manually.');
      }
      document.body.removeChild(textArea);
    }
  };

  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  const getModalTitle = () => {
    const monthName = new Date(selectedMonth + '-01').toLocaleDateString('en-US', { 
      month: 'long', 
      year: 'numeric' 
    });
    
    if (selectedStudent) {
      return `${selectedStudent} - ${monthName}`;
    }
    return `All Students - ${monthName}`;
  };

  return (
    <div className="modal-overlay" onClick={handleOverlayClick}>
      <div className="modal-content">
        <div className="modal-header">
          <h3>{getModalTitle()}</h3>
          <button className="close-btn" onClick={onClose}>
            ×
          </button>
        </div>
        
        <div className="summary-content">
          {summaryText}
        </div>
        
        <div className="modal-actions">
          <button 
            className="btn btn-secondary" 
            onClick={copyToClipboard}
          >
            {copySuccess ? 'Copied!' : 'Copy to Clipboard'}
          </button>
          <button 
            className="btn btn-primary" 
            onClick={onClose}
          >
            Close
          </button>
        </div>
        
        {copySuccess && (
          <div className="success-message">
            Summary copied to clipboard successfully!
          </div>
        )}
      </div>
    </div>
  );
};

export default MonthlySummaryModal;
