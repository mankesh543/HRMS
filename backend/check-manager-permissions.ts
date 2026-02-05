import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function checkManagerPermissions() {
  try {
    console.log('🔍 Checking Manager Permissions...\n');
    
    const manager = await prisma.team.findUnique({
      where: { email: 'manager@investationteam.com' },
      include: {
        customRole: {
          select: {
            name: true,
            permissions: true,
          },
        },
      },
    });

    if (!manager) {
      console.log('❌ Manager not found');
      return;
    }

    console.log('👤 Manager Details:');
    console.log(`   Name: ${manager.teamName}`);
    console.log(`   Role: ${manager.role}`);
    console.log(`   Email: ${manager.email}`);
    console.log(`   Role ID: ${manager.roleId}`);
    
    if (manager.customRole) {
      console.log('\n🎭 Custom Role:');
      console.log(`   Role Name: ${manager.customRole.name}`);
      console.log(`   Permissions: ${JSON.stringify(manager.customRole.permissions, null, 2)}`);
    } else {
      console.log('\n⚠️  No custom role found - using default permissions');
    }

    // Check the role table
    const role = await prisma.role.findUnique({
      where: { name: 'Manager' }
    });

    if (role) {
      console.log('\n📋 Role from roles table:');
      console.log(`   Role Name: ${role.name}`);
      console.log(`   Permissions: ${JSON.stringify(role.permissions, null, 2)}`);
    }

    console.log('\n🧪 Testing Permission Logic:');
    
    const permissions = manager.customRole?.permissions || role?.permissions || {};
    
    // Test organization module permissions
    const orgPerms = (permissions as any).organization;
    console.log(`\n📁 Organization Permissions: ${JSON.stringify(orgPerms)}`);
    
    if (Array.isArray(orgPerms)) {
      console.log(`   ✅ Has 'add': ${orgPerms.includes('add')}`);
      console.log(`   ✅ Has 'create': ${orgPerms.includes('create')}`);
      console.log(`   ✅ Has 'write': ${orgPerms.includes('write')}`);
    } else if (typeof orgPerms === 'object') {
      console.log(`   ✅ write permission: ${orgPerms.write}`);
      console.log(`   ✅ read permission: ${orgPerms.read}`);
      console.log(`   ✅ delete permission: ${orgPerms.delete}`);
    }

    // Test teams module permissions
    const teamPerms = (permissions as any).teams;
    console.log(`\n👥 Teams Permissions: ${JSON.stringify(teamPerms)}`);
    
    if (Array.isArray(teamPerms)) {
      console.log(`   ✅ Has 'add': ${teamPerms.includes('add')}`);
      console.log(`   ✅ Has 'create': ${teamPerms.includes('create')}`);
      console.log(`   ✅ Has 'write': ${teamPerms.includes('write')}`);
    } else if (typeof teamPerms === 'object') {
      console.log(`   ✅ write permission: ${teamPerms.write}`);
      console.log(`   ✅ read permission: ${teamPerms.read}`);
      console.log(`   ✅ delete permission: ${teamPerms.delete}`);
    }

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkManagerPermissions();