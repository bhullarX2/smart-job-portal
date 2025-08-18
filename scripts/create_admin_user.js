import bcrypt from 'bcryptjs';
import fs from 'fs';
import path from 'path';

const createAdminUser = async () => {
  try {
    console.log('🔐 Creating Admin User...\n');

    // Read existing users
    const usersPath = path.join(process.cwd(), 'backend', 'data', 'users.json');
    const users = JSON.parse(fs.readFileSync(usersPath, 'utf8'));

    // Check if admin already exists
    const existingAdmin = users.find(user => user.email === 'jatt@smartportal.com');
    if (existingAdmin) {
      console.log('⚠️ Admin user already exists!');
      console.log('   Email: jatt@smartportal.com');
      console.log('   Role: admin');
      return;
    }

    // Hash password
    const saltRounds = 12;
    const hashedPassword = await bcrypt.hash('jatt', saltRounds);

    // Create admin user object
    const adminUser = {
      id: `admin_${Date.now()}`,
      fullName: 'Admin User',
      email: 'jatt@smartportal.com',
      password: hashedPassword,
      phone: '+1234567890',
      role: 'admin',
      isActive: true,
      emailVerified: true,
      profile: {
        bio: 'System Administrator',
        location: 'System',
        skills: ['Administration', 'Management', 'System Control'],
        experience: 'Senior',
        education: 'System Administration',
        linkedin: '',
        github: '',
        resume: ''
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      lastLogin: null,
      // Admin-specific fields
      adminPermissions: {
        userManagement: true,
        jobManagement: true,
        applicationManagement: true,
        companyManagement: true,
        systemSettings: true,
        analytics: true,
        reporting: true
      },
      adminRole: 'super_admin'
    };

    // Add admin to users array
    users.unshift(adminUser); // Add at beginning

    // Write back to file
    fs.writeFileSync(usersPath, JSON.stringify(users, null, 2));

    console.log('✅ Admin user created successfully!');
    console.log('   Email: jatt@smartportal.com');
    console.log('   Password: jatt');
    console.log('   Role: admin');
    console.log('   Permissions: Full system access');

    console.log('\n🔑 Admin Credentials:');
    console.log('   Email: jatt@smartportal.com');
    console.log('   Password: jatt');

    console.log('\n🎯 Next Steps:');
    console.log('   1. Start the backend server');
    console.log('   2. Login with admin credentials');
    console.log('   3. Access admin dashboard');

  } catch (error) {
    console.error('❌ Error creating admin user:', error);
  }
};

// Run the script
createAdminUser().catch(console.error);
