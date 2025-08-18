import bcrypt from 'bcryptjs';
import fs from 'fs';
import path from 'path';

async function createEmployer() {
  console.log('👤 Creating Employer User...\n');

  try {
    // Read current users
    const usersPath = path.join(process.cwd(), 'backend', 'data', 'users.json');
    const usersData = JSON.parse(fs.readFileSync(usersPath, 'utf8'));

    // Check if employer already exists
    const existingEmployer = usersData.find(user => user.email === 'employer@test.com');
    if (existingEmployer) {
      console.log('✅ Employer already exists');
      return;
    }

    // Hash password
    const hashedPassword = await bcrypt.hash('password123', 12);

    // Create employer user
    const employerUser = {
      id: `employer_${Date.now()}`,
      fullName: 'Test Employer',
      email: 'employer@test.com',
      password: hashedPassword,
      phone: '+1234567890',
      role: 'employer',
      isActive: true,
      emailVerified: true,
      profile: {
        bio: 'Test employer for company creation testing',
        location: 'Test Location',
        skills: ['Management', 'Hiring'],
        experience: 'Senior',
        education: 'Business Administration',
        linkedin: '',
        github: '',
        resume: ''
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      lastLogin: null
    };

    // Add to users array
    usersData.push(employerUser);

    // Write back to file
    fs.writeFileSync(usersPath, JSON.stringify(usersData, null, 2));

    console.log('✅ Employer user created successfully!');
    console.log('   Email: employer@test.com');
    console.log('   Password: password123');
    console.log('   Role: employer');

  } catch (error) {
    console.error('❌ Failed to create employer:', error.message);
  }
}

createEmployer();
