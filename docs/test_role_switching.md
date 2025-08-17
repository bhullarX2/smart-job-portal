# Role Switching Feature Test Guide

## 🎯 New Feature: Employer to Job Seeker Role Switching

### **What's New:**
- Employers can now click "Find Jobs" to switch to job seeker mode
- Role-switching modal appears with login form
- Seamless switching between employer and job seeker accounts
- Visual indicators show when user is in switched mode

## 🧪 How to Test:

### **Prerequisites:**
1. Create an employer account
2. Create a separate job seeker account (with different email)

### **Test Steps:**

#### **1. Test Role Switching (Employer → Job Seeker)**
1. **Login as Employer**
   - Go to `/login`
   - Login with employer credentials
   - You should see "Employer" in the navbar

2. **Click "Find Jobs"**
   - Click "Find Jobs" in the navbar
   - **Expected:** Role switch modal appears
   - **Expected:** Message: "Switch to Job Seeker Mode"

3. **Login as Job Seeker**
   - Enter job seeker email and password
   - Click "Switch to Job Seeker"
   - **Expected:** Success message and redirect to job seeker dashboard

4. **Verify Job Seeker Mode**
   - **Expected:** Navbar shows "Job Seeker" with "Switched" badge
   - **Expected:** "Switch to Employer" button appears
   - **Expected:** Job seeker dashboard features are available

#### **2. Test Switching Back (Job Seeker → Employer)**
1. **Click "Switch to Employer"**
   - Click the purple "Switch to Employer" button
   - **Expected:** Page reloads and shows employer dashboard

2. **Verify Employer Mode**
   - **Expected:** Navbar shows "Employer" (no "Switched" badge)
   - **Expected:** "Switch to Employer" button disappears
   - **Expected:** Employer dashboard features are available

#### **3. Test Error Cases**
1. **Wrong Account Type**
   - Login as employer, click "Find Jobs"
   - Try to login with employer credentials in the modal
   - **Expected:** Error message: "This account is not a job seeker account"

2. **Invalid Credentials**
   - Try to login with wrong email/password
   - **Expected:** Standard login error message

3. **No Job Seeker Account**
   - Try to login with non-existent job seeker account
   - **Expected:** Login failed message

## ✅ Expected Results:

### **Successful Role Switch:**
- ✅ Modal appears when employer clicks "Find Jobs"
- ✅ Clear instructions in modal
- ✅ Successful login switches to job seeker dashboard
- ✅ Visual indicators show switched state
- ✅ Easy switching back to employer mode

### **User Experience:**
- ✅ Smooth transitions between roles
- ✅ No data loss during switching
- ✅ Clear visual feedback
- ✅ Intuitive navigation

### **Security:**
- ✅ Proper authentication required
- ✅ Role validation (only job seekers can switch)
- ✅ Session management for both roles
- ✅ Clean logout removes all sessions

## 🔧 Technical Details:

### **New Components:**
- `RoleSwitchModal.jsx` - Modal for role switching
- Enhanced `Navbar.jsx` - Role switching logic

### **Session Management:**
- `employerToken` / `employerUser` - Stored when switching
- `jobSeekerToken` / `jobSeekerUser` - Stored when switching
- Automatic cleanup on logout

### **Visual Indicators:**
- "Switched" badge for job seekers in switched mode
- "Switch to Employer" button when applicable
- Role display in navbar

## 🎉 Success Criteria:

The feature is working correctly if:
1. ✅ Employers can switch to job seeker mode
2. ✅ Job seekers can switch back to employer mode
3. ✅ Visual indicators work properly
4. ✅ No errors during switching
5. ✅ Sessions are maintained correctly
6. ✅ Logout cleans up all sessions

Your Smart Job Portal now supports seamless role switching! 🚀 