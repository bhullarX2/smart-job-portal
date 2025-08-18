import axios from 'axios';

const API_BASE = 'http://localhost:5001/api/v1';

async function quickFix() {
  console.log('🚀 Quick Fix for Job Application System...\n');

  try {
    // Step 1: Create a fresh test user
    console.log('1. Creating fresh test user...');
    const testUser = {
      fullName: 'Test User',
      email: 'quicktest@example.com',
      password: 'test123',
      role: 'job_seeker',
      phone: '+1234567890',
      location: 'Lahore, Pakistan'
    };

    try {
      const registerResponse = await axios.post(`${API_BASE}/user/register`, testUser);
      console.log('✅ Fresh test user created successfully');
      console.log('   User ID:', registerResponse.data.data?.id);
    } catch (error) {
      if (error.response?.data?.message?.includes('already exists')) {
        console.log('✅ Test user already exists');
      } else {
        console.log('❌ Failed to create user:', error.response?.data?.message);
        return;
      }
    }

    // Step 2: Login with the fresh user
    console.log('\n2. Logging in with fresh user...');
    const loginResponse = await axios.post(`${API_BASE}/user/login`, {
      email: 'quicktest@example.com',
      password: 'test123'
    });

    const token = loginResponse.data.data.token;
    console.log('✅ Login successful');
    console.log('   User:', loginResponse.data.data.user?.fullName);
    console.log('   Role:', loginResponse.data.data.user?.role);
    console.log('   Token received:', token ? 'Yes' : 'No');

    // Step 3: Get available jobs
    console.log('\n3. Getting available jobs...');
    const jobsResponse = await axios.get(`${API_BASE}/jobs`);
    console.log('✅ Jobs retrieved successfully');
    console.log('   Total jobs:', jobsResponse.data.data?.length || 0);

    if (!jobsResponse.data.data || jobsResponse.data.data.length === 0) {
      console.log('⚠️ No jobs available');
      return;
    }

    // Step 4: Test job application
    console.log('\n4. Testing job application...');
    const jobId = jobsResponse.data.data[0].id;
    console.log('   Using job:', jobsResponse.data.data[0].title);
    console.log('   Job ID:', jobId);

    const applicationData = new FormData();
    applicationData.append('coverLetter', 'This is a test cover letter for the job application.');
    applicationData.append('expectedSalary', '50000-70000');
    applicationData.append('availability', 'immediate');

    const applicationResponse = await axios.post(
      `${API_BASE}/jobs/${jobId}/apply`,
      applicationData,
      {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        }
      }
    );

    console.log('✅ Job application submitted successfully!');
    console.log('   Application ID:', applicationResponse.data.data?.id);

    // Step 5: Provide solution
    console.log('\n🎉 SUCCESS! Job Application System is Working!');
    console.log('\n🔑 Use these credentials in your frontend:');
    console.log('   Email: quicktest@example.com');
    console.log('   Password: test123');
    console.log('   Role: job_seeker');

    console.log('\n💡 Steps to fix the submit button:');
    console.log('   1. Open your frontend application');
    console.log('   2. Logout if you are currently logged in');
    console.log('   3. Login with: quicktest@example.com / test123');
    console.log('   4. Navigate to jobs page');
    console.log('   5. Click "Apply" on any job');
    console.log('   6. Fill the form and click "Submit Application"');
    console.log('   7. The button should now work!');

    console.log('\n🔧 If the button still doesn\'t work:');
    console.log('   1. Open browser Developer Tools (F12)');
    console.log('   2. Check Console tab for JavaScript errors');
    console.log('   3. Check Network tab for failed API requests');
    console.log('   4. Verify localStorage has the token');

    console.log('\n📱 Frontend URL: http://localhost:5175');

  } catch (error) {
    console.error('❌ Error in quick fix:', error.message);
    if (error.response) {
      console.error('   Response status:', error.response.status);
      console.error('   Response data:', error.response.data);
    }
  }
}

// Run the quick fix
quickFix().catch(console.error);
