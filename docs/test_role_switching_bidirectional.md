# Bidirectional Role Switching Test Guide

## 🎯 **Overview**
This guide tests the bidirectional role switching functionality that allows both employers and job seekers to switch between their accounts seamlessly.

## 🔄 **New Features Added**

### **1. Job Seeker → Employer Switching**
- **Trigger**: Click "Post a Job" button in navbar/footer when logged in as job seeker
- **Action**: Shows role switch modal to login as employer
- **Result**: Switches to employer mode while preserving job seeker session

### **2. Employer → Job Seeker Switching** (Enhanced)
- **Trigger**: Click "Find Jobs" button in navbar/footer when logged in as employer
- **Action**: Shows role switch modal to login as job seeker
- **Result**: Switches to job seeker mode while preserving employer session

### **3. Bidirectional Switch Back Buttons**
- **Navbar**: Shows "Switch to Employer" or "Switch to Job Seeker" buttons
- **Modal**: Shows "Switch back to [Original Role] Mode" option
- **Visual Indicator**: "Switched" badge appears when in switched mode

## 🧪 **Test Scenarios**

### **Scenario 1: Job Seeker → Employer → Job Seeker**
1. **Login as Job Seeker**
   ```bash
   Email: jobseeker@example.com
   Password: password123
   ```

2. **Navigate to Post a Job**
   - Go to navbar → Click "Post a Job"
   - OR Go to footer → Click "Post a Job"
   - **Expected**: Modal opens asking for employer credentials

3. **Login as Employer in Modal**
   ```bash
   Email: employer@example.com
   Password: password123
   ```
   - **Expected**: Success message, redirects to employer dashboard

4. **Verify Switch Back Options**
   - **Navbar**: Should show "Switch to Job Seeker" button
   - **Role Indicator**: Should show "Switched" badge
   - **Dashboard**: Should show employer dashboard

5. **Switch Back to Job Seeker**
   - Click "Switch to Job Seeker" button in navbar
   - **Expected**: Instantly switches back to job seeker mode

### **Scenario 2: Employer → Job Seeker → Employer**
1. **Login as Employer**
   ```bash
   Email: employer@example.com
   Password: password123
   ```

2. **Navigate to Find Jobs**
   - Go to navbar → Click "Find Jobs"
   - OR Go to footer → Click "Find Jobs"
   - **Expected**: Modal opens asking for job seeker credentials

3. **Login as Job Seeker in Modal**
   ```bash
   Email: jobseeker@example.com
   Password: password123
   ```
   - **Expected**: Success message, redirects to job seeker dashboard

4. **Verify Switch Back Options**
   - **Navbar**: Should show "Switch to Employer" button
   - **Role Indicator**: Should show "Switched" badge
   - **Dashboard**: Should show job seeker dashboard

5. **Switch Back to Employer**
   - Click "Switch to Employer" button in navbar
   - **Expected**: Instantly switches back to employer mode

### **Scenario 3: Modal Switch Back Functionality**
1. **Start in either role and switch to the other**
2. **Open the role switch modal again**
3. **Look for "Switch back to [Original Role] Mode" option**
4. **Click the switch back option**
5. **Expected**: Instantly switches back to original role

## 🔍 **Test Cases**

### **Test Case 1: Job Seeker Post Job Button**
- **Setup**: Login as job seeker
- **Action**: Click "Post a Job" in navbar
- **Expected**: Modal opens with "Switch to Employer Mode" title
- **Action**: Enter employer credentials
- **Expected**: Switches to employer mode, shows employer dashboard

### **Test Case 2: Job Seeker Post Job Button (Footer)**
- **Setup**: Login as job seeker
- **Action**: Scroll to footer, click "Post a Job"
- **Expected**: Same behavior as navbar

### **Test Case 3: Mobile Menu Post Job Button**
- **Setup**: Login as job seeker on mobile
- **Action**: Open mobile menu, click "Post a Job"
- **Expected**: Modal opens, mobile menu closes

### **Test Case 4: Wrong Role Login Attempt**
- **Setup**: Login as job seeker
- **Action**: Click "Post a Job", enter another job seeker credentials
- **Expected**: Error message about needing employer account

