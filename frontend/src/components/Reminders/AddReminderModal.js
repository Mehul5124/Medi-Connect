import React, { useState, useEffect } from 'react';
import { FiX, FiPlus, FiTrash2, FiClock, FiCalendar, FiCheck } from 'react-icons/fi';

const AddReminderModal = ({ onClose, editingReminder }) => {
  const [formData, setFormData] = useState({
    medicineName: '',
    dosage: '',
    frequency: 'once-daily',
    timeSlots: [{ time: '09:00', label: 'Morning' }],
    daysOfWeek: [0, 1, 2, 3, 4, 5, 6], // All days by default
    startDate: new Date().toISOString().split('T')[0],
    endDate: '',
    refillDate: '',
    refillQuantity: '',
    refillReminderDays: 3,
    instructions: '',
    mealTiming: ''
  });

  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const frequencyOptions = [
    { value: 'once-daily', label: 'Once Daily', slots: 1 },
    { value: 'twice-daily', label: 'Twice Daily', slots: 2 },
    { value: 'three-times-daily', label: 'Three Times Daily', slots: 3 },
    { value: 'four-times-daily', label: 'Four Times Daily', slots: 4 },
    { value: 'as-needed', label: 'As Needed', slots: 0 },
    { value: 'custom', label: 'Custom', slots: 0 }
  ];

  const mealTimingOptions = [
    { value: '', label: 'Not specified' },
    { value: 'before-meals', label: 'Before Meals' },
    { value: 'with-meals', label: 'With Meals' },
    { value: 'after-meals', label: 'After Meals' },
    { value: 'empty-stomach', label: 'Empty Stomach' },
    { value: 'bedtime', label: 'At Bedtime' }
  ];

  const daysOfWeekOptions = [
    { value: 0, label: 'Sun' },
    { value: 1, label: 'Mon' },
    { value: 2, label: 'Tue' },
    { value: 3, label: 'Wed' },
    { value: 4, label: 'Thu' },
    { value: 5, label: 'Fri' },
    { value: 6, label: 'Sat' }
  ];

  useEffect(() => {
    if (editingReminder) {
      setFormData({
        medicineName: editingReminder.medicineName || '',
        dosage: editingReminder.dosage || '',
        frequency: editingReminder.frequency || 'once-daily',
        timeSlots: editingReminder.timeSlots || [{ time: '09:00', label: 'Morning' }],
        daysOfWeek: editingReminder.daysOfWeek || [0, 1, 2, 3, 4, 5, 6],
        startDate: editingReminder.startDate ? new Date(editingReminder.startDate).toISOString().split('T')[0] : '',
        endDate: editingReminder.endDate ? new Date(editingReminder.endDate).toISOString().split('T')[0] : '',
        refillDate: editingReminder.refillDate ? new Date(editingReminder.refillDate).toISOString().split('T')[0] : '',
        refillQuantity: editingReminder.refillQuantity || '',
        refillReminderDays: editingReminder.refillReminderDays || 3,
        instructions: editingReminder.instructions || '',
        mealTiming: editingReminder.mealTiming || ''
      });
    }
  }, [editingReminder]);

  const handleFrequencyChange = (frequency) => {
    const option = frequencyOptions.find(opt => opt.value === frequency);
    let newTimeSlots = [...formData.timeSlots];

    if (option.slots > 0) {
      const defaultTimes = {
        'once-daily': [{ time: '09:00', label: 'Morning' }],
        'twice-daily': [
          { time: '09:00', label: 'Morning' },
          { time: '21:00', label: 'Night' }
        ],
        'three-times-daily': [
          { time: '08:00', label: 'Morning' },
          { time: '14:00', label: 'Afternoon' },
          { time: '20:00', label: 'Night' }
        ],
        'four-times-daily': [
          { time: '08:00', label: 'Morning' },
          { time: '12:00', label: 'Noon' },
          { time: '17:00', label: 'Evening' },
          { time: '21:00', label: 'Night' }
        ]
      };
      newTimeSlots = defaultTimes[frequency] || [];
    } else if (frequency === 'as-needed') {
      newTimeSlots = [];
    }

    setFormData({ ...formData, frequency, timeSlots: newTimeSlots });
  };

  const addTimeSlot = () => {
    setFormData({
      ...formData,
      timeSlots: [...formData.timeSlots, { time: '12:00', label: '' }]
    });
  };

  const removeTimeSlot = (index) => {
    const newTimeSlots = formData.timeSlots.filter((_, i) => i !== index);
    setFormData({ ...formData, timeSlots: newTimeSlots });
  };

  const updateTimeSlot = (index, field, value) => {
    const newTimeSlots = [...formData.timeSlots];
    newTimeSlots[index][field] = value;
    setFormData({ ...formData, timeSlots: newTimeSlots });
  };

  const toggleDay = (day) => {
    const newDays = formData.daysOfWeek.includes(day)
      ? formData.daysOfWeek.filter(d => d !== day)
      : [...formData.daysOfWeek, day].sort((a, b) => a - b);
    setFormData({ ...formData, daysOfWeek: newDays });
  };

  const validate = () => {
    const newErrors = {};

    if (!formData.medicineName.trim()) {
      newErrors.medicineName = 'Medicine name is required';
    }

    if (!formData.dosage.trim()) {
      newErrors.dosage = 'Dosage is required';
    }

    if (formData.frequency !== 'as-needed' && formData.timeSlots.length === 0) {
      newErrors.timeSlots = 'At least one time slot is required';
    }

    if (formData.daysOfWeek.length === 0) {
      newErrors.daysOfWeek = 'Select at least one day';
    }

    if (!formData.startDate) {
      newErrors.startDate = 'Start date is required';
    }

    if (!formData.endDate) {
      newErrors.endDate = 'End date is required';
    }

    if (formData.startDate && formData.endDate && formData.endDate < formData.startDate) {
      newErrors.endDate = 'End date must be after start date';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validate()) {
      return;
    }

    setSubmitting(true);

    try {
      const token = localStorage.getItem('token');
      const baseUrl = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5000';
      const url = editingReminder
        ? `${baseUrl}/api/reminders/${editingReminder._id}`
        : `${baseUrl}/api/reminders`;
      
      const method = editingReminder ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });

      if (response.ok) {
        alert(editingReminder ? 'Reminder updated successfully!' : 'Reminder created successfully!');
        onClose();
      } else {
        const data = await response.json();
        alert('Error: ' + (data.message || 'Failed to save reminder'));
      }
    } catch (error) {
      console.error('Error saving reminder:', error);
      alert('Failed to save reminder. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in-down" onClick={onClose}>
      <div className="bg-white/95 backdrop-blur-xl rounded-3xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-white/20" onClick={(e) => e.stopPropagation()}>
        <div className="flex justify-between items-center p-6 border-b border-gray-100 sticky top-0 bg-white/95 z-10">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-gradient-to-br from-blue-500 to-purple-500 rounded-2xl text-white shadow-md">
              <FiPlus />
            </div>
            <h2 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">{editingReminder ? 'Edit Reminder' : 'Add Medicine Reminder'}</h2>
          </div>
          <button className="text-gray-600 hover:text-gray-800" onClick={onClose}>
            <FiX size={22} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          {/* Medicine Name */}
          <div className="mb-4">
            <label className="block mb-2 text-sm font-medium text-gray-700">Medicine Name *</label>
            <input
              type="text"
              value={formData.medicineName}
              onChange={(e) => setFormData({ ...formData, medicineName: e.target.value })}
              placeholder="e.g., Aspirin, Vitamin D"
              className={`w-full px-4 py-3 bg-white shadow-sm border ${errors.medicineName ? 'border-red-500' : 'border-gray-200'} rounded-2xl focus:outline-none focus:ring-4 focus:ring-blue-100`}
            />
            {errors.medicineName && <span className="text-red-600 text-sm">{errors.medicineName}</span>}
          </div>

          {/* Dosage */}
          <div className="mb-4">
            <label className="block mb-2 text-sm font-medium text-gray-700">Dosage *</label>
            <input
              type="text"
              value={formData.dosage}
              onChange={(e) => setFormData({ ...formData, dosage: e.target.value })}
              placeholder="e.g., 100mg, 2 tablets"
              className={`w-full px-4 py-3 bg-white shadow-sm border ${errors.dosage ? 'border-red-500' : 'border-gray-200'} rounded-xl focus:outline-none focus:ring-4 focus:ring-blue-100`}
            />
            {errors.dosage && <span className="text-red-600 text-sm">{errors.dosage}</span>}
          </div>

          {/* Frequency */}
          <div className="mb-4">
            <label className="block mb-2 text-sm font-medium text-gray-700">Frequency *</label>
            <select
              value={formData.frequency}
              onChange={(e) => handleFrequencyChange(e.target.value)}
              className="w-full px-4 py-3 bg-white shadow-sm border border-gray-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-blue-100"
            >
              {frequencyOptions.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <p className="mt-2 text-xs text-gray-500">Pick how often this medicine should be taken — you can add/remove time slots below.</p>
          </div>

          {/* Time Slots */}
          {formData.frequency !== 'as-needed' && (
            <div className="mb-4">
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm font-medium text-gray-700">Time Slots *</label>
                {(formData.frequency === 'custom' || formData.timeSlots.length > 0) && (
                  <button type="button" onClick={addTimeSlot} className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white px-4 py-2 rounded-lg shadow-lg">
                    <FiPlus /> Add Time
                  </button>
                )}
              </div>
              <div className="space-y-3">
                {formData.timeSlots.map((slot, index) => (
                  <div key={index} className="grid grid-cols-1 md:grid-cols-3 gap-3 items-center bg-white/60 p-3 rounded-xl border border-gray-100 shadow-sm">
                    <div className="relative">
                      <input
                        type="time"
                        value={slot.time}
                        onChange={(e) => updateTimeSlot(index, 'time', e.target.value)}
                        className="w-full px-3 pr-10 py-2 bg-white shadow-sm border border-gray-200 rounded-lg"
                      />
                      <FiClock className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    </div>

                    <input
                      type="text"
                      value={slot.label}
                      onChange={(e) => updateTimeSlot(index, 'label', e.target.value)}
                      placeholder="Label (optional)"
                      className="px-3 py-2 bg-white shadow-sm border border-gray-200 rounded-lg"
                    />

                    {formData.timeSlots.length > 1 && (
                      <button type="button" onClick={() => removeTimeSlot(index)} className="bg-red-500 text-white px-3 py-2 rounded-md shadow-sm hover:bg-red-600 transition-colors">
                        <FiTrash2 />
                      </button>
                    )}
                  </div>
                ))}
              </div>
              {errors.timeSlots && <span className="text-red-600 text-sm">{errors.timeSlots}</span>}
            </div>
          )}

          {/* Days of Week */}
          <div className="mb-4">
            <label className="block mb-2 text-sm font-medium text-gray-700">Days of Week *</label>
            <div className="flex gap-3 flex-wrap">
              {daysOfWeekOptions.map(day => (
                <button
                  key={day.value}
                  type="button"
                  onClick={() => toggleDay(day.value)}
                  className={`px-4 py-2 rounded-full font-semibold shadow-sm transition transform ${formData.daysOfWeek.includes(day.value) ? 'bg-gradient-to-r from-green-500 to-emerald-500 text-white border-2 border-green-600 scale-105' : 'bg-gray-100 text-gray-700 border border-transparent hover:bg-gray-200'}`}
                >
                  {day.label}
                </button>
              ))}
            </div>
            {errors.daysOfWeek && <span className="text-red-600 text-sm">{errors.daysOfWeek}</span>}
          </div>

          {/* Date Range */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="relative">
              <label className="block mb-2 text-sm font-medium text-gray-700">Start Date *</label>
              <input type="date" value={formData.startDate} onChange={(e) => setFormData({ ...formData, startDate: e.target.value })} className={`w-full px-3 pr-10 py-2 bg-white shadow-sm border rounded-lg ${errors.startDate ? 'border-red-500' : 'border-gray-200'}`} />
              <FiCalendar className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" />
              {errors.startDate && <span className="text-red-600 text-sm">{errors.startDate}</span>}
            </div>
            <div className="relative">
              <label className="block mb-2 text-sm font-medium text-gray-700">End Date *</label>
              <input type="date" value={formData.endDate} onChange={(e) => setFormData({ ...formData, endDate: e.target.value })} className={`w-full px-3 pr-10 py-2 bg-white shadow-sm border rounded-lg ${errors.endDate ? 'border-red-500' : 'border-gray-200'}`} />
              <FiCalendar className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" />
              {errors.endDate && <span className="text-red-600 text-sm">{errors.endDate}</span>}
            </div>
          </div>

          {/* Meal Timing */}
          <div className="mb-4">
            <label className="block mb-2 text-sm font-medium text-gray-700">Meal Timing</label>
            <select value={formData.mealTiming} onChange={(e) => setFormData({ ...formData, mealTiming: e.target.value })} className="w-full px-4 py-2 border border-gray-200 rounded-lg">
              {mealTimingOptions.map(option => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
          </div>

          {/* Refill Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block mb-2 text-sm font-medium text-gray-700">Refill Date</label>
              <input type="date" value={formData.refillDate} onChange={(e) => setFormData({ ...formData, refillDate: e.target.value })} className="w-full px-3 py-2 border rounded-lg" />
            </div>
            <div>
              <label className="block mb-2 text-sm font-medium text-gray-700">Alert Days Before</label>
              <input type="number" value={formData.refillReminderDays} onChange={(e) => setFormData({ ...formData, refillReminderDays: parseInt(e.target.value) })} min="1" max="30" className="w-full px-3 py-2 border rounded-lg" />
            </div>
          </div>

          {/* Instructions */}
          <div className="mb-4">
            <label className="block mb-2 text-sm font-medium text-gray-700">Instructions</label>
            <textarea value={formData.instructions} onChange={(e) => setFormData({ ...formData, instructions: e.target.value })} placeholder="Any special instructions..." rows="3" className="w-full px-3 py-2 border rounded-lg" />
          </div>

          {/* Form Actions */}
          <div className="flex items-center justify-end gap-3 mt-6">
            <button type="button" onClick={onClose} className="px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-md hover:bg-gray-50">Cancel</button>
            <button type="submit" className="inline-flex items-center gap-2 px-5 py-2 bg-gradient-to-r from-green-500 to-teal-500 text-white rounded-full font-semibold shadow-xl disabled:opacity-60" disabled={submitting}><FiCheck /> {submitting ? 'Saving...' : (editingReminder ? 'Update Reminder' : 'Create Reminder')}</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddReminderModal;
