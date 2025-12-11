/**
 * VIDEO CALL INTEGRATION EXAMPLES
 * 
 * This file shows how to integrate the video call feature
 * in different parts of your application.
 */

// ============================================
// Example 1: Add Video Call in Doctor Profile
// ============================================

import React from 'react';
import { Card, Button, Tag } from 'antd';
import { VideoCallManager } from '../components/VideoCall';

function DoctorProfile({ doctor }) {
  return (
    <Card>
      <div className="doctor-info">
        <h2>{doctor.name}</h2>
        <p>{doctor.specialization}</p>
        
        {/* Video Call Button */}
        <VideoCallManager 
          recipientId={doctor._id}
          recipientName={doctor.name}
        />
      </div>
    </Card>
  );
}

// ============================================
// Example 2: Add Video Call in Appointment
// ============================================

function AppointmentDetails({ appointment, currentUser }) {
  const isDoctor = currentUser.role === 'doctor';
  const otherUser = isDoctor ? appointment.patient : appointment.doctor;
  
  return (
    <Card>
      <h3>Appointment with {otherUser.name}</h3>
      <p>Date: {new Date(appointment.date).toLocaleDateString()}</p>
      <p>Time: {appointment.timeSlot}</p>
      
      {/* Video Call for this specific appointment */}
      <VideoCallManager 
        recipientId={otherUser._id}
        recipientName={otherUser.name}
        appointmentId={appointment._id}
      />
    </Card>
  );
}

// ============================================
// Example 3: Add Video Call in Chat
// ============================================

function ChatHeader({ chatRoom, otherUser }) {
  return (
    <div className="chat-header">
      <h3>{otherUser.name}</h3>
      
      {/* Quick video call from chat */}
      <VideoCallManager 
        recipientId={otherUser._id}
        recipientName={otherUser.name}
      />
    </div>
  );
}

// ============================================
// Example 4: Call History Page
// ============================================

import { CallHistory } from '../components/VideoCall';

function CallHistoryPage() {
  const { user } = useContext(AuthContext);
  
  return (
    <div className="call-history-page">
      <h1>My Video Consultations</h1>
      <CallHistory userId={user._id} />
    </div>
  );
}

// ============================================
// Example 5: Add to Patient Dashboard
// ============================================

function PatientDashboard({ upcomingAppointments }) {
  return (
    <div>
      <h2>Upcoming Appointments</h2>
      {upcomingAppointments.map(appointment => (
        <Card key={appointment._id}>
          <h3>Dr. {appointment.doctor.name}</h3>
          <p>{new Date(appointment.date).toLocaleDateString()}</p>
          
          {/* Quick call button */}
          <VideoCallManager 
            recipientId={appointment.doctor._id}
            recipientName={`Dr. ${appointment.doctor.name}`}
            appointmentId={appointment._id}
          />
        </Card>
      ))}
    </div>
  );
}

// ============================================
// Example 6: Add to Doctor Dashboard
// ============================================

function DoctorDashboard({ todayAppointments }) {
  return (
    <div>
      <h2>Today's Appointments</h2>
      {todayAppointments.map(appointment => (
        <Card key={appointment._id}>
          <h3>{appointment.patient.name}</h3>
          <p>Time: {appointment.timeSlot}</p>
          
          {/* Call patient button */}
          <VideoCallManager 
            recipientId={appointment.patient._id}
            recipientName={appointment.patient.name}
            appointmentId={appointment._id}
          />
        </Card>
      ))}
    </div>
  );
}

// ============================================
// Example 7: Emergency Consultation Button
// ============================================

function EmergencyConsultation({ availableDoctors }) {
  return (
    <div className="emergency-section">
      <h2>Emergency Consultation</h2>
      <p>Connect with an available doctor immediately</p>
      
      {availableDoctors.map(doctor => (
        <Card key={doctor._id}>
          <h3>Dr. {doctor.name}</h3>
          <Tag color="green">Available Now</Tag>
          
          <VideoCallManager 
            recipientId={doctor._id}
            recipientName={`Dr. ${doctor.name}`}
          />
        </Card>
      ))}
    </div>
  );
}

// ============================================
// Example 8: Follow-up Consultation
// ============================================

function FollowUpConsultation({ previousAppointment }) {
  return (
    <Card>
      <h3>Follow-up Consultation</h3>
      <p>Continue your treatment with Dr. {previousAppointment.doctor.name}</p>
      
      <VideoCallManager 
        recipientId={previousAppointment.doctor._id}
        recipientName={`Dr. ${previousAppointment.doctor.name}`}
      />
    </Card>
  );
}

// ============================================
// Example 9: Complete Page with Video Call
// ============================================

import React, { useState, useContext } from 'react';
import { Layout, Tabs } from 'antd';
import { VideoCameraOutlined, HistoryOutlined } from '@ant-design/icons';
import { VideoCallManager, CallHistory } from '../components/VideoCall';
import { AuthContext } from '../context/AuthContext';

const { Content } = Layout;
const { TabPane } = Tabs;

function VideoConsultationPage({ appointments }) {
  const { user } = useContext(AuthContext);
  const [activeTab, setActiveTab] = useState('consultations');

  return (
    <Layout>
      <Content style={{ padding: '24px' }}>
        <h1>Video Consultations</h1>
        
        <Tabs activeKey={activeTab} onChange={setActiveTab}>
          <TabPane 
            tab={<span><VideoCameraOutlined /> Available Consultations</span>} 
            key="consultations"
          >
            <div className="appointments-grid">
              {appointments.map(appointment => {
                const otherUser = user.role === 'doctor' 
                  ? appointment.patient 
                  : appointment.doctor;
                
                return (
                  <Card key={appointment._id}>
                    <h3>{otherUser.name}</h3>
                    <p>{new Date(appointment.date).toLocaleDateString()}</p>
                    <p>{appointment.timeSlot}</p>
                    
                    <VideoCallManager 
                      recipientId={otherUser._id}
                      recipientName={otherUser.name}
                      appointmentId={appointment._id}
                    />
                  </Card>
                );
              })}
            </div>
          </TabPane>
          
          <TabPane 
            tab={<span><HistoryOutlined /> Call History</span>} 
            key="history"
          >
            <CallHistory userId={user._id} />
          </TabPane>
        </Tabs>
      </Content>
    </Layout>
  );
}

export default VideoConsultationPage;
