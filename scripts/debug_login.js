import axios from 'axios';

const API_BASE = 'http://localhost:5001/api/v1';

async function debugLogin() {
  console.log('🔍 Debugging Login Issue...\n');

  try {
    // Step 1: Try to login
    console.log('1. Attempting login...');
    const loginResponse = await axios.post(`${API_BASE}/user/login`, {
      email: 'quicktest@example.com',
      password: 'test123'
    });

    console.log('✅ Login response received');
    console.log('   Full response:', JSON.stringify(loginResponse.data, null, 2));
    console.log('   Response keys:', Object.keys(loginResponse.data));
    console.log('   Success:', loginResponse.data.success);
    console.log('   Token exists:', !!loginResponse.data.token);
    console.log('   Data exists:', !!loginResponse.data.data);

    if (loginResponse.data.token) {
      console.log('   Token length:', loginResponse.data.token.length);
      console.log('   Token preview:', loginResponse.data.token.substring(0, 20) + '...');
    }

    if (loginResponse.data.data) {
      console.log('   User data:', loginResponse.data.data);
    }

    // Step 2: Test with the token if it exists
    if (loginResponse.data.token) {
      console.log('\n2. Testing with token...');
      
      // Get jobs
      const jobsResponse = await axios.get(`${API_BASE}/jobs`);
      const jobId = jobsResponse.data.data[0].id;
      
      // Test application
      const applicationData = new FormData();
      applicationData.append('coverLetter', 'Test cover letter');
      applicationData.append('expectedSalary', '50000-70000');
      applicationData.append('availability', 'immediate');

      const applicationResponse = await axios.post(
        `${API_BASE}/jobs/${jobId}/apply`,
        applicationData,
        {
          headers: {
            'Authorization': `Bearer ${loginResponse.data.token}`,
            'Content-Type': 'multipart/form-data'
          }
        }
      );

      console.log('✅ Application submitted successfully!');
      console.log('   Application response:', applicationResponse.data);
    }

  } catch (error) {
    console.error('❌ Error:', error.message);
    if (error.response) {
      console.error('   Status:', error.response.status);
      console.error('   Data:', error.response.data);
    }
  }
}

debugLogin().catch(console.error);