### **Test Case 5: Switch Back Button Visibility**
- **Setup**: Complete a role switch
- **Expected**: "Switch to [Original Role]" button appears in navbar
- **Expected**: "Switched" badge appears next to role indicator

### **Test Case 6: Session Persistence**
- **Setup**: Switch roles multiple times
- **Action**: Refresh page
- **Expected**: Current role session persists
- **Action**: Switch back to original role
- **Expected**: Original role session is restored

## 🐛 **Error Handling Tests**

### **Test Case 7: Invalid Credentials**
- **Setup**: Login as job seeker
- **Action**: Click "Post a Job", enter invalid employer credentials
- **Expected**: Error message about invalid credentials

### **Test Case 8: Non-Existent Account**
- **Setup**: Login as job seeker
- **Action**: Click "Post a Job", enter non-existent email
- **Expected**: Error message about account not found

### **Test Case 9: Network Error**
- **Setup**: Disconnect internet
- **Action**: Try to switch roles
- **Expected**: Error message about network issues

## 📱 **Responsive Testing**

### **Mobile Testing**
- **Navbar**: Test role switching on mobile menu
- **Footer**: Test role switching on mobile footer
- **Modal**: Test modal responsiveness on small screens
- **Buttons**: Test button touch targets

### **Desktop Testing**
- **Navbar**: Test all navbar buttons
- **Footer**: Test all footer links
- **Modal**: Test modal on different screen sizes
- **Keyboard**: Test tab navigation and Enter key

## 🔒 **Security Testing**

### **Session Management**
- **Verify**: Only one active session at a time
- **Verify**: Sessions are properly stored in localStorage
- **Verify**: Logout clears all sessions

### **Token Validation**
- **Verify**: Invalid tokens are rejected
- **Verify**: Expired tokens are handled
- **Verify**: Token switching is atomic

## 📊 **Expected Results**

### **Successful Role Switch**
- ✅ Modal opens with correct title and description
- ✅ Login form accepts credentials
- ✅ Success message appears
- ✅ Redirects to appropriate dashboard
- ✅ Switch back button appears
- ✅ "Switched" badge appears
- ✅ All sessions are properly stored

### **Failed Role Switch**
- ❌ Appropriate error message displayed
- ❌ User stays in current role
- ❌ No session data is corrupted
- ❌ Modal can be closed and retried

## 🚀 **Quick Test Commands**

### **Start Backend**
```bash
cd backend
npm run dev
```

### **Start Frontend**
```bash
npm run dev
```

### **Test Credentials**
```json
{
  "employer": {
    "email": "employer@example.com",
    "password": "password123"
  },
  "job_seeker": {
    "email": "jobseeker@example.com", 
    "password": "password123"
  }
}
```

## 🎯 **Success Criteria**

- [ ] Job seekers can switch to employer mode via "Post a Job" button
- [ ] Employers can switch to job seeker mode via "Find Jobs" button
- [ ] Both navbar and footer buttons work correctly
- [ ] Mobile menu buttons work correctly
- [ ] Switch back buttons appear and function
- [ ] "Switched" badges appear correctly
- [ ] Sessions are preserved during switches
- [ ] Error handling works for invalid credentials
- [ ] Modal closes properly after successful switch
- [ ] All UI elements are responsive

## 🔧 **Troubleshooting**

### **Common Issues**
1. **Modal doesn't open**: Check if user is logged in and has correct role
2. **Switch back button missing**: Check localStorage for session data
3. **Session not persisting**: Check localStorage storage/retrieval logic
4. **UI not updating**: Check if page reload is triggered after switch

### **Debug Commands**
```javascript
// Check current sessions
console.log('Current token:', localStorage.getItem('token'));
console.log('Current user:', localStorage.getItem('user'));
console.log('Employer token:', localStorage.getItem('employerToken'));
console.log('Job seeker token:', localStorage.getItem('jobSeekerToken'));
```

The bidirectional role switching is now fully implemented and ready for testing! 🎉 