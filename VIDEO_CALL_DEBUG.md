# Video Call Debug Guide 🔍

## Quick Testing Steps

### Step 1: Restart Backend (REQUIRED!)
```bash
# Stop current backend: Ctrl+C
cd backend
npm start
```

### Step 2: Open Two Browsers
- Browser 1: Login as **Doctor**
- Browser 2: Login as **Patient** (or use Incognito mode)

### Step 3: Check Console Logs

**In BOTH browsers, press F12 and check Console tab:**

You should see:
```
🔌 Connecting video call socket for user: [Name]
✅ Video call socket connected! Socket ID: [ID]
👤 Joined room for user: [UserID]
```

### Step 4: Doctor Starts Call

**In Doctor's browser:**
1. Go to Appointments page
2. Click green "Start Video Call" button on accepted appointment

**Check Doctor's Console - Should show:**
```
📞 Initiating video call with data: {
  callerId: "...",
  callerName: "Dr. John Doe",
  callerRole: "doctor",
  receiverId: "...",
  appointmentId: "...",
  channelName: "..."
}
📡 Socket connected: true
```

**Check Backend Terminal - Should show:**
```
📞 Video call initiated by Dr. John Doe (...) to user 673...
📡 Emitting to room: 673...
📢 Broadcasting incoming call event
```

**Check Patient's Console - Should show:**
```
📞 Incoming video call received: {
  callerId: "...",
  callerName: "Dr. John Doe",
  callerRole: "doctor",
  appointmentId: "...",
  channelName: "...",
  timestamp: "..."
}
```

### Step 5: Patient Sees Notification

**Patient's browser should show:**
- Full-screen incoming call popup
- Doctor's name displayed
- "Incoming Video Call" message
- Accept (green) and Decline (red) buttons

### Step 6: Accept Call

**Patient clicks "Accept":**
- Both navigate to video call page
- Both should see each other's video
- Controls should work (mute/video/end)

---

## Troubleshooting

### ❌ Socket Not Connecting
**Symptom:** No console log showing "Video call socket connected"

**Fix:**
```bash
# 1. Make sure backend is running
cd backend
npm start

# 2. Check if port 5000 is open
netstat -ano | findstr :5000

# 3. Clear browser cache and refresh (Ctrl+Shift+R)
```

### ❌ Patient Not Receiving Call
**Symptom:** Doctor initiates call but patient sees nothing

**Possible causes:**
1. **Backend not restarted** - Socket events not loaded
2. **Patient not logged in** - Socket not connected
3. **Wrong receiver ID** - Check console logs

**Check backend terminal:**
- Should show: `📞 Video call initiated by ...`
- Should show: `📡 Emitting to room: [UserID]`

**Check patient's console:**
- Should show: `📞 Incoming video call received: {...}`
- If not, socket connection issue

### ❌ Video Page Opens But No Call
**Symptom:** Both pages open but can't see each other

**Fix:**
1. Check camera/microphone permissions
2. Check Agora credentials in backend/.env
3. Check browser console for Agora errors
4. Try Chrome browser (best compatibility)

### ❌ Call Notification Shows But Accept Doesn't Work
**Symptom:** Patient sees notification but clicking Accept does nothing

**Fix:**
1. Check console for errors
2. Verify navigate function working
3. Check VideoCall route in App.js

---

## Expected Console Logs Timeline

### Doctor clicks "Start Video Call":
```
[Doctor Console]
📞 Initiating video call with data: {...}
📡 Socket connected: true

[Backend Terminal]
📞 Video call initiated by Dr. John Doe to user 673...
📡 Emitting to room: 673...

[Patient Console]
📞 Incoming video call received: {...}
```

### Patient clicks "Accept":
```
[Patient Console]
✓ Accepting video call

[Backend Terminal]
✓ Video call accepted by Mehul Balsara

[Doctor Console]
(Receives call-accepted event)
```

### Both Join Video Room:
```
[Both Consoles]
Joined channel: call_673...
Published local tracks
Subscribed to remote user
```

---

## Manual Test Commands

### Test Socket Connection (Browser Console):
```javascript
// Check if socket is connected
window.socket = io('http://localhost:5000');
window.socket.on('connect', () => console.log('Connected:', window.socket.id));
```

### Test Emit Event (Browser Console):
```javascript
// Manually emit test call
window.socket.emit('initiate-video-call', {
  callerId: 'test123',
  callerName: 'Test Doctor',
  callerRole: 'doctor',
  receiverId: 'PATIENT_USER_ID_HERE',
  appointmentId: 'test-appointment',
  channelName: 'test-channel'
});
```

---

## Common Error Messages

### "Socket not connected"
- Backend server not running
- Wrong backend URL in VideoCallContext.js
- CORS issue

### "Failed to start video call"
- API endpoint error
- Appointment not found
- User not authorized

### "Failed to join video call"
- Agora token generation error
- Invalid channel name
- Network connectivity issue

---

## Quick Fix Checklist

- [ ] Backend server running on port 5000
- [ ] Frontend running on port 3000
- [ ] Both users logged in
- [ ] Appointment status is "accepted"
- [ ] Browser console open (F12)
- [ ] Camera/microphone permissions granted
- [ ] Backend terminal visible
- [ ] Two separate browsers/tabs open

---

## Need Help?

1. Take screenshot of browser console (F12)
2. Copy backend terminal output
3. Note which step is failing
4. Share the logs for debugging

The most common issue is **backend not restarted** after adding socket events!
