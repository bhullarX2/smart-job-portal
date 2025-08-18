import axios from 'axios';

const API_BASE = 'http://localhost:5001/api/v1';

async function debugToken() {
  console.log('🔍 Debugging Token...\n');

  try {
    // 1. Login as admin
    console.log('1. Logging in as admin...');
    const loginResponse = await axios.post(`${API_BASE}/user/login`, {
      email: 'jatt@smartportal.com',
      password: 'jatt'
    });

    if (!loginResponse.data.success) {
      console.log('❌ Failed to login as admin');
      return;
    }

    const token = loginResponse.data.data.token;
    console.log('✅ Logged in as admin');
    console.log('Login response:', JSON.stringify(loginResponse.data, null, 2));
    console.log('Token:', token ? token.substring(0, 50) + '...' : 'No token');

    // 2. Test admin stats endpoint (should work)
    console.log('\n2. Testing admin stats endpoint...');
    const statsResponse = await axios.get(`${API_BASE}/admin/stats`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    if (statsResponse.data.success) {
      console.log('✅ Admin stats endpoint works');
    } else {
      console.log('❌ Admin stats failed:', statsResponse.data.message);
    }

    // 3. Test admin companies endpoint
    console.log('\n3. Testing admin companies endpoint...');
    const companiesResponse = await axios.get(`${API_BASE}/admin/companies`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    if (companiesResponse.data.success) {
      console.log('✅ Admin companies endpoint works');
      console.log('Companies count:', companiesResponse.data.data.length);
    } else {
      console.log('❌ Admin companies failed:', companiesResponse.data.message);
    }

    // 4. Test creating a company
    console.log('\n4. Testing company creation...');
    const createCompanyResponse = await axios.post(`${API_BASE}/admin/companies`, {
      name: 'Debug Test Company',
      industry: 'Technology',
      location: 'Test Location',
      description: 'Test company for debugging'
    }, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    if (createCompanyResponse.data.success) {
      console.log('✅ Company creation works');
    } else {
      console.log('❌ Company creation failed:', createCompanyResponse.data.message);
    }

  } catch (error) {
    console.error('❌ Debug failed:', error.response?.data || error.message);
  }
}

debugToken();
