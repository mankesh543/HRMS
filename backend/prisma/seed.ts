import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('Starting database seeding...');

  try {
    // Create roles first
    const adminRole = await prisma.role.upsert({
      where: { name: 'Admin' },
      update: {},
      create: {
        name: 'Admin',
        description: 'Full system administrator access',
        permissions: {
          all: true,
          users: { read: true, write: true, delete: true },
          projects: { read: true, write: true, delete: true },
          tasks: { read: true, write: true, delete: true },
          reports: { read: true, write: true, delete: true }
        }
      }
    });

    const managerRole = await prisma.role.upsert({
      where: { name: 'Manager' },
      update: {},
      create: {
        name: 'Manager',
        description: 'Team and project management access',
        permissions: {
          users: { read: true, write: true, delete: false },
          projects: { read: true, write: true, delete: false },
          tasks: { read: true, write: true, delete: true },
          reports: { read: true, write: true, delete: false },
          organization: { read: true, write: true, delete: false },
          clientGroups: { read: true, write: true, delete: false },
          clientCompanies: { read: true, write: true, delete: false },
          clientLocations: { read: true, write: true, delete: false },
          subLocations: { read: true, write: true, delete: false },
          teams: { read: true, write: true, delete: false },
          ipAddresses: { read: true, write: true, delete: false }
        }
      }
    });

    const employeeRole = await prisma.role.upsert({
      where: { name: 'Employee' },
      update: {},
      create: {
        name: 'Employee',
        description: 'Basic employee access',
        permissions: {
          tasks: { read: true, write: true, delete: false },
          projects: { read: true, write: false, delete: false },
          reports: { read: true, write: false, delete: false }
        }
      }
    });

    const teamLeadRole = await prisma.role.upsert({
      where: { name: 'Team Lead' },
      update: {},
      create: {
        name: 'Team Lead',
        description: 'Team leadership and task supervision',
        permissions: {
          users: { read: true, write: false, delete: false },
          tasks: { read: true, write: true, delete: true },
          projects: { read: true, write: true, delete: false },
          reports: { read: true, write: true, delete: false },
          team: { read: true, write: true, delete: false }
        }
      }
    });

    const hrRole = await prisma.role.upsert({
      where: { name: 'HR' },
      update: {},
      create: {
        name: 'HR',
        description: 'Human Resources management',
        permissions: {
          users: { read: true, write: true, delete: false },
          teams: { read: true, write: true, delete: false },
          reports: { read: true, write: true, delete: false },
          hr: { read: true, write: true, delete: true },
          attendance: { read: true, write: true, delete: false }
        }
      }
    });

    const financeRole = await prisma.role.upsert({
      where: { name: 'Finance' },
      update: {},
      create: {
        name: 'Finance',
        description: 'Financial operations and reporting',
        permissions: {
          projects: { read: true, write: false, delete: false },
          reports: { read: true, write: true, delete: false },
          finance: { read: true, write: true, delete: true },
          billing: { read: true, write: true, delete: false },
          expenses: { read: true, write: true, delete: true }
        }
      }
    });

    const clientRole = await prisma.role.upsert({
      where: { name: 'Client' },
      update: {},
      create: {
        name: 'Client',
        description: 'Client access to their projects and reports',
        permissions: {
          projects: { read: true, write: false, delete: false },
          tasks: { read: true, write: false, delete: false },
          reports: { read: true, write: false, delete: false },
          client: { read: true, write: false, delete: false }
        }
      }
    });

    console.log('Roles created successfully');

    // Hash passwords
    const hashedPassword = await bcrypt.hash('password123', 10);

    // Create admin user
    const adminUser = await prisma.team.upsert({
      where: { email: 'admin@investationteam.com' },
      update: {},
      create: {
        teamNo: 'TM001',
        teamName: 'System Administrator',
        email: 'admin@investationteam.com',
        phone: '+1234567890',
        role: 'Admin',
        roleId: adminRole.id,
        status: 'Active',
        password: hashedPassword,
        isEmailVerified: true,
        address: '123 Admin Street',
        city: 'Admin City',
        country: 'Country'
      }
    });

    // Create manager user
    const managerUser = await prisma.team.upsert({
      where: { email: 'manager@investationteam.com' },
      update: {},
      create: {
        teamNo: 'TM002',
        teamName: 'Project Manager',
        email: 'manager@investationteam.com',
        phone: '+1234567891',
        role: 'Manager',
        roleId: managerRole.id,
        status: 'Active',
        password: hashedPassword,
        isEmailVerified: true,
        address: '123 Manager Street',
        city: 'Manager City',
        country: 'Country'
      }
    });

    // Create employee user
    const employeeUser = await prisma.team.upsert({
      where: { email: 'employee@investationteam.com' },
      update: {},
      create: {
        teamNo: 'TM003',
        teamName: 'Team Employee',
        email: 'employee@investationteam.com',
        phone: '+1234567892',
        role: 'Employee',
        roleId: employeeRole.id,
        status: 'Active',
        password: hashedPassword,
        isEmailVerified: true,
        address: '123 Employee Street',
        city: 'Employee City',
        country: 'Country'
      }
    });

    // Create team lead user
    const teamLeadUser = await prisma.team.upsert({
      where: { email: 'teamlead@investationteam.com' },
      update: {},
      create: {
        teamNo: 'TM004',
        teamName: 'Team Leader',
        email: 'teamlead@investationteam.com',
        phone: '+1234567893',
        role: 'Team Lead',
        roleId: teamLeadRole.id,
        status: 'Active',
        password: hashedPassword,
        isEmailVerified: true,
        address: '123 Team Lead Street',
        city: 'Leadership City',
        country: 'Country'
      }
    });

    // Create HR user
    const hrUser = await prisma.team.upsert({
      where: { email: 'hr@investationteam.com' },
      update: {},
      create: {
        teamNo: 'TM005',
        teamName: 'HR Manager',
        email: 'hr@investationteam.com',
        phone: '+1234567894',
        role: 'HR',
        roleId: hrRole.id,
        status: 'Active',
        password: hashedPassword,
        isEmailVerified: true,
        address: '123 HR Street',
        city: 'HR City',
        country: 'Country'
      }
    });

    // Create Finance user
    const financeUser = await prisma.team.upsert({
      where: { email: 'finance@investationteam.com' },
      update: {},
      create: {
        teamNo: 'TM006',
        teamName: 'Finance Manager',
        email: 'finance@investationteam.com',
        phone: '+1234567895',
        role: 'Finance',
        roleId: financeRole.id,
        status: 'Active',
        password: hashedPassword,
        isEmailVerified: true,
        address: '123 Finance Street',
        city: 'Finance City',
        country: 'Country'
      }
    });

    // Create Client user
    const clientUser = await prisma.team.upsert({
      where: { email: 'client@investationteam.com' },
      update: {},
      create: {
        teamNo: 'TM007',
        teamName: 'Client Representative',
        email: 'client@investationteam.com',
        phone: '+1234567896',
        role: 'Client',
        roleId: clientRole.id,
        status: 'Active',
        password: hashedPassword,
        isEmailVerified: true,
        address: '123 Client Street',
        city: 'Client City',
        country: 'Country'
      }
    });

    console.log('✅ Users created successfully:');
    console.log('Admin:', adminUser.email, '- Password: password123');
    console.log('Manager:', managerUser.email, '- Password: password123');
    console.log('Employee:', employeeUser.email, '- Password: password123');
    console.log('Team Lead:', teamLeadUser.email, '- Password: password123');
    console.log('HR:', hrUser.email, '- Password: password123');
    console.log('Finance:', financeUser.email, '- Password: password123');
    console.log('Client:', clientUser.email, '- Password: password123');
    
  } catch (error) {
    console.error('Error seeding database:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });